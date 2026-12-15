"""Trusted per-repository GitHub adapter; command/artifact branches are data.

Only trusted-main code runs. Coordination state, exact receipts and public
projections are committed together by non-force ref update. No worker secrets,
no executing arbitrary submitted code, no cross-lab state dependency.
"""
from datetime import datetime, timezone
from copy import deepcopy
import base64
import json
import os
import sys
from urllib.parse import quote
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from engine import apply, bootstrap, require, Rejected, digest, SHA, exactid
from director import render

REPO='bombadil-labs/engineering-lab'
COORD='ops/coordination'
POOL='ops/POOL.json'

def now(): return datetime.now(timezone.utc).isoformat().replace('+00:00','Z')

class API:
    def __init__(self,token):self.token=token
    def request(self,method,path,body=None):
        req=Request('https://api.github.com/repos/'+REPO+('/'+path if path else ''),
            method=method,data=None if body is None else json.dumps(body).encode(),
            headers={'Authorization':'Bearer '+self.token,'Accept':'application/vnd.github+json',
                     'X-GitHub-Api-Version':'2022-11-28','User-Agent':'bombadil-engineering-gateway'})
        try:
            with urlopen(req,timeout=30) as r:return json.load(r)
        except HTTPError as e:
            if e.code==404 and method=='GET':return None
            raise
    def head(self,branch):
        x=self.request('GET','git/ref/heads/'+quote(branch,safe='/'))
        return x['object']['sha'] if x else None
    def read(self,commit,path):
        require(isinstance(commit,str) and SHA.fullmatch(commit),'Pinned commit required')
        require(isinstance(path,str) and path and not path.startswith('/') and '..' not in path.split('/'),'Unsafe path')
        x=self.request('GET','contents/'+quote(path,safe='/')+'?ref='+commit)
        if x is None:return None
        require(isinstance(x,dict) and x.get('type')=='file','Expected regular file')
        if not x.get('content') and x.get('size',0)>0:
            x=self.request('GET','git/blobs/'+x['sha'])
        require(x and x.get('encoding')=='base64' and isinstance(x.get('content'),str),'Immutable blob unavailable')
        return base64.b64decode(x['content']).decode('utf-8')
    def js(self,commit,path):
        x=self.read(commit,path)
        return json.loads(x) if x is not None else None
    def tree(self,commit):
        x=self.request('GET','git/trees/'+commit+'?recursive=1')
        require(x and x.get('truncated') is False and isinstance(x.get('tree'),list),'Complete immutable tree unavailable')
        return x['tree']
    def reachable(self,commit,head):
        if commit==head:return True
        x=self.request('GET','compare/'+commit+'...'+head)
        return bool(x and x.get('status') in {'ahead','identical'})
    def publish(self,head,files,message,main):
        require(self.head('main')==main,'Trusted controls changed; retry from fresh state')
        require(self.head(COORD)==head,'Coordination moved; retry from fresh state')
        tree=self.request('GET','git/commits/'+head)['tree']['sha']
        items=[{'path':p,'mode':'100644','type':'blob','content':v} for p,v in files.items()]
        newtree=self.request('POST','git/trees',{'base_tree':tree,'tree':items})['sha']
        commit=self.request('POST','git/commits',{'message':message,'tree':newtree,'parents':[head]})['sha']
        if self.head('main')!=main or self.head(COORD)!=head:
            raise RuntimeError('Publication source moved; retry from fresh state')
        moved=self.request('PATCH','git/refs/heads/'+quote(COORD,safe='/'),{'sha':commit,'force':False})
        if (moved or {}).get('object',{}).get('sha')!=commit:
            raise RuntimeError('Publication outcome unconfirmed; inspect durable state')
        for path,content in files.items():
            if self.read(commit,path)!=content:
                raise RuntimeError('Published immutable readback differs')
        return commit

def j(x):return json.dumps(x,indent=2,sort_keys=True,ensure_ascii=False)+'\n'

def artifact(api,state,c,control,w):
    typ=c['type']
    t=next((x for x in state['tasks'] if x['id']==c.get('task_id')),None)
    require(t is not None,'Task unavailable')
    o=t.get('owner') or {}
    if typ=='late_result':
        o=next((x for x in t['attempts'] if x['attempt_id']==c.get('attempt_id') and x['worker']==w),{})
    require(o and exactid(o.get('attempt_id')),'Original attempt unavailable')
    a=c.get('data',{}).get('artifact') or {}
    commit=a.get('commit');require(isinstance(commit,str) and SHA.fullmatch(commit),'Exact artifact commit required')
    lane=control['workers'][o['worker']]['lane'];head=api.head(lane)
    require(head and api.reachable(commit,head),'Artifact not on original immutable worker lane')
    prefix='ops/runs/'+t['id']+'/'+o['attempt_id']+'/'
    if typ=='checkpoint':
        # Older worker instructions left the nesting ambiguous. Keep the
        # submitted command intact for receipt identity and normalize only here.
        data=c['data']
        path=a.get('checkpoint_path',data.get('checkpoint_path'))
        if 'checkpoint_path' in data:
            require(data['checkpoint_path']==path,'Conflicting checkpoint paths')
        require(isinstance(path,str) and path.startswith(prefix) and api.read(commit,path),'Missing exact checkpoint')
        return {'commit':commit,'checkpoint_path':path}
    report=prefix+'REPORT.md';result=prefix+'RESULT.json'
    require(api.read(commit,report),'Original report missing')
    body=api.js(commit,result);require(isinstance(body,dict),'Original result missing')
    if a.get('use_correction') is True:
        grant=control.get('synthesis_corrections',{}).get(o['attempt_id'])
        require(typ=='recover_complete' and t['kind']=='synthesis' and w==o['worker']
                and grant and grant['checkpoint']==commit,'Unapproved synthesis correction')
        path=prefix+'REJECTED-COMPLETION-CORRECTION.json'
        require({'commit':commit,'checkpoint_path':path} in o.get('checkpoints',[]),
                'Correction was not checkpointed by this owner')
        correction=api.js(commit,path)
        require(isinstance(correction,dict) and correction.get('original_artifact')==grant['original']
                and api.read(grant['original'],report)==api.read(commit,report)
                and digest(api.js(grant['original'],result))==digest(body),
                'Original synthesis changed')
        require(isinstance(body.get('next_task'),dict),'Missing continuation')
        body=deepcopy(body)
        body['next_task']['ambition']=t['ambition']
        require(digest(correction.get('corrected_result'))==digest(body),
                'Correction must only restore canonical ambition')
        result=path
    return {'commit':commit,'report_path':report,'result_path':result,'result':body}

def inventory(api,state,c,control):
    t=next((x for x in state['tasks'] if x['id']==c.get('task_id')),None)
    require(t and t.get('owner'),'Original owner unavailable')
    o=t['owner'];lane=control['workers'][o['worker']]['lane'];head=api.head(lane)
    require(head,'Original lane unavailable')
    prefix='ops/runs/'+t['id']+'/'+o['attempt_id']+'/'
    files=[{'path':x['path'],'sha':x['sha']} for x in api.tree(head)
           if x.get('type')=='blob' and x.get('path','').startswith(prefix)]
    require(len(files)<=128,'Partial inventory too large; assess')
    return {'attempt_id':o['attempt_id'],'lane':lane,'head':head,'paths':files,
            'final_result':any(x['path'].endswith('/RESULT.json') for x in files)}

def main():
    api=API(os.environ['GH_TOKEN'])
    require(os.environ.get('GITHUB_REPOSITORY')==REPO,'Wrong repository')
    main=api.head('main');control=api.js(main,'ops/CONTROL.json')
    require(control and control['repository']==REPO and os.environ.get('GITHUB_ACTOR') in control['allowed_github_actors'],'Untrusted actor')
    info=api.request('GET','');require(info and info.get('id')==control['repository_id'] and info.get('private') is False,'Public canonical repo required')
    if control.get('enabled') is not True:
        print('Engineering Lab held; no transitions');return
    head=api.head(COORD)
    if head is None:
        api.request('POST','git/refs',{'ref':'refs/heads/'+COORD,'sha':main})
        head=api.head(COORD)
    state=api.js(head,POOL)
    if state is None:
        packets=api.js(main,'ops/BOOTSTRAP.json');caps=api.js(main,'ops/CAPABILITIES.json')
        for p in packets:
            pin=main if p['target_commit']=='BOOTSTRAP' else p['target_commit']
            require(all(api.read(pin,path) is not None for path in p['target_paths']),'Bootstrap pin missing')
        state=bootstrap(packets,main,now(),caps)
        head=api.publish(head,{POOL:j(state)},'engineering: initialize authorized portfolio',main)
    lanes=[(w,r['lane']) for w,r in control['workers'].items()]
    for w,lane in lanes:
        pin=api.head(lane)
        if pin is None:continue
        entries=[x for x in api.tree(pin) if x.get('type')=='blob' and x.get('mode')=='100644'
                 and x.get('path','').startswith('ops/commands/') and x['path'].endswith('.json')]
        for e in sorted(entries,key=lambda x:x['path']):
            cid=e['path'].rsplit('/',1)[-1][:-5]
            if not exactid(cid) or not cid.startswith(w+'-'):continue
            # Check immutable consumed blob identity, not just latest queue revision.
            prior=state['receipts'].get(cid)
            if prior:
                if prior.get('command_blob')!=e['sha']:
                    print('Changed consumed command:',cid)
                continue
            try:
                c=api.js(pin,e['path'])
                require(isinstance(c,dict) and c.get('id')==cid,'Command ID/path mismatch')
            except (ValueError,TypeError,KeyError,Rejected) as err:
                print('Malformed immutable command:',cid);continue
            f={'lane':lane,'source_commit':pin,'source_path':e['path']}
            try:
                if c.get('type') in {'complete','checkpoint','recover_complete','late_result'}:
                    f['artifact']=artifact(api,state,c,control,w)
                if c.get('type')=='recover':f['inventory']=inventory(api,state,c,control)
                nxt,receipt=apply(state,c,w,control,now(),f)
                if c.get('type')=='recover':
                    require(api.head(f['inventory']['lane'])==f['inventory']['head'],'Original artifact lane changed')
            except Rejected as err:
                nxt=deepcopy(state)
                receipt={'schema':'engineering-receipt-v1','id':cid,'worker':w,'status':'rejected',
                         'fingerprint':digest({'worker':w,'command':c}),'recorded_at':now(),
                         'reason':str(err)[:300],'revision':state['revision']}
                nxt['receipts'][cid]=receipt
            receipt['command_blob']=e['sha'];receipt['source_commit']=pin
            nxt['receipts'][cid]=receipt
            # Atomic state+receipt. A crash after ref update is idempotent on next scan.
            head=api.publish(head,{POOL:j(nxt),'ops/receipts/'+w+'/'+cid+'.json':j(receipt)},
                             'engineering: record '+cid,main)
            state=nxt
            print(cid,receipt['status'])
    # Projection has no admission authority and is refreshed even on a quiet sweep.
    observed=now()
    head=api.publish(head,{'ops/DIRECTOR.md':render(state,head,main,observed,control['workers'],control.get('claim_provenance')),
                           'ops/CAPABILITIES.json':j(state['capabilities'])},
                     'engineering: refresh director and capabilities',main)
    print('Observed revision',state['revision'],'at',observed)

if __name__=='__main__':main()
