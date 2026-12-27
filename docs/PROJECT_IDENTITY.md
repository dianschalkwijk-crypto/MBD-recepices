# MadeByDian — vaste projectidentiteit

- GitHub: https://github.com/dianschalkwijk-crypto/MBD-recepices
- Gewenste hoofdbranch: `main`.
- Productie: https://madebydian-recipes-dian.vercel.app
- Vercel-project: `madebydian-recipes-dian` (`prj_FO4Pfsods8VF5GXvJryxbE5odmgG`).
- Vercel-team: `team_f5NfMwqj0l6k2LXrosZMM6cz`.
- Supabase: MadeByDian Recepten, `ywsdubincfabjhvjqkot`.
- Receptcatalogus: `public.mbd_catalog`; persoonlijke sterren: `public.mbd_person_ratings`.
- Bestaande Notion-receptendatabase en accountbeveiliging blijven behouden.

## Actuele werkafspraak · 27 december 2026

`main` bevat inmiddels de volledige bestaande app. De oude GitHub-404 door een onvolledige mainboom is achterhaald: GitHub Contents-API voor `kitchen-app.js` en dit document op main is succesvol teruggelezen. Gebruik main als basis; neem oude herstelbranches niet opnieuw over.

De permanente boodschappenlijst en bestelgegevens zijn al gebouwd in de bestaande privéopslag `public.mbd_kitchen_state`; idempotente acties staan in `public.mbd_kitchen_actions`, weekmenu’s in de bestaande weekmenu-opslag. Eigenaar-RLS en synchronisatie met revisiecontrole blijven leidend. Maak geen tweede boodschappenfunctie, tabel of project. Zie `kitchen/MASTER-ACCEPTANCE-20261125.md`, `kitchen/SPEC-20261125.md` en `WORK_STATUS.md`.

De productie-app is het hierboven genoemde Vercel-project; de laatst functioneel gecontroleerde release is `ead73dac` (READY). Historische catalogusaantallen zijn momentopnamen, geen hersteltarget. Controleer alleen betrokken open/gewijzigde onderdelen.

## Historie · 25 november 2026

Controle 25 november 2026: productie is bd0059a, READY dpl_9zZdFbwHXKPPe5taLNfr2z8vUEBZ; catalogus bevat 802 records (784 actief, 18 in quarantaine). Dit is een vastgelegde momentopname, geen hard gecodeerde toekomstverwachting.

`main` bevat op dat moment alleen het historische broncodeherstelbericht. De actuele volledige app staat op `fix/ah-preserve-existing-20261122`; actuele documentatie ook op `review/recipes-20261124`. Dat verklaart 404 bij bronbestanden op main. De nieuwe gecombineerde PR moet de volledige bestaande app mét de geteste keukenuitbreiding naar main brengen. Geen afzonderlijke nieuwe app/project/database maken en niet terugvallen op de onvolledige mainboom.

## Privégegevens

Persoonlijke boodschappen, bestelgeschiedenis, back-ups, screenshots en herkenningsresultaten horen uitsluitend in afgeschermde gebruikersopslag. Niet opnemen als openbare voorbeelddata of productseed in GitHub. Algemene codeschema's, synthetische tests en bronverwijzingen mogen openbaar zijn. Sleutels nooit opnemen in client of documentatie.
