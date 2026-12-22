from pathlib import Path
import hashlib
source=Path(__file__).with_name('g2.py').read_bytes()
assert hashlib.sha256(source).hexdigest()=='5bfaf4e8b17efcd76c9db9467f8167f354755492339932981cfd695af0d42229'
s=source.decode('utf-8')
s=s.replace('total+n>70000','total+n>30000')
a=s.index("alpha='A")
b=s.index(" # Long fixtures",a)
s=s[:a]+"status='complete'\ntry:\n"+s[b:]
exec(compile(s,'g2-long-only','exec'))
