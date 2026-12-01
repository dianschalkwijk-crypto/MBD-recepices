# Campingkeuken, Samen aan tafel en vrije gourmetselectie

Bestaande app, recepten, gezinssterren en gezamenlijke boodschappen blijven leidend. Geen nieuwe tabel, account, productcatalogus of ratingsysteem.

- Gourmet: expliciete knop om een genummerd recept uit de hele beschikbare collectie aan het huidige menu toe te voegen. De oorspronkelijke collectie blijft behouden. Gekozen IDs blijven bij bewaren/heropenen behouden.
- Aantallen in de keuzelijst betekenen gekozen/beschikbaar; het aantal beschikbare sauzen is geen menuselectie.
- Persoonlijke trefwoorden zijn meervoudig: Mexicaans, Kaas en Dip kunnen tegelijk bij hetzelfde recept staan. Suggesties uit titeltrefwoorden blijven suggesties; het bronrecept wordt niet herschreven. Eigen trefwoorden kunnen worden bewaard of gewist.
- Voorstellen gebruiken zoekwoorden, bestaande gezinssterren, uitsluitingen en variatie. Zonder zoekterm blijft de beschikbare gourmetselectie het uitgangspunt; met een zoekterm kan de hele collectie meedoen. Er komt eerst een preview. Een leeg voorstel kan het menu niet wissen. Toepassen is expliciet en de vorige selectie kan teruggezet worden.
- Campingkeuken: gerechten per eetdatum, batches, thuis/op locatie voorbereiden, notities en afvinkbare voorbereiding. Meenemen en Nog kopen zijn persoonlijke keuzes, geen verzonnen voorraadstanden. Bij gewijzigde hoeveelheden vervalt een eerder inpakvinkje.
- Samen aan tafel: 2–7 gangen, inclusief 3 of 5; gerechten worden handmatig aan gangen gekoppeld. Het verminderen van gangen wist geen gerechten: eerst verplaatsen wanneer een hogere gang nog bezet is.

## Opslag en boodschappen

Plannen gebruiken stabiele UUID's in de bestaande privékeukenaggregate `settings.occasionPlans`. Meerdere plannen op dezelfde datum kunnen naast elkaar bestaan. `occasion_save` valideert structuur, ID's, aantallen en lengtes. Een planrevisie is de unieke actie-ID; `expectedRevision` voorkomt overschrijven van een intussen gewijzigd plan, ook bij identieke timestamps. De bestaande keuken-RPC verzorgt eigenaarcontrole, globale revisiontransactie en replayveiligheid.

Na expliciet koppelen aan weekboodschappen worden alleen Nog kopen-regels als `occasion:<plan-id>` ingevoegd. Opnieuw bewaren vervangt uitsluitend die bron. Bij wijzigen van de startdatum wordt de bron naar de juiste week verplaatst. De bestaande recepten-/mealprep-/handmatige bronnen blijven behouden. Meenemen wordt niet afgeboekt, en niets krijgt automatisch de status besteld of gekocht.

De bestaande accountqueue verzorgt bewaren en synchronisatie. Zonder aanmelding is opslag op dit apparaat. Een onbevestigde save wordt zo getoond; de gebruiker wordt gevraagd te synchroniseren en het bewaarde plan te heropenen. Geen ingelogde productiewrite of tweeapparatenproef als uitgevoerd claimen zonder bewijs.
