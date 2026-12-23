"""Generate original, multivoice instrumental arrangements (no third-party samples).
Requires numpy and ffmpeg. Output is synthesized original project audio, without external recordings.
"""
from pathlib import Path
import numpy as np
import subprocess
import wave
import tempfile

SR=32000
ROOT=Path(__file__).resolve().parents[1]/'src/assets/music'
ROOT.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(57)
def make(name,bpm,style,root):
    beat=60/bpm
    # 32 measures, two distinct phrases and a cadential return.
    meter=3 if style=='waltz' else 4
    length=32*meter*beat+3
    mix=np.zeros((int(length*SR),2))
    chords=[(0,4,7),(9,12,16),(5,9,12),(7,11,14),(0,4,7),(4,7,11),(5,9,12),(7,11,14)]
    if style=='lute': chords=[(0,3,7),(8,12,15),(5,8,12),(7,11,14),(0,3,7),(3,7,10),(5,8,12),(7,11,14)]
    def note(midi,at,dur,vol,voice,pan):
        t=np.arange(int(dur*SR))/SR
        f=440*2**((midi-69)/12)
        phase=2*np.pi*f*t
        if voice=='strings':
            v=sum(np.sin(phase*h+.2*np.sin(t*2*np.pi*5.1))*a for h,a in [(1,1),(2,.34),(3,.23),(4,.1),(5,.07)])
            env=np.minimum(t/.19,1)*np.minimum((dur-t)/.32,1)
        else:
            v=sum(np.sin(phase*h*(1+0.00015*h*h))*a*np.exp(-t*(.9+.3*h)) for h,a in [(1,1),(2,.45),(3,.2),(4,.12),(6,.06)])
            env=np.minimum(t/.009,1)*np.minimum((dur-t)/.12,1)
        v=v*env*vol/2
        k=int(at*SR); n=min(len(v),len(mix)-k)
        if n>0:mix[k:k+n,0]+=v[:n]*np.sqrt((1-pan)/2);mix[k:k+n,1]+=v[:n]*np.sqrt((1+pan)/2)
    melody=[0,1,2,1,2,0,1,2, 1,2,1,0,2,1,0,1]
    for bar in range(32):
        chord=chords[bar%8]; start=bar*meter*beat
        section=bar//8
        if bar==31:chord=chords[0]
        if style=='strings':
            for j,n in enumerate(chord):
                note(root+n-12,start,meter*beat+.25,.085,'strings',(j-1)*.52)
        else:
            note(root+chord[0]-12,start,beat*2.7,.15,'pluck',-.3)
            for i in range(1,meter*2):
                j=(i+section)%3
                note(root+chord[j],start+i*beat/2,beat*1.8,.075,'pluck',.35 if i%2 else -.15)
        for i in range(meter):
            j=melody[(bar*3+i+section*3)%len(melody)]
            if (bar+i)%7==0:continue
            n=chord[j]+(12 if section in (1,2) else 0)
            note(root+n,start+i*beat,beat*(1.45 if style=='strings' else 1.8),.16 if style!='strings' else .11,'strings' if style=='strings' else 'pluck',.12)
    # Small stereo room reflections and smooth ending.
    dry=mix.copy()
    for seconds,gain in [(.071,.13),(.137,.11),(.233,.075),(.331,.04)]:
        k=int(seconds*SR);mix[k:]+=dry[:-k,::-1]*gain
    mix[-int(SR*2):]*=np.linspace(1,0,int(SR*2))[:,None]
    mix*=.85/max(np.max(np.abs(mix)),1e-6)
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name,'wb') as w:
            w.setparams((2,2,SR,0,'NONE',''));w.writeframes((mix*32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',tmp.name,'-codec:a','libmp3lame','-b:a','96k',str(ROOT/(name+'.mp3'))],check=True)
    print(name,round(length,2))
for args in [('dawn',76,'lute',62),('ivory',64,'piano',60),('garden',72,'strings',62),('waltz',83,'waltz',57)]:make(*args)
