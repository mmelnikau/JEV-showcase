# JEVinyl

A vinyl record store showcase (Next.js + MongoDB) that demos personalised sorting with
[Jev AI](https://docs.typesafe.ai/) by TypeSafe AI.

## Run

1. `npm install`
2. `cp .env.example .env.local` and add your key from [console.typesafe.ai](https://console.typesafe.ai/keys)
3. `npm run db` to start MongoDB in Docker
4. `npm run seed` to load the 200 records
5. `npm run dev` and open http://localhost:3000

## Pages

- `/`: the store, with best sellers and a sort dropdown (date added, release date, name).
- `/ai`: pick a demo persona and Jev sorts the records for them.
- `/ai-with-magic`: a first-visit modal asks about the visitor, then Jev sorts the records for them ("Smart sorting").
- `/thank-you`: a fake order confirmation with a demo "AI analysis".
