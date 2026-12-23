"""Chromium WebAudio test; simulates read-only media volume, not actual iOS."""
import math,wave,io,struct,subprocess,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
out=io.BytesIO()
with wave.open(out,'wb') as wav:
    wav.setparams((1,2,16000,0,'NONE',''))
    wav.writeframes(b''.join(struct.pack('<h',int(1000*math.sin(2*math.pi*i*330/16000))) for i in range(96000)))
server=subprocess.Popen([str(ROOT/'node_modules/.bin/vite'),'--host','127.0.0.1','--port','3497','--strictPort'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
        p=browser.new_page(); p.set_default_timeout(12000)
        errors=[]; p.on('pageerror',lambda e: errors.append(str(e)))
        p.add_init_script("""window.clips=[];window.gains=[];const Orig=window.Audio;
window.Audio=class extends Orig{constructor(url){super(url);clips.push(this)}};
Object.defineProperty(HTMLMediaElement.prototype,'volume',{get(){return 1},set(){throw new Error('read-only media volume')}});
const original=AudioContext.prototype.createMediaElementSource;
AudioContext.prototype.createMediaElementSource=function(a){const s=original.call(this,a);const connect=s.connect.bind(s);s.connect=function(g,...rest){gains.push(g);return connect(g,...rest)};return s;};
""")
        p.route('**/api/v1/invite/media/test.wav',lambda r:r.fulfill(body=out.getvalue(),content_type='audio/wav'))
        for _ in range(30):
            try: p.goto('http://127.0.0.1:3497/tests/e2e/audio-smoke.html');break
            except Exception: time.sleep(.2)
        for label in ('Builtin','Uploaded'):
            p.get_by_role('button',name=label).click()
            p.wait_for_function('clips.length && clips.at(-1).currentTime>1.5 && gains.at(-1)?.gain.value>.65')
            assert p.evaluate('clips.at(-1).volume')==1
            p.get_by_role('button',name='Pause').click();p.wait_for_function('clips.at(-1).paused')
            p.get_by_role('button',name='Resume').click();p.wait_for_function('!clips.at(-1).paused')
            p.get_by_role('button',name='Stop').click();p.wait_for_function('clips.at(-1).paused && !clips.at(-1).getAttribute("src")')
            print('[PASS]',label,'playback, gain fade, offset, pause/resume, cleanup',flush=True)
        assert not errors,errors
        assert p.evaluate('audioTestErrors')==[]
        browser.close()
finally:
    server.terminate();server.wait(timeout=10)
