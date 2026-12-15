import unittest
from copy import deepcopy
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'ops'))
from engine import bootstrap,apply,Rejected

T='2026-12-14T09:00:00Z'
SHA='a'*40
C={'enabled':True,'workers':{'E1':{'role':'engineer','lane':'ops/commands-e1','legacy_aliases':[]},
 'E2':{'role':'engineer','lane':'ops/commands-e2','legacy_aliases':[]},
 'V1':{'role':'reviewer','lane':'ops/commands-v1','legacy_aliases':['old-V']},
 'V2':{'role':'reviewer','lane':'ops/commands-v2','legacy_aliases':[]}},
 'budgets':{'max_investigations':2,'max_reviews':3,'lease_minutes':90,'stalled_minutes':180,
            'max_attempts':3,'max_active_investigations':5}}
def packet(id='job',kind='investigation',contributors=None):
 return {'id':id,'kind':kind,'program':'test','ambition':'Build a useful capacity','scope':'Bounded test',
 'success':'Decisive evidence','stop':'Counterexample or limitation','target_commit':SHA,'target_paths':['test.md'],
 'contributors':contributors or [],'category':'continuation'}
def cmd(s,w,kind='claim',tid='job',cid='one',**kw):
 return {'schema':'engineering-command-v1','id':w+'-'+cid,'type':kind,'expected_revision':s['revision'],
         'task_id':tid,'attempt_id':w+'-attempt','data':{},**kw}
def facts(w,**kw):return {'lane':C['workers'][w]['lane'],'source_commit':SHA,'source_path':'ops/commands/x.json',**kw}

class Gateway(unittest.TestCase):
 def test_independent_review_and_atomic_handoff(self):
  s=bootstrap([packet()],SHA,T,[])
  c=cmd(s,'E1');out,r=apply(s,c,'E1',C,T,facts('E1'))
  self.assertEqual(r['status'],'accepted')
  self.assertEqual(apply(out,c,'E1',C,T,facts('E1'))[0],out)
  with self.assertRaises(Rejected):apply(out,cmd(out,'E2'),'E2',C,T,facts('E2'))
  rbody={'worker':'E1','attempt_id':'E1-attempt','task_id':'job','target_commit':SHA,
      'contributors':['E1'],'summary':'A scoped result','limitations':'Finite','outcome':'candidate'}
  a={'commit':'b'*40,'report_path':'report','result_path':'result','result':rbody}
  c=cmd(out,'E1','complete',cid='finish',generation=1)
  out,_=apply(out,c,'E1',C,T,facts('E1',artifact=a))
  self.assertEqual(out['tasks'][-1]['kind'],'review')
  c=cmd(out,'V1',tid='review:job',cid='review');c['data']={'independence':{'checked':True,'target_commit':'b'*40,'basis':'Checked exact original author and design.'}}
  reviewed,_=apply(out,c,'V1',C,T,facts('V1'))
  self.assertEqual(reviewed['tasks'][-1]['owner']['worker'],'V1')
  with self.assertRaises(Rejected):apply(reviewed,cmd(reviewed,'V2',tid='review:job'),'V2',C,T,facts('V2'))
 def test_role_conflict_and_pause(self):
  s=bootstrap([packet('review','review',['old-V'])],SHA,T,[])
  for w in ('E1','V1'):
   c=cmd(s,w,tid='review');c['data']={'independence':{'checked':True,'target_commit':SHA,'basis':'Checked exact original author and design.'}}
   with self.assertRaises(Rejected):apply(s,c,w,C,T,facts(w))
  c=cmd(s,'V2',tid='review');c['data']={'independence':{'checked':True,'target_commit':SHA,'basis':'Checked exact original author and design.'}}
  with self.assertRaises(Rejected):apply(s,c,'V2',{**C,'enabled':False},T,facts('V2'))
  self.assertEqual(apply(s,c,'V2',C,T,facts('V2'))[1]['status'],'accepted')
 def test_recovery_and_stale_result(self):
  s=bootstrap([packet()],SHA,T,[]);s,_=apply(s,cmd(s,'E1'),'E1',C,T,facts('E1'))
  c=cmd(s,'E2','recover',generation=1,cid='recover');c['attempt_id']='E1-attempt'
  inventory={'attempt_id':'E1-attempt','head':SHA,'paths':[{'path':'report','sha':SHA}],'final_result':False}
  with self.assertRaises(Rejected):apply(s,c,'E2',C,T,facts('E2',inventory=inventory))
  r,_=apply(s,c,'E2',C,'2026-12-14T12:01:00Z',facts('E2',inventory=inventory))
  self.assertEqual(r['tasks'][0]['status'],'ready')
  self.assertEqual(r['tasks'][0]['contributors'],['E1'])
  with self.assertRaises(Rejected):apply(r,cmd(r,'E1','complete',cid='late',generation=1),'E1',C,'2026-12-14T12:02:00Z',facts('E1'))

class ReviewRouting(unittest.TestCase):
    def test_alias_and_full_pool_exclusion(self):
        from director import render
        s = bootstrap([packet('first', 'review', ['old-V']),
                       packet('second', 'review', ['old-V', 'V2'])], SHA, T, [])
        before = deepcopy(s)
        report = render(s, SHA, SHA, T, C['workers'])
        self.assertIn('[first](https://github.com/bombadil-labs/engineering-lab/commit/' + SHA + ') — V2', report)
        self.assertEqual(report.count('No standing candidate'), 1)
        self.assertEqual(s, before)
        for w in ('V1', 'V2'):
            with self.assertRaisesRegex(Rejected, 'Actual contributor conflict'):
                apply(s, cmd(s, w, tid='second'), w, C, T, facts(w))

    def test_running_review_is_not_routed_again(self):
        from director import render
        s = bootstrap([packet(kind='review')], SHA, T, [])
        claim = cmd(s, 'V1', data={'independence': {
            'checked': True, 'target_commit': SHA, 'basis': 'Checked the original author list.'}})
        running, _ = apply(s, claim, 'V1', C, T, facts('V1'))
        self.assertNotIn('Review routing', render(running, SHA, SHA, T, C['workers']))

class SynthesisCorrection(unittest.TestCase):
    def test_exact_owner_checkpoint_only(self):
        from host import artifact
        from unittest.mock import Mock
        api = Mock()
        api.read.return_value = b'report'
        original = {'next_task': {'ambition': 'new wording', 'scope': 'fixed'}}
        correction = {'original_artifact': SHA, 'corrected_result':
                      {'next_task': {'ambition': 'original', 'scope': 'fixed'}}}
        api.js.side_effect = lambda pin, path: correction if path.endswith('CORRECTION.json') else original
        pin = 'b'*40
        path = 'ops/runs/job/E1-attempt/REJECTED-COMPLETION-CORRECTION.json'
        owner = dict(worker='E1', attempt_id='E1-attempt', checkpoints=[dict(commit=pin, checkpoint_path=path)])
        state = dict(tasks=[dict(id='job', kind='synthesis', owner=owner, ambition='original')])
        control = dict(C, synthesis_corrections={'E1-attempt':dict(original=SHA, checkpoint=pin)})
        command = dict(type='recover_complete', task_id='job', data=dict(artifact=dict(commit=pin, use_correction=True)))
        out = artifact(api,state,command,control,'E1')
        self.assertEqual(out['result_path'], path)
        self.assertEqual(out['result'], correction['corrected_result'])
        for config, actor in [(C,'E1'), (control,'E2')]:
            with self.assertRaises(Rejected):
                artifact(api,state,command,config,actor)
        correction['corrected_result']['next_task']['scope'] = 'expanded'
        with self.assertRaises(Rejected):
            artifact(api,state,command,control,'E1')

class CheckpointPaths(unittest.TestCase):
    def test_path_compatibility_and_conflicts(self):
        from host import artifact
        from unittest.mock import Mock
        api = Mock()
        api.read.return_value = b'checkpoint'
        state = {'tasks': [{'id': 'job', 'owner': {'worker': 'E1', 'attempt_id': 'E1-a'}}]}
        path = 'ops/runs/job/E1-a/RECONSTRUCTION.md'
        expected = {'commit': SHA, 'checkpoint_path': path}
        for data in ({'artifact': expected}, {'artifact': {'commit': SHA}, 'checkpoint_path': path},
                     {'artifact': expected, 'checkpoint_path': path}):
            before = deepcopy(data)
            result = artifact(api, state, cmd({'revision': 1}, 'E1', 'checkpoint', data=data), C, 'E1')
            self.assertEqual(result, expected)
            self.assertEqual(data, before)
        for data in ({'artifact': expected, 'checkpoint_path': path+'2'},
                     {'artifact': {'commit': SHA}, 'checkpoint_path': 'ops/runs/job/E2-a/file'},
                     {'artifact': {'commit': SHA}}):
            with self.assertRaises(Rejected):
                artifact(api, state, cmd({'revision':1}, 'E1', 'checkpoint', data=data), C, 'E1')
        api.read.return_value = None
        with self.assertRaises(Rejected):
            artifact(api, state, cmd({'revision':1}, 'E1', 'checkpoint',
                                     data={'artifact': {'commit': SHA}, 'checkpoint_path':path}), C, 'E1')
