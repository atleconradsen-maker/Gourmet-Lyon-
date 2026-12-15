# Conrads reiser

Den offentlige reisesiden: reisemål, barer, IPA, restauranter og golf, med karakterer fra 1 til 10.

Ligger på GitHub Pages: https://atleconradsen-maker.github.io/Gourmet-Lyon-/reiser/

## Filene

| Fil | Hva |
|---|---|
| `index.html` | Forsiden |
| `reisemal.html`, `barliste.html`, `ipa.html`, `restauranter.html`, `golfliste.html` | Menysidene |
| `manchester.html`, `york.html`, `san-sebastian.html`, `barolo.html`, `fanabe.html`, `algarve.html`, `st-andrews.html`, `the-open.html`, `doolin-galway.html` | Reisemålene |
| `bucket-list.html`, `catskiing.html`, `japan.html` | Bucket list (`onsker.html` sender videre dit) |
| `style.css` | Utseende for alle sider |
| `site.js` | Landfilter på listene og «Del denne turen»-knappen |
| `img/` | Bilder, kart og video. Ansikter på fremmede er sladdet. |

## Regler for innholdet

- Ingen navn eller ansikter på venner. Fremmede sladdes.
- Ingen private e-poster eller bookinglenker. Bare fornavnet mitt i «Om meg».
- Lyon-turens egen side (`../lyon-visning/`) har `noindex` og skal beholde det.

## Eget domene senere

Mappen er selvstendig, med relative lenker. Når domenet er kjøpt, kan mappen flyttes til et eget repo
med GitHub Pages og en `CNAME`-fil med domenenavnet, eller hele mappen legges på Vercel/Netlify som den er.

## Legge til et sted på bucket lista

Åpne `bucket-list.html`, kopier et av kortene (`<a class="dest" ...>...</a>`) og lim det inn under de andre.
Bytt land, navn og stikkord. Instruksjonene står også som en kommentar rett over kortene i fila.
