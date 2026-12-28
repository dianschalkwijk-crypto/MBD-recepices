(()=>{
  if(window.__mbdSaveSyncV10)return;
  window.__mbdSaveSyncV10=true;

  let pendingPhoto=null;
  let photoRequest=0;
  let busy=false;
  const $=s=>document.querySelector(s);
  window.MBDRecipeSaveBusy=()=>busy;
  function notifyDraftPhoto(){document.dispatchEvent(new CustomEvent('mbd:recipe-photo-ready',{detail:pendingPhoto?structuredClone(pendingPhoto):null}));}
  window.MBDDraftPhoto={restore(value){photoRequest++;pendingPhoto=structuredClone(value);const preview=$('#mbdPhotoPreview');if(preview){preview.src='data:'+value.contentType+';base64,'+value.base64;preview.style.display='block';window.MBDImageInput?.cropControls(preview,cropped=>{pendingPhoto={...pendingPhoto,base64:cropped.split(',')[1]};notifyDraftPhoto()})}if($('#mbdPhotoStatus'))$('#mbdPhotoStatus').textContent='Foto uit concept klaar om mee op te slaan.';notifyDraftPhoto()}};
  function sourceKindFromUrl(raw){
    try{const h=new URL(raw).hostname.toLowerCase();if(h.includes("instagram"))return"Instagram";if(h.includes("tiktok"))return"TikTok";if(h.includes("facebook"))return"Facebook";if(h.includes("pinterest")||h==="pin.it")return"Pinterest";if(h.includes("youtube")||h.includes("youtu.be"))return"YouTube";return"Website"}catch{return"Social / link"}
  }
  function likelyEnglishRecipe(...values){
    const s=values.join(" ").toLowerCase();
    const en=(s.match(/\b(chicken|beef|pork|flour|tablespoons?|teaspoons?|bake|cook|stir|onion|garlic|butter|cheese|rice|cream|eggs?|salt|pepper|serve|minutes|with|and|into)\b/g)||[]).length;
    const nl=(s.match(/\b(kip|rund|varken|bloem|eetlepels?|theelepels?|bak|kook|roer|ui|knoflook|boter|kaas|rijst|room|eieren?|zout|peper|serveer|minuten|met|en|in)\b/g)||[]).length;
    return en>=5&&en>nl+2;
  }

  async function post(url,body){
    const r=await fetch(url,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(body)
    });
    const d=await r.json().catch(()=>({}));
    if(!r.ok||d.ok===false)throw Object.assign(new Error(d.message||d.error||("HTTP "+r.status)),{reconciliationRequired:!!d.reconciliationRequired,mdb:d.mdb});
    return d;
  }

  function addPhotoBox(){
    const card=$("#reviewCard");
    const btn=$("#saveRecipeBtn");
    if(!card||!btn||$("#mbdPhotoInput"))return;

    const box=document.createElement("div");
    box.id="mbdPhotoBox";
    box.style.cssText="margin:14px 0;padding:12px;border:1px solid #e8dfd8;border-radius:14px;background:#fbf7f3";
    box.innerHTML=
      "<label for='mbdPhotoInput' style='display:block;font-weight:700'>Receptfoto</label>"+
      "<input id='mbdPhotoInput' type='file' accept='image/*' style='display:block;width:100%;margin-top:8px'>"+
      "<button type='button' id='mbdPhotoPasteBtn' class='secondary'>Plak beeld</button><div id='mbdPhotoPasteZone' contenteditable='true' role='textbox' aria-label='Receptfoto plakken' style='padding:12px;border:1px dashed #bdb0a5;border-radius:9px;margin-top:8px'>Houd hier ingedrukt en kies Plak</div>"+
      "<img id='mbdPhotoPreview' alt='Voorbeeld receptfoto' style='display:none;width:112px;height:112px;object-fit:cover;border-radius:12px;margin-top:8px'>"+
      "<div id='mbdPhotoStatus' style='font-size:12px;margin-top:6px'>Optioneel · wordt opgeslagen in Notion → Foto.</div>";

    btn.before(box);
    window.MBDImageInput?.bind($("#mbdPhotoInput"),{button:$("#mbdPhotoPasteBtn"),zone:$("#mbdPhotoPasteZone"),status:$("#mbdPhotoStatus")});

    $("#mbdPhotoInput").addEventListener("change",function(){
      const request=++photoRequest;
      const file=this.files&&this.files[0];
      const status=$("#mbdPhotoStatus");
      const preview=$("#mbdPhotoPreview");
      pendingPhoto=null;

      if(!file){
        preview.parentElement.querySelector("[data-photo-crop]")?.remove();
        preview.removeAttribute("src");
        preview.style.display="none";
        status.textContent="Optioneel · wordt opgeslagen in Notion → Foto.";
        return;
      }

      if(!file.type.startsWith("image/")){
        this.value="";
        preview.style.display="none";
        status.textContent="Kies een afbeeldingsbestand.";
        return;
      }

      status.textContent="Foto wordt verwerkt…";
      const reader=new FileReader();
      reader.onerror=()=>status.textContent="Foto kon niet worden gelezen.";
      reader.onload=()=>{
        if(request!==photoRequest)return;
        const image=new Image();
        image.onerror=()=>status.textContent="Foto kon niet worden verwerkt.";
        image.onload=()=>{
          if(request!==photoRequest)return;
          const scale=Math.min(1,1600/Math.max(image.width,image.height));
          const canvas=document.createElement("canvas");
          canvas.width=Math.max(1,Math.round(image.width*scale));
          canvas.height=Math.max(1,Math.round(image.height*scale));
          canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
          const data=canvas.toDataURL("image/jpeg",0.82);

          pendingPhoto={
            filename:"receptfoto-"+Date.now()+".jpg",
            contentType:"image/jpeg",
            base64:data.split(",")[1]
          };

          preview.src=data;
          window.MBDImageInput?.cropControls(preview,cropped=>{if(request!==photoRequest||!pendingPhoto)return;pendingPhoto={...pendingPhoto,base64:cropped.split(',')[1]};notifyDraftPhoto();});
          preview.style.display="block";
          status.textContent="Foto klaar om mee op te slaan.";notifyDraftPhoto();
        };
        image.src=String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function saveAnotherButton(){
    let b=$("#mbdSaveAnother");
    if(b)return b;
    const msg=$("#importMessage");
    if(!msg)return null;
    b=document.createElement("button");
    b.id="mbdSaveAnother";
    b.type="button";
    b.className="secondary";
    b.textContent="➕ Nog een recept opslaan";
    b.style.display="none";
    b.style.marginTop="10px";
    b.onclick=()=>{
      if(window.MBDRecipeDrafts){window.MBDRecipeDrafts.newRecipe();return;}
      try{currentDraft=null}catch(_){}
      pendingPhoto=null;
      if($("#sourceImage")){$("#sourceImage").value="";$("#sourceImage").dispatchEvent(new Event("change"));}
      if($("#sourceUrl"))$("#sourceUrl").value="";
      if($("#sourceText"))$("#sourceText").value="";
      if($("#reviewTitle"))$("#reviewTitle").value="";
      if($("#reviewAuthor"))$("#reviewAuthor").value="";
      if($("#reviewPortions"))$("#reviewPortions").value="";
      if($("#reviewIngredients"))$("#reviewIngredients").value="";
      if($("#reviewSteps"))$("#reviewSteps").value="";
      if($("#mbdPhotoInput"))$("#mbdPhotoInput").value="";
      if($("#mbdPhotoPreview")){$("#mbdPhotoPreview").removeAttribute("src");$("#mbdPhotoPreview").style.display="none";}
      $("#reviewCard")?.classList.add("hidden");
      b.style.display="none";
      const view=$("#mbdViewSaved");if(view)view.style.display="none";
      if(typeof setScreen==="function")setScreen("inbox");
      if(typeof showMessage==="function"&&msg)showMessage(msg,"Klaar voor het volgende recept. Plak een link, tekst of voeg een foto toe.","ok");
      $("#sourceUrl")?.focus();
      window.scrollTo({top:0,behavior:"smooth"});
    };
    msg.after(b);
    return b;
  }

  function fingerprint(title,ingredients){
    try{
      if(typeof recipeFingerprint==="function")return recipeFingerprint(title,ingredients);
    }catch(_){}
    return (String(title||"")+"|"+String(ingredients||""))
      .toLowerCase().replace(/\s+/g," ").trim();
  }

  function localDuplicate(title,ingredients,sourceURL){
    try{
      if(!state||!Array.isArray(state.recipes))return null;
      const exact=sourceURL&&state.recipes.find(r=>r.sourceURL===sourceURL);
      const fp=fingerprint(title,ingredients);
      const fuzzy=state.recipes.find(r=>fingerprint(r.title,r.ingredients)===fp);
      return exact||fuzzy||null;
    }catch(_){
      return null;
    }
  }

  async function saveNow(event){
    if(busy)return;
    if(typeof currentDraft==="undefined"||!currentDraft)return;

    event.preventDefault();
    if($("#mbdPhotoInput")?.files?.length&&!pendingPhoto){showMessage($("#importMessage"),"De gekozen foto is nog niet klaar. Wacht tot het voorbeeld zichtbaar is, of kies de foto opnieuw.");return;}
    event.stopImmediatePropagation();

    const title=($("#reviewTitle")?.value||currentDraft.title||"").trim();
    const author=($("#reviewAuthor")?.value||"").trim();
    const portions=($("#reviewPortions")?.value||currentDraft.portions||"").trim();
    const ingredients=($("#reviewIngredients")?.value||"").trim();
    const steps=($("#reviewSteps")?.value||"").trim();
    const sourceURL=currentDraft.sourceURL||"";
    if(likelyEnglishRecipe(title,ingredients,steps)){
      const msg=$("#importMessage");
      if(typeof showMessage==="function"&&msg)showMessage(msg,"Nog niet opgeslagen: de recepttekst lijkt nog grotendeels Engels. Laat de vertaling opnieuw uitvoeren of corrigeer de tekst eerst.","warn");
      return;
    }
    if(typeof importReviewReady==="function"&&!importReviewReady())return;
    const duplicate=localDuplicate(title,ingredients,sourceURL);

    if(duplicate){
      const message='Dit recept bestaat al'+(duplicate.mdb?' als '+duplicate.mdb:'')+'. Open het bestaande recept om het aan te passen.';
      if(typeof showMessage==='function')showMessage($('#importMessage'),message,'warn');
      return;
    }

    const btn=$("#saveRecipeBtn");
    const msg=$("#importMessage");
    const status=$("#mbdPhotoStatus");
    const oldText=btn.textContent;
    let reconciliationRequired=false;

    busy=true;
    btn.disabled=true;
    btn.textContent="Opslaan in Notion…";

    try{
      const data=await post("/api/notion/save",{
        title,
        author,
        ingredients,
        steps,
        sourceURL:sourceURL||null,
        collections:reviewMetadata().collections,
        warnings:currentDraft.warnings||[],
        extra:{...reviewMetadata(),
          dishType:$("#reviewDishType")?.value||"",mealMoment:$("#reviewMealMoment")?.value||"",cuisine:$("#reviewCuisine")?.value||"",sourceNotes:$("#reviewNotes")?.value||"",
          sourceKind:currentDraft.sourceKind||sourceKindFromUrl(sourceURL),
          sourceAuthor:author,
          method:currentDraft.method||"",
          category:currentDraft.category||"",
          portions,
          importReview:currentDraft.importReview
        }
      });

      const mdb=String(
        data.mdb||data.mdbId||data.recipe?.mdb||data.recipe?.mdbId||""
      ).toUpperCase();

      if(!/^MDB-[0-9]{4,}$/.test(mdb)){
        throw new Error("Notion gaf geen MDB-nummer terug.");
      }

      let photoOK=false;
      let photoError="";

      if(pendingPhoto){
        if(status)status.textContent="Foto uploaden naar Notion…";
        try{
          await post("/api/notion/photo",{mdb,...pendingPhoto});
          photoOK=true;
        }catch(e){
          photoError=e?.message||"foto upload mislukt";
        }
      }

      const notionURL=data.notionURL||data.notionUrl||data.url||data.recipe?.notionURL||"";
      const bookName=data.book?.name||data.bookName||"";
      const bookNo=data.book?.number||data.bookNo||null;

      try{
        if(state&&Array.isArray(state.recipes)){
          state.recipes.unshift({
            id:typeof uid==="function"?uid():("local-"+Date.now()),
            mdb,
            title,
            originalTitle:title,
            author,
            ingredients,
            steps,
            sourceURL,
            contentURL:sourceURL,
            notionURL,
            dishType:$("#reviewDishType")?.value||"",mealMoment:$("#reviewMealMoment")?.value||"",cuisine:$("#reviewCuisine")?.value||"",sourceNotes:$("#reviewNotes")?.value||"",category:$("#reviewDishType")?.value||currentDraft?.category||"",
            portions,
            ...reviewMetadata(),time:MBDMetadata.timeText(reviewMetadata()),
            book:bookName,
            bookNo,
            sourceKind:currentDraft?.sourceKind||sourceKindFromUrl(sourceURL),
            sourceAuthor:author,
            collections:reviewMetadata().collections,
            warnings:currentDraft.warnings||[],
            seeded:false,
            contentSynced:true,
            hasPhoto:photoOK,
            createdAt:new Date().toISOString()
          });
          if(typeof persist==="function")persist();
        }
      }catch(_){}

      const cleared=await window.MBDRecipeImportDraft?.clear({mdb,photoPending:!!pendingPhoto&&!photoOK});
      if(cleared===false){if(typeof showMessage==='function'&&msg)showMessage(msg,'Recept opgeslagen als '+mdb+', maar de lokale invoerkopie is nog niet bewaard. Je invoer blijft staan.','warn');return;}
      currentDraft=null;
      pendingPhoto=null;

      $("#reviewCard")?.classList.add("hidden");
      if($("#sourceUrl"))$("#sourceUrl").value="";
      if($("#sourceText"))$("#sourceText").value="";
      if($("#mbdPhotoInput"))$("#mbdPhotoInput").value="";
      if($("#mbdPhotoPreview")){
        $("#mbdPhotoPreview").removeAttribute("src");
        $("#mbdPhotoPreview").style.display="none";
      }

      const message=photoError
        ?"✅ Recept opgeslagen · "+mdb+". Foto niet opgeslagen: "+photoError
        :"✅ Recept opgeslagen · "+mdb+(bookName?" · "+bookName:"")+(photoOK?" · foto opgeslagen":"");

      if(typeof showMessage==="function"&&msg){
        showMessage(msg,message,photoError?"warn":"ok");
      }else if(msg){
        msg.textContent=message;
      }

      const again=saveAnotherButton();if(again)again.style.display="block";
      let view=$("#mbdViewSaved");
      if(!view&&again){
        view=document.createElement("button");view.id="mbdViewSaved";view.type="button";view.className="secondary";view.textContent="Bekijk opgeslagen recept";view.style.marginTop="8px";again.insertAdjacentElement("afterend",view);
      }
      if(view){
        view.style.display="block";
        view.onclick=()=>{
          const found=state?.recipes?.find?.(r=>String(r.mdb||"").toUpperCase()===mdb);
          if(typeof setScreen==="function")setScreen("recipes");
          if(found&&typeof showRecipeDetails==="function")setTimeout(()=>showRecipeDetails(found.id),80);
        };
      }
      if(typeof renderAll==="function")renderAll();
    }catch(e){
      reconciliationRequired=!!e?.reconciliationRequired;
      const message=(reconciliationRequired?"⚠️ Controle nodig: ":"⚠️ Niet opgeslagen: ")+(e?.message||e);
      if(typeof showMessage==="function"&&msg){
        showMessage(msg,message,"warn");
      }else if(msg){
        msg.textContent=message;
      }
      if(status)status.textContent=reconciliationRequired?"Controleer eerst de opslagstatus van "+e.mdb+". Niet opnieuw uploaden.":"Recept niet opgeslagen: "+(e?.message||e)+". Je invoer en gekozen foto zijn behouden.";
    }finally{
      btn.disabled=reconciliationRequired;
      btn.textContent=reconciliationRequired?"Controleer opslagstatus":oldText;
      busy=false;
    }
  }

  function install(){
    addPhotoBox();
    saveAnotherButton();
    const btn=$("#saveRecipeBtn");
    if(!btn||btn.dataset.mbdNotionSync==="1")return;
    btn.dataset.mbdNotionSync="1";
    btn.addEventListener("click",saveNow,true);
  }

  let timer;
  new MutationObserver(()=>{
    clearTimeout(timer);
    timer=setTimeout(install,40);
  }).observe(document.body,{subtree:true,childList:true});

  setInterval(install,700);
  install();
})();