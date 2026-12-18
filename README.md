# Chainora

**A Solana insight engine.** Chainora turns CoinGecko onchain data into plain-language stories with custom charts that people can read, share, embed and receive as a weekly report.

Hackathon category: *turn market data into something people read, watch and share*. The bar is insight: every card says what the numbers mean, not just what they are.

## Problem

Solana liquidity data is abundant and unreadable. Dashboards show volume and TVL, but a trader or analyst still has to work out whether today's number is unusual, compared to what, why it matters and what they are unsure about. Most people stop at the number.

## What it does

- **Briefing** (`/`): ranked insight cards. Each has a headline, one chart, a "so what" line, what to watch next, a caveat, and a "How we calculated this" drawer with the formula, window and sample size. Each card has Copy link, Embed (iframe snippet generator with live preview) and Download as image (1200x630 and 1080x1080).
- **Markets** (`/markets`): Solana-ecosystem tokens and tokenized stocks with sparklines, search, price candles, price candles for 24h, 7d or 30d and a one-line takeaway. Tokenized stocks track a share but trade 24/7 onchain, so prices can differ from the listed share. Search covers all CoinGecko assets, not only Solana.
- **Ask the data** (`/ask`): a question box answered only from computed insights and CoinGecko prices, with numbered citations, the formula behind each number and an interactive chart. It reads as a chat (replies stack above the composer) with a thinking orb (`@yogesharc/thinking-orbs`) and progress steps while it works. It is rule-based, not a language model: it matches your question to detectors, pools and assets, and refuses what it cannot answer. It never states causes ("why" questions get what changed and what coincided).
- **Coin logos**: `components/CoinLogo.tsx` renders logos by CoinGecko id or Solana mint. It batches lookups to `/api/logos`, which resolves them server-side with your Pro key (`/coins/markets` image field; `/onchain/networks/solana/tokens/multi` image_url for mints), caches them for a day and falls back to initials. The token-info response shape is from memory and unverified.
- **Story** (`/story`): "The state of Solana liquidity this week", six chapters. A sticky chart morphs between series as an IntersectionObserver tracks the active chapter. No scroll library.
- **Research** (`/research`): add any number of pools; indexed overlay with auto-annotated largest moves, metric table (cards on mobile) and a templated verdict.
- **Chart lab** (`/charts`): all chart types on live data, each with a plain-language takeaway and an embed link.
- **Report** (`/report`): weekly report with print CSS (Save as PDF), a "Copy newsletter HTML" button (inline styles, inline SVG), `/feed.xml` RSS and a Vercel cron (`/api/cron/weekly`). There is no subscribe form because there is no mail backend.
- **Wallet lens**: connect Phantom or Solflare read-only; the Briefing shows how many of your tokens in tracked pools saw volume fall more than 40% this week and tags insights that touch your tokens. It never requests a signature.
- **Embeds and sharing**: `/embed/[chartId]?theme=light|dark|transparent`, and an Open Graph image per insight at `/og/[id]` so links unfurl as a card.
- **Market pulse**: the Briefing opens with Bitcoin, Ethereum, SOL and popular Solana tokens, and adds price insights (movers, SOL vs BTC, biggest 24h mover). Research can compare up to 40 sampled pools.
- **Motion**: page fade-ins, scroll reveals, staggered lists, menu pop-ins and chart draw/fade animations, all disabled under `prefers-reduced-motion`.
- **PDF export**: Download PDF on the Briefing, Story and Report, and a PDF button on every insight card. It uses the browser's print dialog (Save as PDF) with print styles, so there is no PDF library.
- **Help center and tour**: plain-language explanations of every chart and metric; a driver.js tour that only starts from the profile menu, Help center or footer.

All charts are hand-written SVG React components with my own scale utilities (linear, log, monotone-cubic smoothing, nice ticks). There is no chart, date or animation library. Chart types: Sparkline, AnnotatedArea, Candles, DivergingBars, SlopeChart, Dumbbell, ShareStack, Heatstrip, Treemap and a multi-line Overlay. Every chart carries a gray Chainora logo watermark in the bottom-right corner (also drawn into downloaded images). Every chart has pointer-event tooltips, a draw or fade-in animation that respects `prefers-reduced-motion`, `<title>`/`<desc>`, a responsive viewBox and a JSON spec (`lib/chartspec.ts`) rendered by one component, so the same chart appears in the feed, embed and Chart lab.

## Screenshots

Screenshots are not included in this repository: the project was written without being able to run it, so I did not fabricate any. After `npm run dev`, capture these into `docs/screenshots/` and link them here:

| File | Route |
|---|---|
| `briefing.png` | `/` |
| `story.png` | `/story` |
| `research.png` | `/research` |
| `chart-lab.png` | `/charts` |
| `report.png` | `/report` |
| `og-card.png` | `/og/fee-eff` |

## CoinGecko endpoints used

Base URL `https://pro-api.coingecko.com/api/v3` with header `x-cg-pro-api-key` when `COINGECKO_PLAN=pro`; `https://api.coingecko.com/api/v3` with `x-cg-demo-api-key` otherwise. The key is only used server-side in `lib/coingecko.ts`.

- `/onchain/networks/solana/pools?sort=h24_volume_usd_desc`: top pools by volume (falls back to the endpoint below).
- `/onchain/networks/solana/trending_pools`: fallback pool list.
- `/onchain/networks/solana/pools/{address}/ohlcv/day`: 30 daily candles per pool (price and volume).
- Pool attributes used: `reserve_in_usd`, `transactions.h24.buys/sells`, `pool_created_at`, and the base/quote token and DEX relationships.

Responses are cached with Next `revalidate` (300 s). Up to 12 pools are sampled. If no key is set or a call fails, Chainora falls back to deterministic synthetic demo data and shows a banner with the exact reason.

Markets view: `/coins/markets` (category `solana-ecosystem`, and the tokenized-stock category set by `COINGECKO_STOCKS_CATEGORY`, default `xstocks-ecosystem`), `/search`, `/coins/{id}/ohlc` and `/coins/{id}/market_chart`. The stock category id is from memory and must be verified against your account.

Not yet called: `new_pools`, `dexes/{dex}/pools`, `tokens/{mint}/pools`, `pools/{address}/trades`.

## Methodology

Every detector is deterministic. Copy comes from templates filled with computed values; wording is "consistent with" and "coincided with", never "because". Each insight carries `headline, whatHappened, context, whyItMatters, watchNext, caveat, method, metrics, chartSpec`. Detectors live in `lib/insights.ts` and `lib/detectors2.ts`.

1. **Volume anomaly.** `z = (v_latest − mean(v_prev)) / stdev(v_prev)` over the previous 29 daily volumes of each pool; flagged at `|z| ≥ 2`. Also shows `v_latest / median`.
2. **Fee efficiency.** `efficiency = volume_24h / TVL` per pool; reports the leader and the laggard.
3. **Concentration.** `share = Σ volume of top 5 pools / Σ volume of all sampled pools`, per day, compared with its window average.
4. **Liquidity migration.** `share_d = Σ volume of pools on DEX d / Σ volume of all pools`, averaged over the first and last k days (k = 7 or half the window). Shift in percentage points; flagged at `|shift| ≥ 2`. TVL share is a current snapshot only.
5. **Volatility regime.** `vol_t = stdev(daily log returns of close)` over a rolling 7-day window for the largest-TVL pool with price history. Flagged when the latest value is at or above the 85th, or at or below the 15th, percentile of its own rolling values.
6. **Buy/sell pressure.** `b = buys / (buys + sells)` over 24h; `z = (b − 0.5) / sqrt(0.25 / n)`; flagged at `|z| ≥ 3` with `n ≥ 200`. Counts trades, not dollars.
7. **New-pool surge and graveyard.** New: pools aged 7 days or less whose latest-day volume is at least 2% of the sample. Graveyard: `Σ vol(last 7d) / Σ vol(previous 7d) − 1 ≤ −90%`. Shown alongside all pools to avoid survivorship bias.
8. **Correlation break.** Pearson correlation of daily log returns against the largest `SOL/` pool, over the full window and the last 7 days; flagged when `ρ_7d − ρ_full ≤ −0.5`.

**Ranking.** Volume anomaly uses `|z| × log10(TVL)` (surprise × relevance). The other detectors use scaled surprise measures (percentile distance, z-score, percentage-point shift); fee efficiency and concentration currently use fixed placeholder severities. The ranking is therefore a transparent heuristic, not a calibrated model.

## What is estimated

- Demo data is synthetic and says so in the UI.
- The 90-day volatility range from the brief is replaced by the 30 days available from the daily candles; the insight says so.
- Chainora cannot classify memecoins; the correlation detector compares all other tracked pools with SOL.
- Wallet lens measures pool volume change for tokens in your wallet, not price change or the value of your holdings.

## Solana integration

- Read-only wallet connection to Phantom and Solflare through their injected browser providers. On mobile browsers without an injected provider, Chainora opens the site inside the wallet's in-app browser by deep link.
- Balances: `getBalance` and `getParsedTokenAccountsByOwner` (SPL Token program) via `@solana/web3.js`. Token mints are matched to the pools' base and quote token mints. Token-2022 accounts are not read.
- No transaction is built and no signature is ever requested.
- Deviation from the brief: I used the injected providers directly instead of `@solana/wallet-adapter` packages.

## Run locally

```bash
npm install
cp .env.example .env.local   # add your CoinGecko key
npm run dev                  # http://localhost:3000
```

## Environment variables

| Name | Purpose |
|---|---|
| `COINGECKO_API_KEY` | CoinGecko key, server-side only |
| `COINGECKO_PLAN` | `pro` (pro host, `x-cg-pro-api-key`) or `demo` (public host, `x-cg-demo-api-key`) |
| `CRON_SECRET` | optional; Vercel sends it as a Bearer token to the cron route |
| `COINGECKO_STOCKS_CATEGORY` | optional CoinGecko category id for tokenized stocks (default `xstocks-ecosystem`) |
| `NEXT_PUBLIC_SOLANA_RPC` | optional RPC URL; the public RPC often rate-limits balance reads |

Restart or redeploy after changing environment variables.

## Deploy to Vercel

Environment variables belong to one Vercel project and only reach deployments made after you add them, so redeploy after changing them. Open `/api/status` on your deployment to check that the server sees your key and that CoinGecko accepts it (the key itself is never shown).

Import the repository, set the variables above and deploy. `vercel.json` schedules `/api/cron/weekly` on Mondays at 07:00 UTC; it revalidates `/report` and `/feed.xml`.

## Project structure

```
app/(site)/        Briefing, markets/, story/, research/, charts/, report/ and shared layout (header, footer)
app/api/markets/   Markets list, search and asset detail routes
app/embed/[id]/    Chromeless chart embeds
app/og/[id]/       Open Graph image route (next/og)
app/feed.xml/      RSS feed
app/api/cron/weekly/  Cron route
components/charts/ Suite.tsx (8 charts), AnnotatedArea, Overlay, Chart (renderer)
components/        ProfileMenu, WalletContext, WalletLens, Research, Story, ShareBar, Dropdown, Icon
lib/               coingecko, demo, insights, detectors2, story, chartlab, chartspec, scale, chartSvg, download, report, tour
public/            logo.png, avatar.jpg
```

## Limitations

- **Untested.** `npm install`, `next build` and live CoinGecko calls were not run. API response shapes were written from the documentation as I remember it and need verifying against a real key; expect small type or parsing fixes on first build.
- Icons come from [Handicon](https://handicon.vercel.app) through a namespace import with inline fallbacks, because I could not verify every export name offline. This bundles the whole icon set; switch to named imports once verified.
- PDF export uses the browser's print dialog and is not tested across browsers.
- Wallet connection was not tried against real Phantom or Solflare.
- The newsletter and OG card only draw area charts; other chart types are skipped there.
- Share and download are not tested across browsers.
- Missing from the brief: liquidity migration by TVL history, token-level `coins/markets` data, trades-based pressure, a Treemap inside insight cards.
- Reports are regenerated on demand and by cron revalidation, not stored in a database.

## Roadmap

Verify and harden against live responses; add `trades` and TVL history; token-level views; stored weekly archives; real email delivery; screenshots and tests.

## Disclaimer

Chainora is for information only and is not financial advice. Data comes from CoinGecko and may be delayed or incomplete. Patterns described are consistent with, not proof of, any cause.
