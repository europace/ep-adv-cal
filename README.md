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

Country associations in the sweet tour celebrate local favourites; some sweets have shared histories.

Sweet tour pop: [Cute Pop Sound Effects](https://www.youtube.com/watch?v=QvghQOO3K-I), audio linked by SOUNDFX FREE; the video credits unspecified owners and describes it as for entertainment purposes.

Door 24 music: [8 bit battle theme](https://opengameart.org/content/8-bit-battle-theme-famitracker) by celestialghost8 and [Happy synths loop with slight christmas feeling](https://opengameart.org/content/happy-synths-loop-with-slight-christmas-feeling) by 3xBlast (both CC0). The sleigh track is streamed from OpenGameArt.
