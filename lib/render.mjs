// PAGE=ep/index.html node lib/render.mjs ep/sc 0 & ... 1   (two workers: even and odd shots)
import {open} from './browser.mjs';import fs from 'fs';import {spawn} from 'child_process';
const d=process.argv[2],w=+process.argv[3],only=process.argv[4]?process.argv[4].split(',').map(Number):null;const{b,p}=await open();const TL=await p.evaluate(()=>TLX);fs.mkdirSync(d,{recursive:true});
for(let i=0;i<TL.length;i++){if(only?!only.includes(i):i%2!==w)continue;const f=`${d}/${String(i).padStart(2,'0')}.mp4`;if(!only&&fs.existsSync(f))continue;const a=Math.ceil(TL[i][0]*30-1e-6),z=Math.ceil(TL[i][1]*30-1e-6),t=f.replace('.mp4','.tmp.mp4');
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','30000',t],{stdio:['pipe','inherit','inherit']});
for(let n=a;n<z;n++){const x=Buffer.from(await p.evaluate(x=>frame(x),n/30),'base64');if(!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c===0)fs.renameSync(t,f);console.log(c===0?'ok':'FAIL',f,z-a)}await b.close();
