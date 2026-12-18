"""Claim-specific contributor adjudication. Attribution is never rewritten.
Only exact trusted-main records may relax inherited conflicts; worker payloads
cannot supply policy. Unknown or mismatched records preserve the original gate.
"""
from copy import deepcopy
import re

SHA = re.compile(r'^[0-9a-f]{40}$')
NONMATERIAL = {'ancestor-review', 'ancestor-authorship', 'error-identification',
               'administrative-synthesis', 'incidental-exposure', 'membership',
               'empty-fenced-review'}

def record_for(state, task, policy):
    if not isinstance(policy, dict) or policy.get('schema') != 'claim-provenance-v1':
        return None
    records = policy.get('records')
    if not isinstance(records, dict):
        return None
    r = records.get(task.get('id'))
    if not isinstance(r, dict) or task.get('kind') != 'review':
        return None
    if (r.get('target_commit') != task.get('target_commit')
            or r.get('target_task') != task.get('target_task')
            or not isinstance(r.get('id'), str) or not r['id']
            or not isinstance(r.get('scope'), str) or not r['scope']):
        return None
    history = r.get('historical_contributors')
    roles = r.get('relationships')
    if (not isinstance(history, list) or sorted(history) != sorted(task.get('contributors', []))
            or not isinstance(roles, list) or not all(isinstance(x, dict) for x in roles)):
        return None
    actors = [x.get('actor') for x in roles]
    if any(not isinstance(a, str) for a in actors) or sorted(actors) != sorted(history):
        return None
    for x in roles:
        if (not isinstance(x.get('evidence'), str) or not SHA.fullmatch(x['evidence'])
                or not isinstance(x.get('rationale'), str) or not x['rationale']
                or x.get('disposition') not in {'exclude','retain-exclusion','eligible-for-scoped-review'}):
            return None
    # A current source author or declared new material contributor cannot be
    # relaxed using an ancestor-only classification. New evidence fails closed.
    sources = [t for t in state.get('tasks', []) if t.get('id') == task.get('target_task')]
    if len(sources) != 1 or (sources[0].get('result') or {}).get('commit') != r['target_commit']:
        return None
    source = sources[0].get('result') or {}
    expected = history
    if 'review_only' in r:
        proof = r['review_only']
        if not isinstance(proof, dict):
            return None
        actor = proof.get('worker')
        attempt, inventory = proof.get('attempt'), proof.get('inventory')
        if not isinstance(attempt, dict) or not isinstance(inventory, dict):
            return None
        if (actor not in history or source.get('worker') == actor
                or sources[0].get('status') != 'completed'
                or task.get('attempts') != [attempt] or task.get('recovery') != [inventory]
                or attempt.get('worker') != actor or attempt.get('disposition') != 'fenced'
                or not attempt.get('checkpoints') or not inventory.get('paths')
                or inventory.get('attempt_id') != attempt.get('attempt_id')
                or inventory.get('final_result') is not False
                or any(e.get('task_id') == task['id'] for e in state.get('late_results', []))):
            return None
        expected = [w for w in history if w != actor]
    if sorted(source.get('contributors', [])) != sorted(expected):
        return None
    return r

def cleared_record(state, task, policy, worker, registry):
    r = record_for(state, task, policy)
    if not r:
        return None
    identities = {worker} | set(registry[worker].get('legacy_aliases', []))
    conflicts = identities & set(task['contributors'])
    if not conflicts:
        return None
    by_actor = {x['actor']:x for x in r['relationships']}
    src = next(t for t in state['tasks'] if t['id'] == task['target_task'])
    if (src.get('result') or {}).get('worker') in identities:
        return None
    for identity in conflicts:
        entry = by_actor[identity]
        if 'review_only' in r:
            if (identity != worker or worker != r['review_only']['worker']
                    or entry.get('relationship') != 'fenced-comparison'
                    or entry.get('disposition') != 'eligible-for-scoped-review'
                    or identities.intersection(src['result']['contributors'])):
                return None
            continue
        if (entry.get('relationship') not in NONMATERIAL
                or entry.get('disposition') != 'eligible-for-scoped-review'):
            return None
        if entry['relationship'] == 'empty-fenced-review':
            proof = entry.get('empty_attempt') or {}
            old = next((t for t in state['tasks'] if t['id']==proof.get('task_id')), None)
            if not old or old.get('kind') != 'review':
                return None
            attempts = [a for a in old.get('attempts',[]) if a.get('attempt_id')==proof.get('attempt_id')]
            inventories = [a for a in old.get('recovery',[]) if a.get('attempt_id')==proof.get('attempt_id')]
            if (len(attempts)!=1 or attempts[0].get('worker') not in identities
                    or attempts[0].get('disposition')!='fenced' or attempts[0].get('checkpoints')
                    or len(inventories)!=1 or inventories[0].get('head')!=proof.get('head')
                    or inventories[0].get('paths')!=[] or inventories[0].get('final_result') is not False):
                return None
            if any(e.get('task_id')==old['id'] and (e.get('result') or {}).get('worker') in identities
                   for e in state.get('late_results',[])):
                return None
    return {'id':r['id'],'target_commit':r['target_commit'],'scope':r['scope'],
            'relationships':[deepcopy(by_actor[i]) for i in sorted(conflicts)]}
