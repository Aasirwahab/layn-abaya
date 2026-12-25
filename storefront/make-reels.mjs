// Render the five campaigns from the original, three-panel source sheets.
// Run with the source folder and ffmpeg executable as arguments.
import {readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
const [folder,ff='ffmpeg']=process.argv.slice(2)
const sheets=['37049dc4','434136eb','dc1560e1','309c5f8d','34494979']
const tracks=[
 [0,7,8,12,11,8,7,3,0,7,12,15,14,12,8,7],
 [0,4,7,11,14,11,7,4,2,7,9,14,11,9,7,2],
 [0,3,7,10,12,15,10,7,-2,2,5,9,12,9,5,2],
 [0,7,12,14,16,14,12,7,5,9,12,16,19,16,12,9],
 [0,4,9,12,16,14,9,4,5,9,12,17,16,12,9,5]
]
const rate=44100,seconds=9
function score(i){
 const samples=new Float32Array(rate*seconds)
 function note(start,midi,volume,decay){
  const freq=440*2**((midi-69)/12)
  for(let k=Math.round(start*rate);k<samples.length;k++){
   const t=k/rate-start
   const a=2*Math.PI*freq*t
   samples[k]+=volume*Math.min(1,t*85)*Math.exp(-decay*t)*
    (Math.sin(a)+.32*Math.sin(2.002*a)+.18*Math.sin(3*a)*Math.exp(-4*t)+.08*Math.sin(5*a))
  }
 }
 const base=[50,53,48,55,52][i]
 tracks[i].forEach((pitch,j)=>{
  const time=.08+j*seconds/16
  if(j%4===0){note(time,base+pitch-12,.115,1.02);note(time+.045,base+pitch-5,.058,1.1)}
  note(time,base+pitch+12,.112,3.4)
  note(time+.31,base+pitch+12,.025,3.9)
 })
 for(let k=0;k<samples.length;k++)samples[k]*=Math.min(1,(samples.length-k)/26000)
 writeFileSync('proof/reel-score.f32',samples)
}
mkdirSync('public/reels',{recursive:true})
for(const [i,prefix] of sheets.entries()){
 const input=join(folder,readdirSync(folder).find(f=>f.startsWith('exec-'+prefix)))
 const run=(...args)=>execFileSync(ff,['-hide_banner','-loglevel','error','-y','-i',input,...args],{stdio:'inherit'})
 const out='public/reels/'+i
 score(i)
 const crop=j=>'crop=iw/3-12:ih:iw*'+j+'/3+6:0,scale=540:960:force_original_aspect_ratio=increase,crop=540:960,setsar=1'
 run('-vf',crop(0),'-quality','90',out+'.webp')
 const zoom=['1.01+0.095*on/89','1.18-0.15*on/89','1.08-0.079*on/89']
 const shots=zoom.map((z,j)=>'[s'+j+']'+crop(j)+',scale=2160:3840,format=yuv444p,zoompan=z='+z+':x=(iw-iw/zoom)*'+(j===1?'on/89':'0.5')+':y=(ih-ih/zoom)*0.32:d=90:s=540x960:fps=30,setsar=1,format=yuv420p[v'+j+']')
 run('-f','f32le','-ar','44100','-ac','1','-i','proof/reel-score.f32','-filter_complex_threads','2','-filter_complex',
 '[0:v]split=3[s0][s1][s2];'+shots.join(';')+';[v0][v1][v2]concat=n=3:v=1:a=0[v]',
 '-map','[v]','-map','1:a','-c:v','libx264','-threads','3','-preset','veryfast','-crf','19','-g','60','-c:a','aac','-b:a','96k','-movflags','+faststart',out+'.mp4')
 console.log('Rendered',out)
}
