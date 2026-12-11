# Kora.X demo

A cinematic one-page demo for Kora.X, built with Next.js as a static site.

Live: <https://korax-demo-kappa.vercel.app>

## Run it locally

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

Before you push, check that these pass:

```bash
npm run build
npm run lint
```

## Deploying

Every push to `main` deploys to the live site on Vercel. Use a branch if you want to try something without changing the live site.

## Where things are

- `app/page.tsx`: the order of the sections on the home page
- `components/`: one file per section (Hero, Intro, Stage, Tool, Paths, Breath, Method, Community, JoinList, Footer)
- `components/Stage.tsx`: the exercise section, drawn frame by frame on a canvas as you scroll
- `components/FooterFit.tsx`: lets "Stay in the loop" and the footer share the last screen
- `app/globals.css`: all styles. Colours come from the tokens at the top of the file.
- `KoraX_Brand_Colors.md`: the brand colours. Use only these.
- `lib/content.ts`: the words on the site
- `public/seq/`: the exercise frames. Leave these as they are.
- `parked/`: sections taken off the page for now, kept for later
