# MBDRecipes · MadeByDian

Definitieve merkoverdracht, versie 1.0 · 26 december 2026.
Dit document geldt voor bestaande en nieuwe apppagina’s, recepten, kookboeken, weekmenu’s, boodschappen, sociale uitingen en drukwerk. De bestaande gegevens, goedkeuringen en bronbestanden blijven leidend. Nieuwe kleuren, een ander logo of nieuwe beeldgeneratie vereisen uitdrukkelijke toestemming.

## 1. Origineel logo en icoon

- Origineel projectlogo: `assets/mbd-recipes-logo.svg`. Dit bestaande bestand bevat de houten plank, het gouden bestek en de gouden letters RECEPTEN boven MBD. Ongewijzigd gebruiken; niet natekenen, reconstrueren, vectoriseren, bijsnijden, filteren, inkleuren of van nieuwe elementen voorzien.
- Het ingesloten bestaande rasterbeeld is 120 × 176 px. Het is geen hoogresolutie drukmaster. Voor groot drukwerk eerst een aangeleverd oorspronkelijk bestand met voldoende resolutie gebruiken; niet automatisch verscherpen of generatief opschalen.
- Bestaande goedgekeurde app-iconen: `assets/icon-192.png`, `assets/icon-512.png` en `assets/apple-touch-icon.png`. Dit zijn de bestaande persoonlijke MadeByDian-uitingen met Dian en het logo. Deze blijven ongewijzigd; geen nieuwe variant gemaakt.
- Bestaand portret met logo: `assets/dian-recepten-thumbnail.webp`. Behoud de oorspronkelijke verhouding en het bestand.
- Vrije ruimte rond het losse logo: minimaal 16 px in de app, in een opmaak bij voorkeur circa 10% van de beeldbreedte. Dit is opmaakruimte buiten het bestand, geen nieuwe rand in het logo. Gebruik `object-fit: contain`.
- Geen koksmuts, cirkel, takjes of andere nieuwe logoelementen toevoegen. Bestaande elementen in het originele bestand blijven staan.

## 2. Bestaande kleuren · geen nieuwe merkkleuren

| Rol | Bestaande kleur | Gebruik |
|---|---|---|
| Donkergroen | `#183e34` | Primaire acties, iconen, rustige merkaccenten |
| Goud | `#b89a61` | Dunne lijnen, accenten, bestaande navigatie |
| Crème | `#faf7f0` | Rustige ondergrond en zachte vlakken |
| Papier | `#ffffff` | Leesvlakken en kaarten |
| Inkt | `#24211f` | Lopende tekst |
| Gedempt | `#756e69` | Secundaire informatie |
| Lijn | `#e8dfd8` | Scheidingen en kaartranden |

Deze waarden bestonden al in `home-dashboard.css` en `index.html`. `brand-system.css` is de gedeelde tokenbron. Bestaande functionele waarschuwing-/succeskleuren en goedgekeurde kookboekkleuren behouden hun betekenis; zij zijn geen nieuwe merkkleuren. Geen nieuwe tinten toevoegen zonder toestemming. Goud niet gebruiken voor kleine tekst op wit; gebruik donkergroen voor leesbaarheid. Kleur nooit als enige statusaanduiding gebruiken.

## 3. Typografie en hiërarchie

- App: bestaande systeem-sans voor tekst en bediening; Georgia met Times New Roman als fallback voor grote redactionele koppen, zoals al op het beginscherm.
- H1: 28 px, rustige serif; H2: 24 px. Op de merkpresentatie mag de kop groter zijn. Receptnamen op kaarten: 16 px compact en 20 px op desktop, semibold/bold sans, circa 1,35 regelhoogte.
- Gewone invoervelden minimaal 16 px om ongewenst inzoomen op iPhone te beperken; lopende tekst circa 16 px met regelhoogte 1,5. Metadata 12–14 px. Geen lange kapitalenteksten.
- MDB/MBD-nummers zijn gegevens: nooit opnieuw nummeren, afkorten of cosmetisch veranderen in opslag. Toon de bestaande `MDB-0323`-vorm; zoeken accepteert de bestaande MBD-alias.
- Drukwerk behoudt de bestaande lokaal ingebedde MBD Sans/MBD Serif (DejaVu) en de goedgekeurde A5-opmaak. Geen ongevraagde nieuwe fontdienst of lettertype-abonnement.

## 4. Fotografie en herkomst

- Alleen bestaande echte gerechtfoto’s of nieuwe echte, door de gebruiker aangeleverde foto’s gebruiken. Geen gegenereerde gerechten, reconstructies of verzonnen garnering. De ingrediënten moeten werkelijk bij het recept horen.
- Frisse, natuurlijke, realistische kleuren; daglicht en echte textuur. Geen glans-, saturatie-, contrast- of kleurfilters. CSS op gerechtfoto’s bevat geen kleurfilters of overlays.
- Goedgekeurde oorspronkelijke beelden blijven behouden. Geen volledige beeldherkeuring of databasecontrole voor een ontwerpwijziging.
- Expliciet als AI-gegenereerd of AI-illustratie gemarkeerd beeld wordt niet als gerechtfoto op de receptkaart/detailpagina getoond. Bestanden, herkomstgegevens en records blijven bewaard; niets automatisch verwijderen. Een afzonderlijke echte eigen foto heeft voorrang. Een eerder goedgekeurde, opgeschoonde echte bronfoto is geen nieuw gegenereerd gerecht.
- Ontbreekt een echte foto: maak een rustige tekstkaart met titel, bestaand MDB-nummer en categorie. Toon ‘Nog geen gerechtfoto’ of ‘Geen originele gerechtfoto beschikbaar’; geen fictieve afbeelding maken. Het logo blijft merkbeeld en wordt niet als echte gerechtfoto gepresenteerd.
- Foto’s krijgen geen grote teksten eroverheen. Bij een socialuiting staan titel, nummer en maker naast of onder het beeld. De originele bronlink en bronmaker blijven afzonderlijk bewaard.

## 5. Componenten

### Recepten

Compacte kaart met een eventueel echt beeld, titel, bestaand MDB-nummer, soort gerecht, eetmoment, Social en Bekijken. Overige acties blijven in het bestaande inklapbare Meer opties. Geen volledige ingrediënten/bereiding op de kaart. Nummers en brongegevens niet verbergen door ontwerp. Geen absolute knoplagen over foto’s.

### Categorieën en iconen

Soort gerecht, eetmoment en keuken blijven verschillende velden. Het soort gerecht bepaalt het kookboek. De bestaande categorieën/collecties blijven intact. Gebruik eenvoudige lijniconen op een 28 × 28 raster, zichtbaar circa 24 px, lijndikte 1,5; donkergroen. Dezelfde betekenis krijgt hetzelfde icoon. Altijd een tekstlabel naast het icoon; een decoratief icoon krijgt `aria-hidden=true`. Geen nieuwe logo’s in categorie-iconen verwerken. Selectiestatus niet uitsluitend met kleur aangeven.

### Kookboeken en print

Behoud bestaande boeknummers, A5-uitgaven, bron-QR-regels en fotobronnen. Redactionele koppen, rustige marges, leesbare ingrediënten/stappen. Geen nieuw leeg kookboek of nieuwe uitgave door een stijlwijziging. Fotoloze recepten mogen typografisch functioneren. Bestaande onvolledige concepten blijven herkenbaar en worden niet als volledig uitgewerkt voorgesteld.

### Weekmenu en boodschappen

Bestaande dagen/eetmomenten, vrije invoer, basisweekmenu, porties, productverpakkingen, aantallen, prijzen, bronlinks en foutmeldingen blijven zichtbaar en bedienbaar. Witruimte tussen secties; één duidelijke primaire actie per taak. Geen voorbeeldmenu of fictieve prijs als echte gebruikersgegevens opslaan. AH- en Bonusstatus eerlijk blijven tonen; vormgeving verandert geen technische beschikbaarheid.

### Socialmedia

Vierkant 1080 × 1080 px; 64–80 px veilige buitenmarge. Gebruik het originele logo los van gerechtfoto’s. Bestaande echte foto optioneel; een volledig typografische uiting is toegestaan. Kleine categorie/nummerregel, één duidelijke kop, geen tekst dwars door het eten. De meegeleverde `brand-presentation.html`/PNG is één merkpresentatie, geen nieuw logo en geen nieuw recept. Niets automatisch publiceren naar sociale accounts.

### Toekomstige verpakkingen en keukenaccessoires

Gebruik dezelfde bestaande kleuren, origineel logo met voldoende vrije ruimte en één duidelijke teksthiërarchie. Geen nieuwe monogrammen of alternatieve logo’s. Geen productclaims, hoeveelheden, keurmerken of wettelijk verplichte informatie verzinnen. Productiematen, materialen, druktechniek, etikettering, hoogresolutie bron en fysieke proef vereisen een concrete vervolgopdracht en goedkeuring vóór productie. Er zijn nu geen producten, verpakkingsbestellingen of nieuwe logo-uitgaven gemaakt.

## 6. Ruimte, responsive gedrag en toegankelijkheid

Gebruik 4, 8, 12, 16, 24 en 32 px als ruimteschaal. Kaartafronding 16 px; dunne bestaande randen en weinig schaduw. Geen overbodige decoratieve vlakken. Vanaf 900 px twee receptkolommen binnen maximaal 1040 px; op mobiel de bestaande compacte twee kolommen (één kolom tot 320 px). Invoer- en detailtekst blijven één leeskolom. Inhoud mag niet horizontaal buiten het scherm lopen. Knoppen/summary circa 44 px hoog, zichtbare toetsenbordfocus. Native tekstselectie, knippen/kopiëren/plakken en vergrootbaarheid behouden. Geen `user-scalable=no`, geen blokkade van contextmenu’s. Klembordtoestemming van iOS kan niet door een website worden omzeild.

## 7. Behoud en toepassing

Nieuwe pagina’s koppelen `brand-system.css` en volgen dit document; bestaande functionele HTML-IDs, events en routes behouden. Voor een nieuwe schermwijziging: lees dit document, hergebruik bestaande componenten, controleer alleen gewijzigde onderdelen, test desktop/mobiel en relevante regressies. Supabase, persoonlijke opslag, favorieten, Gemaakt, swipe, import, Pinterest/socials en AH worden door styling niet gemigreerd of herschreven. Niet-gecontroleerde integraties niet als live getest presenteren. Ontwerpbestanden en originele assethashes worden geregistreerd in `docs/WORK_STATUS.md` met het bestaande privémanifest.
