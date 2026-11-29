# AH externe receptimport

Status: gebouwd en gericht technisch getest; preview 2c71a10 is READY en de exportpagina geeft HTTP 200 met drie ingrediënten. AH-praktijktest en productiepublicatie staan open.

## Officieel bevestigd

AH beschrijft Mijn recepten → Extern recept voor links van andere websites. Dat bevestigt de gebruikersroute, geen specifieke ondersteuning van onze JSON-LD-export of een openbare bestel-API.

- https://www.ah.nl/klantenservice/over-albert-heijn/allerhande (geraadpleegd 28 november 2026)
- https://nieuws.ah.nl/albert-heijn-stelt-add-to-list-widget-open-voor-externe-receptenwebsites/ (27 december 2016)
- https://www.ah.nl/privacy/online-diensten (beschrijft geselecteerde partners en AH-knop)
- https://schema.org/Recipe

De oude partnerprogrammalink verwijst nu naar een algemene missiepagina. Geen actuele widget-specificatie, actieve partnerautorisatie of bestel-API voor MadeByDian vastgesteld. Er is geen partnerknop geïmiteerd en geen contactbericht of aanvraag verstuurd.

## Implementatie

De bestaande `MBDKitchen.shopping` berekent de selectie: vaste producten, weekmenu, mealprep, gourmet en losse recepten blijven één lijst. De gebruiker selecteert alleen benodigde regels. Nul en niet-geselecteerde regels worden uitgesloten; de bestaande combinatie van compatibele hoeveelheden blijft leidend. Merken en verpakkingen blijven letterlijk behouden, geen stilzwijgende alternatieven. Bestaande optionele gezondere alternatieven blijven werken.

De server controleert de aanmelding en actuele keukenrevisie en leest de geselecteerde regels uit de bestaande privékeukenstatus. Een export schrijft niets naar Supabase en verandert geen recept, voorraad, boodschappenhoeveelheid of bestelstatus.

Alleen de geselecteerde namen, merken, verpakkingen, hoeveelheden en eenheden worden opgenomen. Geen gebruikers-ID, datum van gezinsactiviteiten, menunamen, historie, sterren, allergieën of sessies. De compacte snapshot is AES-256-GCM versleuteld met een aparte serversleutel `MBD_AH_EXPORT_SECRET`, bevat een authenticatietag en verloopt na zeven dagen. Iedereen met de link kan de geselecteerde producten lezen; dit staat vóór het maken van de link in de interface. Geen indexering, externe scripts of referer; geen gedeelde recept- of productcatalogus aangemaakt.

De HTML bevat zichtbare ingrediënten en dezelfde server-gerenderde schema.org Recipe/JSON-LD. De pagina benoemt expliciet dat het om een menu-boodschappenexport gaat, geen nieuw gerecht. Dit is een te testen importkandidaat. AH-productmatching, merktrouw, verpakkingsmatching en huishoudelijke artikelen zijn niet gegarandeerd. De bestaande kopieerlijst blijft beschikbaar.

Dezelfde selectie hergebruikt lokaal dezelfde nog geldige link, met aparte markering 'overgenomen'. De app voegt zelf niets toe bij AH; dubbel toevoegen in AH blijft daar te controleren. Een export of overgenomen-markering reset niets. Alleen de bestaande bevestiging van een werkelijke bestelling/aankoop kan de weekselectie wissen.

Preview exporteert geen persoonlijke productiedata via POST. Een vaste openbare drievoudige testselectie is uitsluitend beschikbaar in preview: 300 g tomaten, één verpakking pasta van 500 g en één verpakking melk van 1 l. Geen productiegegevens of extra receptfoto's nodig.

## Gerichte validatie

- 16 unit/API- en relevante keuken/deelregressietests geslaagd.
- Zes browserproeven voor de gewijzigde exportfunctie geslaagd op desktop en iPhone-formaat: selectie, behoud aantallen, hergebruik link, importmarkering zonder reset, herladen en server-gerenderde drieproductenschema. De serviceworker laat de exportpagina ongewijzigd.
- Typecheck geslaagd.
- Het bestaande menu van 5 december 2026 is uitsluitend gericht uitgelezen: 24 recepten, zes aanvullende boodschappenregels, 115 gecombineerde exportregels. Versleutelde roundtrip slaagt; bestaande menugegevens ongewijzigd. Zeven losse gerecht-notities worden niet omgezet naar verzonnen ingrediënten. Tokenlengte 2388 tekens; acceptatie van die URL-lengte bij AH nog niet bevestigd.
- Privétestmateriaal, menudata, sleutel en exacte boodschappen staan uitsluitend buiten GitHub in `/workspace/scratch/ah-import-20261128`.

## Concrete blokkade

De preview vereist tijdelijke Vercel-deeltoegang; HTTP-teruglezing met een cookiejar slaagt. Of AH dezelfde redirect/cookie ondersteunt, is nog niet bevestigd. Een onbeperkte openbare alias werd niet toegestaan; geen beveiligingsinstellingen van het productieproject aangepast.

De officiële AH-importpagina is in de cloudbrowser geopend en vraagt om aanmelden. De beveiligde automatische aanmelding gaf `unavailable`; er is geen AH-import of bestelling uitgevoerd. Een echte praktijktest kan alleen na handmatige aanmelding in die browser of een gebruikersproef in de AH-app.

## Publicatiepoort

Eerst de drie producten daadwerkelijk in AH importeren en controleren op aantallen, productkeuze, behoud van de MadeByDian-selectie en dubbele toevoegingen. Pas daarna het opgeslagen gourmetmenu praktisch testen. Geen bestelling plaatsen voor deze test. Pas na beide geslaagde praktijktests de preview naar productie brengen en een afzonderlijke productiesleutel configureren. Geen productiepublicatie of succesvol AH-importresultaat claimen voordat dit bewijs bestaat.
