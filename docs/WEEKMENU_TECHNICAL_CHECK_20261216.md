# Weekmenu · technische controle · 16 december 2026 Europe/Amsterdam

## Actuele aanvulling · 19 december 2026

- Opslag/readback/replay nu werkelijk getest via bestaande Supabaseconnector met authenticated/transactielokale eigen context; alles in ROLLBACK. Na afloop revisie26,26acties en beide menu-/datafingerprints ongewijzigd. Geen nieuwe rollen/grants of database. De gebruikers-API zonder sessie blijft terecht401; beschikbare geautoriseerde SQLconnector is een bestaande alternatieve route.
- Juiste opslag verduidelijkt: public.week_menus bevat schema-v2weken; mbd_kitchen_read combineert dit met de overige mbd_kitchen_state.
- PDF-/afdrukfunctie nu gebouwd en gepubliceerd in bestaande keukenplanning, met gekozen periode (ook over2kalenderweken), originele klikbare MDBs, echte ingrediënten/stappen, gecombineerde boodschappen en expliciete onbekend-waarschuwingen. PDFscript scripts/render-week-document.mjs gebruikt dezelfde kern en schrijft niet naar de database.
- Uit4bestaande opgeslagen maaltijden een privécontrolePDF gegenereerd:4pagina’s,4correcte MDB-URI-annotaties. Dit is geen nieuw definitief weekmenu. Bestand: /workspace/private-backups/week-output-check-20261219/Weekmenu-bestaande-opslag-controle.pdf · SHA25659ddbb4d3f5ed992f0e79c00849e8b56f6e66b0bc7814675e00a0812b236d81e.
- Gerichte livecontrole vond eerst echte rootredirectfout: gekozen week werd weggegooid. Hersteld via whitelist-navigatiehelper. Productie dpl_AB73AqSfWCCpoponn761S5sTCXUE READY op e0180325dd454fbd4eed3758fe0b9845c81a5671 (PR83, naPDF-PR82). Live307 behoudt week/testmodus;2livebrowserchecks desktop/iPhoneformaat slagen nu inclusief geëxporteerde PDF met juiste link.2redirecttests,3documenttests,6bestaande planningshelpers en typecheck geslaagd.
- Bestaande automatisering bijgewerkt en exact teruggelezen: alle voorafgaande instructies, maandonderdelen, planning, tijdzone en vakantiepauze behouden. Veilige connectorroute/PDFscript/replay/periodelock toegevoegd; concrete fout als connector/bestandsuitvoering tijdens die run niet beschikbaar is. Geen nieuwe taak aangemaakt.
- Oudere online user_preferences-rij heeft lege uitsluitingen. Die vervangt de expliciete actuele gebruikersinstructies niet. Geen voorkeuren gewijzigd of onjuiste allergieveiligheid geclaimd.

Directe bestaande weken: https://madebydian-recipes-dian.vercel.app/?week=2026-11-23 en https://madebydian-recipes-dian.vercel.app/?week=2026-11-30 . In de app: Weekmenu → Afdrukken / PDF; eigen account nodig voor online eigen menu’s.

**Gereedheidsgrens:** opslag- en PDF-onderdelen nu aantoonbaar getest en gepubliceerd. De volledige geplande productie-uitvoering met een nieuw do–wo menu, actuele selectie en beide Bonusweken is op verzoek niet gestart tijdens vakantie. Beschikbaarheid van connectoren/bestandsuitvoering in die toekomstige run is geen bewezen feit. Pauze blijft staan; geen volledig scheduler-succes claimen. Filmrecepten waarvan de link geen video/tekst vrijgeeft blijven een afzonderlijk open punt.

Geen nieuw definitief weekmenu gemaakt/opgeslagen. Geen recepten, MDB-nummers of bestaande menu’s gewijzigd. Dit rapport onderscheidt werkende appfuncties van de nog ontbrekende automatische eindketen.

## Geconstateerd

- Bestaande automatisering `6a658fbea2e081918171eb53e62ce144` (‘Weekmenu met AH Bonus’) staat gepauzeerd. Planning dinsdag10:00 Europe/Amsterdam behouden. Laatste geregistreerde uitvoering1december is infrastructuurstatus completed; beschikbare resultaattekst is afgekapt en bevat zelf samengestelde gerechten zonder MDB-links, geen aantoonbaar PDF-/app-opslagbewijs en tegenstrijdige prijs-totalen. Dat is geen bewijs van een volledig geslaagde keten.
- De oorspronkelijke opgeslagen opdracht vroeg geen catalogusgebonden MDB-selectie, directe MDB-links, app-opslag of PDF. Hierdoor kon alleen een ChatGPT-antwoord als klaar gelden.
- Live Vercel /api/health HTTP200. Gerichte Supabase-public.mbd_catalog-read voor MDB0323/0441 HTTP200, beide bestaande recepten met ingrediënten/stappen. /r/MDB-0323 HTTP200 met juiste nummer. Geen volledige databasehercontrole.
- Live GET /api/app?kitchen=1 zonder gebruikerssessie HTTP401: ‘Log in via Mijn account voor veilige opslag en synchronisatie.’ Dit is bedoelde privébeveiliging, geen bewijs van defecte database. Aan de automatisering is geen werkende geautoriseerde gebruikerssessie/app-schrijfkoppeling aangetoond. Publieke catalogustoegang geeft geen schrijfrecht. Actuele persoonlijke voorkeuren en bestaande online menu’s daarom niet als gelezen voorstellen.
- Huidige keukenplanning: private mbd_kitchen_state.data.weeks via mbd_kitchen_read/commit en revision/action-id replay. Oud archief: mbd_week_menu_archive plus lokale state.weekArchive; bij niet aangemeld gebruik is er lokale opslag. ChatGPT-resultaten worden niet vanzelf naar die tabellen overgenomen.
- Geen automatische PDF-export-/app-opslagstap gevonden in de opgeslagen opdracht of keuken-API. Automatische PDF-generatie met werkende links is dus niet succesvol getest en niet gereed verklaard.

## Uitgevoerd en getest

- Back-up oorspronkelijke automatisering: /workspace/private-backups/weekmenu-automation-before-20261215.json · SHA25649ad4f47c32ba3c6bcb4ff90ae440ff17a750627f3c157b2253ebaa994ee2bbe.
- Aan dezelfde bestaande opdracht eindvoorwaarden toegevoegd: alleen bestaande MDBs, verifieerbare receptlinks, brongrediënten/porties, totale tijden, persoonlijke uitsluitingen, twee gedateerde Bonusweken, PDF-linkcontrole, veilig teruggelezen app-opslag en concreet foutverslag per stap. Bestaande prompt ongewijzigd als prefix behouden incl. maandelijkse voetbalonderdelen. Na update teruggelezen: originele prompt behouden, planning/tijdzone identiek en pauze behouden. Geen onmiddellijke run gestart.
-25gerichte domein-/API-tests geslaagd: onbevoegde toegang weigeren, revisieconflict opnieuw proberen, vaste actie-ID niet dubbel toepassen, ingrediënten combineren zonder onverenigbare eenheden te mengen, bronporties niet gokken, pakketberekening en boodschappenherkomst behouden.
-6keuken-browserchecks desktop/iPhoneformaat geslaagd in lokale testmodus (geen productieopslag); menu→ingrediëntenboodschappen/verpakkingen/herladen.2weekplannerchecks geslaagd na actualiseren van de verouderde testselectoren voor compacte kaarten/Meer opties; productcode daarvoor niet gewijzigd. Eerste mislukkingen betroffen oude testverwachtingen over verwijderde kaartlinks en een ingeklapt deelmenu, niet bewezen opslagfouten.
- AH publieke /bonus en /bonus/volgende-week beideHTTP200; gerichte officiële havermoutproductpaginaHTTP200 met gestructureerd prijsveld. Hiermee is bronbereikbaarheid gecontroleerd, niet de juistheid van prijzen/productkeuzes of acties in beide weken van een nieuw menu. Geen nieuw menu gekozen wegens vakantie. Komende onbekende acties blijven onbekend. Geen onbewezen korting of kassabedrag opgeleverd.

## Waar terugvinden

- App: https://madebydian-recipes-dian.vercel.app/ → Weekmenu. Huidige keukenplanning via weekdatum. Oudere bewaarde menu’s via bestaande weekplanner/‘Opgeslagen weekmenu’s’. Alleen eigen lokale of aangemelde accountgegevens zichtbaar. Er is geen nieuw automatisch menu in de app opgeslagen tijdens deze controle.
- Bestaande automatiseerchat: https://chatgpt.com/c/6a658f92-9e2c-83ed-b1a7-45f8f23cbe79 (privé). Een chatantwoord is geen app-opslagbewijs.

## Gereedheid volgende uitvoering

**Niet volledig technisch gereed verklaard.** Appdomeinfuncties en publieke recepttoegang werken in de genoemde beperkte tests. Nog niet geslaagd: geautoriseerde automatische app-opslag met readback, persoonlijke voorkeuren uit dezelfde eigenaarcontext, volledige automatische PDF-keten, concrete product-/Bonuscontrole voor beide doelweken. Opdracht blijft op vakantiepauze. Beveiliging niet omzeild en geen nieuwe database, automatisering of betaalde dienst aangemaakt. Geen volgende volledige geslaagde run claimen op basis van promptaanpassing.
