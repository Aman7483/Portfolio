// All site copy lives here. Edit text, not components.

export const profile = {
  name: 'Aman Kumar Singh',
  short: 'aman',
  role: 'Full Stack Engineer',
  focus: 'Platform & E-commerce Systems',
  location: 'Jamshedpur, India',
  tz: 'Asia/Kolkata',
  headline: 'I build the systems an e-commerce business runs on.',
  intro:
    'Five years of full-stack engineering, from enterprise React at TCS to owning the internal platform at Dookan. That means Rust running inside Shopify checkout, Python services on Google Cloud, and the React tools that product, operations and support use every day. I also own it in production: incidents, vendor escalations, and the SOPs the business works from.',
  email: 'aman7483@gmail.com',
  links: {
    github: 'https://github.com/aman7483',
    linkedin: 'https://www.linkedin.com/in/aman-kumar-singh-746344165/',
    resume: 'resume.pdf',
  },
  current: { company: 'Dookan', url: 'https://eu.dookan.com', since: '2024' },
}

export type Status = 'live' | 'watching' | 'shipped'

export const systems: { name: string; desc: string; status: Status; metric: string }[] = [
  { name: 'plytix-shopify-sync', desc: 'Event-driven publication sync', status: 'live', metric: 'delta + full reconcile' },
  { name: 'discount-engine.rs', desc: 'Shopify Function, every cart', status: 'live', metric: '< 1 ms' },
  { name: 'vpim', desc: 'Product & bundle platform', status: 'live', metric: 'bulk CSV imports' },
  { name: 'checkout-monitor', desc: 'Synthetic checkout, desktop + mobile', status: 'watching', metric: 'every 15 min' },
  { name: 'sagepilot-ai', desc: 'AI support: chat, withdrawal flow', status: 'live', metric: 'integration lead' },
  { name: 'klaviyo', desc: 'Events API, alerts, back-in-stock', status: 'live', metric: 'integration lead' },
  { name: 'boost-ai-search', desc: 'Storefront search & relevance', status: 'live', metric: 'integration lead' },
  { name: 'location-router', desc: 'Country + postcode store routing', status: 'live', metric: 'every visit' },
  { name: 'support queue', desc: 'Production support, since late 2025', status: 'shipped', metric: '300+ tickets' },
]

export const impact: { value: number; prefix?: string; suffix?: string; label: string; note: string }[] = [
  { value: 7, prefix: '~', suffix: '×', label: 'faster catalogue sync', note: '948 s → 100–150 s per full run' },
  { value: 1, prefix: '<', suffix: ' ms', label: 'Rust checkout logic', note: 'two discount engines, every cart' },
  { value: 300, suffix: '+', label: 'production tickets owned', note: 'in ~12 months' },
  { value: 19, label: 'SOPs authored', note: 'the docs ops & support run on' },
]

export type CaseStudy = {
  slug: string
  kicker: string
  title: string
  summary: string
  stack: string[]
  outcome: string
  problem: string
  built: string[]
  decisions?: { title: string; body: string }[]
  results: string[]
  flow?: string[]
}

export const work: CaseStudy[] = [
  {
    slug: 'publication-sync',
    kicker: 'Distributed systems · Integrations',
    title: 'Plytix → Shopify publication sync',
    summary:
      'An event-driven service that keeps what customers see in Shopify in sync with the PIM. It replaced the vendor’s own connector in production.',
    stack: ['Python', 'Cloud Run', 'Pub/Sub', 'Shopify GraphQL', 'MongoDB', 'Secret Manager'],
    outcome: '~7× faster full runs, live in production',
    problem:
      'Plytix is Dookan’s source of truth for which sales channels each product is published to (Online Store, POS, social). Leaving that to the native connector meant less control per store, and two systems writing publication state could race each other. Merchandising needed one writer they could trust.',
    flow: ['Plytix webhook', 'Cloud Run receiver', 'Pub/Sub', 'Worker', 'Diff vs live Shopify', 'GraphQL mutations'],
    built: [
      'Event-driven delta path: a Plytix "channel sync finished" webhook goes onto a Pub/Sub queue. A worker pulls that store’s in-scope products, diffs each one against Shopify’s live state, and applies only the real differences.',
      'A full two-way reconciliation using Shopify Bulk Operations, which also finds "orphans": products live in Shopify that Plytix has no claim on.',
      'A dry-run report endpoint with a "blank scope audit" listing products that would end up published nowhere. Merchandising used it to sign off each store before go-live.',
      'Per-store "pause online channel" controls, a unified publication scope, and alerting on match failures, mutation failures and slow runs, routed to the team’s alert space.',
      'Secrets read from Secret Manager at call time. Plytix’s native publish connector was switched off so this service is the only writer.',
    ],
    decisions: [
      {
        title: 'Batch, alias, parallelise',
        body: 'Batched, aliased GraphQL reads and writes, 10 concurrent chunks each way, and batched MongoDB writes brought a full diff-and-apply from ~948 s to 100–150 s. That keeps every run well inside Pub/Sub’s 600 s acknowledgement deadline.',
      },
      {
        title: 'Dedup that doesn’t eat real events',
        body: 'Plytix webhooks carry no event ID or timestamp. A first design that matched on payload content permanently dropped genuinely new syncs with identical payloads. I replaced it with a short configurable time window.',
      },
    ],
    results: [
      'Live in production across the full catalogue.',
      'One authoritative writer for publication state instead of two racing systems.',
    ],
  },
  {
    slug: 'vpim',
    kicker: 'Internal platform · Full stack',
    title: 'VPIM: product, bundle & gift platform',
    summary:
      'The internal product information platform Dookan’s product team uses instead of Shopify Admin, with a bundle engine built in.',
    stack: ['Flask', 'React', 'MongoDB', 'Shopify Admin GraphQL', 'Plytix API'],
    outcome: 'Product ops run on it daily; hundreds of SKUs per import',
    flow: ['CSV / form', 'Validation', 'Bundle engine', 'Shopify ×3', 'Plytix write-back'],
    problem:
      'Creating and editing products across stores in Shopify Admin was slow and error-prone. Bundles (multi-packs, combos) were assembled by hand, with inventory, pricing and metafields all kept consistent manually.',
    built: [
      'Validated create and edit flows with calculated fields, automatic inventory updates, cost, metafields, collections and publication control.',
      'Bulk CSV import that creates hundreds of SKUs in a single run.',
      'A bundle engine: parent/component modelling, inventory multipliers, SKU and title generation, price overrides, draft-first creation, store-specific metafields, publication, plus bundle search, filtering and export.',
      'A daily parent/bundle sync that keeps product metafields consistent across stores, removing manual reconciliation.',
      'Migrated the free-gifts app, the Bundles app and several other Shopify features into this internal Flask + React app, reducing dependency on third-party apps as the business grew.',
      'Sale, damaged and bundle items are created in one place with minimal input, with built-in inventory updates, saved configurations and notifications.',
      'Location-aware virtual SKUs, and write-back of Shopify-generated handles into Plytix.',
    ],
    decisions: [
      {
        title: 'Handles are identifiers, not content',
        body: 'Manual handle edits in the PIM were creating duplicate Shopify products. I made handles system-owned: Shopify generates them, the platform writes them back, and editing was disabled in Plytix.',
      },
    ],
    results: [
      'Product operations moved off Shopify Admin onto VPIM.',
      'Bundles are generated consistently instead of assembled by hand.',
    ],
  },
  {
    slug: 'checkout-suite',
    kicker: 'Commerce engineering · Rust',
    title: 'Every checkout rule, one internal app',
    summary:
      'Five discount engines and a checkout validation, all Shopify Functions, mostly in Rust. Operations configure every one of them from a single Dookan dashboard, with no developer needed.',
    stack: ['Rust', 'Shopify Functions', 'Checkout UI Extensions', 'Flask', 'React', 'Metafields'],
    outcome: 'Sub-millisecond rules; a coupon engine shipped in one day',
    problem:
      'Promotions at Dookan (cart-value bands, coupons, time-boxed offers, store pickup, quantity caps) were spread across apps and manual setup. Each new offer meant engineering time, and logic in checkout has to be fast and correct on every single cart.',
    flow: ['Ops dashboard', 'Metafield config', 'Rust function', 'Checkout', 'Banner / extension'],
    built: [
      'A collection discount engine in Rust that applies band-based discounts by cart value at runtime, plus a Flask + React UI to configure it. Moving the logic to Rust made it markedly faster.',
      'A coupon-eligibility engine built and shipped in a single day, with cart-threshold and collection rules and strict validation, so offers roll out faster.',
      'A timer-based discount: function, storefront script and checkout theme extension working together to show countdown banners and nudge faster checkout. State later moved from cookies to local storage so it works regardless of cookie consent.',
      'A pickup discount: a checkout extension detects the delivery method and unlocks a store-pickup coupon only when pickup is chosen.',
      'A checkout validation function capping how many units of a collection can be added, read from metafields, with an admin app to manage the caps.',
      'Migrated the existing coupon discount and folded it, the timer and the pickup discounts into one Dookan app dashboard.',
    ],
    decisions: [
      {
        title: 'Config in metafields, logic in Rust',
        body: 'Functions stay small, fast and stateless. Everything a merchandiser might change lives in metafields edited from the dashboard, so a new offer is data, not a deploy.',
      },
    ],
    results: [
      'Promotions ship as configuration through one dashboard.',
      'Manual promo setup effort taken to near zero with the membership and occasion discount scheduler.',
    ],
  },
  {
    slug: 'paypal-threshold',
    kicker: 'Checkout extensibility · Problem solving',
    title: 'Threshold-gated PayPal in checkout',
    summary:
      'The business wanted PayPal offered only above a cart threshold, with an extra line on the order calculated as a percentage. Checkout didn’t support either out of the box, and the final calculated totals are read-only. I found a way through.',
    stack: ['Checkout UI Extensions', 'Cart API', 'JavaScript', 'Shopify Plus'],
    outcome: 'Payment rule live in checkout, totals always correct',
    problem:
      'Shopify checkout didn’t offer this kind of payment gating, and you can’t modify the final computed values. A naive approach would let customers pay with the wrong total.',
    built: [
      'A custom checkout extension that enables PayPal only once the cart crosses a configurable threshold.',
      'A percentage-based line item computed live from the cart, shown to the customer as its own line before they pay.',
      'Checkout is intercepted while that line is calculated, so the customer can’t continue until the totals are complete and correct.',
      'Alongside it, a custom payment function that restricts Cash-on-Delivery to premium members, validated in checkout.',
    ],
    results: ['Threshold-gated PayPal with accurate totals, shipped in 2024.', 'COD limited to premium members without any manual review.'],
  },
  {
    slug: 'cash-audit',
    kicker: 'Full stack · Loss prevention',
    title: 'Inventory & cash-audit dashboard',
    summary:
      'Made every POS sale, refund, cash adjustment and inventory edit traceable to a person, so reconciliation gaps get caught the next day.',
    stack: ['Flask', 'React', 'MongoDB', 'Shopify POS', 'Alerts'],
    outcome: 'Full audit trail for POS cash & stock',
    problem:
      'When cash or stock didn’t reconcile, there was no reliable way to see which action, by whom, caused the gap.',
    built: [
      'Flask endpoints that pull POS sessions and cash movements from Shopify via GraphQL into MongoDB, validate the previous day’s sessions against business rules and notify stakeholders of any discrepancy.',
      'Per-user session logging for every POS action.',
      'Every sale, refund, cash adjustment and inventory edit made auditable, employee-linked and rollback-ready.',
      'Two dashboards, cash tracking and inventory edit logs, with filters and time-based exports for operations and finance.',
    ],
    decisions: [
      {
        title: 'Delete it when the platform catches up',
        body: 'Once Shopify started recording the user on inventory adjustments natively, I deprecated our custom edit block and moved reporting to ShopifyQL. That meant less code to own for the same audit trail.',
      },
    ],
    results: ['Every cash and stock movement attributable to a person.', 'Discrepancies surface as alerts instead of month-end surprises.'],
  },
  {
    slug: 'location-routing',
    kicker: 'Storefront engineering · Routing',
    title: 'Store routing that stops cross-store orders',
    summary:
      'Shoppers from ad and email links could land in a storefront that couldn’t serve their address. I rebuilt the routing layer so every visitor ends up in the right store.',
    stack: ['JavaScript', 'Shopify Liquid', 'Cookies & state', 'Klaviyo links'],
    outcome: 'Visitors consistently routed by country + postcode',
    problem:
      'Shoppers arriving through direct links (Klaviyo campaigns, ads) could land in the wrong store, start shopping before routing finished, and place orders in a store that couldn’t fulfil them. That meant cancelled orders and manual clean-up.',
    built: [
      'A forced resolution flow that persists the routing decision across reloads, so a shopper can’t slip past it.',
      'Centralised location resolution and redirect logic, replacing several scattered checks.',
      'Cookie versioning with campaign-aware reset handling, so new campaigns can re-route without breaking old sessions.',
      'A recovery path for interrupted routing, plus clean handling of URL parameters, cookies and state sync across devices.',
    ],
    results: ['Shoppers land in the correct store across sessions and devices.', 'Wrong-store orders tracked post-launch, with checkout-level validation ready as the next layer.'],
  },
  {
    slug: 'phantom-stock',
    kicker: 'Forensics · Data integrity',
    title: 'Finding stock that didn’t exist',
    summary:
      'Shopify showed roughly twice the stock the warehouse could count for a best-selling SKU. I traced the gap to a third-party app integration re-adding stock that had already shipped.',
    stack: ['Shopify inventory history', 'Warehouse data', 'Python'],
    outcome: 'Mismatch explained to the unit',
    problem:
      'A best-selling SKU was far off between Shopify and the physical count, with no clear owner, and the app involved keeps no logs.',
    built: [
      'Rebuilt the SKU’s full movement history from Shopify inventory adjustments and our own warehouse records.',
      'Showed that stock was deducted correctly during a free-gift campaign, but after it ended the app’s sync added those units back to the regular SKU, even though they had already shipped as free items.',
      'Wrote it up in plain language for the business, then planned stock reconciliation plus a sweep of every similar product for the same pattern.',
    ],
    results: ['Root cause found without vendor logs.', 'A repeatable method for auditing inventory drift.'],
  },
  {
    slug: 'checkout-monitor',
    kicker: 'Security · Reliability',
    title: 'Synthetic checkout monitor',
    summary:
      'A synthetic monitor that shops every store every 15 minutes and alerts if checkout stops behaving like a real shopper expects.',
    stack: ['Puppeteer', 'Node.js', 'Containers', 'Google Chat alerts'],
    outcome: 'Every store checked every 15 min, desktop + mobile',
    problem:
      'Storefronts load scripts from many third-party apps, and any of them can change what the Checkout button does. Nothing in the stack watched what a real shopper experiences at checkout.',
    built: [
      'A headless synthetic shopper that adds to cart and clicks through to checkout on each store, on desktop and mobile, every 15 minutes.',
      'Per-store alerts with de-duplication, delivered to the team’s alert space.',
      'A locked-down container, reviewed for security before rollout.',
    ],
    decisions: [
      {
        title: 'Audit your own alarm',
        body: 'I ran an adversarial review of the monitor straight away and turned what it couldn’t see into a prioritised roadmap, so it keeps pace with new risks instead of only the last one.',
      },
    ],
    results: ['A broken or redirected checkout is detected within one check cycle.', 'A written, prioritised roadmap for coverage.'],
  },
  {
    slug: 'order-safety',
    kicker: 'Automation · Operations',
    title: 'Order-safety automations',
    summary:
      'Rules that catch costly orders before the warehouse ships them, and route the right orders to the front of the line.',
    stack: ['Shopify Flow', 'Klaviyo', 'Shopify Admin API', 'Google Chat'],
    outcome: 'Pricing mistakes held before they ship',
    problem:
      'A product mistakenly priced at zero, or below cost, gets sold and shipped before anyone notices. Festival orders need to be picked first. High-risk orders shouldn’t get a confirmation email before review.',
    built: [
      'Auto-hold for orders containing zero-price or below-cost items that aren’t flagged as sale, free or damaged. Each hold is tagged with a reason code and warehouse and procurement are emailed the exact SKUs and prices.',
      'A price-guard workflow and a flow that catches incorrect discounts on SKUs.',
      'Confirmation emails held for high-risk orders until they’re reviewed.',
      'Priority-item flow (Diwali sweets, diyas, pooja items) that pushes those orders into warehouse priority picking.',
      'Delayed-fulfilment monitoring with real-time Klaviyo alerts, and a win-back order capture flow with internal notifications.',
    ],
    results: ['Loss-making orders stopped before fulfilment.', 'Peak-season orders picked first without manual triage.'],
  },
  {
    slug: 'bulk-tags',
    kicker: 'Internal tooling · Performance',
    title: 'Bulk Customer Tag Manager',
    summary:
      'An app that adds or removes tags on thousands of customers from one CSV, with guardrails so protected tags can never be changed.',
    stack: ['Admin GraphQL', 'Python', 'Parallel workers', 'Heroku'],
    outcome: 'Customer tags managed at scale on the main store',
    problem:
      'Segmentation and campaigns depend on customer tags, and changing them one customer at a time in admin doesn’t scale.',
    built: [
      'CSV upload of customer emails with strict file and row validation before anything runs.',
      'Tag add and remove through GraphQL mutations, sped up with batched requests, parallel processing and pre-processed lookups.',
      'A tag blacklist that store owners manage, enforced by the main app so blacklisted tags can never be mutated.',
      'Deployed on Heroku and installed on the main store for internal use.',
    ],
    results: ['Bulk tag changes in one run instead of manual edits.', 'Protected tags can’t be broken by mistake.'],
  },
  {
    slug: 'sku-restrictions',
    kicker: 'Self-serve tooling',
    title: 'Self-serve delivery restrictions',
    summary:
      'Operations can restrict a SKU to certain shipping methods (frozen goods on local routes only, for example) from the PIM, without a ticket.',
    stack: ['Python', 'Plytix', 'Firestore', 'Cloud Run'],
    outcome: 'Restricting a SKU went from engineering ticket to PIM field',
    problem:
      'Some products (frozen goods, for example) can only ship on certain delivery routes. Every new restriction was an engineering change to shipping rules.',
    built: [
      'A multi-select "Blocked Delivery Method(s)" attribute in Plytix.',
      'After each PIM sync, a service consolidates restricted SKUs per option and rewrites each shipping rule’s exclusion list in one pass, with no fragile diffing.',
      'The option-to-shipping-rule mapping lives in config, so new restrictions need no deploy. An SOP was handed to operations.',
    ],
    results: ['Operations restrict SKUs themselves.', 'New restriction types are a config change.'],
  },
  {
    slug: 'vendor-debugging',
    kicker: 'Debugging · Vendor escalation',
    title: 'The images that wouldn’t sync',
    summary:
      'Took a vague "images missing on the storefront" complaint to a proven root cause inside a vendor’s sync engine, with controlled experiments.',
    stack: ['Plytix', 'Shopify', 'Controlled testing'],
    outcome: 'Mechanism confirmed by the vendor’s dev team',
    problem:
      'Product images were silently not reaching the EU store. The vendor’s first-line answers blamed renaming, and a related defect duplicated variant images.',
    built: [
      'Reduced both problems to reproducible, SKU-level cases with timestamps and run logs.',
      'Ran controlled tests (remove/re-link, delete/re-upload, byte-identical vs genuinely changed files) to separate what triggers a push from what decides it.',
      'Showed that the queue keys off product modified date while the push decision compares file content (checksum, name, size). Byte-identical re-uploads are skipped by design. Real changes sync without a cache clear.',
    ],
    results: ['Root cause confirmed by the vendor’s engineers.', 'Clear guidance for the team: replace genuinely changed assets, and don’t rely on cache clears.'],
  },
]

export const alsoShipped: { title: string; tag: string }[] = [
  { title: 'Back-in-stock "Notify me" with Klaviyo, rate-limited to respect API limits', tag: 'Storefront' },
  { title: 'Right-to-Withdrawal button in order emails that opens chat with a prefilled message', tag: 'EU compliance' },
  { title: 'B2B / VAT purchase disclaimer on EU checkout', tag: 'Checkout' },
  { title: 'EU Omnibus price-indication compliance assessment', tag: 'Compliance' },
  { title: 'Plytix as price master, with price parity across stores', tag: 'Data' },
  { title: 'Country-aware dynamic storefront footer', tag: 'Storefront' },
  { title: 'Storefront campaign layer: metafield slots, expiry timers, Klaviyo tracking', tag: 'Growth' },
  { title: 'Gifts Management app: tiers, tier gifts, collection products blocked as gifts', tag: 'Ops tooling' },
  { title: 'Membership & occasion discount scheduler for operations', tag: 'Ops tooling' },
  { title: 'Admin action block that surfaces supplementary invoices on orders', tag: 'Admin' },
  { title: 'Daily parent → bundle metafield sync, scheduled per store', tag: 'Data' },
  { title: 'Search fixes on Boost: phonetic tolerance, faster first load', tag: 'Search' },
  { title: 'GLS shipping-label migration and aisle-label printing fixes', tag: 'Warehouse' },
  { title: 'Klaviyo Events API migration', tag: 'Migration' },
  { title: 'Customer data deletion & export process (GDPR) with SOP', tag: 'Privacy' },
  { title: 'Third-party SMS provider breach response: token rotation, IP allowlisting, GDPR assessment', tag: 'Security' },
  { title: 'Win-back email campaign rollout with daily conversion tracking', tag: 'Growth' },
  { title: 'Address-quality impact report for checkout autocomplete', tag: 'Analytics' },
]

export const experience = [
  {
    company: 'The RemoteLab Technologies (Dookan)',
    where: 'Czech Republic · Remote',
    role: 'Full Stack Developer',
    period: '2024 — Present',
    points: [
      '2024: first builds on the platform. Threshold-gated PayPal checkout extension, a members-only COD payment function, gifts and membership-discount management apps, a Bulk Customer Tag Manager, and the cash-tracking and inventory-edit dashboards.',
      '2025: moved core commerce logic in-house. Rust discount engines, checkout validation, the timer and pickup discounts unified in one Dookan app, and free gifts, bundles and product management migrated off third-party apps into VPIM.',
      '2026: platform owner. Appointed first point of contact for all production support in March. Built event-driven Plytix → Shopify sync, store routing, checkout monitoring and self-serve SKU restrictions. 300+ production tickets owned.',
      'Lead TechOps integrations (Boost AI search, Sagepilot AI support, Klaviyo, Plytix). Host the daily Run standup and the weekly Sagepilot vendor call, and run KTs for the team.',
    ],
  },
  {
    company: 'Tata Consultancy Services',
    where: 'Kolkata, India',
    role: 'React Developer',
    period: '2021 — 2024',
    points: [
      'Built enterprise internal dashboards and reporting tools in React, with reusable component libraries and multi-step form flows.',
      'Integrated with REST backends and co-designed endpoint contracts. Improved performance with code splitting, lazy loading and Redux.',
    ],
  },
  {
    company: 'Dhaneshwar Rath Institute of Engineering & Management Studies',
    where: 'Odisha, India',
    role: 'B.Tech, Computer Science Engineering',
    period: '2017 — 2021',
    points: [],
  },
]

export const principles: { title: string; body: string }[] = [
  {
    title: 'Own it in production',
    body: 'Storefront and admin outages, GraphQL latency, Cloud Function timeouts, scheduler deadlines, payment-gateway errors, cross-device cart desync. I’m the first responder, and I fix the cause, not just the alert.',
  },
  {
    title: 'Write it down',
    body: '19 SOPs that operations and support run on: shipping rules, refunds and vouchers, delivery slots, data deletion, new locations, incident handover.',
  },
  {
    title: 'Escalate with evidence',
    body: 'Vendors get SKU-level, timestamped, reproducible cases, not "it’s broken". That’s how hard problems get fixed by someone else’s team.',
  },
  {
    title: 'Raise the hiring bar',
    body: 'Designed an original assessment: a deliberately flawed Flask/SQLite codebase with planted defects and corrupted data. Then scored it against a rubric, ran the interview and made the call.',
  },
  {
    title: 'Make it self-serve',
    body: 'Admin UIs for checkout rules, SKU restrictions driven from the PIM, SOPs handed to operations. The best ticket is the one that never needs an engineer.',
  },
  {
    title: 'Put AI to work, with guardrails',
    body: 'Agents and skills for intake, reporting and adversarial review, each with least-privilege access and a human signing off on anything that writes to production.',
  },
]

export const stack: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'TypeScript / JavaScript', 'Rust', 'Java', 'SQL'] },
  { group: 'Backend', items: ['Flask', 'FastAPI', 'Node.js', 'REST', 'GraphQL', 'MongoDB', 'Firestore'] },
  { group: 'Frontend', items: ['React', 'Redux', 'Tailwind CSS', 'Chakra UI'] },
  { group: 'Commerce', items: ['Shopify Functions', 'Checkout UI Extensions', 'Admin GraphQL', 'Storefront / Cart API', 'Flow', 'Plytix PIM', 'Klaviyo'] },
  { group: 'Cloud & ops', items: ['Cloud Run', 'Cloud Functions', 'Pub/Sub', 'Cloud Scheduler', 'Secret Manager', 'Heroku', 'Puppeteer'] },
]

export const earlyWork: { title: string; desc: string; url: string; stack: string }[] = [
  { title: 'Google Search clone', desc: 'Search client with live results and dark mode', url: 'https://aman7483.github.io/GoogleSearch/', stack: 'React · Tailwind · RapidAPI' },
  { title: 'Task Manager', desc: 'To-do app with draggable tasks', url: 'https://aman7483.github.io/Task_Manager/', stack: 'HTML · JS' },
  { title: 'Password Generator', desc: 'Configurable password generator', url: 'https://aman7483.github.io/Password-Generator/', stack: 'HTML · CSS · JS' },
  { title: 'Countdown Timer', desc: 'Event countdown timer', url: 'https://aman7483.github.io/Countdown-timer/', stack: 'HTML · CSS · JS' },
]

export type Agent = { name: string; status: string; title: string; desc: string; stack: string[] }

export const agents: Agent[] = [
  {
    name: 'techsupport-intake',
    status: 'in build',
    title: 'Mention-to-ticket agent',
    desc: 'Mention @techsupport in any Google Chat thread. A Claude-powered Cloud Run service reads the request, writes a structured ticket (title, summary, scope, open questions) to the Tech Support board, and replies with the link. Notion access is scoped to that one board.',
    stack: ['Claude API', 'Cloud Run', 'Google Chat', 'Notion API'],
  },
  {
    name: 'log-tech-task',
    status: 'daily use',
    title: 'Request-to-ticket skill',
    desc: 'A Claude skill that turns any pasted ask (chat message, email, hallway request) into a consistent Notion ticket with scope and open questions, so nothing lives only in someone’s DMs.',
    stack: ['Claude skills', 'Notion'],
  },
  {
    name: 'winback-tracker',
    status: 'scheduled',
    title: 'Campaign conversion agent',
    desc: 'Runs twice a day. It reads each day’s sheet of win-back emails sent, runs a Shopify analytics report for those customers, counts orders since the send, and posts the numbers to the team’s chat space.',
    stack: ['Scheduled agent', 'Google Sheets', 'ShopifyQL', 'Google Chat'],
  },
  {
    name: 'adversarial-review',
    status: 'shipped',
    title: 'AI reviewer for my own monitor',
    desc: 'Pointed Claude at the checkout-monitor code as an adversarial reviewer. It tested against the real code and found blind spots where the monitor would still report a green PASS. Those went straight into the roadmap.',
    stack: ['Claude', 'Puppeteer', 'Code review'],
  },
]

export const agentReplay: { t: string; kind: 'in' | 'think' | 'tool' | 'out' | 'ok' }[] = [
  { kind: 'in', t: '@techsupport free gift selector not showing at checkout for a customer on EU, cart was €115' },
  { kind: 'think', t: 'classify → Bug · Checkout · EU store · customer-facing' },
  { kind: 'tool', t: 'notion.search("free gift selector checkout") → 2 related tickets found' },
  { kind: 'think', t: 'not a duplicate: earlier tickets were app-side, this one has a cart value above the tier threshold' },
  { kind: 'tool', t: 'notion.create(board="Tech Support", type=Bug, assignee=aman)' },
  { kind: 'out', t: 'Title: Free gift selector missing at checkout (EU, €115 cart)\nScope: gift tier config · checkout extension · cart attributes\nOpen questions: which tier should apply? reproducible on mobile app?' },
  { kind: 'tool', t: 'chat.reply(thread) → "Logged ✓ — ticket link"' },
  { kind: 'ok', t: 'replay complete · 3 tool calls · token scoped to one board' },
]

export const timeline: { year: string; title: string; items: string[] }[] = [
  {
    year: '2024',
    title: 'First builds',
    items: ['Threshold-gated PayPal checkout extension', 'Members-only COD payment function', 'Gifts management & discount scheduler apps', 'Bulk Customer Tag Manager', 'Cash-tracking & inventory-edit dashboards'],
  },
  {
    year: '2025',
    title: 'Logic moves in-house',
    items: ['Rust collection-discount engine', 'Coupon engine shipped in a day', 'Checkout quantity validation', 'Timer & pickup discounts → one Dookan app', 'Free gifts & bundles migrated into VPIM'],
  },
  {
    year: '2026',
    title: 'Owning the platform',
    items: ['First point of contact for production support', 'Multi-store routing', 'Event-driven Plytix → Shopify sync', 'Synthetic checkout monitor', 'Agents for intake & reporting'],
  },
]
