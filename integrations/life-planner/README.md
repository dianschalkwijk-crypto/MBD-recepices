# Receptenbewijzen voor de bestaande Planner

Status: de ontvangmodule is ingebouwd in de bestaande Planner-bron (a732f1a); native privépublicatie geslaagd als versie 12. De Recepten-downloadbediening is aangesloten op bevestigde opslag en gepubliceerd via PR 33. Zie docs/WORK_STATUS.md voor de actuele publicatie-uitkomst.

`recipe-receipts.js` past bij de daadwerkelijk gelezen Planner-versie 11 en werkt op diens bestaande `workspace.registry`. Geen extra database. De tests voeren de echte receptenbewijsbouwer rechtstreeks door deze ontvangmodule. Alleen synthetische gegevens gebruikt.

Integratiecontract en gerichte controles (inbouw nu uitgevoerd):

1. Open en ververs dezelfde bestaande Sites-checkout volgens de Sites-skill; behoud project-ID en publiek. Controleer uitsluitend of de importfunctie sinds versie 11 veranderd is.
2. Voeg de module toe aan `dist/` en importeer `applyRecipeReceipt` in de bestaande `dist/app.js`.
3. Behoud in `importChats` de bestaande Kledingkast-route. Dispatch alleen `destination === 'MBD Recepten'` naar deze adapter, binnen de bestaande `next = structuredClone(state)` en vóór de bestaande `save(next)`. Voeg de bestaande tellers voor linked/duplicates/unmatched samen. Onbekende bestemmingen moeten blijven falen.
4. Pas uitsluitend de ontvangstbewijs-hulptekst aan en toon de gedeeltelijke veldverwijzingen bij het bestaande bronrecord. Een lokaal JSON-bewijs is geen geauthenticeerd live opslagbewijs en rondt geen taak of hele bron af.
5. Sluit in Recepten de downloadknop pas aan na `recipeSaved === true` en `registrySaved === true`, met originele Planner-bron-ID en hash. Geef geen download bij ontbrekende herkomst of onbevestigde opslag. Noem dit bestandsoverdracht, geen automatische synchronisatie.
6. Test de bestaande invoer en opslag op desktop en iPhone: heen/terug, dubbele import, oude hash, onbekende bron, ongeldig laatste item, behoud van Kledingkast en exporttaak. Publiceer beide kanten pas na deze integratietest. De huidige tests zijn nog geen browsertest van de ingebouwde Planner-invoer.

De adapter valideert het volledige pakket vóór mutatie. Bron-ID, registry-ID, bronhash en bestemmingsapp moeten allemaal passen. Een conflicterende actie laat de hele werkruimte ongemoeid. Verwijzingen en scoped receipts worden toegevoegd; bestaande bronstatus, taken, refs en inhoud behouden hun waarde.
