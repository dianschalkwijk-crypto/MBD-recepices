import OpenAI,{toFile} from 'openai';
import {aiImportError} from './ai-import-errors.js';
export function wavInfo(base64:unknown,start:unknown){
 if(typeof base64!=='string'||base64.length>2600000||!base64.length||!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)||typeof start!=='number'||!Number.isFinite(start)||start<0||start>=120)throw Error('Ongeldig geluidsdeel.');
 const b=Buffer.from(base64,'base64');if(b.length<46||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE'||b.toString('ascii',12,16)!=='fmt '||b.readUInt32LE(16)!==16||b.readUInt16LE(20)!==1||b.readUInt16LE(22)!==1||b.readUInt32LE(24)!==16000||b.readUInt32LE(28)!==32000||b.readUInt16LE(32)!==2||b.readUInt16LE(34)!==16||b.toString('ascii',36,40)!=='data'||b.readUInt32LE(4)!==b.length-8||b.readUInt32LE(40)!==b.length-44||(b.length-44)%2)throw Error('Gebruik het geluidsformaat dat de app heeft voorbereid.');
 const duration=(b.length-44)/32000;if(duration>60||start+duration>120.01)throw Error('Geluidsdeel of totale film is te lang.');let sum=0;for(let i=44;i<b.length;i+=2)sum+=(b.readInt16LE(i)/32768)**2;return {bytes:b,duration,silent:Math.sqrt(sum/((b.length-44)/2))<.002,start};
}
export default async function transcribe(req:any,res:any){let audio;try{audio=wavInfo(req.body?.audio,req.body?.start)}catch(e:any){return res.status(400).json({error:e.message})}if(audio.silent)return res.status(200).json({text:'',audioRead:true,speechDetected:false,reviewRequired:true});
 try{const ai=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:25000,maxRetries:0});const value=await ai.audio.transcriptions.create({model:'whisper-1',file:await toFile(audio.bytes,'video-audio.wav',{type:'audio/wav'}),response_format:'verbose_json',temperature:0});
 const segments=(value as any).segments;if(!Array.isArray(segments))return res.status(502).json({error:'Het transcript bevat geen controleerbare spraaksegmenten.'});
 const readable=segments.filter((s:any)=>typeof s.text==='string'&&typeof s.no_speech_prob==='number'&&s.no_speech_prob<.6&&typeof s.avg_logprob==='number'&&s.avg_logprob>=-1&&typeof s.start==='number'&&typeof s.end==='number'&&s.start>=0&&s.end>=s.start&&s.end<=audio.duration+1).map((s:any)=>({text:s.text.trim(),start:audio.start+s.start,end:audio.start+s.end})).filter((s:any)=>s.text);
 return res.status(200).json({text:readable.map((s:any)=>s.text).join(' ').slice(0,12000),segments:readable,audioRead:true,speechDetected:readable.length>0,reviewRequired:true});
 }catch(e){const failure=aiImportError(e);return res.status(failure.status).json(failure)}
}
