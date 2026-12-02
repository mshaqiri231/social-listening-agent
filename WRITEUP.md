# Social Listening Outreach Agent: Write-up

**Live app:** https://social-listening-agent-seven.vercel.app (password sent separately) · **Code:** this repository

## The decisions I made and why

**Official APIs only.**
- I search **Bluesky** (AT Protocol API, signed in with an app password), **Mastodon** (public hashtag timelines) and **Hacker News** (official Algolia search).
- I left out Reddit, because its API terms require a separate agreement for commercial use. I left out X, because search needs a paid plan. Facebook, Instagram and LinkedIn have no public post-search API.
- Scraping would break the rule to respect each platform's terms.

**AI as a filter, not just a writer.** Most posts that match "first home" or "newborn" are ads, estate agents, news or bots. So every post gets one Claude call that returns a fixed structure:
- the life event
- whether the **author** is living it **now**
- relevance (0–100) and sensitivity
- a one-line reason for the reviewer
- a draft, or no draft

In one test, a "Buying a house" search found 71 posts and the AI kept 4 real people. The reviewer reads 4 posts instead of 71. Structured outputs (a Zod schema) guarantee the answer always has the same shape.

**A human sends every message.**
- The app has no code that posts anything. The reviewer edits, clicks **Approve**, then **Copy & open post**, sends it on the platform, and clicks **I sent it**.
- The server refuses to mark a message as sent unless it was approved first, so the rule holds even if someone calls the API directly.

**Honest, careful messages.**
- Every draft says once that the sender works at Amanet.
- No pitch, prices, guarantees, urgency or fear.
- For grief and other high-sensitivity posts, the AI suggests **no** message unless the person asks for help. An insurance company writing to someone days after a death feels intrusive.
- Post text is treated as untrusted input, to resist prompt injection.

**Simple, explainable stack.**
- Next.js and TypeScript (one language for the UI and the server).
- Plain SQL on libSQL: a local file in development, Turso on Vercel.
- A password protects the whole app, so a public URL can't read leads or spend the AI budget.

**Cost control.** Each post costs about 2 cents to analyse. I limit a search to 8 posts per source per keyword, which caps one search at 72 posts.

## What I'd build next with another month

1. **More, better leads.**
   - Reddit with a commercial agreement.
   - A cheap pre-filter (drop link-only or hashtag-only posts) before the AI, to cut cost.
2. **Team features.**
   - A login for each salesperson.
   - Assigning leads to people.
   - Notes on each lead.
3. **Learning loop.**
   - Track who replied, then improve the prompt using the messages that worked.
4. **Daily automatic searches** with a morning list of new leads.
5. **Quality and compliance.**
   - Automated tests, plus a small evaluation set of real posts to measure the AI's accuracy.
   - Data-retention rules (auto-delete old posts) and removal on request, checked with Amanet's legal team for GDPR.

## Where AI helped me, and where it got things wrong

**Helped.** I used Claude Code as a pair programmer. It helped me:
- set up the project quickly and write the API connectors;
- draft the first prompt;
- explain unfamiliar parts, such as Next.js 16's new "proxy".

**Got wrong** (I found each of these by testing with real data):
- It assumed Bluesky search was public; it now requires a login.
- Its first page code broke under Next.js 16's new caching rules.
- It wrote a bug: regenerating a draft left an already-**approved** lead approved, with text nobody had reviewed. I changed it so new text always needs a new review.
- Searches matched loose words. "Started my own business" returned posts about farming and the EU; **0 of 20** results contained the phrase. Exact-phrase search fixed it (**20 of 20**).
- The review list mixed results from every search, so a "first home" search showed a baby post first. It now shows the latest search by default.
- It deployed without noticing the password wasn't set on Vercel, so the site was briefly public.
- It didn't foresee that adding a third source would multiply AI cost. The credit ran out during testing, which led to the post limit.

**My lesson:** AI made me much faster, but every important bug was found by using the app with real data. I had to check its work, not trust it.
