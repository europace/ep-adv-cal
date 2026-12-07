# Advent calendar

A small static advent calendar, published to GitHub Pages inside the europace enterprise (Internal visibility).

## Run locally

    npm run serve

Then open http://localhost:8000. The page uses ES modules, so it must be served. Opening `index.html` from disk won't work.

## Change the content

- Days: `public/js/days.js`. Add each day to `days` in English and to `germanDays` in German, using the same number.
- Interface text: `public/js/strings.js`.
- Images: `public/assets/images/`. Reference them as `assets/images/...` in JS and as `../assets/images/...` in CSS.

## Test

    npm test

Checks that every day has a German translation, that every referenced asset exists, and that no image is inlined.

## Layout

- `public/`: the site. Only this folder is deployed.
- `design/`: source logo, not deployed.
- `tests/`: content and asset checks.
- `.github/workflows/pages.yml`: tests on every pull request. Deploys to Pages on push to `main`.

Background image: [Pixabay](https://pixabay.com/illustrations/ai-generated-ice-skating-skating-9273667/).
Door sound: [qubodup, Door Open, Door Close Set](https://lpc.opengameart.org/content/door-open-door-close-set) (CC0).

Snack tour background: [Christmas cookies](https://commons.wikimedia.org/wiki/File:Christmas-cookies-553457_(24326015945).jpg) by www.Pixel.la Free Stock Photos, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

Snack tour gingerbread photo: [Gingerbread men cookies](https://commons.wikimedia.org/wiki/File:Gingerbread_men_cookies.jpg) by Montgummery, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

Snack tour Stollen photo: [Christmas stollen](https://commons.wikimedia.org/wiki/File:Christmas-stollen-1768907_1920.jpg), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

Snack tour origin checks: [Mince pies](https://en.wikipedia.org/wiki/Mince_pie) and [Christmas pudding](https://en.wikipedia.org/wiki/Christmas_pudding) are English; [Yule log cake](https://en.wikipedia.org/wiki/Yule_log_(cake)) likely originated in France; [panettone](https://en.wikipedia.org/wiki/Panettone) originated in Italy. [Globo's pavê history](https://receitas.globo.com/blog/curiosidades-e-gastronomia/receita-de-pave-como-surgiu-a-sobremesa-hit-do-natal-e-ano-novo.ghtml) describes the Brazilian dessert and its Christmas association. Some shared or regional recipes have disputed histories; country placement alone does not establish a unique origin.
