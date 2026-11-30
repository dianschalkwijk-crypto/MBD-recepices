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

## Receptenadapter · I-20261130-03

`GET /api/app?intake=recipe&mdb=MDB-...` leest uitsluitend de actuele, bestaande receptversie en vijf toegestane tekstonderdelen. `POST /api/app?intake=recipe` verwerkt een expliciet bevestigde aanvulling onder hetzelfde MDB-nummer. Alleen ingredients, steps, time, portions en storage; geen allergieën, sterren, foto's, collecties of nummers. De gebruiker neemt gecontroleerde openbare recepttekst over, niet de volledige privégespreksinhoud.

Volgorde: bestaande beheerderauth → huidige versie lezen → deterministische actie-ID uit eigenaar/bron/patch → private back-up in bestaande mbd_import_drafts → versiegebonden actieclaim → conflictcontrole centrale bestemming → bestaande mbd_catalog_server_write met verwachte updated_at → recept teruglezen → centrale bronversie registreren én teruglezen → private ontvangstbevestiging. Geen nieuwe tabel of RLS-wijziging. Preview schrijft niet naar productie. Fouten na een mogelijk geslaagde write worden als gedeeltelijk/onbevestigd gemeld; herhaling behoudt dezelfde actie en maakt geen tweede receptwrite of registerrij. Een actieve claim wordt door een tweede aanvraag niet gereset. Herstel na onzekere fout wacht minimaal 60 seconden en leest eerst terug.

De bestaande Life & Planner-ontvanger uit PR #31 blijft behouden. bronversiehash en oorspronkelijke bron-ID blijven in de ontvangstbevestiging zodat dezelfde versie als verwerkt kan worden herkend. Het oorspronkelijke Life & Planner-register wordt nog niet automatisch teruggeschreven; dit is geen volledige vier-appsynchronisatie.

Ontdekte bestaande bestemmingen en open auth/contractpunten staan in de configuratie. Kids gebruikt een ander Supabase-project; recepten-Bearer daar nooit hergebruiken. Kledingkast heeft al /api/imports/receive met same-origin-controle; geen tweede ontvanger bouwen en geen privégegevens sturen voordat het complete contract en authenticatie zijn geverifieerd. Life & Planner bestaat op ChatGPT Sites; er is geen MCP-server gedeclareerd en de database-overview toont geen D1-binding. Dit zegt niets over eventueel andere opslag en is geen toestemming om die opslag opnieuw te bouwen.

Een verwerkte aanvulling heeft een veldscope in de bronsleutel (`::recipe:MDB-...::fields:ingredients`). Daardoor is alleen het werkelijk teruggelezen onderdeel afgerond; het hele gesprek of bronrecord blijft een voorstel zolang andere informatie nog niet beoordeeld/verwerkt is. De ontvangstbevestiging bewaart bronversiehash, doel-MDB, onderdelen en private actie-ID. Geen volledige bron als klaar markeren na één veldwijziging.
