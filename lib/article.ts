export type Sec={h:string;p?:string[];ol?:string[]};
export const TITLE="Chainora: turning Solana market data into something you can read";
export const DEK="How I built a Solana insight engine for the CoinGecko hackathon, what broke along the way, and what I'd tell anyone building something similar.";
export const SECTIONS:Sec[]=[
{h:"The story: numbers are not insight",p:[
"The hackathon category was simple to say and hard to do: turn market data into something people read, watch and share. The bar, as the brief put it, was insight. Show what the numbers mean, not just the numbers.",
"That sentence stuck with me because most crypto dashboards stop one step too early. They show volume, TVL and price, beautifully, and then leave the reader to answer the questions that actually matter. Is this number unusual? Compared to what? Does it change anything? How sure are we?",
"Solana liquidity was the perfect place to ask those questions. There are dozens of pools across Raydium, Orca and Meteora, volume moves between venues, new pools appear overnight and old ones quietly die. The data is rich and almost nobody reads it.",
"So Chainora (it started life as Jerox before I renamed it) became a simple promise: every card answers five questions. What happened, compared to what, why it matters, what to watch next, and what we are unsure about. If a card cannot answer all five, it does not ship."]},
{h:"How Chainora works",p:[
"**1. The data layer.** A server-side layer talks to the CoinGecko Pro API. The key never reaches the browser. It pulls Solana pools, daily candles, trending pools, prices and logos, and caches responses so the app stays fast and kind to rate limits.",
"**2. The insight engine.** This is the core. Deterministic detectors turn raw numbers into ranked insight objects. They cover volume anomalies (a z-score against the 30-day window), liquidity migration between DEXes, fee efficiency (volume divided by TVL), volatility regimes, buy/sell pressure, concentration, new-pool surges and the graveyard of pools that lost more than 90% of their volume, and correlation breaks between SOL and other tokens. A second family of detectors covers prices for Bitcoin, Ethereum, SOL and popular Solana tokens.",
"Every insight carries its own formula in a \"How we calculated this\" drawer, with the data window and sample size. All the wording is generated from computed values with templates, and it never invents a cause. The copy says \"consistent with\" and \"coincided with\", never \"because\".",
"**3. Charts, all hand-built.** There is no chart library anywhere in the project. Every chart is a hand-written SVG React component with my own scales, monotone-cubic smoothing and tick logic. There are ten chart types, including candles, diverging bars, slope charts, dumbbells, share stacks, heatstrips and a treemap. Each has crosshair tooltips, a draw animation that respects reduced motion, accessible titles and descriptions, and a JSON spec so the same chart renders in the feed, the embed, the report and the share card.",
"**4. The views.** The Briefing is the home page: ranked insight cards plus a Market pulse of popular coins. Story mode is a scroll-driven narrative where a sticky chart morphs as you read. Research lets you compare any number of pools on an indexed overlay with auto-written annotations and a verdict. Markets shows prices and candles for Solana tokens and tokenized stocks. Ask the data is a chat box that answers only from computed insights, citing every number.",
"**5. Sharing.** Every insight can be downloaded as a PDF brief, exported as a 1200x630 or 1080x1080 image, embedded with an iframe snippet, shared as an Open Graph card, or received in a weekly report with an RSS feed and a scheduled job.",
"**6. Your wallet, read-only.** Connect Phantom or Solflare and the Briefing tells you which insights touch your tokens. It reads balances and nothing else. Chainora never asks for a signature."]},
{h:"Key design decisions",p:[
"**Custom charts instead of a library.** It is more work, but it gave me full control over how an annotation, a callout or a tooltip behaves, and it let one chart spec drive every surface from the web page to the email.",
"**Deterministic insights instead of free-form AI.** A model that writes plausible-sounding explanations is exactly the thing that invents causes. Templates driven by computed values can only say what the numbers support. That constraint is the product.",
"**Ask the data is rule-based on purpose.** It is labelled beta. It matches your question to detectors, pools and assets, cites a numbered source for every figure, shows the formula, and says so when it cannot answer. If you ask \"why\", it tells you what changed and what coincided with it, not a story.",
"**Honesty over polish.** When live data fails, Chainora falls back to clearly labelled demo data, and a popup explains why instead of quietly showing synthetic numbers. Caveats appear on every card.",
"**Read-only by default.** The wallet lens needs balances, so that is all it reads. A product about trust should not ask for more than it needs.",
"**Mobile-first.** Tables become cards, menus never overflow the screen, tap targets are at least 44 pixels, and PDFs print cleanly from a phone."]},
{h:"What went wrong, and the status page",p:[
"The honest part of the story: Chainora broke while I was busy with another project. It fell back to demo data and I did not notice quickly enough.",
"The causes were instructive. Environment variables did not reach a new deployment. Then I discovered that CoinGecko's top pools by volume were dominated by brand-new pools with a day or two of history, and my detectors need at least a week to compare against. I had never tested against that shape of data.",
"The fix was partly code, with better pool selection, and partly transparency. I added a public status page that checks the CoinGecko API, prices, onchain pools, pool history coverage and the Solana RPC in real time. If something is wrong, anyone can see it, and I do not have to find out from a confused user."]},
{h:"Advice if you want to build something similar",ol:[
"**Start from the question, not the chart.** Decide what a reader should understand in five seconds, then build the smallest chart that says it.",
"**Make the method visible.** A formula, a data window and a sample size next to every claim turns \"trust me\" into \"check me\".",
"**Ban invented causes.** Markets move for reasons you cannot see in a data feed. Write what happened and what coincided with it, and leave the rest to the reader.",
"**Test against real, ugly data early.** My demo data was clean. Production data had brand-new pools, missing history and rate limits. Run against the live API on day one.",
"**Design the failure state.** Decide what the user sees when data is missing before it happens. A clear message beats silently showing something wrong.",
"**Add monitoring before you need it.** A status page is cheap and it changes how users feel about an outage.",
"**Keep secrets on the server and permissions minimal.** API keys stay in route handlers, and a wallet feature should ask for the least access it can.",
"**Remember the deployment details.** Environment variables belong to one project and only reach deployments made after you add them. I lost time to that.",
"**Ship in layers.** Get the core insight loop working first. Sharing, PDFs, embeds and the wallet lens all come after the thing people actually read.",
"**Be upfront about limits.** Say what is estimated, what is a beta and what you could not test. People trust a project that tells them."]},
{h:"What's next",p:[
"Pool trades and TVL history for deeper detectors, token-level views, stored weekly archives, real email delivery and proper test coverage.",
"Data is provided by CoinGecko. Nothing here is financial advice."]}];
