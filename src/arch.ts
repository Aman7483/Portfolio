// Explorable architecture diagrams for case studies (rendered with React Flow, lazy-loaded).
// x/y are on a ~ 760 × 300 canvas; React Flow fits the view.

export type ArchNode = { id: string; label: string; note: string; x: number; y: number; kind?: 'source' | 'core' | 'store' | 'alert' }
export type Arch = { nodes: ArchNode[]; edges: [string, string, string?][] }

export const arch: Record<string, Arch> = {
  'publication-sync': {
    nodes: [
      { id: 'plytix', label: 'Plytix PIM', kind: 'source', x: 0, y: 120, note: 'Source of truth for which channels each product is published to. Fires a webhook when a channel sync finishes.' },
      { id: 'recv', label: 'Cloud Run receiver', kind: 'core', x: 190, y: 40, note: 'Accepts the webhook, de-duplicates bursts with a short time window (Plytix sends no event ID), and enqueues work.' },
      { id: 'q', label: 'Pub/Sub', kind: 'core', x: 190, y: 200, note: 'Decouples bursts from processing. Every run must finish inside the 600 s acknowledgement deadline.' },
      { id: 'worker', label: 'Worker', kind: 'core', x: 400, y: 120, note: 'Pulls in-scope products, diffs each one against live Shopify state and applies only real differences, 10 concurrent chunks each way.' },
      { id: 'mongo', label: 'MongoDB', x: 400, y: 260, note: 'Run state and batched audit writes, so every change is traceable.' },
      { id: 'shopify', label: 'Shopify', kind: 'store', x: 610, y: 60, note: 'Batched, aliased GraphQL publish / unpublish mutations. One authoritative writer.' },
      { id: 'alerts', label: 'Alert space', kind: 'alert', x: 610, y: 200, note: 'Match failures, mutation failures and slow runs routed to the team’s chat space.' },
    ],
    edges: [['plytix', 'recv', 'webhook'], ['recv', 'q'], ['q', 'worker'], ['worker', 'shopify', 'GraphQL'], ['worker', 'mongo'], ['worker', 'alerts']],
  },
  vpim: {
    nodes: [
      { id: 'ui', label: 'Ops dashboard', kind: 'source', x: 0, y: 40, note: 'Flask + React forms for sale, damaged and bundle items, with calculated fields.' },
      { id: 'csv', label: 'Bulk CSV', kind: 'source', x: 0, y: 200, note: 'Hundreds of SKUs per import, checked in several validation passes before anything is written.' },
      { id: 'val', label: 'Validation', kind: 'core', x: 200, y: 120, note: 'Multi-step checks: required fields, parent SKU exists, multiplier rules, duplicate bundles blocked per parent + multiplier.' },
      { id: 'engine', label: 'Bundle engine', kind: 'core', x: 400, y: 120, note: 'Builds virtual SKUs with inventory, cost, metafields, collections and publication set consistently.' },
      { id: 'shopify', label: 'Shopify', kind: 'store', x: 600, y: 40, note: 'Products created and updated through the Admin GraphQL API.' },
      { id: 'plytix', label: 'Plytix write-back', x: 600, y: 200, note: 'Shopify-generated handles written back into the PIM so both systems agree.' },
    ],
    edges: [['ui', 'val'], ['csv', 'val'], ['val', 'engine'], ['engine', 'shopify', 'GraphQL'], ['shopify', 'plytix', 'handle']],
  },
  'checkout-suite': {
    nodes: [
      { id: 'dash', label: 'Dookan app dashboard', kind: 'source', x: 0, y: 120, note: 'One place for coupon, timer, pickup and collection discounts, plus scheduling.' },
      { id: 'meta', label: 'Metafield config', kind: 'core', x: 220, y: 120, note: 'Discount rules stored as metafields, so promotions ship as configuration, not deploys.' },
      { id: 'rust', label: 'Rust functions', kind: 'core', x: 440, y: 40, note: 'Shopify Functions compiled to Wasm. Cart-value bands, coupons, timer and pickup logic run in under a millisecond on every cart.' },
      { id: 'ext', label: 'Checkout extensions', kind: 'core', x: 440, y: 200, note: 'UI extensions for banners, delivery-method detection and validation messages.' },
      { id: 'checkout', label: 'Checkout', kind: 'store', x: 660, y: 120, note: 'What the shopper sees: correct discounts, clear banners, no manual review.' },
    ],
    edges: [['dash', 'meta'], ['meta', 'rust'], ['meta', 'ext'], ['rust', 'checkout', 'discounts'], ['ext', 'checkout', 'UI']],
  },
  'checkout-monitor': {
    nodes: [
      { id: 'sched', label: 'Scheduler', kind: 'source', x: 0, y: 120, note: 'Triggers a run every 15 minutes.' },
      { id: 'bot', label: 'Synthetic shopper', kind: 'core', x: 210, y: 120, note: 'Headless Puppeteer in a locked-down container. Adds to cart and clicks through to checkout, desktop and mobile.' },
      { id: 'stores', label: 'Storefronts', kind: 'store', x: 430, y: 40, note: 'Every store, checked the way a real shopper experiences it.' },
      { id: 'check', label: 'Assertions', kind: 'core', x: 430, y: 200, note: 'Did checkout open on the expected host? Anything unexpected in the path is a failure.' },
      { id: 'alerts', label: 'Alert space', kind: 'alert', x: 650, y: 120, note: 'Per-store alerts with de-duplication, so one incident is one message.' },
    ],
    edges: [['sched', 'bot'], ['bot', 'stores', 'browse'], ['stores', 'check'], ['check', 'alerts', 'on fail']],
  },
  'cash-audit': {
    nodes: [
      { id: 'pos', label: 'Shopify POS', kind: 'source', x: 0, y: 120, note: 'Sales, refunds, cash adjustments and inventory edits, each tied to a logged-in person.' },
      { id: 'api', label: 'Flask endpoints', kind: 'core', x: 210, y: 120, note: 'Pull sessions and cash movements over GraphQL and validate the previous day against business rules.' },
      { id: 'db', label: 'MongoDB', x: 420, y: 220, note: 'Every movement stored, employee-linked and rollback-ready.' },
      { id: 'dash', label: 'Dashboards', kind: 'store', x: 420, y: 30, note: 'Cash tracking and inventory edit logs with filters and time-based exports.' },
      { id: 'alerts', label: 'Stakeholder alerts', kind: 'alert', x: 630, y: 120, note: 'Discrepancies arrive the next morning, not at month end.' },
    ],
    edges: [['pos', 'api', 'GraphQL'], ['api', 'db'], ['db', 'dash'], ['api', 'alerts', 'mismatch']],
  },
}
