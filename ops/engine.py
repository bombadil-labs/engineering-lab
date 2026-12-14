"""Pure, local Engineering Lab admission reducer. No network or execution."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import hashlib
import json
import re

ID = re.compile(r'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,120}$')
SHA = re.compile(r'^[0-9a-f]{40}$')
VERDICTS = {'upheld','narrowed','revision-required','contradicted','inconclusive','blocked'}
KINDS = {'investigation','review','synthesis'}
CATEGORIES = {'continuation','exploration','obstacle'}

class Rejected(ValueError): pass

def require(ok, message):
    if not ok: raise Rejected(message)

def digest(x):
    return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()).hexdigest()

def dt(s):
    d=datetime.fromisoformat(s.replace('Z','+00:00'))
    require(d.tzinfo is not None,'UTC offset required')
    return d

def iso(d): return d.astimezone(timezone.utc).isoformat().replace('+00:00','Z')
def exactid(s): return isinstance(s,str) and ID.fullmatch(s) is not None

def reviewer_candidates(registry, contributors, *, state=None, task=None, policy=None):
    """Contributor screen, not ownership, runtime or independence certification."""
    from review_provenance import cleared_record
    excluded = set(contributors)
    return sorted(worker for worker, record in registry.items()
                  if record['role'] == 'reviewer'
                  and ((worker not in excluded and excluded.isdisjoint(record.get('legacy_aliases', [])))
                       or (state is not None and task is not None
                           and cleared_record(state,task,policy,worker,registry))))

def fresh_task(packet, now):
    require(exactid(packet.get('id')) and packet.get('kind') in KINDS,'Invalid task identity/kind')
    require(packet.get('category') in CATEGORIES,'Selection category required')
    for k in ('program','ambition','scope','success','stop'):
        require(isinstance(packet.get(k),str) and 0<len(packet[k])<=8000,'Missing bounded '+k)
    require(isinstance(packet.get('target_commit'),str) and SHA.fullmatch(packet['target_commit']),
            'Immutable target required')
    require(isinstance(packet.get('target_paths'),list) and packet['target_paths']
            and all(isinstance(x,str) and x and '..' not in x.split('/') and not x.startswith('/') for x in packet['target_paths']),
            'Exact target paths required')
    require(isinstance(packet.get('contributors'),list)
            and all(isinstance(x,str) and x for x in packet['contributors']),'Contributor list required')
    return {**deepcopy(packet),'status':'ready','created_at':now,'owner':None,
            'generation':0,'attempts':[],'result':None,'recovery':[]}

def bootstrap(packets,main,now,capabilities):
    tasks=[]
    for p in packets:
        p=deepcopy(p)
        if p['target_commit']=='BOOTSTRAP':p['target_commit']=main
        tasks.append(fresh_task(p,now))
    require(len({t['id'] for t in tasks})==len(tasks),'Duplicate bootstrap tasks')
    return {'schema':'engineering-pool-v1','revision':0,'updated_at':now,'tasks':tasks,
            'receipts':{},'events':[],'capabilities':deepcopy(capabilities),'late_results':[]}

def get(s,tid):
    matches=[t for t in s['tasks'] if t['id']==tid]
    require(len(matches)==1,'Unknown or duplicate task')
    return matches[0]

def owned(t,w,c,now,allow_expired=False):
    o=t.get('owner') or {}
    require(t['status']=='running' and o.get('worker')==w
            and o.get('attempt_id')==c.get('attempt_id') and o.get('generation')==c.get('generation'),
            'Not exact current owner/attempt/generation')
    require(allow_expired or dt(o['expires_at'])>dt(now),'Expired admission; recover, never renew expired rights')
    return o

def add(s,p,now):
    require(not any(t['id']==p['id'] for t in s['tasks']),'Duplicate task')
    t=fresh_task(p,now);s['tasks'].append(t);return t

def result_record(t,o,a,now):
    require(isinstance(a,dict) and isinstance(a.get('commit'),str) and SHA.fullmatch(a['commit']),
            'Host-verified immutable result required')
    result=a.get('result') or {}
    require(result.get('task_id')==t['id'] and result.get('attempt_id')==o['attempt_id']
            and result.get('worker')==o['worker'] and result.get('target_commit')==t['target_commit'],
            'Result identity/target mismatch')
    contributors=result.get('contributors')
    require(isinstance(contributors,list) and all(isinstance(x,str) and x for x in contributors),
            'Actual contributors required')
    require(o['worker'] in contributors,'Actual result author missing')
    require(isinstance(result.get('summary'),str) and 1<=len(result['summary'])<=6000
            and isinstance(result.get('limitations'),str) and result['limitations'],
            'Substantive result and limitations required')
    require(isinstance(result.get('outcome'),str) and result['outcome'],'Result outcome required')
    return {'commit':a['commit'],'report_path':a['report_path'],'result_path':a['result_path'],
            'worker':o['worker'],'contributors':sorted(set(contributors)|set(t['contributors'])),
            'summary':result['summary'],'limitations':result['limitations'],
            'outcome':result['outcome'],'at':now,
            'capability_updates':deepcopy(result.get('capability_updates',[])),
            'retry_condition':result.get('retry_condition',''),
            'decision_changed':result.get('decision_changed',''),
            'category':t['category']}

def finish(s,t,o,a,now):
    r=result_record(t,o,a,now)
    body=a['result']
    if t['kind']=='review':
        require(body.get('verdict') in VERDICTS,'Independent review verdict required')
        require(body.get('independence')=='independent-reconstruction' or body['verdict'] in {'inconclusive','blocked'},
                'Unverified independence cannot approve')
        require(body.get('reviewed_target_commit')==t['target_commit'],'Review exact target changed')
        adjudication=o.get('review_adjudication')
        if adjudication:
            require(body.get('adjudication_id')==adjudication['id']
                    and body.get('independence_scope')==adjudication['scope'],
                    'Preserve exact scoped independence adjudication in result')
            r['review_adjudication']=deepcopy(adjudication)
        r['verdict']=body['verdict']
    t.update(status='completed',owner=None,result=r,completed_at=now)
    t['attempts'].append({**deepcopy(o),'disposition':'completed','ended_at':now})
    if t['kind']=='investigation':
        add(s,{'id':'review:'+t['id'],'kind':'review','program':t['program'],
             'ambition':t['ambition'],'scope':'Independently assess exact prototype and claim; reproduce decisive check, preserve counterevidence.',
             'success':'Scoped verdict with actual independent checks','stop':'Missing evidence or conflict: no approval.',
             'target_commit':r['commit'],'target_paths':[r['report_path'],r['result_path']],
             'target_task':t['id'],'contributors':r['contributors'],'category':t['category']},now)
    elif t['kind']=='review':
        add(s,{'id':'synthesis:'+t['id'],'kind':'synthesis','program':t['program'],
             'ambition':t['ambition'],'scope':'Synthesize exact reviewed evidence; choose a consequential next bounded checkpoint, revise or park. Preserve disagreement.',
             'success':'Evidence-based decision and exact next packet or retry condition','stop':'Do not promote an unverified or contradicted claim.',
             'target_commit':r['commit'],'target_paths':[r['report_path'],r['result_path']],
             'target_task':t['id'],'contributors':r['contributors'],'category':t['category']},now)
    elif t['kind']=='synthesis':
        action=body.get('decision')
        require(action in {'continue','revise','park','stop'},'Synthesis decision required')
        require(isinstance(body.get('decision_changed'),str) and body['decision_changed'],'Decision rationale required')
        r['decision']=action
        if action in {'continue','revise'}:
            p=body.get('next_task') or {}
            require(p.get('kind')=='investigation' and p.get('program')==t['program']
                    and p.get('ambition')==t['ambition'],'Continuation must retain underlying ambition/program')
            p=deepcopy(p);p['target_commit']=r['commit'];p['target_paths']=[r['report_path'],r['result_path']]
            p['contributors']=r['contributors'];add(s,p,now)
        elif action=='park':
            require(isinstance(body.get('retry_condition'),str) and body['retry_condition'],'Park requires retry condition')
        # Capability proposals stay evidence-classed; a synthesis cannot erase its review's limitations.
    updates=r.get('capability_updates') or []
    require(isinstance(updates,list) and len(updates)<=4,'Bounded capability updates')
    for u in updates:
        require(isinstance(u,dict) and exactid(u.get('id'))
                and isinstance(u.get('desired_capability'),str) and u['desired_capability']
                and isinstance(u.get('limitations'),str) and u['limitations'],'Capability evidence must have scope')
        s['capabilities'].append({**deepcopy(u),'source_task':t['id'],'source_commit':r['commit'],
                                  'evidence_status':'reported' if t['kind']=='investigation' else 'review-linked',
                                  'review_verdict':r.get('verdict')})
    return {'task_id':t['id'],'status':'completed','result_commit':r['commit']}

def apply(old,c,w,control,now,facts=None):
    facts=facts or {}
    require(old.get('schema')=='engineering-pool-v1','Wrong state schema')
    require(isinstance(c,dict) and c.get('schema')=='engineering-command-v1'
            and exactid(c.get('id')) and c['id'].startswith(w+'-'),'Invalid command envelope/actor prefix')
    require(not set(c)&{'actor','worker','role','control','principal','facts','lease_token'},'Command cannot provide authority or secrets')
    require(isinstance(c.get('data',{}),dict),'Command data must be object')
    fp=digest({'worker':w,'command':c})
    prior=old['receipts'].get(c['id'])
    if prior:
        require(prior['fingerprint']==fp,'Changed command ID')
        return old,prior
    require(control.get('enabled') is True,'Lab paused')
    registry=control.get('workers',{})
    require(w in registry and registry[w]['lane']==facts.get('lane'),'Unregistered lane')
    role=registry[w]['role'];typ=c.get('type');d=c.get('data',{})
    require(type(c.get('expected_revision')) is int and c['expected_revision']==old['revision'],'Stale expected revision')
    s=deepcopy(old);now=iso(dt(now));budget=control['budgets']
    if typ=='propose':
        require(role=='engineer','Only engineering workers may select new investigations')
        require(not any(t['owner'] and t['owner']['worker']==w for t in s['tasks']),'Worker busy')
        require(sum(t['kind']=='investigation' and t['status'] in {'ready','running'} for t in s['tasks'])<budget['max_active_investigations'],'Active investigation cap')
        require(isinstance(d.get('selection_reason'),str) and 20<=len(d['selection_reason'])<=2000,'Consequential selection rationale required')
        p=deepcopy(d.get('task') or {})
        require(p.get('kind')=='investigation' and d.get('within_mandate') is True,'Bounded engineering proposal only')
        # This is a source-pinned proposed checkpoint, not evidence of a capability.
        p['target_commit']=facts['source_commit'];p['target_paths']=[facts['source_path']]
        p['contributors']=sorted({w}|set(p.get('contributors',[])))
        new=add(s,p,now)
        new['selection_reason']=d['selection_reason'];response={'task_id':new['id'],'status':'ready'}
    else:
        t=get(s,c.get('task_id'))
        require(role in {'reviewer','engineer'},'Librarian cannot claim or execute investigation/review')
        require((role=='reviewer')==(t['kind']=='review'),'Role/task mismatch')
        if typ=='claim':
            require(t['status']=='ready' and t['owner'] is None,'Task not ready')
            require(exactid(c.get('attempt_id')) and c['attempt_id'].startswith(w+'-')
                    and not any(c['attempt_id']==a.get('attempt_id') for x in s['tasks'] for a in x['attempts']+([x['owner']] if x['owner'] else [])),
                    'New unique public attempt identifier required')
            require(len(t['attempts'])<budget['max_attempts'],'Retry cap')
            require(not any(x['owner'] and x['owner']['worker']==w for x in s['tasks']),'Worker busy')
            count=sum(x['status']=='running' and (x['kind']=='review')==(role=='reviewer') for x in s['tasks'])
            require(count<budget['max_reviews' if role=='reviewer' else 'max_investigations'],'Admission capacity')
            if role=='reviewer':
                require(w in reviewer_candidates(registry, t['contributors'], state=s, task=t,
                                                  policy=control.get('claim_provenance')),
                        'Actual contributor conflict')
                from review_provenance import cleared_record
                adjudication=cleared_record(s,t,control.get('claim_provenance'),w,registry)
                ind=d.get('independence') or {}
                require(ind.get('checked') is True and ind.get('target_commit')==t['target_commit']
                        and isinstance(ind.get('basis'),str) and len(ind['basis'])>=20,'Exact independence assessment required')
            t['generation']+=1
            t['owner']={'worker':w,'attempt_id':c['attempt_id'],'generation':t['generation'],
                        'claimed_at':now,'progress_at':now,'expires_at':iso(dt(now)+timedelta(minutes=budget['lease_minutes']))}
            if role=='reviewer' and adjudication:
                require(ind.get('adjudication_id')==adjudication['id']
                        and ind.get('no_material_contribution') is True,
                        'Exact claim-level adjudication and personal conflict disclosure required')
                t['owner']['review_adjudication']=adjudication
            t['status']='running';response={'task_id':t['id'],'status':'running','owner':deepcopy(t['owner'])}
        elif typ in {'heartbeat','checkpoint'}:
            o=owned(t,w,c,now)
            if typ=='checkpoint':
                a=facts.get('artifact') or {}
                require(a.get('commit') and a.get('checkpoint_path'),'Verified checkpoint required')
                o.setdefault('checkpoints',[]).append(deepcopy(a));o['progress_at']=now
            o['expires_at']=iso(dt(now)+timedelta(minutes=budget['lease_minutes']))
            response={'task_id':t['id'],'status':'running','owner':deepcopy(o)}
        elif typ=='complete':
            o=owned(t,w,c,now)
            if o.get('review_adjudication'):
                from review_provenance import cleared_record
                current=cleared_record(s,t,control.get('claim_provenance'),w,registry)
                require(current==o['review_adjudication'] or
                        (facts.get('artifact') or {}).get('result',{}).get('verdict') in {'inconclusive','blocked'},
                        'Changed provenance requires non-approval or fresh assessment')
            response=finish(s,t,o,facts.get('artifact'),now)
        elif typ in {'recover','recover_complete'}:
            o=t.get('owner') or {}
            require(t['status']=='running' and o.get('attempt_id')==c.get('attempt_id')
                    and o.get('generation')==c.get('generation'),'Exact original admission required')
            require(dt(o['expires_at'])<=dt(now) and (dt(now)-dt(o['progress_at'])).total_seconds()>=budget['stalled_minutes']*60,
                    'Recovery not due; expiry is not process death')
            if typ=='recover_complete':
                if o.get('review_adjudication'):
                    from review_provenance import cleared_record
                    current=cleared_record(s,t,control.get('claim_provenance'),o['worker'],registry)
                    require(current==o['review_adjudication'] or
                            (facts.get('artifact') or {}).get('result',{}).get('verdict') in {'inconclusive','blocked'},
                            'Changed provenance requires non-approval or fresh assessment')
                response=finish(s,t,o,facts.get('artifact'),now);response['recovered_by']=w
            else:
                observation=facts.get('inventory') or {}
                require(observation.get('attempt_id')==o['attempt_id'] and observation.get('head')
                        and isinstance(observation.get('paths'),list) and not observation.get('final_result'),
                        'Pinned partial inventory required; complete result needs reconciliation')
                t['recovery'].append(deepcopy(observation))
                t['contributors']=sorted(set(t['contributors'])|{o['worker']})
                t['attempts'].append({**deepcopy(o),'disposition':'fenced','ended_at':now,'recovered_by':w})
                t['generation']+=1;t['owner']=None
                t['status']='ready' if len(t['attempts'])<budget['max_attempts'] else 'blocked'
                response={'task_id':t['id'],'status':t['status'],'saved_paths':len(observation['paths'])}
        elif typ=='late_result':
            a=facts.get('artifact') or {}
            former=next((x for x in t['attempts'] if x['attempt_id']==c.get('attempt_id') and x['worker']==w),None)
            require(former is not None,'Unknown original attempt')
            r=result_record(t,former,a,now)
            s['late_results'].append({'task_id':t['id'],'result':r,'disposition':'not canonical; needs assessment'})
            response={'task_id':t['id'],'status':'late-evidence'}
        else:raise Rejected('Unknown command type')
    s['revision']+=1;s['updated_at']=now
    r={'schema':'engineering-receipt-v1','id':c['id'],'worker':w,'status':'accepted','revision':s['revision'],
       'fingerprint':fp,'recorded_at':now,'response':response}
    s['receipts'][c['id']]=r
    s['events'].append({'id':c['id'],'worker':w,'type':typ,'task_id':c.get('task_id'),'at':now,'revision':s['revision'],
                        'source_commit':facts.get('source_commit'),'source_path':facts.get('source_path')})
    return s,r
