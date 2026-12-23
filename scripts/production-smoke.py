"""Start the actual built Node app locally with an intentionally absent database.
No real Firebase, payment, production data, Docker or remote services are used."""
from pathlib import Path
import json, os, re, socket, subprocess, tempfile, time
from urllib.request import urlopen
from urllib.error import HTTPError, URLError
ROOT=Path(__file__).resolve().parents[1]
def request(port,path):
    try:
        response=urlopen(f"http://127.0.0.1:{port}{path}",timeout=8)
    except HTTPError as exc:
        response=exc
    with response:
        return response.status, response.headers, response.read()
def require(condition, title):
    if not condition: raise AssertionError(title)
    print("[PASS]",title,flush=True)
assert (ROOT/'dist/index.html').is_file(), "run npm run build first"
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
with tempfile.TemporaryDirectory() as tmp:
    env={**os.environ,'NODE_ENV':'production','PORT':str(port),'SQL_HOST':tmp,
         'SQL_DB_NAME':'smoke','SQL_USER':'smoke','SQL_PASSWORD':'smoke',
         'PAYMENT_GATEWAY_PROVIDER':'mock','PAYMENT_SANDBOX_MODE':'true','TRUST_PROXY_HOPS':'0'}
    # Ensure a host environment cannot redirect the smoke test to actual credentials.
    env.pop('GOOGLE_APPLICATION_CREDENTIALS',None)
    with open(Path(tmp)/'server.log','w+') as log:
        p=subprocess.Popen(['node','--import','tsx','server.ts'],cwd=ROOT,env=env,stdout=log,stderr=log)
        try:
            for i in range(80):
                if p.poll() is not None: raise RuntimeError('server exited')
                try:
                    if request(port,'/api/v1/health')[0]==200: break
                except (URLError,ConnectionError,TimeoutError): pass
                time.sleep(.25)
            else: raise RuntimeError('startup timeout')
            code,h,body=request(port,'/')
            require(code==200 and b'<html' in body and 'ایوان' not in body.decode() and 'no-cache' in h.get('Cache-Control',''),'actual production frontend and neutral title')
            asset=re.search(rb'src="(/assets/[^"]+\.js)"',body).group(1).decode()
            code,h,body=request(port,asset)
            require(code==200 and 'javascript' in h.get('Content-Type','') and 'immutable' in h.get('Cache-Control',''),'hashed frontend asset and immutable cache')
            code,h,body=request(port,'/assets/__missing_smoke__.js')
            require(code==404 and b'<html' not in body,'missing JS does not return SPA HTML')
            code,h,body=request(port,'/i/local-smoke')
            require(code==200 and b'<html' in body and 'no-cache' in h.get('Cache-Control',''),'deep link SPA route')
            code,h,body=request(port,'/api/v1/does-not-exist')
            require(code==404 and 'application/json' in h.get('Content-Type',''),'unknown API JSON 404')
            code,h,body=request(port,'/api/v1/invite/my-cards')
            require(code==401,'unauthenticated private endpoint rejected')
            code,h,body=request(port,'/api/v1/ready')
            require(code==503 and json.loads(body)=={'success':False,'data':{'database':'unavailable'}},'real PG connection failure reports 503')
            p.terminate()
            require(p.wait(timeout=12)==0,'SIGTERM clean shutdown')
        except BaseException:
            log.seek(0); print(log.read()); raise
        finally:
            if p.poll() is None:
                p.kill(); p.wait()
