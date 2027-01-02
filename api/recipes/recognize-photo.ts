// @ts-ignore Shared deterministic image validation.
import {validPhotoCandidate,uniqueSourceLines} from '../../lib/image-source-core.js';
import {videoRecipe} from '../../lib/video-recipe.js';
import videoTranscription from '../../lib/video-transcription.js';
import {aiImportError} from '../../lib/ai-import-errors.js';
import {kitchenRecognition,foodIntakeRecognition} from '../../lib/kitchen-api.js';
import {admin} from '../../lib/ah-import.js';
import OpenAI from "openai";

function looksEnglish(value:any){
 const s=(typeof value==="string"?value:JSON.stringify(value||"")).toLowerCase();
 const en=(s.match(/\b(chicken|beef|pork|flour|cup|cups|tablespoon|tablespoons|teaspoon|teaspoons|bake|cook|fry|add|mix|stir|minutes|onion|garlic|butter|cheese|rice|cream|eggs?|salt|pepper|serve|until|with|and)\b/g)||[]).length;
 const nl=(s.match(/\b(kip|rund|varken|bloem|eetlepel|theelepel|bak|kook|voeg|meng|roer|minuten|ui|knoflook|boter|kaas|rijst|room|eieren?|zout|peper|serveer|tot|met|en)\b/g)||[]).length;
 return en>=3&&en>nl;
}
async function translateRecognition(ai:OpenAI,result:any){
 const completion=await ai.chat.completions.create({
  model:process.env.OPENAI_MODEL||"gpt-4.1-mini",response_format:{type:"json_object"},messages:[
   {role:"system",content:"Vertaal alleen de menselijk leesbare recepttekstvelden van dit fotoherkennings-JSON naar natuurlijk Nederlands. Vertaal title, ingredients, steps, notes, alternatives, mainIngredient en portions. Behoud confidence, imageType, sourceKind, sourceAuthor en sourceURL exact. Gebruik voor method alleen Airfryer, Oven, Pan, Koken of Overig; voor category alleen Ontbijt, Lunch, Avondeten, Snack of Bijgerecht. Behoud book als eigennaam en bookPage exact. Verzin niets. Antwoord uitsluitend als JSON."},
   {role:"user",content:JSON.stringify(result)}
  ]
 });
 const raw=completion.choices[0]?.message?.content;if(!raw)return result;
 try{return {...result,...JSON.parse(raw),confidence:result.confidence,imageType:result.imageType,book:result.book,bookPage:result.bookPage,photoCandidate:result.photoCandidate}}catch{return result}
}

async function recognizeVideo(req:any,res:any,frames:any[]){try{const spoken=typeof req.body?.spokenText==='string'?req.body.spokenText:'';if(spoken.length>12000||!frames.length&&!spoken.trim())return res.status(400).json({error:'Voeg maximaal 12.000 tekens gesproken brontekst toe.'});const ai=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:20000,maxRetries:0});return res.status(200).json(await videoRecipe(ai,process.env.OPENAI_MODEL||'gpt-4.1-mini',frames,String(req.body?.sourceContext||'').slice(0,12000),spoken,String(req.body?.sourceURL||'').slice(0,4000)))}catch(error:any){if(error?.status||error?.name==='APIConnectionTimeoutError'){const failure=aiImportError(error);return res.status(failure.status).json(failure)}return res.status(422).json({code:'VIDEO_SOURCE_UNVERIFIED',error:'De receptverdeling kon niet met letterlijke broncitaten worden bevestigd. Je transcript en concept blijven behouden. Controleer de brontekst of probeer opnieuw.'})}}
export default async function handler(req:any,res:any){
 res.setHeader("Cache-Control","private, no-store");
 if(req.method!=="POST")return res.status(405).json({error:"Methode niet toegestaan"});
 const {image,hint}=req.body||{};
 if(hint==='video_transcribe')return videoTranscription(req,res);
 if(hint==='video_spoken_text')return recognizeVideo(req,res,[]);
 if(hint==='kitchen_products')return kitchenRecognition(req,res);
 if(hint==='food_intake')return foodIntakeRecognition(req,res);
 const spokenText=typeof req.body?.spokenText==='string'?req.body.spokenText.slice(0,12000):'';
 const sourceContext=typeof req.body?.sourceContext==="string"?req.body.sourceContext.slice(0,12000):"";
 const sourceURL=typeof req.body?.sourceURL==="string"?req.body.sourceURL.slice(0,4000):"";
 const sourceAuthor=typeof req.body?.sourceAuthor==="string"?req.body.sourceAuthor.slice(0,500):"";
 if(typeof image!=="string"||!/^data:image\/(jpeg|png|webp);base64,/.test(image)||image.length>4200000)return res.status(400).json({error:"Upload een JPG, PNG of WebP kleiner dan ongeveer 3 MB."});
 if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:"Fotoherkenning is nog niet geconfigureerd."});
 if(hint==='ah_favorites'){
  try{await admin(req)}catch(e:any){return res.status(e.status||401).json({error:e.message})}
  try{const ai=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:20000,maxRetries:0});const completion=await ai.chat.completions.create({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',response_format:{type:'json_object'},messages:[{role:'system',content:'Lees uitsluitend daadwerkelijk zichtbare recepttitels en lijstnamen uit deze screenshot/schermopname van AH-favorieten. Geef JSON {entries:[{title:string,url:string|null,listName:string|null}],note:string}. Neem alle duidelijk leesbare titels over, ook zonder zichtbare URL. Geef een url ALLEEN wanneer het volledige originele ah.nl-receptadres letterlijk leesbaar is. Verzin geen URL, recept-ID, ontbrekende titel, ingrediënten of hoeveelheden. Geen algemene navigatielabels als recept. Een zichtbare lijstnaam geldt voor de recepten in die lijst; bij twijfel null. Onleesbare delen weglaten en onzekerheid in note noemen.'},{role:'user',content:[{type:'image_url',image_url:{url:image,detail:'high'}}]}]});const value=JSON.parse(completion.choices[0]?.message?.content||'{}');return res.status(200).json({entries:(Array.isArray(value.entries)?value.entries:[]).filter((x:any)=>typeof x.title==='string'&&x.title.trim()).slice(0,60).map((x:any)=>({title:x.title.trim().slice(0,300),url:typeof x.url==='string'&&/^https:\/\/(?:www\.)?ah\.nl\/(?:r\/\d+|allerhande\/recept\/R-R\d+)(?:\/[^\s]*)?$/.test(x.url)?x.url:null,listName:typeof x.listName==='string'?x.listName.trim().slice(0,120):null})),note:String(value.note||'').slice(0,1000)});}catch(e:any){console.error('AH screenshot recognition failed',{status:e?.status});return res.status(e?.status===429?429:502).json({error:'AH-titels konden niet betrouwbaar worden gelezen. De voortgang blijft bewaard; probeer opnieuw of plak de zichtbare titels.'});}
 }
 const batch=req.body?.images;
 if(batch!==undefined&&(!Array.isArray(batch)||!batch.length||batch.length>14||batch.some((x:any)=>typeof x!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(x))||batch.reduce((n:number,x:string)=>n+x.length,0)>3500000))return res.status(400).json({code:'IMAGE_BATCH_INVALID',error:'Gebruik maximaal 8 afbeeldingen en 6 videobeelden, samen maximaal 2,5 MB na verkleinen. Je bestanden blijven behouden.'});
 const videoFrames=hint==='video_text'?req.body?.videoFrames:null;
 if(hint==='video_text'&&(!Array.isArray(videoFrames)||!videoFrames.length||videoFrames.length>6||videoFrames.some((f:any)=>!f||typeof f.image!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(f.image)||typeof f.time!=='number'||!Number.isFinite(f.time)||f.time<0||f.time>120)||videoFrames.reduce((n:number,f:any)=>n+f.image.length,0)>3000000))return res.status(400).json({error:'Gebruik maximaal 6 geldige videobeelden binnen 2 minuten, samen kleiner dan ongeveer 2 MB.'});
 const frameContent:any[]=batch?batch.flatMap((url:string,index:number)=>[{type:'text',text:'Bronbeeld '+index},{type:'image_url',image_url:{url,detail:'high'}}]):videoFrames?videoFrames.flatMap((f:any)=>[{type:'text',text:'Beeldmoment '+f.time+' seconden'},{type:'image_url',image_url:{url:f.image,detail:'high'}}]):[{type:'image_url',image_url:{url:image,detail:'high'}}];
 const typeHint=hint==='video_text'?"Deze stilbeelden zijn een onvolledige steekproef van één filmpje, in tijdvolgorde. Lees uitsluitend letterlijk zichtbare recepttekst en meegegeven caption. Gebruik alleen een eventueel afzonderlijk meegegeven spraaktranscript als geluidsbron. Zonder transcript is geen spraak beschikbaar. Leid NOOIT ingrediënten, hoeveelheden, handelingen of stappen af uit het uiterlijk van eten of getoonde kookhandelingen. Herhaalde tekst eenmaal opnemen; tegenstrijdige hoeveelheden melden in notes. Geef imageType recipe_page alleen bij werkelijk zichtbare recepttekst.":hint==="recipe_page"?"Behandel de afbeelding als receptpagina en lees de zichtbare tekst zorgvuldig.":hint==="food_photo"?"Behandel de afbeelding als foto van een bereid gerecht. Maak alleen een voorzichtig voorstel en benoem onzekerheid.":"Lees alle aangeleverde beelden als bronnen van één recept. Geef imageType recipe_page zodra één beeld werkelijk recepttekst bevat, ook als andere beelden alleen het gerecht tonen. Combineer caption, letterlijk zichtbare ingrediënten en stappen, sla exacte herhalingen over. Meld tegenstrijdige hoeveelheden; tel die niet op en kies niet zelf. Een gerechtfoto of kookhandeling in een stilbeeld levert geen ingrediënten of stappen; alleen letterlijk zichtbare tekst of meegegeven transcript gebruiken. Bepaal of er recepttekst, een gerechtfoto of onduidelijke informatie staat.";
 const contextHint=(sourceContext||spokenText)?("Bij dezelfde bronlink is deze tekst/caption al gevonden. Gebruik dit uitsluitend als tweede bron naast de foto. Neem alleen ingrediënten, hoeveelheden of stappen over die expliciet in deze context staan; verzin niets en laat bij conflict de onzekerheid staan. Bron/account niet vertalen.\nBron: "+sourceURL+"\nAccount: "+sourceAuthor+"\nContext:\n"+sourceContext+(spokenText?"\nOngecontroleerd spraaktranscript van hetzelfde filmpje (kan fouten/overlap bevatten; conflicten in notes melden, geen ontbrekende hoeveelheden aanvullen; tijdlabels tussen vierkante haken zijn bronposities en nooit bereidingstijden):\n"+spokenText:"")):"";
 try{
  const ai=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:20000,maxRetries:0});
  if(videoFrames)return recognizeVideo(req,res,videoFrames);
  const completion=await ai.chat.completions.create({
   model:process.env.OPENAI_MODEL||"gpt-4.1-mini",
   response_format:{type:"json_object"},
   messages:[
    {role:"system",content:"Analyseer de afbeelding als mogelijk recept of gerecht. Antwoord volledig in natuurlijk Nederlands als JSON met: timings ({activeMinutes: getal of null, totalMinutes: getal of null}; uitsluitend letterlijk zichtbare tijden, niet schatten of stappen optellen), title (string, uitsluitend gerechtnaam zonder maker of intro), ingredients (array strings), steps (array strings), confidence (low/medium/high), notes (string), imageType (recipe_page, food_photo of unclear), alternatives (array met maximaal 3 korte mogelijke gerechtstitels, alleen bij twijfel; anders leeg), method (Airfryer, Oven, Pan, Koken of Overig), dishType (soort gerecht, bijvoorbeeld Sushi & Poké Bowl; alleen indien herkenbaar, anders leeg), mealMoment (zichtbaar eetmoment zoals Ontbijt, Lunch, Amuse, Voorgerecht, Snack of Diner; anders leeg), cuisine (keuken indien vermeld, anders leeg), creatorNotes (verhaal en tips van de maker, gescheiden van ingrediënten en stappen), category (legacy eetmoment), mainIngredient (string), portions (string; alleen als het aantal personen/porties duidelijk zichtbaar is, anders leeg), bookPage (alleen duidelijk zichtbaar paginanummer, anders leeg), book (alleen als boeknaam zichtbaar, anders leeg), sourceKind (Instagram, TikTok, Facebook, Pinterest, Website, Kookboek, Eigen recept, Anders of leeg; alleen als zichtbaar/herkenbaar), sourceAuthor (zichtbare accountnaam/auteur/website of leeg), sourceURL (alleen een volledig zichtbaar webadres, anders leeg). Bij een receptpagina: gebruik uitsluitend daadwerkelijk zichtbare ingrediënten en instructies en verzin niets, maar vertaal titel, ingrediëntnamen, opmerkingen en bereidingsstappen naar natuurlijk Nederlands wanneer de zichtbare bron een andere taal gebruikt. Behoud hoeveelheden, merknamen en betekenis exact. Zoek paginanummers onderaan of bovenaan de pagina, ook in een gekleurd rondje. Verwar paginanummers niet met bereidingstijden of hoeveelheden. Bij een foto van bereid eten zonder recepttekst: geef uitsluitend een voorzichtige titel en vermeld in notes dat receptinhoud ontbreekt. Laat ingrediënten, hoeveelheden en stappen leeg, tenzij ze letterlijk in de meegeleverde caption staan. Verzin geen recept uit het uiterlijk van eten. Voeg photoCandidate toe: null, of {index: het nulgebaseerde bronbeeldnummer, box:[links,boven,breedte,hoogte] met getallen tussen 0 en 1}. Kies uitsluitend een duidelijk zichtbaar werkelijk gerecht in de aangeleverde bronbeelden. Kies een rechthoek die socialtekst, knoppen en randen uitsluit zonder het eten te reconstrueren. Als tekst over het gerecht ligt en niet buiten de uitsnede kan blijven: null. Geen getekende of verzonnen foto. Geef bij lage of middelhoge zekerheid 2 of 3 korte, duidelijk verschillende mogelijke gerechtstitels in alternatives. Als niet duidelijk is wat er staat, kies imageType unclear en geef zo mogelijk 2 of 3 mogelijke titels in alternatives, maar laat ingrediënten en stappen leeg of beperkt in plaats van te gokken."},
    {role:"user",content:[{type:"text",text:[typeHint,contextHint].filter(Boolean).join("\n\n")},...frameContent]}
   ]
  });
  let result=JSON.parse(completion.choices[0]?.message?.content||"{}");
  if(looksEnglish([result.title,...(result.ingredients||[]),...(result.steps||[])].join(" ")))result=await translateRecognition(ai,result);
  const imageType=["recipe_page","food_photo","unclear"].includes(String(result.imageType))?String(result.imageType):"unclear";
  const alternatives=Array.isArray(result.alternatives)?result.alternatives.map(String).map((x:string)=>x.trim()).filter(Boolean).slice(0,3):[];
  return res.status(200).json({
   title:String(result.title||"").slice(0,300),
   ingredients:imageType!=="recipe_page"&&!sourceContext&&!spokenText?[]:Array.isArray(result.ingredients)?uniqueSourceLines(result.ingredients):[],
   steps:imageType!=="recipe_page"&&!sourceContext&&!spokenText?[]:Array.isArray(result.steps)?uniqueSourceLines(result.steps):[],
   photoCandidate:validPhotoCandidate(result.photoCandidate,batch?.length||videoFrames?.length||1),
   reviewRequired:true,
   ...(videoFrames?{videoFrameTimes:videoFrames.map((f:any)=>f.time),audioRead:!!spokenText}:{}),
   notes:String(result.notes||""),
   confidence:["low","medium","high"].includes(String(result.confidence))?String(result.confidence):"low",
   imageType,alternatives,
   method:String(result.method||""),
   category:String(result.category||""),dishType:String(result.dishType||""),mealMoment:String(result.mealMoment||result.category||""),cuisine:String(result.cuisine||""),creatorNotes:String(result.creatorNotes||""),
   mainIngredient:String(result.mainIngredient||""),
   timings:{activeMinutes:typeof result.timings?.activeMinutes==='number'&&result.timings.activeMinutes>=0?result.timings.activeMinutes:null,totalMinutes:typeof result.timings?.totalMinutes==='number'&&result.timings.totalMinutes>=0?result.timings.totalMinutes:null},
   portions:String(result.portions||"").slice(0,100),
   bookPage:String(result.bookPage||"").slice(0,30),
   book:String(result.book||"").slice(0,200),
   sourceKind:["Instagram","TikTok","Facebook","Pinterest","Website","Kookboek","Eigen recept","Anders"].includes(String(result.sourceKind))?String(result.sourceKind):"",
   sourceAuthor:String(result.sourceAuthor||"").slice(0,300),
   sourceURL:/^https:\/\//i.test(String(result.sourceURL||""))?String(result.sourceURL).slice(0,2000):""
  });
 }catch(e:any){
  const code=Number(e?.status||0);
  console.error("Image recipe recognition failed",{status:code,code:e?.code,type:e?.type});
  const failure=aiImportError(e);return res.status(failure.status).json(failure);
 }
}