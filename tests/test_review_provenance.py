import unittest
from copy import deepcopy
from test_gateway import T,SHA,C,packet,cmd,facts
from engine import bootstrap,apply,Rejected,reviewer_candidates
from director import render
import json
from pathlib import Path

class ExactClaimProvenance(unittest.TestCase):
 def setUp(self):
  config=json.loads((Path(__file__).resolve().parents[1]/'ops/CONTROL.json').read_text())
  self.c=deepcopy(C);self.c['workers']=config['workers'];self.c['claim_provenance']=config['claim_provenance']
  self.record=config['claim_provenance']['records']['review:POLIS-two-edit-information']
  self.tid='review:POLIS-two-edit-information'
  p=packet(self.tid,'review',self.record['historical_contributors'])
  p.update(target_commit=self.record['target_commit'],target_task=self.record['target_task'])
  src=packet(self.record['target_task'])
  old=packet('review:POLIS-one-edit-recourse','review')
  self.s=bootstrap([p,src,old],SHA,T,[])
  self.s['tasks'][1].update(status='completed',result={'commit':self.record['target_commit'],'worker':'E1','contributors':self.record['historical_contributors']})
  proof=next(x['empty_attempt'] for x in self.record['relationships'] if x['actor']=='V1')
  self.s['tasks'][2].update(status='completed',attempts=[{'worker':'V1','attempt_id':proof['attempt_id'],'disposition':'fenced'}],recovery=[{'attempt_id':proof['attempt_id'],'head':proof['head'],'paths':[],'final_result':False}])
 def candidates(self,s=None):
  s=s or self.s
  return reviewer_candidates(self.c['workers'],s['tasks'][0]['contributors'],state=s,task=s['tasks'][0],policy=self.c['claim_provenance'])
 def claim(self,w,s=None,**extra):
  s=s or self.s
  ind={'checked':True,'target_commit':self.record['target_commit'],'basis':'Checked actual source and own context; no material contribution.','adjudication_id':self.record['id'],'no_material_contribution':True}
  ind.update(extra)
  return cmd(s,w,tid=self.tid,data={'independence':ind})
 def test_polis_exact_candidate_and_attribution(self):
  self.assertEqual(self.candidates(),['V1','V3'])
  c=self.claim('V1')
  out,r=apply(self.s,c,'V1',self.c,T,facts('V1'))
  self.assertEqual(r['status'],'accepted')
  self.assertEqual(out['tasks'][0]['contributors'],self.s['tasks'][0]['contributors'])
  self.assertEqual(out['tasks'][0]['owner']['review_adjudication']['id'],self.record['id'])
  with self.assertRaises(Rejected):apply(self.s,self.claim('V2'),'V2',self.c,T,facts('V2'))
  with self.assertRaises(Rejected):apply(self.s,self.claim('V1',no_material_contribution=False),'V1',self.c,T,facts('V1'))
  self.assertEqual(apply(out,c,'V1',self.c,T,facts('V1'))[0],out)
 def test_changes_fail_closed(self):
  for change in ('target','contributors','late','nonempty','selfauthor','checkpoint'):
   s=deepcopy(self.s)
   if change=='target':s['tasks'][0]['target_commit']='b'*40
   if change=='contributors':s['tasks'][0]['contributors'].append('additional')
   if change=='late':s['late_results'].append({'task_id':'review:POLIS-one-edit-recourse','result':{'worker':'V1'}})
   if change=='nonempty':s['tasks'][2]['recovery'][0]['paths']=['draft']
   if change=='checkpoint':s['tasks'][2]['attempts'][0]['checkpoints']=[{'path':'draft'}]
   if change=='selfauthor':s['tasks'][1]['result']['worker']='V1'
   self.assertNotIn('V1',self.candidates(s),change)
 def test_babel_retains_exclusions(self):
  r=self.c['claim_provenance']['records']['review:TRANSFER-BABEL-unknown-gap']
  p=packet('review:TRANSFER-BABEL-unknown-gap','review',r['historical_contributors'])
  p.update(target_commit=r['target_commit'],target_task=r['target_task'])
  src=packet(r['target_task'])
  s=bootstrap([p,src],SHA,T,[])
  s['tasks'][1].update(status='completed',result={'commit':r['target_commit'],'worker':'E1','contributors':r['historical_contributors']})
  self.assertEqual(reviewer_candidates(self.c['workers'],p['contributors'],state=s,task=s['tasks'][0],policy=self.c['claim_provenance']),[])
 def test_completion_scope_and_late_conflict(self):
  out,_=apply(self.s,self.claim('V1'),'V1',self.c,T,facts('V1'))
  body={'task_id':self.tid,'attempt_id':'V1-attempt','worker':'V1','target_commit':self.record['target_commit'],'contributors':['V1'],'summary':'Scoped reproduction','limitations':'Not an ancestor review','outcome':'reproduced','verdict':'upheld','reviewed_target_commit':self.record['target_commit'],'independence':'independent-reconstruction','adjudication_id':self.record['id'],'independence_scope':self.record['scope']}
  a={'commit':'b'*40,'report_path':'report','result_path':'result','result':body}
  c=cmd(out,'V1','complete',tid=self.tid,cid='finish',generation=1)
  wrong=deepcopy(a);wrong['result']['independence_scope']='too broad'
  with self.assertRaises(Rejected):apply(out,c,'V1',self.c,T,facts('V1',artifact=wrong))
  changed=deepcopy(out);changed['late_results'].append({'task_id':'review:POLIS-one-edit-recourse','result':{'worker':'V1'}})
  with self.assertRaises(Rejected):apply(changed,c,'V1',self.c,T,facts('V1',artifact=a))
  final,_=apply(out,c,'V1',self.c,T,facts('V1',artifact=a))
  self.assertEqual(final['tasks'][0]['result']['review_adjudication']['id'],self.record['id'])
  self.assertEqual(final['tasks'][0]['contributors'],self.record['historical_contributors'])

 def test_one_review_only_resumption(self):
  self.check_resumption('review:REED-magnitude-width-frontier','E3')

 def test_glass_review_only_resumption(self):
  self.check_resumption('review:GLASS-structural-image-certificate','E2')

 def check_resumption(self,tid,author):
  self.tid=tid
  r=self.record=self.c['claim_provenance']['records'][self.tid]
  proof=r['review_only']
  p=packet(self.tid,'review',r['historical_contributors'])
  p.update(target_commit=r['target_commit'],target_task=r['target_task'])
  self.s=bootstrap([p,packet(r['target_task'])],SHA,T,[])
  t,source=self.s['tasks']
  t.update(attempts=[deepcopy(proof['attempt'])],recovery=[deepcopy(proof['inventory'])],generation=1)
  source.update(status='completed',result={'commit':r['target_commit'],'worker':author,
    'contributors':[w for w in r['historical_contributors'] if w!='V1']})
  self.assertEqual(self.candidates(),['V1'])
  after,receipt=apply(self.s,self.claim('V1'),'V1',self.c,T,facts('V1'))
  self.assertEqual(receipt['status'],'accepted')
  self.assertEqual(after['tasks'][0]['owner']['generation'],2)
  self.assertEqual(after['tasks'][0]['attempts'],t['attempts'])
  with self.assertRaises(Rejected):
   apply(self.s,self.claim('V1',no_material_contribution=False),'V1',self.c,T,facts('V1'))
  for change in ('late','contribution','checkpoint','inventory','retry','result','pin'):
   s=deepcopy(self.s)
   task,src=s['tasks']
   if change=='late':s['late_results'].append({'task_id':self.tid})
   if change=='contribution':src['result']['contributors'].append('V1')
   if change=='checkpoint':task['attempts'][0]['checkpoints']=[]
   if change=='inventory':task['recovery'][0]['paths']=[]
   if change=='retry':task['attempts'].append({})
   if change=='result':task['recovery'][0]['final_result']=True
   if change=='pin':task['target_commit']='f'*40
   self.assertEqual(self.candidates(s),[],change)
