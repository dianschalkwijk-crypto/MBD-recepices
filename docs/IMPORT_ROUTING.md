# Centraal MBD-importregister

Eén register hoort bij het bestaande centrale Life & Planner-werkoverzicht. De locatie en vier stabiele app-ID’s staan in `import-routing.config.json`. Niet in elke app een tweede bronregister of kopie van dezelfde privé-informatie maken.

## Eenheid en bewijs

Eén bronversie: oorspronkelijke bronsleutel + SHA-256-inhoudshash, hoofdapp, batch, status, doelrecord en bewijs. De bestaande Notion-database is de centrale opslag voor metadata, geen openbare chatdump. Recepten en andere hoofdrecords blijven in hun bestaande app/database. Bronlinks blijven intact. Verschillende nummers/prefixen behouden: MDB/MBDG recepten, KID activiteiten, MBD kleding. Ambigue overlap naar Life & Planner voor routeringsbeslissing; andere apps krijgen een verwijzing.

`prepared` = klaarzetten, `proposal` = niet toegepast, `applied` = doelrecord en terugleesbewijs aanwezig, `exception` = afhandeling nodig. Een bezorgd bestand of routeringsvoorstel is nooit bewijs van een geslaagde app-import. Voedingsvoorkeuren worden niet als allergieën toegepast.

## Herhaling en hervatten

Dezelfde bronversie opnieuw aanbieden geeft geen nieuw hoofdrecord. Gewijzigde inhoud bij dezelfde bron is een voorstel met verwijzing naar het bestaande doelrecord; goedgekeurde gegevens niet overschrijven. Conflicterende doelrecords afzonderlijk behandelen. De complete exportvingerafdruk en batchpositie staan in het lokale overdrachtsrapport. Alleen hervatten met exact dezelfde export. Leesstatus is geen verwerkingsstatus.

`chat-export-core.js` inventariseert lokaal; `import-register-core.js` valideert de centrale projectie en maakt vier aparte overdrachtswachtrijen zonder applicatiewrites. Een voorstel wordt niet automatisch verwerkt. Versies/statusovergangen worden pas in het centrale register vastgelegd nadat de eigenaarapp heeft opgeslagen en teruggelezen. Notion biedt hier geen database-uniekconstraint voor concurrerende imports: gebruik één centrale uitvoerder en controleer voor elke nieuwe registerrij de bronsleutel/inhoudshash. Geen claim van concurrerende atomische Notion-import.

## Lezen vanuit bestaande receptenapp

`GET /api/app?intake=registry`, Bearer-aanmelding via de bestaande Supabase-auth. Bestaande `is_admin`-controle; leden/anon krijgen geen privéregister. Server leest Notion met de bestaande integratie, geen geheime sleutel in de browser. POST/writes niet ondersteund. Maximaal 20 pagina’s van 100; onvolledige selectie expliciet gemarkeerd. API geeft metadata, geen ruwe chatinhoud. Andere apps kunnen later dezelfde centrale bron integreren na verificatie van hun eigen authenticatie en adapter; die verbindingen zijn hiermee niet automatisch actief.

Lokale registerprojectie kan als JSON worden ingelezen. `schema: mbd-central-import-register-v1`, `entries` met `sourceKey`, `contentHash`, `primaryApp`, `status`, `targetRecord`, `evidence` en optioneel `messageFingerprint`. Vingerafdrukken uit onbevestigde voorstellen nooit als verwerkte gesprekken aanmerken.

## Centrale taak en grenzen

Eén open taak `MBD-IMPORT-CHATGPT-EXPORT` voor de ontbrekende export. Bestandsafhankelijkheid blokkeert andere ontwikkeling niet. Checkpoint I-20261130-02 in centraal werkoverzicht en WORK_STATUS. Eerdere bronbatch R-20261130-01 is afgerond en niet opnieuw importeren. Geen volledige recepten-/fotocontrole of nieuwe beelden uitvoeren.
