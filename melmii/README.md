# МЭЛМИЙ — Монголын дүрслэх урлагийн үзэсгэлэн, дуудлага худалдаа

Immersive Mongolian fine-art exhibition and auction prototype.
Next.js (App Router) · TypeScript · Tailwind CSS · React Three Fiber / Drei · GSAP · Motion · Lucide · Supabase.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Artworks, sources and licences

All ten works are real Mongolian artworks, downloaded from Wikimedia Commons
(`public/art`, max 2400 px, thumbnails `*-sm.jpg`):

- **B. Sharav** (1869–1939): «Монголын нэг өдөр», «Монголын нэг өдөр: Зун», portraits of Bogd Khan and
  Dondogdulam, Green Tara (fragment). Public domain.
- **Zanabazar** (1635–1723): self-portrait (public domain); photographs of the White Tara sculpture
  (Lady Anu, CC BY-SA 3.0) and the Maitreya attributed to him (Daderot, public domain).
- **Unknown painters**: White Tara thangka (National Museum in Warsaw) and Yama thangka (Rubin Museum). Public domain.

Each work's page shows the image credit, licence and Commons link. CC BY-SA images need that
attribution kept wherever they are reused. Descriptions and artist biographies summarise
Wikipedia (mn/en) and the Commons file descriptions; anything not stated there is `null` and
renders as «Мэдээлэл оруулаагүй».

These works belong to museums and are **not for sale**. Every lot is marked «Үзүүлэн лот», and the
bid panel says the bidding is a demonstration only.

## Auction architecture

The browser never decides whether a bid counts. All bids go to `POST /api/auction/bids`
(input checked with zod), and the server compares them against its own clock.

| | Demo mode (default) | Supabase mode |
|---|---|---|
| Storage | Server memory (`memory-repository.ts`) | PostgreSQL `lots`, `bids` |
| Atomic bid | Synchronous check-and-insert in one Node process | `place_bid()` with `SELECT … FOR UPDATE` on the lot |
| Deadline | `Date.now()` on the server | `now()` in the database |
| Winner | Highest valid bid before `ends_at` | `finalize_ended_lots()` (call from pg_cron each minute) |
| Live updates | Polling every 3 s | Supabase Realtime + 15 s polling as a safety net |
| Other bidders | Simulated (`rivals.ts`) | Real users |

Countdowns in the browser are display-only, corrected by the measured offset to the server clock.

### Switching to Supabase

1. Create a project, then run `supabase/migrations/0001_auction.sql` and `supabase/seed.sql` in the SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the keys.
3. Optional: enable `pg_cron` and schedule `select public.finalize_ended_lots()` every minute.

### Before handling real money

- Replace the anonymous cookie bidder (`src/server/auction/bidder.ts`) with Supabase Auth and verified identities.
- Add rate limiting, anti-sniping (deadline extension), reserve prices, and an audit log.
- Payments and settlement need a licensed provider and legal review. None of that is included here.

## Structure

```
src/app                 routes: / · /exhibition · /auction · /artists · /artists/[id] · /me · /api/auction
src/content             artworks, artists (structured, replaceable)
src/components/three    3D gallery: room, frames, glass vitrines, GSAP camera rig
src/components/viewer   detail view: zoom stage, hotspots, glass panels, mobile sheet
src/components/auction  provider, bid form, history, countdown
src/server/auction      repositories (memory / Supabase), validation, bidder identity
supabase/               schema, atomic bid function, seed
```
