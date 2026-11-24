const {createHash,timingSafeEqual}=require('node:crypto');
const hash=x=>createHash('sha256').update(x).digest();
const topics={cycle:'Explain in general educational terms what a menstrual cycle is and what cycle tracking records.',pcos:'Explain what the abbreviation PCOS means and why symptoms alone cannot establish a diagnosis. No medical advice.',labs:'Explain what laboratory reference intervals are and why they vary. Do not interpret patient results.',visit:'Explain what kinds of information people commonly bring to a routine medical appointment. No clinical recommendations.',nutrition:'Explain the general concept of a balanced diet without giving a medical diet or treatment plan.'};
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'POST required.'});
 const key=(process.env.GEMINI_API_KEY||'').trim(),code=(process.env.OVACARE_DEMO_CODE||'').trim(),model=(process.env.GEMINI_MODEL||'gemini-3.5-flash-lite').trim();
 if(!key||code.length<20)return res.status(503).json({error:'AI demo is not configured.'});
 const token=String(req.headers.authorization||'').replace(/^Bearer /,'').trim();
 if(!token||!timingSafeEqual(hash(token),hash(code)))return res.status(403).json({error:'Incorrect demo code.'});
 let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return res.status(400).json({error:'Invalid request.'})}
 if(!b||Object.keys(b).some(k=>!['topic','language'].includes(k))||!Object.hasOwn(topics,b.topic)||!['en','bn','mix'].includes(b.language))return res.status(400).json({error:'Select an educational demo topic. Personal messages are not accepted.'});
 if(!/^[a-z0-9.-]+$/i.test(model))return res.status(503).json({error:'Invalid model setting.'});
 const language={en:'English',bn:'Bangla',mix:'simple Banglish using Latin script'}[b.language];
 try{
 const result=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:'Write general educational information only. Do not diagnose, interpret patient results, prescribe, provide treatment or individualized medical advice. Use short clear paragraphs, no invented sources. State that this is general educational information, not medical advice.'}]},contents:[{role:'user',parts:[{text:topics[b.topic]+' Respond in '+language+'. Maximum 180 words.'}]}],generationConfig:{maxOutputTokens:1024}}),signal:AbortSignal.timeout(40000)});
 if(!result.ok)return res.status(result.status===429?429:502).json({error:result.status===429?'AI quota reached. Use the offline guide.':'AI provider unavailable. Use the offline guide.'});
 const data=await result.json(),candidate=data.candidates?.[0],text=candidate?.content?.parts?.filter(p=>!p.thought&&typeof p.text==='string').map(p=>p.text).join('\n').trim();
 if(candidate?.finishReason!=='STOP'||!text)return res.status(422).json({error:'Incomplete response. Use the offline guide.'});
 return res.status(200).json({text:text.slice(0,5000)});
 }catch{return res.status(502).json({error:'AI demo unavailable. Use the offline guide.'})}
};