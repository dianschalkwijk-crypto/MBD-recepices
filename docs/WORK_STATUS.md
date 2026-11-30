# MadeByDian duurzame werkstatus

Werkwijze op 28 november 2026 permanent aangescherpt op verzoek van de gebruiker: bestaande recept- en fotogoedkeuringen blijven afgerond. Geen herhaalde of volledige databasecontroles. Alleen nieuwe/open en gewijzigde onderdelen controleren. Zie AGENTS.md.

## Actieve opdracht AH-import

- [x] Officiële externe-receptenroute onderzocht; schema.org-acceptatie onderscheiden van bewezen AH-import.
- [x] Bestaande gezamenlijke boodschappenlijst hergebruikt; uitsluitend geselecteerde regels, hoeveelheden, merken en verpakkingen.
- [x] Afzonderlijke versleutelde export zonder nieuwe database of receptrecords gebouwd.
- [x] Herhaalde export en 'overgenomen' onderscheiden van bestelling; selectie niet automatisch wissen.
- [x] Zes nieuwe/gerichte unit-API-tests en relevante regressies, zes browserproeven en typecheck geslaagd.
- [x] Bestaand menu 5 december gericht technisch getest, geen receptinhoud of goedkeuringen opnieuw beoordeeld.
- [x] Preview gepubliceerd en HTTP-teruglezing gecontroleerd: 2c71a10, Vercel dpl_Aoe68ed3rEsJ2zBcchNiTppBGAJQ READY; drie producten in server-gerenderde Recipe/JSON-LD, HTTP 200 met tijdelijke previewtoegang. Geen productiepublicatie.
- [!] Praktijktest drie producten uitgevoerd door gebruiker: AH meldt ‘We konden de inhoud van het recept niet ophalen’. Test NIET geslaagd. Oorzaak (previewbescherming of importcompatibiliteit) niet vastgesteld. Dezelfde link niet opnieuw laten proberen.
- [ ] Bestaand Sinterklaasgourmetmenu van 5 december daadwerkelijk via AH geïmporteerd.
- [ ] Productiepublicatie na geslaagde praktijktests.

## Afzonderlijke afwijkingen

- 29 november, gerichte broncode-inspectie productinvoer en gourmet (geen gegevenswijziging): gourmetboodschappen gaan uitsluitend via ‘Naar mijn weekboodschappen’ met datumbevestiging naar `shopping_source` (`gourmet:<datum>`), niet rechtstreeks naar AH. De productlinkdialoog slaat uitlezen geheel over in de preview (`owner&&!testMode`) en opent dan een leeg productformulier. Productfotoherkenning is aanwezig, vereist aanmelding en een geconfigureerde AI-sleutel; het resultaat gaat naar een vooraf ingevulde productimport ter bevestiging. Live herkenning of sleutelconfiguratie niet getest. Geen toegang tot AH-winkelmandje bewezen. Volgende herstelstap eerst door gebruiker laten goedkeuren.

- 29 november 2026, uitsluitend kopieerfunctie bekeken op verzoek: knop `Kopieer lijst voor AH` staat bij Weekboodschappen → Deze week nodig. Gerichte lokale proef met twee fictieve vaste producten bevestigt dat de actuele regels aantallen en verpakking behouden en nul uitsluiten. De huidige kopieertekst laat het afzonderlijke merkveld weg (`2 verpakking Pasta 500 g` terwijl merk `Voorkeursmerk` opgeslagen is). Bij geweigerde klembordtoegang biedt de code alleen een melding, geen apart selecteerbaar tekstvak. Dit zijn open verbeterpunten; geen implementatie- of productieaanpassing gedaan. Een echte Safari-klembordproef is nog niet uitgevoerd. Volgens de nieuwe stapsgewijze afspraak wachten op gebruikersbeoordeling vóór herstel.

- AH-aanmelding: cloudbrowser vraagt om inloggen; veilige automatische aanmelding niet beschikbaar. Handmatige aanmelding is nodig voor de praktijkproef.
- Previewtoegang: onbeperkte alias-openstelling door automatische goedkeuringscontrole geweigerd; uitsluitend een deellink met zeven dagen geldigheid gebruikt. Of de AH-importer de noodzakelijke previewcookie/redirect volgt, moet nog blijken.
- Officiële partnerknop: geen actuele integratiespecificatie of actieve partnerautorisatie vastgesteld. Geen schijnkoppeling bouwen.
- Zeven aanvullende gerecht-notities in het gourmetmenu bevatten geen volledige ingrediëntenlijst; bestaande zes extra boodschappen zijn behouden. Geen ingrediënten verzinnen.
- [x] Fotoherstel afgerond op 28 november 2026: elf eerder goedgekeurde originele bronfoto’s aan de catalogus gekoppeld. Alle elf live `/api/notion/photo`-links geven HTTP 200, een afbeelding en exact dezelfde SHA-256 als het opgeslagen origineel. Alleen fotometadata gewijzigd; bij MDB-0238 tevens de bekende verkeerde Notion-verwijzing hersteld en de vorige verwijzing behouden. Receptinhoud en goedkeuringen ongewijzigd. Gerichte voor/na-back-up en bewijs privé in `original-source-photos-20261128/catalog-link-{before,after}-20261128.json` en `live-link-verification.json`. Geen nieuwe beelden of inhoudelijke hercontrole nodig.
- Bekende 44 afwijkende Notion-verwijzingen staan in een privéherstelmanifest. Alleen die verwijzingen behandelen wanneer dit werk hervat wordt, geen nieuwe volledige ronde.

Oudere afgeronde werkzaamheden en goedkeuringen blijven gelden. Deze checklist is uitsluitend voor de actuele wijziging; zij maakt geen oudere onderdelen opnieuw open.

## Kopieerlijst — afzonderlijke stap, 29 november 2026

- [x] Na expliciete toestemming beide tekortkomingen hersteld: afzonderlijk voorkeursmerk opgenomen (geen dubbele merknaam) en bij geweigerd/ontbrekend klembord een alleen-lezen tekstvak met knop ‘Selecteer alle tekst’.
- [x] Twee gerichte browserproeven geslaagd: desktop en iPhone-formaat. Succesvol kopiëren en geweigerd klembord met dezelfde tekst getest; aantallen/verpakkingen/merken behouden, volledige tekst selecteerbaar, boodschappen ongewijzigd. JavaScript-syntaxcontrole geslaagd.
- [x] Gebruiker heeft deze herstelstap goedgekeurd en daarna expliciet toestemming voor een preview gegeven. Geen productiepublicatie; AH-import en bestelling niet uitgevoerd. Bestaande eerder vastgelegde praktijktestvoorwaarde blijft gelden.

Voorbeeld met fictieve testproducten: `1 verpakking Voorkeursmerk Pasta (500 g per verpakking)` en `2 verpakking Vaste zuivel Melk (1 l per verpakking)`. Geen persoonlijke boodschappenhistorie opgenomen.

Preview voor kopieerherstel: commit `21f8853`, deployment `dpl_88uWSJrU4AnUBXiEY9UnDsE5yV9c`. Productie ongewijzigd. Tijdelijke toegang verloopt na zeven dagen; geen onbeperkte openstelling.

## Productlinks in preview — 29 november 2026

Gebruiker heeft gevraagd geconstateerde noodzakelijke herstelacties zonder herhaalde toestemming uit te voeren. De preview slaat productuitlezen niet meer over: gebruikt bestaande aangemelde sessie en bestaande beveiligde uitleesroute. Zonder aanmelding blijft de ingevoerde link staan met een gerichte melding. Bij lege/ontoegankelijke bron expliciete melding plus foto/screenshot-alternatief; geen stil leeg formulier. Gevonden velden blijven correcteerbaar vóór opslag.

Gericht getest: drie API-tests inclusief preview-uitlezen van gesimuleerde Product JSON-LD, geen writes en ontoegankelijke bron; twee browserproeven desktop/iPhone-formaat voor de previewroute en foto-alternatief; typecheck geslaagd. Dit bewijst geen live AH-bronbeschikbaarheid of echte fotoherkenning. Geen databasewijzigingen, geen productiebestelling/publicatie. Gourmetmenu vraagt bestaande afzonderlijke actie ‘Naar mijn weekboodschappen’; bewaren alleen vult die lijst niet.

Fotoherkenning: uitsluitend Vercel-configuratiemetadata gecontroleerd (geen sleutelwaarden): AI-sleutel is ingesteld voor productie en preview. Dit bewijst geen geslaagde herkenning. De foto-interface blijft bestaande herkenningsroute gebruiken en vraagt aanmelding; geen nieuwe dienst of tweede importmodule gebouwd.

## Gourmetweergave en bruikbare previewlinks — 29 november 2026

Op verzoek menu verbeterd: bestaande receptfoto’s in gekozen menu (geen beelden gegenereerd); knop ‘Minder gerechten voorstellen’ beperkt uitsluitend de huidige selectie en verwijdert niets uit catalogus; Luxe-proef van negen naar zes gerechten. Bestaande instelbare receptbatches behouden. A4-print uitgebreid met geselecteerde samengevoegde boodschappen, actieve voorbereidingstijd en print-CSS die knoppen verbergt.

Preview-export: drieproductenlink staat zichtbaar in een invoerveld met kopieerknop. Na aanmelding mogen de expliciet gekozen lokale previewregels versleuteld worden geëxporteerd; de API leest of schrijft daarvoor geen productieboodschappen. Maximaal 200 regels, begrensde payload, alleen productvelden, zeven dagen geldig. Tijdelijke Vercel-deeltoegang wordt in de URL meegenomen; werkelijke AH-acceptatie van die redirect/cookie is nog steeds onbewezen. Geen directe winkelwagenkoppeling voorgesteld: link benoemd als ‘Open AH (zelf toevoegen)’.

Gerichte tests geslaagd: vijf export-unit/API-tests; vier browserproeven desktop/iPhone-formaat voor foto's in menuselectie, selectie verkleinen, A4-print met boodschappen en lokale preview-export met testlink. Typecheck en JavaScript-syntax geslaagd. Testfixture miste aanvankelijk de bestaande kitchen-core-afhankelijkheid; fixture gecorrigeerd, productcode niet aangepast voor die fixturefout. Geen productiepublicatie; echte AH-importproeven blijven open.

Preview `081a611` / `dpl_Fc7RQjqH38cGEdt7Kt6BRMBLoaUE` READY. HTTP-teruglezing: app 200, testexport 200 met exact drie producten, gewijzigde menu- en exportcode aanwezig. Bewijs privé in `menu-export-20261129/deployment-verification.json`. Dit is geen geslaagde AH-importclaim.

## Handmatige AH-route na mislukte praktijktest — 29 november 2026

Op verzoek verdergewerkt met de bestaande kopieerlijst. Gewone Weekboodschappen toont kopiëren als hoofdactie en expliciet dat automatisch toevoegen aan AH niet beschikbaar is. Experimentele export blijft uitsluitend achter expliciete ontwikkelparameter `ahExportTest=1` bereikbaar; geen misleidende normale importknop. Bestaande exports niet verwijderd en boodschappen niet gewist.

Zes gerichte browserproeven geslaagd (desktop en iPhone-formaat): gourmet via ‘Naar mijn weekboodschappen’ komt in gezamenlijke lijst, herhaalde overdracht van dezelfde datum vervangt de bron zonder verdubbeling; kopiëren behoudt merken/verpakkingen en selecteerbare fallback; normale weergave toont geen mislukte importactie. Typecheck en syntaxcheck geslaagd. Geen echte bestelling, geen productiepublicatie, geen database- of receptwijzigingen. Nieuwe preview wordt voorbereid; eerdere inhoudelijke goedkeuringen blijven staan.

Handmatige-routepreview `c2d7232` / `dpl_EVCobttxQ5xcNvpdHkCwuv8NwLkn` READY; HTTP 200 en gewijzigde route teruggelezen. PR 23 blijft draft en beschrijving is bijgewerkt naar de mislukte AH-import en werkende handmatige route. Bewijs privé in `ah-fallback-20261129/preview-proof.json`.

## Bewaarde gourmetmenu’s herstellen — 29 november 2026

Gerichte alleen-lezen controle van bestaande account-menuhistorie (maximaal twaalf kopregels, geen cataloguscontrole): Sinterklaasgourmet 5 december 2026 staat online met 24 gerecht-ID’s. Geen menurecord gewijzigd.

Planner herstelt voortaan het laatst geopende bewaarde menu, of het nieuwste bewaarde menu wanneer er nog geen keuze is onthouden, in plaats van een lege selectie. Bovenaan staat ‘Mijn bewaarde menu’s’, met naam, datum en gerechtentelling en ‘Open bewaard menu’. Datum, aangepaste batches en gezinsgrootte worden hersteld. Gerichte catalogusquery neemt ook de geselecteerde bewaarde ID’s mee buiten de standaard startmenu’s. Online historie wordt accountgebonden lokaal gecachet. Bij opnieuw bewaren blijven bestaande aanvullende notities/boodschappen en overige menuvelden behouden.

Acht gerichte browserproeven desktop/iPhone-formaat geslaagd over de uitgevoerde runs: bestaande menuweergave/A4 en overdracht; lokaal bewaren, verwijderen uit selectie en heropenen met behoud van aantallen/datum/notities; aangemelde online historie uit fixture lezen en cachen zonder writes. Online fixture bevatte aanvankelijk een syntaxfout, gecorrigeerd; geen productiecode aangepast voor die testfout. JavaScript-syntax geslaagd. Dit bewijst het herstelgedrag met testgegevens, niet de zichtbaarheid in de Safari-sessie van de gebruiker. Op een ander previewadres is opnieuw aanmelden nodig voor online historie; lokale oudere previews blijven afzonderlijk intact.

Menuherstelpreview `f482eab` / `dpl_ELCb15PrBbr7EjsXE9YvnKzNvNe6` READY. Vaste branchalias `madebydian-recipes-dian-git-feature-f515fc-dianschalkwijk-8550.vercel.app` met tijdelijke deeltoegang technisch gecontroleerd: app HTTP 200, herstelcode en menuveldenbehoud aanwezig. Gebruik dit vaste previewadres voor volgende updates om lokale sessies niet steeds van oorsprong te laten veranderen. Productie en online menu’s ongewijzigd. Bewijs privé in `gourmet-restore-20261129/deployment-proof.json`.

## Luxe overzichtelijke startpagina — 29 november 2026

Gebruiker vraagt bestaande app direct visueel aan te passen, geen los ontwerptraject. Bestaande ongewijzigde foto `/assets/dian-recepten-thumbnail.webp` staat bovenaan met MadeByDian / Mijn recepten. Zes gelijkvormige knoppen in crème/donkergroen/goudstijl leiden naar de bestaande recepten, weekmenu, boodschappen, gourmet, mealprep en voorraad. Ook ondernavigatie heeft rustige lijniconen; Inbox heet Start. Bron-/importbeheer staat uitklapbaar onder Meer; bestaande receptinvoer blijft uitklapbaar op Start. Geen receptinhoud, foto's of gebruikersgegevens gewijzigd. Nieuw beeld niet gegenereerd.

Vier gerichte browserproeven desktop/iPhone-formaat geslaagd over twee runs: bestaand beeld geladen, foto eerst, gelijke knophoogtes, geen horizontale overflow, boodschappen/mealprep/gourmetknoppen en verplaatst beheer bereikbaar, startnavigatie werkt ook na serviceworker-overname en herladen. Screenshots lokaal bekeken voor layout; een aanvankelijke ongelijke knophoogte en afgebroken lange naam zijn hersteld vóór oplevering. Serviceworker v0.14.1 neemt nieuwe startbestanden in de precache op. Alleen previewpublicatie; productie blijft ongewijzigd.

Startpaginapreview `ff0fbba` / `dpl_CaaxjWHypeqopJnqeyY4gYopHcX9` READY op dezelfde vaste branchalias. App en nieuwe JS/CSS geven HTTP 200; fotoverwijzing en gelijke gridrijen teruggelezen. Bewijs privé in `home-style-20261129/deployment-proof.json`. Geen productiepublicatie.

## Goedgekeurde productiepublicatie — 29 november 2026

Gebruiker heeft expliciet ingestemd met publicatie van de vernieuwde startpagina, gourmetherstel/-print en weekboodschappen met handmatige AH-kopieerlijst. Dit is geen toestemming om de mislukte automatische AH-import als werkend te publiceren: die route wordt in productie ook serverzijdig geblokkeerd (GET/POST 503 met kopieeralternatief), niet alleen verborgen in de interface. Geen databasewijzigingen of migraties nodig.

Voor publicatie: actuele main/productie `e0ea4eb`, rollbackdeployment `dpl_CCh1VjGQPtGjKFFuQY4DnfesGSZM`. Bestaande overige open branches/PR’s niet samengevoegd. Volledige gitbundle vóór publicatie privé in `release-20261129/pre-release.bundle`. Eerdere gerichte back-ups van gewijzigde gegevens blijven behouden.

Publicatiecontrole geslaagd: 15 gerichte unit/API-tests, 26 browserproeven desktop/iPhone-formaat en typecheck. Testen betreffen de gewijzigde functies, geen recept-/fotohercontrole. Productie-AH-export GET/POST is expliciet getest als uitgeschakeld.

## Productfoto — opslagfout hersteld, 30 november 2026

Gebruikerscreenshot toont herkenningsvoorstel, maar online commit faalt: `week_menus.servings` is jsonb; `mbd_kitchen_commit` schreef daar een integer. Ook een productactie doorloopt aanwezige schema-v2-weken en kon daardoor mislukken. De testfixture gebruikte ten onrechte integer en is gelijkgetrokken met de bestaande productiestructuur.

Gerichte back-up van bestaande functiedefinities en betrokken accountgegevens privé in `kitchen-servings-20261130`. Migratie `20261130004659_preserve_week_servings_jsonb.sql` veilig toegepast: functie schrijft alleen owner/week/meals en behoudt bestaande servings-JSON. Schema-v2-porties staan al bij maaltijditems. Geen bestaande rij herschreven, geen recepten/foto’s opnieuw beoordeeld, geen RLS of autorisatie verruimd.

Vóór en na toepassing een PostgreSQL-transactieproef uitgevoerd met expliciete volledige ROLLBACK: tijdelijke week/productcommit, bestaande servings-sentinel behouden, herhaalde request-id zonder dubbele actie/revisieverhoging, eigenaarisolatie. Teruglezing bevestigt de herstelde functie actief. Negen gerichte kernel/API-tests geslaagd. Lokale Docker-integratietest kon niet starten door volle werkschijf; deze niet als geslaagd gemeld. Alleen opnieuw downloadbare testcaches opgeruimd. De werkende transactieproef is de databasevalidatie, zonder blijvende proefgegevens.

Bestaande gebruikersactie op de telefoon niet opnieuw aangemaakt of bevestigd: wachtrij kan via ‘Opnieuw synchroniseren’ met dezelfde request-id opnieuw proberen. Echte Safari-sync moet gebruiker nog terugmelden. Herkenning zelf is nog onvolledig: screenshotvoorstel mist 1 kg en toont onbewezen aantal 1; als afzonderlijke afwijking vastgelegd, geen foutieve volledigheidsclaim.

## Productherkenning, foto’s en gezonder kiezen — 30 november 2026

Gerichte reparatie op verzoek: herkenningsinstructie en servernormalisatie onderscheiden netto inhoud, voedingsclaim en expliciet bestelaantal. Ontbrekende package kan alleen uit ondubbelzinnige zichtbare etiketregels komen; ‘89 g proteïne’ wordt uitgesloten en zonder letterlijk aantalbewijs wordt quantity null. Voorbeeldregressie is de aangeleverde kwarkfoto (1 kg versus 89 g); dit is getest met zichtbare tekst/modelresponsfixtures, geen claim van een nieuwe echte modelaanroep op het chatbeeld.

Herkende producten krijgen duidelijke correcteerbare velden in plaats van uitsluitend een scheidingstekenregel. Alleen een kleine uitsnede van de productverpakking wordt na controle als privéthumbnail met het bestaande product bewaard; geen volledige screenshot, nieuw opslagbucket of AI-beeld. Een oorspronkelijke AH-productfoto wordt alleen uit de daadwerkelijke gestructureerde bron overgenomen. Bestaande producten kunnen via Aanpassen → Gegevens uit productfoto uitlezen worden bijgewerkt onder hetzelfde ID; foto/upload is ook handmatig mogelijk. Ontbrekende beelden krijgen een duidelijke toevoegoptie, geen verzonnen productfoto. Persoonlijke voorkeuren, weekaantallen en bestaande catalogus blijven behouden.

Foto en onderbouwde keuzehulp verschijnen bij vaste producten én bij geselecteerde weekregels. Voor smaakkwark/-yoghurt een voorzichtige vergelijking met naturel, zonder een claim dat de gekozen variant toegevoegde suiker bevat. Algemene schakelaar, allergie-/voorkeurfilters en geen automatische vervanging blijven gelden.

Gericht geslaagd: 13 unit/API-tests, typecheck en twee browserproeven desktop/iPhone-formaat voor bevestigde fotoimport, verpakking 1 kg, leeg onbekend aantal, opgeslagen thumbnail na herladen, zichtbaar advies in weekselectie, uitzetten advies en herstel van ontbrekende verpakking/foto onder bestaand product-ID zonder dubbel product. Synthetisch beeld en modelrespons gebruikt; werkelijke Safari-herkenning nog door gebruiker te bevestigen. Serviceworker v0.14.2 laadt de nieuwe keukenbestanden. Geen databasewijzigingen of recept-/fotocontroles.

## Originele AH-productfoto’s gekoppeld — 30 november 2026

Gebruiker vraagt ontbrekende beelden van de AH-website te halen. Uitsluitend de eigen bestaande vaste productcatalogus behandeld: 104 producten, aanvankelijk geen AH-links/foto’s. Originele foto’s opgezocht op publieke AH-zoek- en productpagina’s. Bron-SKU, naam/merk/soort en bekende verpakking vergeleken; definitieve pagina-JSON-LD en werkelijke afbeeldingsbytes gecontroleerd (HTTP 200, afbeeldingstype, decodeerbaar beeld). Geen beeld gegenereerd, geen receptfoto opnieuw beoordeeld.

87 originele AH-foto’s en bijbehorende bron/productlinks opgeslagen in de bestaande privé-huishoudstaat. Zeven bestaande onbekende verpakkingen zijn onbekend gebleven en als zodanig bij de fotobron gemarkeerd; foto-identiteit gebaseerd op ondubbelzinnige productnaam/merk/soort. Diepvries-aardappelschijfjes onderscheiden van gelijknamige verse variant via categorie en bewaarinformatie. Eerder correcte/eigen beelden niet overschreven.

Gerichte back-up privé in `ah-product-photos-20261130/household-before.json`; transacties met revisiecontrole en bestaande geauthenticeerde RPC, eigenaarrechten en idempotente verzoek-ID’s. Revisie 5 → 7. Afzonderlijke teruglezing bevestigt: alle 104 producten behouden, 87 verwachte fotolinks exact opgeslagen, overige productvelden/hoeveelheden en alle andere huishoudgegevens ongewijzigd. Boodschappen, bestellingen, menu’s en voorkeuren niet aangepast. Geen appcode of RLS gewijzigd; huidige live renderer ondersteunt deze originele AH-foto-URL’s al.

17 uitzonderingen zonder zekere match blijven open (onder meer onbekende/meervoudige verpakking, andere huidige verpakkingsmaat of meerdere varianten). Privélijst `remaining-final.json`; geen persoonlijke boodschappenlijst of geschiedenis in Git opgeslagen. Bestaande goedkeuringen blijven afgerond. Geen volledige databasecontrole uitvoeren en de 87 afgeronde koppelingen niet opnieuw laten beoordelen.

## Fotovoortgang na uitzonderingen — 30 november 2026

Op verzoek uitsluitend de 17 open productfoto’s verder onderzocht; de 87 afgeronde koppelingen niet opnieuw beoordeeld. Acht aanvullende originele AH-productfoto’s geverifieerd op de concrete productpagina en als decodeerbaar afbeeldingsbestand opgehaald. Nieuwe gegevens opgeslagen met bestaande RPC en revisiecontrole, geen andere velden aangepast. Voor twee onbekende verpakkingen blijft de bestaande maat onbekend; de fotobron is als zodanig gemarkeerd. Geen productgegevens of maten verzonnen.

Actuele teller: 104 producten, 95 gekoppelde originele AH-foto’s, 9 ontbrekend; 91% van dit fotowerk. Dit is nadrukkelijk geen percentage van de volledige app. Revision 7 → 8. Afzonderlijke teruglezing bevestigt alle nieuwe beelden en behoud van eerdere foto’s, producten, hoeveelheden en alle overige huishoudgegevens. Privébewijs `ah-product-photos-20261130/continue-before.json`, `continue-after.json`, `continue-proof.json` en bijgewerkte `remaining-final.json`.

Negen resterende specificatie-/bronblokkades: Bibigo beef, Zaans heel met/zonder sesam, kalfscroquetten zonder merk, snackcrackers 200 g tegenover huidige 100 g, ontbijtkoek 465 g tegenover huidige 485 g, dierenpasta 500 g tegenover huidige 550 g, Guigal zes flessen zonder bevestigde pakketfoto, snoeptomaat zonder verpakkingsmaat en kaas 2-pack zonder bevestigde uitvoering. Alleen ontbrekende gegevens aan gebruiker vragen; geen nieuwe volledige controleronde.

Gebruiker bevestigt Van Dobben voor bestaande kalfscroquetten 480 g. Originele AH-bron en foto daadwerkelijk opgehaald en gecontroleerd; merk, passende productidentiteit en foto aan hetzelfde product-ID gekoppeld na gerichte back-up. Revisie 8 → 9. Teruglezing: 96 van 104 foto’s (92%), 8 open; overige producten, aantallen en huishoudgegevens behouden. Bewijs privé in `ah-product-photos-20261130/van-dobben-{before,after,proof}.json`. Niet opnieuw beoordelen.

Gebruiker bevestigt Bibigo Beef Bulgogi 300 g. Originele AH-productpagina en decodeerbare productfoto gecontroleerd. Onder hetzelfde bestaande product-ID naam/variant, verpakking 300 g, passende productidentiteit en foto opgeslagen; geen nieuw product aangemaakt. Revisie 9 → 10. Afzonderlijke teruglezing bevestigt opslag, behoud van alle andere producten en huishoudgegevens. Fototeller 97 van 104 (93%), nog 7 open. Privébewijs `ah-product-photos-20261130/bibigo-{before,after,proof}.json`; niet opnieuw beoordelen.

Gebruiker bevestigt Zaans volkoren heel zonder sesam. Originele AH-productpagina wi582990 en decodeerbare foto geverifieerd; foto en bron gekoppeld aan hetzelfde bestaande product-ID, zonder naam/verpakking/aantallen te wijzigen. Gerichte privéback-up vóór commit, revisie 10 → 11. Afzonderlijke teruglezing bevestigt exacte patch en behoud van alle andere producten en huishoudgegevens. Fototeller 98 van 104 (94%), nog 6 open. Bewijs privé in `ah-product-photos-20261130/zaans-{before,after,proof}.json` en `zaans-verified.json`. Geen appcode/publicatie nodig; bestaande live renderer gebruikt deze gegevens. Niet opnieuw beoordelen.

## Verpakkingen onder één productkaart — 30 november 2026

Gebruiker kiest één kaart met uitklapmenu voor verpakkingsformaten, ook bij andere producten. Bestaande productrecords blijven afzonderlijk behouden; alleen dezelfde genormaliseerde naam/merk/voorkeursvariant/categorie wordt gegroepeerd. Kleinste bekende vergelijkbare inhoud standaard eerst; een reeds geselecteerde verpakking krijgt voorrang. Keuzemenu verandert geen weekhoeveelheden, receptkoppelingen of historie; plus/min geldt voor de zichtbare verpakking. Andere gekozen formaten blijven in Deze week nodig. Archief-, zoek- en geselecteerdfilter blijven per record werken. Verschillende smaken/merken blijven apart. Geen actuele Bonusprijzen geclaimd.

Alleen de open snoeptomaatgegevens aangevuld: originele publieke AH-bronnen voor 250 g, 500 g en 1 kg daadwerkelijk gecontroleerd, foto's HTTP 200 en decodeerbaar. Bestaand onbekend product-ID als kleinste voorbeeld 250 g behouden, oorspronkelijke productgegevens privé in hetzelfde record bewaard; twee aanvullende verpakkingen toegevoegd, niet automatisch geselecteerd. Gerichte privéback-up en revisiecontrole 11 → 12; aparte teruglezing bevestigt alle drie en behoud van overige producten en huishoudgegevens. Privébewijs tomato-{before,after,proof}.json en tomato-verified.json. Nu 106 verpakkingsrecords, 101 foto's, 5 open (95% fotowerk). Geen recepten of goedgekeurde beelden herbeoordeeld.

Geslaagd: 7 gerichte domeintests, TypeScript-typecheck, 2 nieuwe browserproeven desktop/iPhone-formaat (kleinste formaat, één kaart, afzonderlijke aantallen, wisselen zonder mutatie, behoud na herladen, geen horizontale overflow), 2 bestaande fotoherkennings-/alternatiefbrowserproeven. Serviceworker v0.14.3 en keukenbestanden v67. Productiepublicatie nog niet bevestigd.

Publicatie bevestigd: PR #26 samengevoegd als ec1bd5e6540a6cdf707ca1c7e48472eafdf75f8a. Preview dpl_A1HXk4MyjAd7yeanxogupnpfGsDw READY, geauthenticeerde HTTP-controle op beide gewijzigde JS-bestanden 200 en juiste functie aanwezig. Productie dpl_BBVeNKjKV7xV9TePJXe59h5pfTbi READY op het bestaande juiste project, alias madebydian-recipes-dian.vercel.app. Live HTTP 200 en verwachte inhoud/versie bevestigd voor homepage, kitchen-app.js, kitchen-core.js en service-worker.js. Browserflows lokaal getest; geen nieuwe echte Safari-/AH-accounttest geclaimd. PR aan chat koppelen geprobeerd, host meldt ‘No handler registered’; GitHub-PR bestaat en is merged.

## Open productfoto’s en actuele formaten — 30 november 2026

Gebruiker staat voorbeeldbeelden en meerdere verpakkingen toe. Alleen de vijf open bronnen opgehaald; actuele maten van crackers 100 g, gesneden ontbijtkoek 485 g en dierenpasta 550 g bevestigd op publieke AH-productpagina en foto HTTP 200/decodeerbaar. Voor wijn bronfoto één fles 0,75 l; voor nog ongespecificeerde kaas bronfoto stuk ca. 410 g. Geen foto-identiteit als exacte historische verpakking claimen.

Weergave ondersteunt daarom expliciet een bijschrift bij een voorbeeldfoto, zowel op vaste productkaart als weekregel. Bijschrift wordt uitsluitend getoond zolang de opgeslagen voorbeeld-URL overeenkomt met de huidige foto; een later vervangen eigen beeld krijgt geen verouderd voorbeeldbijschrift. Onderliggende verpakking/hoeveelheid wordt niet door de foto aangepast. Nieuwe actuele maten worden apart onder bestaande verpakkingskeuze toegevoegd; geen automatisch geselecteerde boodschappen. Data-opslag volgt pas na publicatie van de bijschriftweergave.

Vier gerichte browserproeven geslaagd op desktop/iPhone-formaat: zichtbaar voorbeeldbijschrift bij product en weekregel, behoud aparte aantallen en fotoherkenning/alternatieven. Typecheck geslaagd. Recepten en eerder goedgekeurde beelden niet gecontroleerd.

Afgerond: PR #27 merged als 1488f9a672cac4636de6c72cb56347d35ed974c8; productie dpl_FgjCziQDAxEQYxNEZFAELNGqu13K READY op bestaande productiealias. Preview JS HTTP 200 met bijschriftfunctie; live JS en serviceworker HTTP 200, juiste functie en v0.14.4. Daarna gerichte datawijziging via bestaande owner-RPC, revisie 12 → 13, back-up vooraf. Vijf open records behouden alle oorspronkelijke velden; uitsluitend voorbeeldfoto/bron/bijschrift toegevoegd. Drie actuele maten als aparte niet-geselecteerde records toegevoegd. Afzonderlijke teruglezing bevestigt alle acht wijzigingen, behoud van andere producten én volledige overige huishoudstaat. Privébewijs final-five-{before,after,proof}.json en final-five-verified.json.

Fotodekking nu 109 van 109 verpakkingsrecords (100% heeft een afbeelding), waarvan vijf expliciet als voorbeeld bij andere/onbevestigde verpakking gelabeld. Dit is geen claim dat alle historische verpakkingen exact op foto staan of dat de gehele app 100% af is. Kaasuitvoering 2-pack blijft onzeker en zichtbaar als controlepunt; geen inhoud verzonnen. Bestaande eerdere onzekerheidsmarkeringen blijven behouden. Geen nieuwe beelden gemaakt. AH Bonusprijzen/automatische bestelling blijven buiten deze oplevering. Geen persoonsgegevens of volledige boodschappenhistorie in Git. PR-artifactkoppeling geprobeerd maar host heeft geen handler; PR is wel daadwerkelijk merged.

## Filmpje: zoeken op kaas toont geen vaste producten — 30 november 2026

Aangeleverde schermopname 6,785 s daadwerkelijk bekeken via lokale videoframes. Gebruiker zit al in Weekboodschappen; zoekveld bevat Kaas, teller 109 vaste producten, geen resultaatkaart en geen uitleg. Oorzaak gerichte codecontrole: uitsluitend letterlijke substring op productnaam/merk/categorie/verpakking, terwijl Goudse extra belegen geen woord kaas heeft. Zoekfunctie uitgebreid met kaasbenamingen en meerdere zoekwoorden; geen verruiming naar alle zuivel. Bij nul resultaten duidelijke uitleg en Toon alle vaste producten, die alleen zoek-/weergavefilters wist. Geen productgegevens of weekaantallen gewijzigd.

Eerdere open UI-vraag meegenomen: bestaande dynamische receptenbibliotheekteller boven zoekveld geplaatst en groter groen weergegeven (23–30 px). Zelfde bestaande tellerbron, geen nieuw getal/databasecontrole. Gerichte typecheck, 2 domeintests en 2 browserproeven desktop/iPhone-formaat geslaagd: Kaas vindt Goudse, plus voegt weekregel toe, lege zoekopdracht herstelbaar, teller boven zoeken en groot genoeg, geen horizontale overflow. Serviceworker v0.14.5 en keukenbestanden v69. Productie nog niet bevestigd.

Tijdelijke uitvoerblokkade volle werkschijf opgelost door opnieuw downloadbare, ongebruikte Playwright-browsertaalpakketten te verwijderen; Nederlands en Engels behouden. Geen project- of gebruikersgegevens verwijderd.

Publicatie bevestigd: PR #28 merged 64156250c319fb8447313f62058fdc6ac52ac7a0; preview controle HTTP 200 met productMatches-functie. Productie dpl_2YtmvyBuXVLDhuHWoRdSgH7bPGzk READY op bestaande project/alias. Eerste onversieerde HTTP-aanvraag tijdens overgang zag nog vorige bestanden; aparte controle van daadwerkelijk gerefereerde v69-bestanden, serviceworker en homepage met releasequery geeft HTTP 200 en juiste nieuwe inhoud. Geen nieuwe echte Safari-test geclaimd. Geen databasewijziging. Artifactkoppeling PR geprobeerd, host heeft geen handler; PR bestaat en is merged.

## Gebruikersbevestiging en open Notion-linkmanifest — 30 november 2026

Gebruiker bevestigt kaas/zoeken correct en verklaart kaas afgerond. Bestaande voorbeeldfoto en verpakkingsinformatie behouden; deze goedkeuring niet heropenen en geen exacte 2-pack-uitvoering verzinnen.

Volgende eerder vastgelegde open werkset afgerond: uitsluitend 44 verwijzingen uit privémanifest stale-notion-links.json. MDB-0238 was al gecorrigeerd en is geheel overgeslagen. Bij overige 43 doelpagina’s daadwerkelijke Notion MDB-ID-eigenschap gecontroleerd, alle 43 exact gelijk aan catalogusnummer. Twee afwijkende titelvarianten bij deze 43 hebben hetzelfde exacte MDB-ID; titels/receptinhoud niet aangepast. Geen volledige recept-, foto- of databasecontrole.

Vóór wijziging gerichte volledige back-up van alleen deze 44 records. Alle 43 oude links kwamen overeen met manifest; atomaire transactie controleert per record oude URL plus updated_at, past uitsluitend notionURL aan en bewaart oude URL in bestaande previousNotionURLs. Geen Notionpagina aangemaakt of gewijzigd. Afzonderlijke teruglezing bevestigt alle 43 verwachte patches, behoud van alle overige receptvelden en volledig ongewijzigde al afgeronde MDB-0238. Receptnummers, inhoud, foto’s, goedkeuringen en collecties ongewijzigd.

Gerichte live read-only Supabase REST-aanvraag met dezelfde publieke clienttoegang als app geeft HTTP 200, alle 43 nieuwe links. Bestaande catalog-reconcile-core met deze 43 voor/na-records uitgevoerd: linkcorrecties komen over in bestaande apprecords. Geen nieuwe code of Vercelpublicatie nodig; app ontvangt ze via bestaande synchronisatie. Geen fysieke Safari-sessie geclaimd. Privébewijs original-source-photos-20261128/links-{before,verified,after,live-proof}-20261130.json. Manifestwerkset 44/44 afgerond: 43 hersteld, 1 eerder klaar; niet opnieuw beoordelen.

## Informatieaanvulling · R-20261130-01 — 30 november 2026

Nieuwe opdracht: beschikbare gesprekken/projectbronnen aanvullen, geen hercontrole. Beschikbaar: huidige chat, vier pagina’s in bestaande recepten-Space, bestaande Notion-planning/voorraad/wachtrij, twee aangeleverde tekstbestanden en huidige repository. Oudere losse ChatGPT-gesprekken en hun daadwerkelijke export zijn niet rechtstreeks beschikbaar. Bestaand gedeeld Life & Planner-importregister niet gelokaliseerd via beschikbare Spaces, lokale bestanden, Notion-zoekvragen en bestaande importtabellen; geen tweede register of database gebouwd. Bestaand centraal Notion-werkoverzicht aangevuld met unieke resterende punten en batchlog; teruglezing bevestigt batch R-20261130-01.

Vijf ontbrekende receptnotities met door gebruiker aangeleverde screenshottranscripties gevonden. Gerichte duplicaatcontrole op bronlinks, titels en inhoud; geen bestaande match. In één transactie met bestaande toewijzingslock en mbd_save_scanned_recipe toegevoegd als MDB-0848–0852. Bestaande nummers niet aangepast; geen vrijgekomen nummer hergebruikt. Bronhoeveelheden/opbrengst en stappen integraal behouden, onbekende hoeveelheden/totale tijden niet ingevuld. Sociale bron niet onafhankelijk geopend; user_screenshot_transcription, geen nieuwe goedkeuring geclaimd. Foto’s niet beschikbaar als gekoppelde bestanden; hasPhoto=false en photoPending=true, geen nieuwe beelden. Oorspronkelijke Notion-notities behouden en aangevuld met importnummer/batch. Vijf records volledig teruggelezen en met voorgestelde brontekst vergeleken; live app-client REST HTTP 200 met exact dezelfde vijf records. Geen eerdere receptrecords gewijzigd. Privébronback-ups en bewijs in information-intake-20261130, buiten GitHub.

Bronrouting: algemene VN-opleiding/NAS/fotoarchief blijft Life & Planner; receptspecifieke video’s/publicaties bij Recepten. Reeds geslaagde VN-startoefening niet opnieuw gepland. Voorradbasis en historische IN HUIS-notities niet als actuele voorraadstanden overgenomen. Voorkeuren niet als allergie behandeld; geen instellingen of sterren gewijzigd. Facebookwachtrij van 22 niet-geïdentificeerde links behouden, geen recepten uit ongelezen inhoud gemaakt. Beide tekstbijlagen bevatten eerdere controleprompts, geen nieuwe receptbron; geen volledige controles herstart.

Nieuwe bestaande-appfunctie Meer → Gegevens → Gesprekken aanvullen uit ChatGPT-export. conversations.json lokaal lezen, batches van tien, actieve gespreksvertakking en originele tekst/spreker/bronlinks behouden, routevoorstellen, bestaande MDB/MBD/MBDG- en bronlinkmatches, SHA-256-vingerafdrukken, identieke fragmenten overslaan, assistentvoorstellen niet als goedgekeurd behandelen, voedingsinformatie expliciet als onbevestigde broninformatie. Niets automatisch uploaden of naar recepten/allergieën schrijven. Downloadbaar privé-overdrachtsrapport met hervatpositie en exportvingerafdruk; hervatten uitsluitend met dezelfde export. Optioneel verwerkt-overzicht uit het bestaande gedeelde register lezen; ontbrekend register en niet-gesynchroniseerde voorstellen duidelijk benoemd. Dit is inventarisatie-/overdrachtsondersteuning, geen claim van al verwerkte afwezige export of actieve centrale koppeling. ZIP uitpakken vereist, JSON maximaal 80 MB.

Boterafwijking gericht hersteld: substring zout sloot ongezouten uit en kon netto inhoud op dezelfde etiketregel verwijderen. Alleen hele voedingswoorden uitsluiten. Tekstfixture Kerrygold ongezouten 250 g herkent 250 g; zonder zichtbare inhoud blijft die leeg en bestelaantal onbekend. Niet geclaimd dat het actuele gebruikersbeeld opnieuw door AI is gelezen.

Gericht geslaagd: 7 unit-tests (export/routing/herhalen/actieve branch/voedingsinfo en productherkenning), TypeScript; desktop/iPhone-browserproeven voor 10+1 gesprekken, lokaal bewaren en hervatten na herladen, expliciete onzekerheid, veilige weergave van HTML-achtige broninhoud en nul POST-/receptwrites. Serviceworker v0.14.6. Preview/productie nog niet bevestigd.

Batchcheckpoint: toegevoegd 5 recepten; bestaande inhoudelijke aanvullingen 0; doublures/oudere controles niet opnieuw toegepast; geen beelden gegenereerd. Centrale status en privébronmanifesten opgeslagen. Volgende batch wacht op daadwerkelijke ChatGPT-export en vindbare bestaande gedeelde-registerlocatie; vijf originele foto’s, NAS-videobestanden en afgeschermde socialinhoud blijven concrete bronafhankelijkheden. AH-accountoverdracht/Bonusprijzen niet bewezen, mislukte externe-receptpraktijktest niet herhaald.

R-20261130-01 gepubliceerd: PR #29 merged als 80d8c2572e086f36a93a22a4a5561134705777b1. Preview dpl_B9c6UvfvCf1wbYSY1Esz783ozpMv READY, beschermde HTTP 200 met juiste invoer/hervatpagina. Productie dpl_FBRNnSp2eNXxWjQuwK7WJHnvAVLP READY op bestaande alias. Na omschakeling HTTP 200 en juiste inhoud van chat-export.html, chat-export-core.js, chat-export-app.js en serviceworker v0.14.6. Eerste aanvraag vóór productie gereed was nog 404; na READY geslaagde controle. Bestaande datafunctie en nieuwe vijf recepten eerder live via publieke app-REST teruggelezen. Geen fysieke Safari- of werkelijke privé-exporttest geclaimd. PR-artifactkoppeling geprobeerd; host heeft geen handler, GitHub PR wel merged.

Geheugenzoekfunctie met drie gerichte recepten/allergie/VN-termen leverde geen resultaten; niet gelijkstellen aan toegang tot alle oude ChatGPT-herinneringen. Centraal Notion-werkoverzicht bijgewerkt met publicatielink en hetzelfde vervolgcheckpoint; geen tweede centraal register. Zonder de feitelijke gesprekkenexport, gedeelde registerlocatie, oorspronkelijke foto's/video's en eventueel accounttoegang blijven die bronafhankelijke onderdelen geblokkeerd. Geen succesvolle AH-bestelling, Bonusprijsverbinding, NAS-overdracht of volledig afgevinkte masteropdracht geclaimd.

## I-20261130-02 · centraal register voorbereiden zonder export

Gebruiker vraagt expliciet zelfstandig verder te bouwen en ontbrekende export als één centrale taak te bewaren. Gerichte zoekactie vindt bestaand werkoverzicht en appregister, geen bruikbaar afzonderlijk bronregister. Eén centraal Notion-importregister aangemaakt onder het bestaande werkoverzicht (geen nieuwe app of Supabase-project), schema teruggelezen en werkende inline tabel toegevoegd. Vier bestemmingen Life & Planner / Recepten / Kids / Kledingkast. Vijf eerder werkelijk geïmporteerde bronrecepten 0848–0852 met bronversiehash, doelrecord en bewijs als Verwerkt opgenomen; geen recepten opnieuw geïmporteerd of goedgekeurd. Andere appgegevens niet verzonnen of gekopieerd. Metadata-/bronregisterlocatie in import-routing.config.json, geen privébroninhoud in Git.

Centraal werkplan: oudere exporttaakvermeldingen omgezet naar verwijzingen; exact één checkbox MBD-IMPORT-CHATGPT-EXPORT toegevoegd en teruggelezen. Checkpoint I-20261130-02 bevestigd. Ontbrekende export blokkeert alleen de daadwerkelijke exportverwerking, niet verdere ontwikkeling. Vooraf gelezen centrale inhoud en gewijzigde inhoud privé bewaard in central-import-register-20261130; bronrecepten/back-ups uit vorige batch blijven geldig.

Routering hersteld: MBD-kledingnummers gaan niet vanzelf naar recepten; MDB/MBDG, KID en MBD gescheiden. Gemengde onderwerpen één hoofdroute Life & Planner met gerelateerde appverwijzingen. Bronlinkmatches tegen centraal register behouden nieuwe correcties; niet hele berichten overslaan omdat een bron al bestaat. Vier overdrachtspakketten zonder appwrites. Herhaalbare bronversiemerge, gewijzigde inhoud als voorstel en conflicterende bestemmingen zonder overschrijven. Verwerkt vereist bestaand doelrecord plus opslagbewijs. Dit is voorbereiding; automatische schrijfadapters voor de andere drie apps niet gebouwd/geclaimd en Notion-concurrentie niet als atomisch voorgesteld.

Bestaande receptenapp kan centraal privéregister lezen via expliciete beheerderaanmelding: nieuw GET-pad in bestaande API, bestaande Supabase is_admin, bestaande Notion-integratie. Anon/leden geen toegang; writes geweigerd, no-store, begrensde paginering en zichtbare partiële selectie. Werkelijke serverintegratietoegang vanuit een aangemelde gebruikerssessie moet nog worden bevestigd; Notion-tool kan de vijf werkelijke registerrecords teruglezen. Geen servicegeheim in frontend; exportinhoud blijft lokaal. Handmatig JSON blijft ondersteund.

Gericht geslaagd: 8 unit-/API-tests over vier routes, nummerprefixen, bronversie-idempotentie, wijzigingen/conflicten, bekende bron + nieuwe correctie, alleen-lezen en anon/ledenblokkade/paginering; typecheck. Vier browserproeven desktop/iPhone voor registerlezen met authfixture, vier routes, behoud nieuwe informatie en bestaand privébatch-/hervatgedrag. API/auth in browser synthetisch, geen echte andere-appsynchronisatie geclaimd. Serviceworker v0.14.7 en export-app v2. Preview/productie nog niet bevestigd. Centrale Notion-voorbereiding en registervulling al daadwerkelijk uitgevoerd; geen recept-/fotogegevens gewijzigd.

I-20261130-02 gepubliceerd: PR #30 merged 92562cdd3f70b700137e0b3308a8917bc1b0c49a; preview dpl_GuFqVUu7iqJX1CjopSb8vHxmZq35 READY met pagina/module HTTP 200 en anonieme API 401. Productie dpl_5Z6wGPbtxtEZFBu7SWgnffovS5BQ READY op bestaande alias; live chat-export.html, export-app v2, register-core en serviceworker v0.14.7 HTTP 200 en verwachte inhoud; echte anonieme registeraanvraag 401. Geen geauthenticeerde productie-Notion-read of vier automatische schrijfkoppelingen geclaimd. Inline Notion-view teruggelezen: vijf werkelijke registerrecords, geen extra rijen. Eén centrale exporttaak bevestigd. Centraal werkplan bijgewerkt met publicatie/hervatpunt. Artifactkoppeling PR geprobeerd maar oproep bleef hangen en is beëindigd; GitHub-PR wel daadwerkelijk merged.

Hervat na I-20261130-02; oudere bronbatch niet herhalen. Export is één uitgestelde bestandsafhankelijkheid, niet een blokkade voor alle ontwikkeling. Volgende ontwikkelstap: vier appadapters/authenticatie en bevestigde registerstatusovergangen voorbereiden bij beschikbare repository-/apprechten. Andere appschrijfbestemmingen nog niet geverifieerd; geen gegevens daarheen gekopieerd of nieuwe apps gebouwd.

## Ontvangst Life & Planner in MBD Recepten

De bestaande pagina Gesprekken aanvullen opent nu een `mbd-routing-v1`-bestand voor Recepten. Alleen expliciet voor deze app bestemde bronvoorstellen worden gelezen. Dubbele inhoudshashes worden in de weergave gebundeld; bekende bron-ID’s worden vergeleken met de al beschikbare centrale Notion-projectie. Een match met dezelfde versie en aantoonbare centrale status wordt als eerder verwerkt getoond. Verschillende versies blijven beschikbaar als voorstellen. Gesprekstekst blijft in het geladen bestand en in de sessie, zonder extra register of receptopslag. De originele bijlage blijft in het overdrachtsbestand.

Getest: 6 gerichte bestaande importtests, TypeScript en 4 Chromium-browserproeven op desktop- en iPhone-formaat, inclusief afwijzing verkeerde bestemming, veilige tekstweergave, ontdubbeling, bestaand registerbewijs en nul POST-verzoeken. Browser gebruikt synthetische broninhoud en authfixture. Geen productie- of gegevensmutatie uitgevoerd.
