# Gourmetklubben i Lyon

Turnettside for Gourmetklubbens tur til Lyon og Beaujolais.

## Slik oppdaterer du innholdet

Alt innhold (program, restauranter, overnatting, transport, praktisk info og sjekkliste) ligger i **`innhold.yml`**.

1. Åpne `innhold.yml` på GitHub og trykk på blyanten («Edit this file»).
2. Endre teksten. Behold innrykket (mellomrom) som det er.
3. Trykk **Commit changes**. Siden oppdateres etter ca. ett minutt.

Ser siden tom ut etter en endring, er det nesten alltid et innrykk eller et kolon som mangler anførselstegn. Siden viser da en gul feilmelding øverst.

## Oppsettet

Kartet ligger rett under plakaten. Resten er delt i grupper (Turen, Mat og drikke, Ut på byen, Utforsk, Før vi drar) med seksjoner som er lukket til man trykker på dem. Bare programmet er åpent fra start. Raden med knapper under logoen hopper rett til en seksjon og åpner den.

## Kartet

Kartet (OpenStreetMap) viser automatisk alle steder i `innhold.yml` som har en adresse. Posisjonen slås opp fra adressen første gang siden åpnes på en telefon.

- Havner en nål feil, legg til `pos: [breddegrad, lengdegrad]` på stedet, f.eks. `pos: [45.7628, 4.8270]`. Tallene får du ved å høyreklikke (eller holde fingeren) på stedet i Google Maps.
- Ekstra punkter som ikke står andre steder (som flyplassen) legges under `kart:` → `ekstra:`.
- Står det «Fant ikke på kartet: …» under kartet, mangler stedet en adresse som lar seg finne. Legg til `pos:`.

## Nedtelling, parlør og cru-guide

- **Nedtellingen** øverst styres av `tur:` → `avreise:` og `hjemkomst:` (norsk tid). Under turen viser den «Dag 1 av 4» osv., og etter hjemkomst forsvinner den.
- **Parløren** ligger under `parlor:`. Hver gruppe har en liste `fraser:` med `fransk`, `uttale` og `norsk`. Gruppa med `ordbok: true` er menyordboka.
- **Cru-guiden** ligger under `cru:`. Hver cru har `kropp:` 1–3 (lett, middels, fyldig), og `besok:` gir merket «Vi er der». Alle cruene har `pos:` og vises i kartlaget «Cru-landsbyer».

## Filene

| Fil | Hva |
|---|---|
| `innhold.yml` | Alt innholdet. Den eneste fila du trenger å endre. |
| `index.html` | Sidens oppsett |
| `style.css` | Utseende |
| `app.js` | Leser innhold.yml og bygger siden |
| `logo.png` | Gourmetklubben-logoen |

## Publisering med GitHub Pages

Settings → Pages → «Deploy from a branch» → `main` / `(root)` → Save. Adressen blir `https://<brukernavn>.github.io/<repo-navn>/`.

## Visningsversjon (`lyon-visning/`)

`lyon-visning/index.html` viser hele siden fra samme `innhold.yml`, men uten Vidars corner, uten navnene i «Noe for gutta» og uten vertenes navn. Den brukes som lenke fra matreise-siden. Endringer i `innhold.yml` kommer automatisk med. Endrer du oppsettet i `index.html`, lag visningsversjonen på nytt med samme endringer (fjern Vidar-lenkene og -seksjonen, og sett `../` foran stiene).
