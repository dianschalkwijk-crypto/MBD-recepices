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
- [ ] Drie producten daadwerkelijk via AH Extern recept geïmporteerd.
- [ ] Bestaand Sinterklaasgourmetmenu van 5 december daadwerkelijk via AH geïmporteerd.
- [ ] Productiepublicatie na geslaagde praktijktests.

## Afzonderlijke afwijkingen

- AH-aanmelding: cloudbrowser vraagt om inloggen; veilige automatische aanmelding niet beschikbaar. Handmatige aanmelding is nodig voor de praktijkproef.
- Previewtoegang: onbeperkte alias-openstelling door automatische goedkeuringscontrole geweigerd; uitsluitend een deellink met zeven dagen geldigheid gebruikt. Of de AH-importer de noodzakelijke previewcookie/redirect volgt, moet nog blijken.
- Officiële partnerknop: geen actuele integratiespecificatie of actieve partnerautorisatie vastgesteld. Geen schijnkoppeling bouwen.
- Zeven aanvullende gerecht-notities in het gourmetmenu bevatten geen volledige ingrediëntenlijst; bestaande zes extra boodschappen zijn behouden. Geen ingrediënten verzinnen.
- [x] Fotoherstel afgerond op 28 november 2026: elf eerder goedgekeurde originele bronfoto’s aan de catalogus gekoppeld. Alle elf live `/api/notion/photo`-links geven HTTP 200, een afbeelding en exact dezelfde SHA-256 als het opgeslagen origineel. Alleen fotometadata gewijzigd; bij MDB-0238 tevens de bekende verkeerde Notion-verwijzing hersteld en de vorige verwijzing behouden. Receptinhoud en goedkeuringen ongewijzigd. Gerichte voor/na-back-up en bewijs privé in `original-source-photos-20261128/catalog-link-{before,after}-20261128.json` en `live-link-verification.json`. Geen nieuwe beelden of inhoudelijke hercontrole nodig.
- Bekende 44 afwijkende Notion-verwijzingen staan in een privéherstelmanifest. Alleen die verwijzingen behandelen wanneer dit werk hervat wordt, geen nieuwe volledige ronde.

Oudere afgeronde werkzaamheden en goedkeuringen blijven gelden. Deze checklist is uitsluitend voor de actuele wijziging; zij maakt geen oudere onderdelen opnieuw open.
