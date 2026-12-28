"""Normalize the original bundled Hindi recordings offline, without replacing dialogue."""
import json,base64,subprocess,math,statistics
from pathlib import Path
from array import array
from concurrent.futures import ThreadPoolExecutor
p=Path(__file__).resolve().parents[1]/'assets/voices.js'
s=p.read_text(); start=s.index('{'); clips=json.JSONDecoder().raw_decode(s[start:])[0]
def decode(data):
    r=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ac','1','-ar','24000','-f','f32le','pipe:1'],input=data,capture_output=True,check=True)
    a=array('f');a.frombytes(r.stdout);return a
def level(a):
    blocks=[sum(v*v for v in a[i:i+480])/480 for i in range(0,len(a)-479,480)]
    gate=max(1e-7,max(blocks)*.018)
    vals=[b for b in blocks if b>gate]
    return 10*math.log10(max(1e-9,statistics.mean(vals)))
def process(item):
    key,c=item
    data=base64.b64decode(c['src'].split(',')[1]); pcm=decode(data); before=level(pcm)
    # Target active speech RMS -20 dBFS, mild peak limiting preserving speech dynamics.
    factor=10**((-20-before)/20)
    for i,v in enumerate(pcm):
        v*=factor
        if abs(v)>.70:v=math.copysign(.70+.19*math.tanh((abs(v)-.70)/.19),v)
        pcm[i]=v
    out=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','48k','-f','mp3','pipe:1'],input=pcm.tobytes(),capture_output=True,check=True).stdout
    after=level(decode(out)); c['src']='data:audio/mpeg;base64,'+base64.b64encode(out).decode()
    return key,c,before,after
with ThreadPoolExecutor(max_workers=4) as pool: results=list(pool.map(process,clips.items()))
p.write_text('// Original Hindi voices, offline active-speech loudness normalized.\nconst streetClips='+json.dumps({k:c for k,c,_,_ in results},ensure_ascii=False,separators=(',',':'))+';\n')
print('Clips:',len(results),'before RMS range',min(v[2] for v in results),max(v[2] for v in results),'after RMS range',min(v[3] for v in results),max(v[3] for v in results)); print('Player avg',statistics.mean(v[3] for v in results if v[0].startswith('p_')),'NPC avg',statistics.mean(v[3] for v in results if not v[0].startswith('p_')))
