# Reservation 04: E3 original generation 1; canonical r804 434d445b34396cf29b77cec5904835af0458ea67.
# Prior checkpoint r803 accepted; command blob 6e5f6351ba231d527ef5f1c000f7b2cf2c0254d4.
# Precharge 40000 logical operations before execution, cumulative 220000/300000,
# cursor 4 reserved, 80000 remaining even if output lost. Six bounded transactions,
# 64-byte versions; localhost only, no external origin. Count requests, payload,
# header field bytes, retained bytes, oracle checks and conservative ledger overhead.
# Standard library internals and wire framing not counted as logical proxy; no latency claim.
import http.server, http.client, threading, json
version = 0
def tag(v): return '"v%d"' % v
def origin(v):
    b = bytearray()
    x = 109*v
    for _ in range(64):
        b.append(x)
        x = (x+3)%256
    return bytes(b)
class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def do_HEAD(self): self.serve(True)
    def do_GET(self): self.serve(False)
    def serve(self, head):
        data = origin(version)
        partial = not head and self.headers.get("Range") == "bytes=16-31" and self.headers.get("If-Range") == tag(version)
        seed = not head and self.headers.get("Range") == "bytes=0-15" and self.headers.get("If-Range") is None
        lo, hi = (16,31) if partial else ((0,15) if seed else (0,63))
        body = data[lo:hi+1]
        self.send_response(206 if partial or seed else 200)
        self.send_header("ETag", tag(version))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(len(body)))
        if partial or seed: self.send_header("Content-Range", f"bytes {lo}-{hi}/64")
        self.end_headers()
        if not head: self.wfile.write(body)
rows=[]
def query(name,method,headers,v,status,lo,hi):
    c=http.client.HTTPConnection("127.0.0.1",server.server_port,timeout=3)
    try:
        c.request(method,"/fixture",headers=headers)
        r=c.getresponse()
        body=r.read(65)
        fields=r.getheaders()
        h=dict(fields)
        expected=b"" if method=="HEAD" else bytes((3*i+109*v)%256 for i in range(lo,hi+1))
        want_range=f"bytes {lo}-{hi}/64" if status==206 else None
        ok=(r.status==status and h.get("ETag")==tag(v) and h.get("Content-Range")==want_range and h.get("Content-Length")==str(hi-lo+1) and body==expected)
        rows.append(dict(name=name,method=method,request_headers=headers,status=r.status,response_headers=fields,body_hex=body.hex(),expected_hex=expected.hex(),exact=ok,payload=len(body),response_field_bytes=sum(len(k.encode("ascii"))+len(val.encode("ascii"))+4 for k,val in fields)))
        if not ok: raise AssertionError(name)
        return body
    finally: c.close()
server=http.server.HTTPServer(("127.0.0.1",0),Handler)
thread=threading.Thread(target=server.serve_forever,daemon=True)
thread.start()
try:
    query("head-v0","HEAD",{},0,200,0,63)
    seed=query("seed-v0","GET",{"Range":"bytes=0-15"},0,206,0,15)
    match=query("match-v0","GET",{"Range":"bytes=16-31","If-Range":tag(0)},0,206,16,31)
    assert seed+match==bytes((3*i)%256 for i in range(32))
    version=1
    full=query("mismatch-v0-to-v1","GET",{"Range":"bytes=16-31","If-Range":tag(0)},1,200,0,63)
    assert seed+full[16:32]!=full[:32]
    query("head-v1","HEAD",{},1,200,0,63)
    query("match-v1","GET",{"Range":"bytes=16-31","If-Range":tag(1)},1,206,16,31)
finally:
    server.shutdown()
    server.server_close()
    thread.join(3)
proxy=4096+6*128+sum(4*r["payload"]+2*r["response_field_bytes"] for r in rows)
assert proxy<40000
print(json.dumps(dict(rows=rows,requests=len(rows),payload=sum(r["payload"] for r in rows),response_field_bytes=sum(r["response_field_bytes"] for r in rows),peak_retained_demo_bytes=112,proxy=proxy,charged=40000,cumulative_charged=220000,remaining=80000,cursor=5,scope="synthetic loopback fixture; response field bytes exclude status line, terminal CRLF, request headers and transport framing"),indent=2))
