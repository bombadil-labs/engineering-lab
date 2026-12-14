"""Concise director projection. No private prompts or fencing credentials."""
from collections import Counter
from datetime import datetime
from engine import reviewer_candidates

def clean(x,n=250):return ' '.join(str(x or '').split()).replace('|','/').replace('<','&lt;').replace('>','&gt;')[:n]
def age(now,then):
    try:return str(max(0,int((datetime.fromisoformat(now.replace('Z','+00:00'))-datetime.fromisoformat(then.replace('Z','+00:00'))).total_seconds()/3600)))+'h'
    except (ValueError,TypeError,AttributeError):return 'unknown'

def render(s,coord,main,now,registry):
    active=[t for t in s['tasks'] if t['status']!='completed']
    reviews=[t for t in active if t['kind']=='review']
    lines=['# Engineering Lab · director briefing','',
           'Observed: '+now+' · trusted main '+main+' · canonical revision '+str(s['revision']),
           '[Source POOL](https://github.com/bombadil-labs/engineering-lab/blob/'+coord+'/ops/POOL.json)',
           '', '## Portfolio and review debt',
           '| Task | Status / age | Ambition / next checkpoint |','|---|---|---|']
    for t in active[:24]:
        lines.append('| '+clean(t['id'])+' | '+t['status']+' / '+age(now,t['created_at'])+' | '+clean(t['ambition'])+' — '+clean(t['scope'])+' |')
    ready = [t for t in reviews if t['status'] == 'ready']
    if ready:
        lines += ['', '## Review routing',
                  'Contributor screen only. Check both queues, holds and actual independence before claiming.']
        for t in ready:
            candidates = reviewer_candidates(registry, t['contributors'])
            routing = ', '.join(candidates) if candidates else (
                '**No standing candidate** — director referral for independent review. '
                'Preserve exclusions and continue unrelated work.')
            target = 'https://github.com/bombadil-labs/engineering-lab/commit/' + t['target_commit']
            lines.append('- [' + clean(t['id']) + '](' + target + ') — ' + routing)
    lines+=['','## Recent evidence, decisions and negative results']
    for t in sorted((t for t in s['tasks'] if t['result']),key=lambda t:t['result']['at'],reverse=True)[:10]:
        r=t['result'];lines.append('- '+clean(t['id'])+': '+clean(r['summary'])+'; '+clean(r.get('verdict') or r['outcome'])+'; limits: '+clean(r['limitations'])+'; [report](https://github.com/bombadil-labs/engineering-lab/blob/'+r['commit']+'/'+r['report_path']+').')
    lines+=['','## Operations and decisions','Review debt: '+str(len(reviews))+'; late evidence: '+str(len(s['late_results']))+'.',
            'Accepted command counts: '+str(dict(Counter(e['type'] for e in s['events'])))+'.',
            'Rejected commands: '+str(sum(r['status']=='rejected' for r in s['receipts'].values()))+'.',
            'Completed investigation categories: '+str(dict(Counter(t['category'] for t in s['tasks'] if t['kind']=='investigation' and t['result'])))+' (targets 50/30/20; not a quota).',
            'Scheduler wakes, idle time and actual compute/cost require separately observed scheduler evidence; not inferred from receipts.',
            'Blocked tasks need the exact recovery/obstacle condition; no automatic reopening of stopped science.',
            '[Capability index](CAPABILITIES.json) · [Exchange protocol](https://github.com/bombadil-labs/engineering-lab/blob/main/exchange/README.md) · [Research Lab director](https://github.com/bombadil-labs/research-lab/blob/main/ops/DIRECTOR.md).']
    return '\n'.join(lines)+'\n'
