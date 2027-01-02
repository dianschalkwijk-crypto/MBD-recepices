import {readRecipeSource} from './source.js';
import {aiImportError} from '../../lib/ai-import-errors.js';
// @ts-ignore Shared browser/server import quality check.
import '../../recipe-import-core.js';
import OpenAI from "openai";
import { z } from "zod";

const Request = z.object({
  sourceURL: z.string().url().nullable().optional(),
  sharedText: z.string().max(60000).optional().default(""),
  sourceAuthor: z.string().max(500).nullable().optional()
});
const Ingredient = z.object({
  original_line: z.string(),
  amount: z.number().nullable(),
  unit: z.string().nullable(),
  ingredient: z.string(),
  note: z.string().nullable()
});
const Recipe = z.object({
  title_nl: z.string(),
  source_url: z.string().nullable(),
  source_author: z.string().nullable(),
  creator_notes: z.string().optional().default(""),
  dish_type:z.string().optional().default(""),meal_moment:z.string().optional().default(""),cuisine:z.string().optional().default(""),
  timings:z.object({activeMinutes:z.number().nonnegative().nullable(),totalMinutes:z.number().nonnegative().nullable()}).optional(),
  servings_text: z.string().nullable().optional(),
  ingredients: z.array(Ingredient),
  steps: z.array(z.string()),
  collections: z.array(z.string()),
  warnings: z.array(z.string()),
  source_completeness: z.enum(["complete","partial","insufficient"])
});


function renderIngredientLine(x:z.infer<typeof Ingredient>){
  const amount=x.amount===null||x.amount===undefined?"":String(x.amount).replace(".",",");
  const unit=String(x.unit||"").trim();
  const ingredient=String(x.ingredient||"").trim();
  const note=String(x.note||"").trim();
  return [amount,unit,ingredient].filter(Boolean).join(" ")+(note?" ("+note+")":"");
}
function normalizeIngredientLines(result:z.infer<typeof Recipe>){
  result.ingredients=result.ingredients.map(x=>({...x,original_line:renderIngredientLine(x)||x.original_line}));
  return result;
}

function looksEnglish(value:any){
  const s=(typeof value==="string"?value:JSON.stringify(value||"")).toLowerCase();
  if(!s.trim())return false;
  const en=(s.match(/\b(chicken|beef|pork|flour|cup|cups|tablespoon|tablespoons|teaspoon|teaspoons|bake|baked|cook|cooked|fry|fried|add|mix|stir|minutes|onion|garlic|butter|cheese|rice|cream|eggs?|salt|pepper|oven|serve|until|with|and|into)\b/g)||[]).length;
  const nl=(s.match(/\b(kip|rund|varken|bloem|eetlepel|theelepel|bak|kook|voeg|meng|roer|minuten|ui|knoflook|boter|kaas|rijst|room|eieren?|zout|peper|oven|serveer|tot|met|en|in)\b/g)||[]).length;
  return en>=3&&en>nl||/\b(?:zutaten|zubereitung|antauen|lassen|aufschneiden|preiselbeeren|gewürzgurken|laugenstangen|silvester)\b/i.test(s);
}
async function ensureDutch(ai:OpenAI,model:string,result:z.infer<typeof Recipe>){
  const second=await ai.chat.completions.create({
    model,response_format:{type:"json_object"},messages:[
      {role:"system",content:"Vertaal uitsluitend de menselijk leesbare recepttekst in dit JSON-object naar natuurlijk Nederlands. Behoud source_url, source_author, hoeveelheden, getallen, merknamen, collections, warnings-structuur en source_completeness. Het woord mealprep mag blijven staan. Vertaal title_nl, servings_text, original_line, unit, ingredient, note, steps en waarschuwingstekst waar nodig. Zet tablespoon/tbsp naar el en teaspoon/tsp naar tl; zet alleen andere maten metrisch om als dat zonder inhoudelijk gokken kan. Voeg niets toe en laat niets weg. Antwoord uitsluitend met hetzelfde JSON-schema."},
      {role:"user",content:JSON.stringify(result)}
    ]
  });
  const raw=second.choices[0]?.message?.content;if(!raw)return result;
  const translated=Recipe.parse(JSON.parse(raw));
  translated.source_url=result.source_url;translated.source_author=result.source_author;translated.timings=result.timings;
  return translated;
}

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control","private, no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const parsed = Request.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Ongeldige of ontbrekende recepttekst." });
  let {sourceURL,sourceAuthor} = parsed.data;
  let sharedText=parsed.data.sharedText.trim();
  let sourceExtraction='provided-text';
  const sourceWarnings:string[]=[];
  const supplied=(globalThis as any).MBDRecipeImport.parse(sharedText);
  const hasRecipeText=!(globalThis as any).MBDRecipeImport.quality(supplied).blocking;
  if(sourceURL&&(!sharedText||!hasRecipeText)){try{const source=await readRecipeSource(sourceURL);sharedText=[sharedText,source.text].filter(Boolean).join('\n\n').slice(0,60000);sourceExtraction=source.extraction;sourceAuthor=sourceAuthor||source.sourceAuthor}catch(e:any){const timedOut=e?.name==='AbortError',unsafe=String(e?.message||'').includes('Niet ondersteunde');if(sharedText.length>=10&&!unsafe)sourceWarnings.push(e.message||'De link kon niet worden gelezen; alleen de meegedeelde tekst is verwerkt.');else return res.status(timedOut?504:unsafe?400:e?.status||422).json({code:timedOut?'SOURCE_TIMEOUT':unsafe?'SOURCE_INVALID':e?.code||'SOURCE_UNAVAILABLE',error:timedOut?'De bronwebsite reageerde niet op tijd. Probeer opnieuw of voeg screenshots toe; de bronlink blijft behouden.':unsafe?'Deze bronlink is niet toegestaan of niet geldig.':e?.status?e.message:'De bronwebsite kon vanuit de appserver niet worden bereikt. Probeer opnieuw of voeg screenshots toe; de bronlink blijft behouden.'})}}
  const socialLink=sourceURL&&/(^|\.)(instagram\.com|tiktok\.com|facebook\.com|youtube\.com|youtu\.be)$/.test(new URL(sourceURL).hostname);
  if(socialLink&&sourceExtraction==='page-metadata'&&!/(?:ingred[iëe]nten|ingredients|zutaten|zubereitung|bereiding|instructions|directions|\b(?:snijd|meng|bak|kook|roer|verwarm|chop|mix|bake|cook|stir|backen|schneiden|bestreuen|antauen|aufschneiden)\b|\b\d+(?:[.,]\d+)?\s*(?:g|gram|kg|ml|liter|el|tl|tbsp|tsp)\b)/i.test(sharedText))return res.status(422).json({code:'VIDEO_RECIPE_TEXT_MISSING',error:'De link is bereikbaar, maar de openbare caption bevat geen ingrediënten of bereidingsstappen. Recepttekst in het beeld of geluid wordt via deze link niet meegestuurd. Plak de recepttekst of screenshots met ingrediënten en bereiding; je bronlink blijft behouden.',sourceText:sharedText,sourceAuthor,sourceExtraction});
  if(sharedText.length<10)return res.status(422).json({code:'SOURCE_TEXT_REQUIRED',error:'Voeg leesbare recepttekst, een caption of transcriptie toe. Een bronlink alleen bevat niet altijd het recept.'});
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({code:'AI_NOT_CONFIGURED',error:'De AI-import is niet geconfigureerd. Je concept blijft behouden.',sourceText:sharedText,sourceAuthor,sourceExtraction});
  try {
    const ai = new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:20000,maxRetries:0});
    const completion = await ai.chat.completions.create({
      model:process.env.OPENAI_MODEL || "gpt-4.1-mini",
      response_format:{type:"json_object"},
      messages:[
        {role:"system",content:"Zet uitsluitend de aangeleverde recepttekst om naar een natuurlijk Nederlands recept. Vertaal de titel, alle ingrediëntnamen, eenheden, opmerkingen en alle bereidingsstappen naar natuurlijk Nederlands, ongeacht de brontaal, ook Duits. Het woord mealprep mag blijven staan. Behoud merknamen, hoeveelheden en betekenis exact. Zet tablespoon/tbsp naar el en teaspoon/tsp naar tl; zet andere buitenlandse maten alleen metrisch om als dat betrouwbaar kan. Verwerk herhaalde captiontekst slechts één keer. Houd afzonderlijke belegvarianten gescheiden; verwar de eerste en tweede positie van hetzelfde cijfer niet en pas een variant niet op beide toe. Recepten waarnaar alleen in reacties wordt verwezen niet zelf aanvullen. Vul nooit ontbrekende ingrediënten, hoeveelheden of stappen zelf in. Titel bevat uitsluitend een korte Nederlandse gerechtnaam, nooit de maker, intro, jaartal uit een vorm, aanvullende ideeën of hashtags. Duitse kooktermen zorgvuldig vertalen: Laugenstangen = pretzelstangen, antauen lassen = gedeeltelijk laten ontdooien, Laugensalz = pretzelzout, Gewürzgurken = augurken (geen zuurkool), Preiselbeermarmelade = vossenbessenjam, Silvester = oud en nieuw. Gebruik geen verzonnen woorden zoals lauwgenstangen, lauzenzout of veelbessenjam. Houd verwijzingen naar andere recepten uit de titel en bereidingsstappen; zet die bij creator_notes. Scheid het persoonlijke verhaal en tips van de creator in creator_notes. Ingrediënten bevatten uitsluitend ingrediënten met bestaande hoeveelheden, elk afzonderlijk. Antwoord uitsluitend met een JSON object met timings ({activeMinutes: getal of null, totalMinutes: getal of null}; alleen expliciet vermelde actieve en totale minuten uit de bron, nooit optellen of schatten), creator_notes (string), dish_type (soort gerecht; indien herkenbaar, anders leeg), meal_moment (eetmoment, uitsluitend indien vermeld, anders leeg), cuisine (keuken indien vermeld, anders leeg), title_nl, source_url, source_author, servings_text (string of null; alleen als de bron expliciet het aantal personen/porties/servings noemt, nooit gokken), ingredients (array objecten met original_line, amount (getal of null), unit (string of null), ingredient, note (string of null)), steps (array strings), collections (array strings), warnings (array strings), source_completeness ('complete', 'partial' of 'insufficient'). Behoud de bronlink en auteur/accountnaam uit de input exact. Een kort recept, ontbrekende porties of ingrediënten zonder exacte hoeveelheden zijn op zichzelf geen fout en krijgen geen waarschuwing. Laat ontbrekende hoeveelheden leeg; verzin ze niet. Waarschuw alleen voor concrete problemen met het lezen of interpreteren van de bron."},
        {role:"user",content:JSON.stringify({sourceURL,sourceAuthor,sharedText})}
      ]
    });
    const raw=completion.choices[0]?.message?.content;
    if(!raw)throw Error("Lege AI-respons");
    let result=normalizeIngredientLines(Recipe.parse(JSON.parse(raw)));
    result.source_url=sourceURL||null;
    result.source_author=sourceAuthor||result.source_author||null;
    const readable=[result.title_nl,result.servings_text,...result.ingredients.flatMap(x=>[x.original_line,x.unit,x.ingredient,x.note]),...result.steps].filter(Boolean).join(" ");
    if(looksEnglish(readable))result=normalizeIngredientLines(await ensureDutch(ai,process.env.OPENAI_MODEL || "gpt-4.1-mini",result));
    result.source_url=sourceURL||null;
    result.source_author=sourceAuthor||result.source_author||null;
    result.warnings.push(...sourceWarnings);
    const q=(globalThis as any).MBDRecipeImport.quality(result);if(q.blocking){result.source_completeness='insufficient';result.warnings.push('Ontbreekt: '+q.missing.join(', ')+'. Alleen als concept controleren. Voeg de volledige recepttekst toe of plak een screenshot van ingrediënten en bereiding.')}else if(result.source_completeness!=='complete')result.warnings.push('De bron is niet volledig. Controleer ontbrekende onderdelen.');
    return res.status(200).json({...result,reviewRequired:true,sourceExtraction});
  } catch(e) {
    console.error("Recipe import failed",{status:(e as any)?.status,code:(e as any)?.code});
    const failure=aiImportError(e);return res.status(failure.status).json({...failure,sourceText:sharedText,sourceAuthor,sourceExtraction});
  }
}
