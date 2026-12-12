// ============================================================
// ARCHIE S. BOISER — PORTFOLIO DATA
// Full-Stack Developer + AI Product Builder
// ============================================================

export const profile = {
  brand: 'archie',
  siteTitle: 'Archie S. Boiser — Full-Stack Developer & Generative AI Builder',
  name: 'Archie S. Boiser',
  role: 'Full-Stack Developer & Generative AI Builder',
  tagline: 'Building cool web applications and smart generative AI projects.',
  avatar: '/profile_picture/profile_image.webp',
  location: 'Lupon, Davao Oriental, Philippines',
  timezone: 'Asia/Manila',
  email: 'archie.boiser05@gmail.com',
  cvUrl: 'https://docs.google.com/document/d/1jFywIG1bQW2eeNL0IP0srp_0gHVeRuuFc7xlvTqq0vE/edit?tab=t.0',
  status: 'Open for cool projects & collaborations',
  statement:
    'I build fast, responsive web apps and smart generative AI tools from scratch.',
  bio:
    'a full-stack developer and generative AI builder based in the Philippines. I love turning wild ideas into fast web apps and building smart AI tools that actually get things done.',
}

export const socials = [
  { label: 'GitHub', username: '@rchieeee', url: 'https://github.com/rchieeee' },
  { label: 'LinkedIn', username: 'Archie Boiser', url: 'https://www.linkedin.com/in/archie-boiser-552548344/' },
  { label: 'Facebook', username: 'Archie Boiser', url: 'https://www.facebook.com/rchieaa/' },
  { label: 'CV', username: 'Google Docs', url: 'https://docs.google.com/document/d/1jFywIG1bQW2eeNL0IP0srp_0gHVeRuuFc7xlvTqq0vE/edit?tab=t.0' },
  { label: 'Email', username: profile.email, url: 'https://mail.google.com/mail/?view=cm&fs=1&to=archie.boiser05@gmail.com' },
]

export const keyMetrics = [
  { label: 'Projects Shipped', value: '6+', detail: 'Full-stack & AI applications' },
  { label: 'Core Stack', value: 'React / Node', detail: 'Next.js, Python, PostgreSQL' },
  { label: 'AI Harnesses', value: 'Deterministic', detail: 'Validation & RAG pipelines' },
  { label: 'Base Location', value: 'PH / UTC+8', detail: 'Lupon, Davao Oriental' },
]

export const codeSnippets = {
  frontend: `// React 19 + Tailwind CSS — Responsive UI Component
export function MetricsCard({ title, value, trend }) {
  return (
    <div className="rounded-xl border border-gray-200/80 bg-white/80 p-5 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80">
      <p className="font-mono text-xs text-gray-500 uppercase">{title}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight">{value}</span>
        <span className="text-xs font-mono text-emerald-500">{trend}</span>
      </div>
    </div>
  );
}`,
  backend: `// Node.js + Express / FastAPI — Resilient API Handler
app.post('/api/v1/harness/execute', authenticate, async (req, res) => {
  const { prompt, context, constraints } = req.body;
  
  // 1. Guardrail validation & AST verification
  const sanitized = await validateInput(prompt, constraints);
  
  // 2. Multi-step LLM Execution with fallback
  const result = await aiEngine.process(sanitized, { retries: 3 });
  
  // 3. Structured output diff verification
  const verifiedOutput = await verifySyntaxAndDiff(result);
  return res.json({ success: true, data: verifiedOutput });
});`,
  aiHarness: `// Custom Deterministic AI Harness Pipeline
class AIProductHarness {
  constructor(config) {
    this.validator = new GuardrailValidator(config.rules);
    this.orchestrator = new LLMOrchestrator(config.model);
    this.sandbox = new CodeSandboxRunner();
  }

  async runPipeline(input) {
    const valid = this.validator.check(input);
    const generated = await this.orchestrator.generate(valid);
    const testResult = await this.sandbox.executeTests(generated);
    return testResult.passed ? generated : this.heal(generated, testResult.error);
  }
}`,
}

export const harnessStages = [
  {
    step: '01',
    name: 'Context & Guardrails',
    desc: 'Sanitizes input, verifies constraints, and injects project schemas into prompt context.',
    badge: 'Input Guard',
  },
  {
    step: '02',
    name: 'LLM Orchestration',
    desc: 'Processes tasks with structured JSON schemas and model fallback redundancy.',
    badge: 'Execution',
  },
  {
    step: '03',
    name: 'Validation Sandbox',
    desc: 'Runs AST linting, syntax verification, and unit tests before applying changes.',
    badge: 'Verification',
  },
  {
    step: '04',
    name: 'Deterministic Diff',
    desc: 'Produces precise, auditable visual diffs and logs for complete reliability.',
    badge: 'Deployment',
  },
]

export const kabanScreenshots = [
  {
    id: 'dashboard-dark',
    title: 'Treasury Overview & Analytics (Dark Mode)',
    category: 'Analytics',
    src: '/project-images/kaban/1.webp',
    thumb: '/project-images/kaban/thumbs/1.webp',
    desc: 'Real-time financial analytics, live cashflow trend chart, period filters, and multi-admin sync.',
  },
  {
    id: 'dashboard-light',
    title: 'Treasury Overview & Analytics (Light Mode)',
    category: 'Analytics',
    src: '/project-images/kaban/2.webp',
    thumb: '/project-images/kaban/thumbs/2.webp',
    desc: 'Clean light mode interface designed for high-visibility daytime treasury office operations.',
  },
  {
    id: 'login-3fa',
    title: '3-Factor Auth — Factor 1: Salted Hash & Bot Shield',
    category: 'Security (3FA)',
    src: '/project-images/kaban/14.webp',
    thumb: '/project-images/kaban/thumbs/14.webp',
    desc: 'Factor 1: Salted SHA-256 Web Crypto hashing with Cloudflare Turnstile bot shielding.',
  },
  {
    id: 'login-otp',
    title: '3-Factor Auth — Factor 2: Gmail OTP Verification',
    category: 'Security (3FA)',
    src: '/project-images/kaban/15.webp',
    thumb: '/project-images/kaban/thumbs/15.webp',
    desc: 'Factor 2: 6-digit Gmail OTP via Supabase SMTP with 120-second countdown and 3-attempt lockout.',
  },
  {
    id: 'login-pin',
    title: '3-Factor Auth — Factor 3: Security PIN & Account Freeze',
    category: 'Security (3FA)',
    src: '/project-images/kaban/16.webp',
    thumb: '/project-images/kaban/thumbs/16.webp',
    desc: 'Factor 3: Master Security PIN with 24-hour automatic account freeze upon 3 failed attempts.',
  },
  {
    id: 'payables-grid',
    title: 'Payables & Dues Management Grid',
    category: 'Treasury Ops',
    src: '/project-images/kaban/7.webp',
    thumb: '/project-images/kaban/thumbs/7.webp',
    desc: 'Active payable events, collection turnouts, target pools, and due date trackers.',
  },
  {
    id: 'scope-engine',
    title: 'Dynamic Fee Scope Targeting Engine',
    category: 'Treasury Ops',
    src: '/project-images/kaban/8.webp',
    thumb: '/project-images/kaban/thumbs/8.webp',
    desc: 'Automated fee assignment targeting specific courses, year levels, or sections.',
  },
  {
    id: 'payment-cashier',
    title: 'Payment Collection & Realtime Cashier',
    category: 'Treasury Ops',
    src: '/project-images/kaban/5.webp',
    thumb: '/project-images/kaban/thumbs/5.webp',
    desc: 'Instant student search, fee checklist, cashier change calculator, and auto-generated receipt IDs.',
  },
  {
    id: 'receipt-pdf',
    title: 'Official Receipt PDF & Print View',
    category: 'Treasury Ops',
    src: '/project-images/kaban/6.webp',
    thumb: '/project-images/kaban/thumbs/6.webp',
    desc: 'High-fidelity printable student payment receipt with QR verification and audit signature.',
  },
  {
    id: 'expenses-log',
    title: 'Purchases & Expense Disbursements',
    category: 'Treasury Ops',
    src: '/project-images/kaban/9.webp',
    thumb: '/project-images/kaban/thumbs/9.webp',
    desc: 'Council expense tracker with receipt attachments and pending-to-disbursed workflow.',
  },
  {
    id: 'transparency-portal',
    title: 'Public Transparency Portal & Ledger',
    category: 'Transparency',
    src: '/project-images/kaban/17.webp',
    thumb: '/project-images/kaban/thumbs/17.webp',
    desc: 'Zero-friction student ledger and public fund summary with rate-limited scraping protection.',
  },
  {
    id: 'transparency-guide',
    title: 'Student Manual & Visual Walkthrough',
    category: 'Transparency',
    src: '/project-images/kaban/13.webp',
    thumb: '/project-images/kaban/thumbs/13.webp',
    desc: 'Public onboarding guide showing students how to verify their dues in 4 simple steps.',
  },
  {
    id: 'student-directory',
    title: 'Student Roster Directory & Batch Actions',
    category: 'Students',
    src: '/project-images/kaban/3.webp',
    thumb: '/project-images/kaban/thumbs/3.webp',
    desc: 'Comprehensive student registry with CSV batch import and filtering.',
  },
  {
    id: 'student-ledger',
    title: 'Individual Student Balance Ledger',
    category: 'Students',
    src: '/project-images/kaban/4.webp',
    thumb: '/project-images/kaban/thumbs/4.webp',
    desc: 'Per-student financial ledger detailing assessed payables, payment records, and unsettled balance.',
  },
  {
    id: 'officer-rbac',
    title: 'Officer Accounts & Role-Based Access',
    category: 'Governance',
    src: '/project-images/kaban/10.webp',
    thumb: '/project-images/kaban/thumbs/10.webp',
    desc: 'Multi-role officer management (Admin, Treasurer, Auditor) with granular permissions.',
  },
  {
    id: 'audit-trail',
    title: 'Immutable Audit Trail Activity Logs',
    category: 'Governance',
    src: '/project-images/kaban/11.webp',
    thumb: '/project-images/kaban/thumbs/11.webp',
    desc: 'Timestamped event logs recording every financial mutation with officer signatures.',
  },
  {
    id: 'settings-reset',
    title: 'System Config & 3FA Reset Safety Gate',
    category: 'Governance',
    src: '/project-images/kaban/12.webp',
    thumb: '/project-images/kaban/thumbs/12.webp',
    desc: 'Academic period switcher and double-gated emergency system reset.',
  },
]

export const norbertosScreenshots = [
  {
    id: 'nb-landing-hero',
    title: 'PLAY UNTIL 1 AM. Landing Hero',
    category: 'Public Hub',
    src: '/project-images/norbertos/01-landing-hero.webp',
    thumb: '/project-images/norbertos/thumbs/01-landing-hero.webp',
    desc: 'High-impact venue landing hero showcasing 3 covered courts, dynamic daytime/peak hourly pricing, 7 AM–1 AM operating hours, and direct booking entry.',
  },
  {
    id: 'nb-customer-signin',
    title: 'Customer Portal Sign-In (Turnstile + Google OAuth)',
    category: 'Authentication',
    src: '/project-images/norbertos/02-customer-signin.webp',
    thumb: '/project-images/norbertos/thumbs/02-customer-signin.webp',
    desc: 'Split-screen player login portal protected by Cloudflare Turnstile bot verification alongside instant 1-tap Google OAuth authentication.',
  },
  {
    id: 'nb-customer-home-pwa',
    title: 'Player Dashboard & 1-Tap PWA Install Prompt',
    category: 'Customer PWA',
    src: '/project-images/norbertos/03-customer-home-pwa.webp',
    thumb: '/project-images/norbertos/thumbs/03-customer-home-pwa.webp',
    desc: 'Unified player club hub featuring fast navigation to Book Courts, Open Plays, Coaches, Tournaments, Pro Shop, and a native 1-tap PWA installation banner.',
  },
  {
    id: 'nb-available-courts',
    title: 'Live Court Availability Cards (Courts 1–3)',
    category: 'Customer PWA',
    src: '/project-images/norbertos/04-available-courts.webp',
    thumb: '/project-images/norbertos/thumbs/04-available-courts.webp',
    desc: 'Real-time venue status cards showing Indoor Court 1 and Covered Courts 2–3 with next open slot indicators, hourly pricing, and direct booking actions.',
  },
  {
    id: 'nb-booking-schedule',
    title: 'Interactive Court Schedule & Daytime/Peak Rates',
    category: 'Booking Engine',
    src: '/project-images/norbertos/05-booking-schedule.webp',
    thumb: '/project-images/norbertos/thumbs/05-booking-schedule.webp',
    desc: 'Weekly date selector and hourly slot availability matrix automatically applying ₱150/hr daytime (7 AM–4 PM) and ₱250/hr peak (4 PM–1 AM) rates.',
  },
  {
    id: 'nb-pickleball-academy',
    title: "Norberto's Pickleball Academy & Coaching Staff",
    category: 'Academy & Coaching',
    src: '/project-images/norbertos/06-pickleball-academy.webp',
    thumb: '/project-images/norbertos/thumbs/06-pickleball-academy.webp',
    desc: 'Academy booking showcase presenting private and group coaching programs alongside filterable official coaching staff profiles.',
  },
  {
    id: 'nb-admin-signin',
    title: 'Admin Command Sign-In (Turnstile + 12h Session)',
    category: 'Security & Access',
    src: '/project-images/norbertos/07-admin-signin.webp',
    thumb: '/project-images/norbertos/thumbs/07-admin-signin.webp',
    desc: 'Hardened back-office staff gateway secured with Cloudflare Turnstile validation and encrypted 12-hour session expiry for owners, managers, and cashiers.',
  },
  {
    id: 'nb-admin-dashboard',
    title: 'Executive Revenue Dashboard & Live Visitor Presence',
    category: 'Admin Oversight',
    src: '/project-images/norbertos/08-admin-dashboard.webp',
    thumb: '/project-images/norbertos/thumbs/08-admin-dashboard.webp',
    desc: 'Real-time facility KPI overview consolidating Total Revenue across Court, Coach, Open Play, Tournament, Rental, and Sales streams with live active visitor tracking.',
  },
  {
    id: 'nb-revenue-analytics',
    title: 'Revenue Trend & Multi-Stream Breakdown Charts',
    category: 'Financial Analytics',
    src: '/project-images/norbertos/09-revenue-analytics.webp',
    thumb: '/project-images/norbertos/thumbs/09-revenue-analytics.webp',
    desc: 'Interactive multi-series revenue trend charts, source vs payment-channel donut breakdowns, court turnout metrics, and top-earning event summaries.',
  },
  {
    id: 'nb-booking-management',
    title: 'Court Booking Management & Proof Verification Queue',
    category: 'Operations',
    src: '/project-images/norbertos/10-booking-management.webp',
    thumb: '/project-images/norbertos/thumbs/10-booking-management.webp',
    desc: 'Centralized reservation ledger handling online & walk-in bookings, payment reference proof screenshots, instant Review drawers, and cancellation restores.',
  },
  {
    id: 'nb-open-play-bookings',
    title: 'Open Play Signups, Skill Filters & Excel/PDF Export',
    category: 'Operations',
    src: '/project-images/norbertos/11-open-play-bookings.webp',
    thumb: '/project-images/norbertos/thumbs/11-open-play-bookings.webp',
    desc: 'Open Play participant roster with skill-level filtering, GCash/Bank payment confirmation controls, walk-in registration, and 1-click Excel & PDF exports.',
  },
  {
    id: 'nb-master-calendar',
    title: 'Master Facility Calendar & Time-of-Day Slot Matrix',
    category: 'Operations',
    src: '/project-images/norbertos/12-master-calendar.webp',
    thumb: '/project-images/norbertos/thumbs/12-master-calendar.webp',
    desc: 'Full 3-court hourly operations schedule partitioned into Morning, Afternoon, Evening, and Late Night (until 1 AM) blocks with dynamic rate indicators.',
  },
  {
    id: 'nb-promo-codes',
    title: 'Promo Codes & Usage-Limited Discount Engine',
    category: 'Pricing & Growth',
    src: '/project-images/norbertos/13-promo-codes.webp',
    thumb: '/project-images/norbertos/thumbs/13-promo-codes.webp',
    desc: 'Promotional voucher builder supporting flat or hourly discounts, service scoping, validity windows, remaining usage caps, and one-click code sharing.',
  },
  {
    id: 'nb-court-management',
    title: 'Court Configuration, Amenities & Dynamic Pricing',
    category: 'Venue Config',
    src: '/project-images/norbertos/14-court-management.webp',
    thumb: '/project-images/norbertos/thumbs/14-court-management.webp',
    desc: 'Venue inventory editor configuring indoor/covered court capacity, tiered daytime & peak hourly pricing, and per-court facility amenity tags.',
  },
  {
    id: 'nb-players-crm',
    title: 'Registered Players Directory & Lifetime Spend Tracking',
    category: 'Member CRM',
    src: '/project-images/norbertos/15-players-crm.webp',
    thumb: '/project-images/norbertos/thumbs/15-players-crm.webp',
    desc: 'Member CRM computing real booking counts, lifetime player spend from verified records, join dates, and leaderboard rankings (contacts redacted for privacy).',
  },
  {
    id: 'nb-coaching-team',
    title: 'Coaching Roster & Public Academy Visibility Manager',
    category: 'Academy & Coaching',
    src: '/project-images/norbertos/16-coaching-team.webp',
    thumb: '/project-images/norbertos/thumbs/16-coaching-team.webp',
    desc: 'Staff academy manager tracking each coach role, biography, booked lesson count, and instant visibility toggles for the public portal.',
  },
  {
    id: 'nb-staff-rbac',
    title: 'Multi-Role Staff Management & PIN Reset Controls',
    category: 'Security & Access',
    src: '/project-images/norbertos/17-staff-rbac.webp',
    thumb: '/project-images/norbertos/thumbs/17-staff-rbac.webp',
    desc: 'Granular 5-role permission boundary matrix (Owner, Manager, Staff, Cashier, Coach) with instant active/inactive revocation and remote PIN resets.',
  },
  {
    id: 'nb-payments-pos',
    title: 'Unified Payments Verification & Front-Desk POS Register',
    category: 'Payments & POS',
    src: '/project-images/norbertos/18-payments-pos.webp',
    thumb: '/project-images/norbertos/thumbs/18-payments-pos.webp',
    desc: 'Synchronizes online GCash & bank-transfer screenshot verification queues with front-desk walk-in POS sales and pending customer dues reconciliation.',
  },
  {
    id: 'nb-financial-reports',
    title: 'Consolidated Transaction Reports & Excel/PDF Exports',
    category: 'Reporting',
    src: '/project-images/norbertos/19-financial-reports.webp',
    thumb: '/project-images/norbertos/thumbs/19-financial-reports.webp',
    desc: 'Cross-channel financial report generator filtering bookings, coaching, open play, rentals, and walk-in sales with date presets and spreadsheet/PDF export.',
  },
  {
    id: 'nb-activity-logs',
    title: 'Immutable System & Admin Activity Audit Logs',
    category: 'Audit & Compliance',
    src: '/project-images/norbertos/20-activity-logs.webp',
    thumb: '/project-images/norbertos/thumbs/20-activity-logs.webp',
    desc: 'Forensic audit trail logging every inventory mutation, booking confirmation, cancellation, Pro Shop sale, and staff sign-in with timestamps and actor attribution.',
  },
  {
    id: 'nb-security-notifications',
    title: 'Real-Time Notifications & New-Device Login Alerts',
    category: 'Security Telemetry',
    src: '/project-images/norbertos/21-security-notifications.webp',
    thumb: '/project-images/norbertos/thumbs/21-security-notifications.webp',
    desc: 'Live operational alert center surfacing player signups, uploaded payment proofs, and high-priority security warnings when an account signs in on a new device.',
  },
]

export const pnpScreenshots = [
  {
    id: 'pnp-landing',
    title: 'Executive Landing Hub',
    category: 'Public Hub',
    src: '/project-images/pnp/1.webp',
    thumb: '/project-images/pnp/thumbs/1.webp',
    desc: 'Commanding landing portal with dual organizational crests, creed of honor, and secure member access gate.',
  },
  {
    id: 'pnp-orientation',
    title: 'Orientation Guide & Core Services',
    category: 'Public Hub',
    src: '/project-images/pnp/2.webp',
    thumb: '/project-images/pnp/thumbs/2.webp',
    desc: 'Interactive 4-step user guide detailing the 8-digit ID format, roll call attendance rules, and disciplinary levels.',
  },
  {
    id: 'pnp-portal-terminal',
    title: 'Member Access Terminal (8-Digit OTP)',
    category: 'Member Portal',
    src: '/project-images/pnp/3.webp',
    thumb: '/project-images/pnp/thumbs/3.webp',
    desc: 'Auto-advancing 8-digit OTP ID verification terminal with clipboard paste and cooldown rate-limiting.',
  },
  {
    id: 'pnp-credential-card',
    title: 'Digital Credential Card & Call-Sign',
    category: 'Member Portal',
    src: '/project-images/pnp/4.webp',
    thumb: '/project-images/pnp/thumbs/4.webp',
    desc: 'Live verified member digital ID card with photo, rank, chapter assignment, and radio call-sign for PNP checkpoint verification.',
  },
  {
    id: 'pnp-weekly-attendance',
    title: 'Weekly Attendance History Ledger',
    category: 'Member Portal',
    src: '/project-images/pnp/5.webp',
    thumb: '/project-images/pnp/thumbs/5.webp',
    desc: 'Segmented weekly attendance roll call logs with verified Present/Absent badges and automated timestamps.',
  },
  {
    id: 'pnp-admin-dashboard',
    title: 'Command Center & 1-Tap Roll Call',
    category: 'Command Center',
    src: '/project-images/pnp/6.webp',
    thumb: '/project-images/pnp/thumbs/6.webp',
    desc: 'HQ administrative dashboard with 1-tap Present/Absent attendance marking, search filters, and active roster management.',
  },
  {
    id: 'pnp-memorandum',
    title: 'Official Warning Memorandum Dispatch',
    category: 'Disciplinary Engine',
    src: '/project-images/pnp/7.webp',
    thumb: '/project-images/pnp/thumbs/7.webp',
    desc: '3-stage disciplinary escalation engine generating print-ready official memorandums with dual command signatories.',
  },
  {
    id: 'pnp-settings',
    title: 'Chapter Settings & Organization Config',
    category: 'Command Center',
    src: '/project-images/pnp/8.webp',
    thumb: '/project-images/pnp/thumbs/8.webp',
    desc: 'Management panel for regional municipal chapters, official signatories, and instant portal link sharing.',
  },
]

export const cloudzoneScreenshots = [
  {
    id: 'cz-admin-dash',
    title: 'Admin Command Dashboard & Live KPIs',
    category: 'Admin Oversight',
    src: '/project-images/cloudzone/admin1.webp',
    thumb: '/project-images/cloudzone/thumbs/admin1.webp',
    desc: 'Real-time sales revenue KPIs, 7-day revenue charts, live transaction marquee, and top debtors monitor.',
  },
  {
    id: 'cz-admin-dash-2',
    title: 'Dashboard Analytics & Debt Breakdown',
    category: 'Admin Oversight',
    src: '/project-images/cloudzone/admin1.1.webp',
    thumb: '/project-images/cloudzone/thumbs/admin1.1.webp',
    desc: 'Expanded business health metrics, recent debtor repayment logs, and quick action navigation shortcuts.',
  },
  {
    id: 'cz-pos-checkout',
    title: 'Point of Sale (POS) & Cart Engine',
    category: 'POS & Cashier',
    src: '/project-images/cloudzone/admin2.webp',
    thumb: '/project-images/cloudzone/thumbs/admin2.webp',
    desc: 'Barcode scanning, product search, cart quantity editing, and dual discount modes (% percentage or fixed ₱).',
  },
  {
    id: 'cz-checkout-cash',
    title: 'Cash Payment & Change Calculator',
    category: 'Checkout & Sales',
    src: '/project-images/cloudzone/admin6(cash).webp',
    thumb: '/project-images/cloudzone/thumbs/admin6(cash).webp',
    desc: 'Quick cash denomination buttons with instant change calculation and transaction reference generation.',
  },
  {
    id: 'cz-checkout-credit',
    title: 'Credit Sales & Debt Tracking',
    category: 'Checkout & Sales',
    src: '/project-images/cloudzone/admin5(credit).webp',
    thumb: '/project-images/cloudzone/thumbs/admin5(credit).webp',
    desc: 'Searchable customer selector for on-account credit sales with running balance and payment terms.',
  },
  {
    id: 'cz-receipt-print',
    title: 'Thermal Printable PDF Receipts',
    category: 'Checkout & Sales',
    src: '/project-images/cloudzone/admin7(receipt).webp',
    thumb: '/project-images/cloudzone/thumbs/admin7(receipt).webp',
    desc: 'Thermal-formatted 58mm/80mm PDF receipt generation with native sharing support and business header.',
  },
  {
    id: 'cz-inventory',
    title: 'Real-Time Inventory & Stock Alerts',
    category: 'Inventory Management',
    src: '/project-images/cloudzone/admin3.webp',
    thumb: '/project-images/cloudzone/thumbs/admin3.webp',
    desc: 'Live stock monitoring with configurable low-stock threshold badges (In Stock / Low / Out of Stock).',
  },
  {
    id: 'cz-sales-history',
    title: 'Auditable Sales History Ledger',
    category: 'Sales Audit',
    src: '/project-images/cloudzone/admin8.webp',
    thumb: '/project-images/cloudzone/thumbs/admin8.webp',
    desc: 'Complete transaction history with unique reference IDs, date range filters, return processing, and CSV export.',
  },
  {
    id: 'cz-customer-mgmt',
    title: 'Customer Directory & Credit Balances',
    category: 'Customer CRM',
    src: '/project-images/cloudzone/admin9(customers).webp',
    thumb: '/project-images/cloudzone/thumbs/admin9(customers).webp',
    desc: 'Customer profiles with debt isolation: cashiers manage own sales; admin views organization-wide outstanding ledger.',
  },
  {
    id: 'cz-user-roles',
    title: 'Multi-Cashier & Role Access Control',
    category: 'Security & Roles',
    src: '/project-images/cloudzone/admin10(users).webp',
    thumb: '/project-images/cloudzone/thumbs/admin10(users).webp',
    desc: 'Role-based access (Admin vs Cashier) with SHA-256 password hashing and remote multi-device session sync.',
  },
  {
    id: 'cz-expenses',
    title: 'Business Expense Tracking & P&L',
    category: 'Financial Tracking',
    src: '/project-images/cloudzone/admin11(expenses).webp',
    thumb: '/project-images/cloudzone/thumbs/admin11(expenses).webp',
    desc: 'Admin expense logging categorized by operating costs for automated net profit calculation.',
  },
  {
    id: 'cz-cashier-pos',
    title: 'Cashier POS Terminal & Quick Cart',
    category: 'POS & Cashier',
    src: '/project-images/cloudzone/cashier3.webp',
    thumb: '/project-images/cloudzone/thumbs/cashier3.webp',
    desc: 'Dedicated cashier checkout interface with zero-latency SQLite writes and real-time background cloud drainage.',
  },
]

export const checkpointScreenshots = [
  {
    id: 'cp-web-dash',
    title: 'Executive Analytics & System Overview Dashboard',
    category: 'Web Administration',
    src: '/project-images/checkpoint/web2.webp',
    thumb: '/project-images/checkpoint/thumbs/web2.webp',
    desc: 'Real-time KPI metrics tracking total courses, enrolled students, biometric profiles, active sub-admins, live attendance, and 98.4% system accuracy.',
  },
  {
    id: 'cp-mobile-scanner',
    title: 'High-FPS Biometric Scanner with Magnetic Face Tracking',
    category: 'Mobile Terminal (Expo)',
    src: '/project-images/checkpoint/expo4.webp',
    thumb: '/project-images/checkpoint/thumbs/expo4.webp',
    desc: 'Continuous loop scanning with critically damped spring bounding box tracking, liveness verification, and instant Time-In/Time-Out segmented control.',
  },
  {
    id: 'cp-web-enrollment',
    title: '5-Angle Facial Biometric Enrollment Modal',
    category: 'Biometric Enrollment',
    src: '/project-images/checkpoint/web5.webp',
    thumb: '/project-images/checkpoint/thumbs/web5.webp',
    desc: 'Guided 5-angle biometric capture sequence (Frontal, Left, Right, Up, Down) extracting 512-D ArcFace vectors indexed directly into FAISS.',
  },
  {
    id: 'cp-web-scanner',
    title: 'Desktop Kiosk Live Face Scanner',
    category: 'Web Administration',
    src: '/project-images/checkpoint/web8.webp',
    thumb: '/project-images/checkpoint/thumbs/web8.webp',
    desc: 'High-throughput entrance scanning booth utilizing MediaPipe facial landmark detection combined with ArcFace server vector matching.',
  },
  {
    id: 'cp-web-events',
    title: 'Event Scheduling & Attendance Window Rules',
    category: 'Event Governance',
    src: '/project-images/checkpoint/web7.webp',
    thumb: '/project-images/checkpoint/thumbs/web7.webp',
    desc: 'Campus event management with automated start/cutoff windows, target cohort eligibility, and Time-In/Time-Out dual verification enforcement.',
  },
  {
    id: 'cp-web-attendance',
    title: 'Master Attendance Audit Records Ledger',
    category: 'Audit & Records',
    src: '/project-images/checkpoint/web9.webp',
    thumb: '/project-images/checkpoint/thumbs/web9.webp',
    desc: 'Unified live ledger of all campus check-ins with exact timestamps, verification method (Facial Recognition vs Manual), and operator signatures.',
  },
  {
    id: 'cp-web-reports',
    title: 'Filtered Attendance Reports & Multi-Format Export',
    category: 'Reporting & Compliance',
    src: '/project-images/checkpoint/web10.webp',
    thumb: '/project-images/checkpoint/thumbs/web10.webp',
    desc: '1-click generation of presentation-ready PDF event rosters, Excel spreadsheets (.xlsx), and CSV data sheets filtered by event, course, and year level.',
  },
  {
    id: 'cp-web-students',
    title: 'Student Directory & Biometric Status Profiles',
    category: 'Student Management',
    src: '/project-images/checkpoint/web4.webp',
    thumb: '/project-images/checkpoint/thumbs/web4.webp',
    desc: 'Student registry with instant search, degree program filters, biometric enrollment indicators (Face Enrolled vs Pending), and account status.',
  },
  {
    id: 'cp-web-courses',
    title: 'Academic Course & Program Management',
    category: 'Academic Administration',
    src: '/project-images/checkpoint/web3.webp',
    thumb: '/project-images/checkpoint/thumbs/web3.webp',
    desc: 'Academic degree program configuration (BSIT, BSBA, BSA, BTLED) automatically tracking enrolled student counts and event eligibility.',
  },
  {
    id: 'cp-web-subadmins',
    title: 'Sub-Admin Delegation & Role-Based Access Control',
    category: 'Security & Access',
    src: '/project-images/checkpoint/web6.webp',
    thumb: '/project-images/checkpoint/thumbs/web6.webp',
    desc: 'Administrative provisioning for event coordinators and gate stewards with venue event assignments and scoped scanning privileges.',
  },
  {
    id: 'cp-web-audit',
    title: 'Immutable System Security Audit Logs',
    category: 'System Security',
    src: '/project-images/checkpoint/web11.webp',
    thumb: '/project-images/checkpoint/thumbs/web11.webp',
    desc: 'Forensic security log recording administrative logins, student registrations, biometric enrollments, overrides, and operator IPs.',
  },
  {
    id: 'cp-web-settings',
    title: 'System & Biometric Threshold Configuration',
    category: 'System Configuration',
    src: '/project-images/checkpoint/web12.webp',
    thumb: '/project-images/checkpoint/thumbs/web12.webp',
    desc: 'Customization suite for attendance grace periods, ArcFace cosine similarity thresholds, anti-spoofing strictness, and security credentials.',
  },
  {
    id: 'cp-web-login',
    title: 'Unified Administrator Authentication Portal',
    category: 'Security & Access',
    src: '/project-images/checkpoint/web1.webp',
    thumb: '/project-images/checkpoint/thumbs/web1.webp',
    desc: 'Secure authentication gateway with role-based redirection for Super Admins and Sub-Admins, plus public Student Attendance Lookup.',
  },
  {
    id: 'cp-mobile-events',
    title: 'Assigned Events Hub & Window Enforcement',
    category: 'Mobile Terminal (Expo)',
    src: '/project-images/checkpoint/expo3.webp',
    thumb: '/project-images/checkpoint/thumbs/expo3.webp',
    desc: 'Sub-admin event dashboard displaying assigned venues, real-time schedule statuses (Upcoming, In Progress, Closed), and automated lock indicators.',
  },
  {
    id: 'cp-mobile-recent',
    title: 'Live Recent Scans Feed & Attendance Ledger',
    category: 'Mobile Terminal (Expo)',
    src: '/project-images/checkpoint/expo5.webp',
    thumb: '/project-images/checkpoint/thumbs/expo5.webp',
    desc: 'Real-time mobile audit feed showing recently validated attendee names, student IDs, exact timestamps, and color-coded status badges.',
  },
  {
    id: 'cp-mobile-setup',
    title: 'Zero-Config Local Network Discovery & Server Setup',
    category: 'Mobile Terminal (Expo)',
    src: '/project-images/checkpoint/expo6.webp',
    thumb: '/project-images/checkpoint/thumbs/expo6.webp',
    desc: 'Direct LAN Wi-Fi host IP configuration with built-in instant connection health-check verification for zero-latency frame transmission.',
  },
  {
    id: 'cp-mobile-auth',
    title: 'Sub-Admin Gate Steward Mobile Authentication',
    category: 'Mobile Terminal (Expo)',
    src: '/project-images/checkpoint/expo2.webp',
    thumb: '/project-images/checkpoint/thumbs/expo2.webp',
    desc: 'Lightweight biometric scanner startup restricting event scanning access strictly to authorized gate stewards.',
  },
  {
    id: 'cp-mobile-splash',
    title: 'Native Mobile Terminal Splash Screen',
    category: 'Mobile Terminal (Expo)',
    src: '/project-images/checkpoint/expo1.webp',
    thumb: '/project-images/checkpoint/thumbs/expo1.webp',
    desc: 'High-performance native mobile splash sequence built with Expo and React Native for instant gate deployment.',
  },
]

export const liemBarbershopScreenshots = [
  {
    id: 'liem-onboarding',
    title: 'Branded Landing & Role-Aware Entry',
    category: 'Onboarding',
    src: '/project-images/liem-barbershop/01_onboarding.webp',
    thumb: '/project-images/liem-barbershop/thumbs/01_onboarding.webp',
    desc: 'Role-aware Flutter entry hub routing customers, barbers, staff, and managers via Supabase Auth & Google OAuth into dedicated portals.',
  },
  {
    id: 'liem-customer-home',
    title: 'Customer Home, Active Booking & Service Catalog',
    category: 'Customer Portal',
    src: '/project-images/liem-barbershop/02_customer_home.webp',
    thumb: '/project-images/liem-barbershop/thumbs/02_customer_home.webp',
    desc: 'Customer home screen featuring upcoming appointment status cards, rated grooming packages in VND (₫), and quick access to Liem AI Concierge.',
  },
  {
    id: 'liem-customer-booking',
    title: 'Conflict-Free Slot Picker (8 AM–6 PM · 30m Steps)',
    category: 'Booking Engine',
    src: '/project-images/liem-barbershop/03_customer_booking.webp',
    thumb: '/project-images/liem-barbershop/thumbs/03_customer_booking.webp',
    desc: 'Interactive scheduler querying PostgreSQL get_staff_busy_intervals RPCs across 8:00 AM–6:00 PM 30-minute intervals with GiST zero-overlap enforcement.',
  },
  {
    id: 'liem-customer-appointments',
    title: 'Appointments Lifecycle, Barber Notes & Reviews',
    category: 'Customer Portal',
    src: '/project-images/liem-barbershop/04_customer_appointments.webp',
    thumb: '/project-images/liem-barbershop/thumbs/04_customer_appointments.webp',
    desc: 'Full appointment lifecycle tracker displaying pending approval, saved barber clipper/styling notes, and one-tap feedback review submission.',
  },
  {
    id: 'liem-barber-queue',
    title: 'Live Chair Queue, Status Controls & Checkout',
    category: 'Barber Portal',
    src: '/project-images/liem-barbershop/05_barber_live_queue.webp',
    thumb: '/project-images/liem-barbershop/thumbs/05_barber_live_queue.webp',
    desc: "Dedicated barber terminal displaying today's chair metrics, booking approve/decline actions, start-cut controls, clipper notes, and checkout.",
  },
  {
    id: 'liem-barber-reviews',
    title: 'Verified Customer Reviews & Ratings (Dark Mode)',
    category: 'Barber Portal',
    src: '/project-images/liem-barbershop/06_barber_reviews_dark.webp',
    thumb: '/project-images/liem-barbershop/thumbs/06_barber_reviews_dark.webp',
    desc: 'Material 3 dark-theme review analytics aggregating 5-star ratings and verified post-cut client testimonials from PostgreSQL feedback records.',
  },
  {
    id: 'liem-admin-dashboard',
    title: 'Executive KPI Dashboard & 7-Day Analytics (Dark Mode)',
    category: 'Admin Oversight',
    src: '/project-images/liem-barbershop/07_admin_dashboard_dark.webp',
    thumb: '/project-images/liem-barbershop/thumbs/07_admin_dashboard_dark.webp',
    desc: 'Owner/manager command center pulling Vietnam timezone (UTC+7) revenue in VND, daily booking velocity, 7-day charts, and pending queue counters.',
  },
  {
    id: 'liem-admin-ai',
    title: 'Executive AI Assistant & Live Revenue Tool Calls',
    category: 'Executive AI',
    src: '/project-images/liem-barbershop/08_admin_ai_assistant_dark.webp',
    thumb: '/project-images/liem-barbershop/thumbs/08_admin_ai_assistant_dark.webp',
    desc: 'Server-side Gemini Executive Copilot querying live PostgreSQL financials across Cash, Mobile, and Card payment channels with itemized tip metrics.',
  },
  {
    id: 'liem-ai-welcome',
    title: 'Liem AI Concierge & Deterministic Quick Questions',
    category: 'AI Concierge (1/4)',
    src: '/project-images/liem-barbershop/09_ai_workflow_1_welcome.webp',
    thumb: '/project-images/liem-barbershop/thumbs/09_ai_workflow_1_welcome.webp',
    desc: 'Customer-facing AI Concierge welcome view offering instant zero-latency chips grounded directly in live Supabase service and barber catalog views.',
  },
  {
    id: 'liem-ai-style-cards',
    title: 'Generative UI Recommended Styles Cards',
    category: 'AI Concierge (2/4)',
    src: '/project-images/liem-barbershop/10_ai_workflow_2_style_cards.webp',
    thumb: '/project-images/liem-barbershop/thumbs/10_ai_workflow_2_style_cards.webp',
    desc: 'Parses Gemini responses into interactive Generative UI style cards featuring haircut thumbnails, VND pricing, duration badges, and direct booking triggers.',
  },
  {
    id: 'liem-ai-inchat-booking',
    title: 'Direct In-Chat Booking Sheet & Slot Picker',
    category: 'AI Concierge (3/4)',
    src: '/project-images/liem-barbershop/11_ai_workflow_3_inchat_booking.webp',
    thumb: '/project-images/liem-barbershop/thumbs/11_ai_workflow_3_inchat_booking.webp',
    desc: 'Interactive _InChatBookingSheet modal launched straight inside the AI conversation to choose barber, date, and conflict-free 30-minute time slot.',
  },
  {
    id: 'liem-ai-confirmed',
    title: 'Instant In-Chat Booking Confirmation Bubble',
    category: 'AI Concierge (4/4)',
    src: '/project-images/liem-barbershop/12_ai_workflow_4_confirmed.webp',
    thumb: '/project-images/liem-barbershop/thumbs/12_ai_workflow_4_confirmed.webp',
    desc: 'Executes the PostgreSQL create_appointment RPC cleanly and renders an inline Booking Confirmed summary bubble right inside the chat thread.',
  },
]

export const projects = [
  {
    id: 'kaban',
    slug: 'kaban',
    name: 'KABAN — Treasury System',
    category: 'Fintech & Public Transparency',
    tagline: 'Production financial management platform & public transparency portal built for a real university student council.',
    year: '2026',
    featured: true,
    accent: 'from-amber-500/20 via-emerald-500/10 to-teal-500/5',
    badge: 'Flagship Enterprise App',
    heroImage: '/project-images/covers/kaban.webp',
    displayImage: '/project-images/covers/kaban.webp',
    images: kabanScreenshots,
    tools: [
      'Next.js 14 (App Router)',
      'TypeScript',
      'Supabase (PostgreSQL)',
      'Tailwind CSS',
      'Custom 3-Factor Auth (Web Crypto)',
      'Cloudflare Turnstile',
      'Supabase Realtime Channels',
      'Offline-First LocalStorage Sync',
      'Row-Level Security (RLS)',
      'HMAC-SHA256 Session Tokens',
      'PapaParse (CSV)',
      'SheetJS / XLSX',
      'Lucide React',
      'Vercel Edge Network',
    ],
    stats: [
      { label: 'Security Model', value: '3-Factor Auth' },
      { label: 'Data Sync', value: 'Offline-First + Realtime' },
      { label: 'DB Architecture', value: '9 RLS Tables' },
      { label: 'Production Status', value: 'Active Council Use' },
    ],
    summary:
      'A production-ready financial management platform and public transparency portal built for a university student council with custom 3FA security and offline sync.',
    overview:
      'KABAN (Tagalog for "treasury/vault") digitizes and secures the entire financial workflow of a university student council. It eliminates manual paper spreadsheets with automated fee assignment, cashier collection with printable receipts, expense tracking with receipt attachments, multi-admin live synchronization, and a zero-friction public transparency portal.',
    challenge:
      'Student councils often face severe auditing discrepancies, paper receipts loss, slow manual fee collection, and lack of fiscal transparency. Furthermore, erratic campus Wi-Fi causes data loss during heavy enrollment rushes, while handling sensitive funds demands bank-grade authentication without relying on expensive SaaS identity subscriptions.',
    solution:
      'Engineered a dual-layer Offline-First architecture combining Supabase PostgreSQL (source of truth) with LocalStorage cache fallback, real-time multi-admin sync via Supabase Channels, an automated fee scope targeting engine, and a proprietary zero-dependency 3-Factor Authentication system (Salted SHA-256 + Gmail OTP + 24h Freeze PIN).',
    architecture: [
      'Edge Layer: Cloudflare WAF + Turnstile bot protection + Next.js 14 Middleware with HMAC-SHA256 session token verification.',
      'Data Layer: Supabase PostgreSQL with strict Row-Level Security (RLS) policies across 9 relational tables.',
      'Offline-First Engine: Dual-sync storage layer caching mutations in LocalStorage and syncing on network recovery.',
      'Real-Time Bus: Supabase Realtime WebSocket channels broadcasting instant collection and disbursement updates across all active admins.',
      'Public Ledger: Sliding-window rate-limited transparency portal allowing students to verify dues via 8-digit student ID without account friction.',
    ],
    highlights: [
      'Custom 3-Factor Authentication without third-party auth bloat (Web Crypto SHA-256, Gmail OTP, 24h Lockout PIN)',
      'Offline-First hybrid sync supporting intermittent campus network conditions',
      'Multi-admin live WebSocket synchronization via Supabase Realtime Channels',
      'Dynamic Fee Scope Engine targeting specific programs, year levels, or sections',
      'Frictionless Public Student Transparency Ledger with anti-scraping rate limiting',
      'High-fidelity printable official receipts (PDF-ready with verification stamps)',
      'Comprehensive audit trail logging every financial transaction with officer signatures',
    ],
    githubUrl: 'https://github.com/XeinQt/treasurerSystem',
    liveUrl: 'https://treasurer-system.vercel.app',
  },
  {
    id: 'norbertos',
    slug: 'norbertos-pickle-kitchen',
    name: "Norberto's Pickle Kitchen — Club & Booking Platform",
    category: 'Full-Stack SaaS, Booking & POS',
    tagline: 'Commercial indoor pickleball club platform uniting a 1-tap installable Customer Booking PWA with an enterprise Admin OS, Academy scheduler, and Pro Shop POS.',
    year: '2026',
    featured: true,
    accent: 'from-lime-500/20 via-emerald-500/10 to-teal-500/5',
    badge: 'Live Client Production',
    heroImage: '/project-images/covers/norbertos-banner.webp',
    displayImage: '/project-images/covers/norbertos-banner.webp',
    images: norbertosScreenshots,
    tools: [
      'Next.js (App Router)',
      'TypeScript',
      'Supabase (PostgreSQL)',
      'Tailwind CSS',
      'Progressive Web App (PWA)',
      'Cloudflare Turnstile',
      'Google OAuth',
      '5-Role RBAC & PIN Auth',
      'GCash / Bank Proof Queue',
      'POS & Walk-In Register',
      'Live Visitor Presence',
      'Excel & PDF Exports',
      'Vercel Edge Network',
    ],
    stats: [
      { label: 'Platform Architecture', value: 'Customer PWA + Admin OS' },
      { label: 'Revenue Channels', value: '6 Unified Streams' },
      { label: 'Security Model', value: 'Turnstile + 5-Role RBAC' },
      { label: 'Production Status', value: 'Live Commercial Venue' },
    ],
    summary:
      "A full-stack commercial pickleball club platform uniting an installable player booking PWA, dynamic 7 AM–1 AM court scheduling, Academy coaching, Pro Shop POS, and 5-role admin operations.",
    overview:
      "Norberto's Pickle Kitchen powers a live indoor pickleball venue in Banaybanay, Davao Oriental. On the customer side, players install the 1-tap Progressive Web App to reserve indoor and covered courts across 7 AM–1 AM time blocks, join Open Play matches, enter round-robin tournaments, book Pickleball Academy coaching, and browse Pro Shop gear. On the back end, venue staff manage all six revenue channels from a real-time command dashboard.",
    challenge:
      'Operating a commercial sports club until 1 AM with three courts, tiered daytime/peak pricing, Open Play queues, coaching sessions, and walk-in equipment rentals quickly breaks down on manual spreadsheets or messaging chats. Staff needed instant GCash/bank payment verification alongside front-desk walk-in POS billing without double-booking slots or exposing owner financial settings to front-desk cashiers.',
    solution:
      'Architected a dual-portal Next.js App Router and Supabase PostgreSQL platform combining Cloudflare Turnstile + Google OAuth security, an atomic court slot scheduler with dynamic ₱150/₱250 pricing and promo code rules, a unified GCash/bank proof review queue + Walk-In POS register, 5-role RBAC (Owner, Manager, Staff, Cashier, Coach) with PIN resets, new-device login alerts, immutable audit logs, and Excel/PDF exports.',
    highlights: [
      'Installable 1-tap Customer PWA paired with a comprehensive venue Admin Command OS',
      '3-Court 7 AM–1 AM interactive slot matrix with automatic daytime (₱150) & peak (₱250) rate calculation',
      '6 unified revenue streams: Court Bookings, Open Play, Coach Academy, Tournaments, Rentals, and Pro Shop Sales',
      'Unified Payments & Front-Desk POS Register reconciling uploaded GCash/Bank proofs with walk-in cash sales',
      'Enterprise 5-Role RBAC (Owner, Manager, Staff, Cashier, Coach) with remote PIN resets & Cloudflare Turnstile',
      'Security telemetry featuring new-device IP sign-in alerts, live visitor presence, and immutable audit logs',
      'One-click Excel and PDF financial reporting, Open Play rosters, and promo code campaign controls',
    ],
    developer: 'Archie S. Boiser',
    organization: "Norberto's Pickle Kitchen · Rang-ay, Banaybanay, Davao Oriental",
    githubUrl: null,
    liveUrl: 'https://www.norbertospicklekitchen.com',
  },
  {
    id: 'pnp-ccacgi',
    slug: 'pnp-ccacgi',
    name: 'PNP-CCACGI — Personnel & Attendance System',
    category: 'Civic Operations & Security Platform',
    tagline: 'Real-time cloud-synced auxiliary personnel registry, 1-tap roll call attendance, automated warning memos, and field-ready offline resiliency.',
    year: '2026',
    featured: true,
    accent: 'from-blue-500/20 via-indigo-500/10 to-sky-500/5',
    badge: 'Civic Operations Platform',
    heroImage: '/project-images/covers/pnp-ccacgi.webp',
    displayImage: '/project-images/covers/pnp-ccacgi.webp',
    images: pnpScreenshots,
    tools: [
      'React 19',
      'TypeScript',
      'Google Cloud Firestore',
      'Firebase Auth',
      'Vite',
      'Tailwind CSS',
      'shadcn/ui',
      'HTML5 Canvas Compression (~30KB)',
      'ExcelJS Spreadsheet Engine',
      'IndexedDB Offline Persistence',
      'Granular Security Rules v2',
      'Lucide Icons',
      'Vercel Edge Network',
    ],
    stats: [
      { label: 'Cloud Database', value: 'Google Firestore' },
      { label: 'Image Compression', value: '99.6% Reduction (~30KB)' },
      { label: 'Field Resiliency', value: 'IndexedDB Offline Cache' },
      { label: 'Security Model', value: 'Role-Based Firestore Rules' },
    ],
    summary:
      'A real-time, cloud-synced civic operations platform engineered for verified personnel identification, 1-tap roll call attendance, and field-ready offline resiliency.',
    overview:
      'The Philippine National Police Communications & Electronics Auxiliary (PNP-CCACGI) operates across regional municipal chapters in Davao Region assisting law enforcement with emergency radio communications and patrols. This system digitizes field assemblies, verifies checkpoint credentials in under 1.5 seconds, compresses member photos by 99.6% directly in-browser, and automates a 3-stage disciplinary warning escalation pipeline with official print-ready memorandums.',
    challenge:
      'Manual paper roll calls were frequently misplaced or difficult to audit during provincial field assemblies. Checkpoint personnel needed instant verification of active volunteers and vehicle decals. Spotty cellular reception in remote areas caused data drops, and tracking consecutive absences for disciplinary enforcement was burdensome.',
    solution:
      'Engineered a responsive React + Firestore cloud architecture with IndexedDB offline persistence, client-side HTML5 Canvas photo compression (allowing 25,000+ members on free tiers), an 8-digit OTP access terminal, 1-tap roll call attendance with ExcelJS export, and automated dual-signatory memorandum generation.',
    highlights: [
      '1-Tap Roll Call Attendance with automatic timestamps and ExcelJS (.xlsx) export',
      'Client-side Canvas image optimization reducing 10MB phone uploads to ~30KB WebP (99.6% savings)',
      'Frictionless 8-digit OTP member terminal for sub-1.5s credential and call-sign verification',
      'Automated 3-stage disciplinary escalation engine with dual-crest print-ready memorandums',
      'IndexedDB persistent offline buffer ensuring zero data loss during provincial cellular blackouts',
      'Granular Firestore Security Rules v2 enforcing strict role-based access isolation',
    ],
    developer: 'Archie S. Boiser',
    organization: 'PNP COMMEL Auxiliary — Cobra Civic Group Inc. (Camp Capt. Domingo E. Leonor, Davao City)',
    githubUrl: 'https://github.com/rchieeee',
    liveUrl: 'https://pnp-ccacgi.vercel.app/',
  },
  {
    id: 'checkpoint',
    slug: 'checkpoint',
    name: 'Checkpoint — AI Biometric Attendance System',
    category: 'Computer Vision & Distributed Systems',
    tagline: 'Dual-platform AI biometric campus attendance ecosystem with Expo mobile scanning, ArcFace 512-D vector matching, and desktop administration.',
    year: '2026',
    featured: true,
    accent: 'from-violet-500/20 via-indigo-500/10 to-blue-500/5',
    badge: 'AI Biometric Ecosystem',
    heroImage: '/project-images/covers/checkpoint.webp',
    displayImage: '/project-images/covers/checkpoint.webp',
    images: checkpointScreenshots,
    tools: [
      'React 19',
      'React Native 0.86',
      'Expo 57 (Expo Go)',
      'Python 3.10',
      'Flask',
      'InsightFace (ArcFace buffalo_l)',
      'RetinaFace',
      'FAISS Vector Database',
      'OpenCV',
      'Silent-Face Anti-Spoofing',
      'Google Cloud Firestore',
      'Firebase Auth',
      'CameraX (60FPS)',
      'Tailwind CSS',
      'SheetJS (XLSX) & jsPDF',
      'Direct LAN Wi-Fi Protocol',
    ],
    stats: [
      { label: 'AI Inference', value: 'ArcFace + FAISS (<25ms)' },
      { label: 'Vector Dimension', value: '512-D L2 Normalized' },
      { label: 'Recognition Accuracy', value: '98.4% Dual-Angle' },
      { label: 'Mobile Engine', value: 'React Native CameraX' },
    ],
    summary:
      'A dual-platform AI biometric campus attendance ecosystem combining an Enterprise Desktop Web Admin Portal, an Ultra-Fast Sub-Admin Mobile Scanning Terminal, and an ArcFace + FAISS facial recognition microservice.',
    overview:
      'Traditional campus event attendance relies on manual paper rosters or ID cards prone to proxy check-ins, barcode counterfeiting, and gate bottlenecks. Checkpoint is a distributed biometric attendance ecosystem featuring a React 19 desktop administration portal, a high-throughput Expo/React Native mobile terminal with magnetic spring face tracking, and a Python microservice with ArcFace 512-D vector embeddings and FAISS sub-millisecond similarity search.',
    challenge:
      'Campus event stewards struggle with paper rosters getting lost or forged, barcode scanners failing under sunlight, and long entrance queues causing event delays. Enforcing strict event arrival/departure cutoffs manually leads to disputes, while mobile devices lack the GPU power to run heavy deep learning facial recognition models locally without draining battery or causing thermal throttling.',
    solution:
      'Architected a distributed edge-cloud system: an Expo mobile app streams lightweight JPEG frames over direct local LAN Wi-Fi to a local Python Flask server running ArcFace and FAISS vector search, returning match IDs in <25ms. Validated records sync immediately to Firebase Firestore with real-time listeners across all desktop admin consoles, featuring a 5-angle biometric enrollment workflow and automated window locking.',
    highlights: [
      'Dual-Platform Architecture: React 19 Desktop Web Portal for executive governance + Expo Mobile Terminal for high-speed gate scanning',
      '5-Angle ArcFace Enrollment: Enrolls Frontal, Left, Right, Up, and Down angles into 512-D vectors for invariant 98.4% recognition',
      'FAISS Sub-Millisecond Search: Local cosine vector similarity search over direct LAN Wi-Fi delivering sub-25ms response times',
      'Magnetic Bounding Box Tracking: Critically damped spring dynamics (tension: 170, friction: 18) with low-pass jitter filtering',
      'Silent-Face Anti-Spoofing Guard: Detects screen replays and printed photo bypasses directly within the AI inference pipeline',
      'Strict Event Window Enforcement: Time-In & Time-Out dual verification with automatic gate locking outside event schedule windows',
      'Multi-Format Compliance Export: 1-click generation of PDF event rosters, Excel (.xlsx) summaries, and CSV data sheets',
      'Immutable Security Audit Logs: Full forensic logging of all logins, enrollments, overrides, and scanning sessions',
    ],
    developer: 'Archie S. Boiser',
    organization: 'Campus Biometric Attendance System · Philippines 🇵🇭',
    githubUrl: 'https://github.com/rchieeee',
    liveUrl: 'https://github.com/rchieeee',
  },
  {
    id: 'cloudzone-pos',
    slug: 'cloudzone-pos',
    name: 'CloudZone POS — Multi-Device System',
    category: 'Mobile Fintech & Distributed Systems',
    tagline: 'Production-ready multi-device Point of Sale mobile system built with Flutter & Firebase for real-time multi-cashier sync and offline SQLite resilience.',
    year: '2026',
    featured: false,
    accent: 'from-sky-500/20 via-blue-500/10 to-indigo-500/5',
    badge: 'Production Mobile System',
    heroImage: '/project-images/covers/cloudzone_pos.webp',
    displayImage: '/project-images/covers/cloudzone_pos.webp',
    images: cloudzoneScreenshots,
    tools: [
      'Flutter 3',
      'Dart',
      'Firebase Firestore',
      'SQLite (sqflite)',
      'Firebase Auth',
      'Dart Streams & Reactive Sync',
      'SHA-256 Cryptography',
      'PDF & Thermal Printing Engine',
      'fl_chart Visual Analytics',
      'Connectivity Plus',
      'Shared Preferences',
      'FK-Safe Cross-Device Sync Engine',
      'Remote Factory Reset Signal',
    ],
    stats: [
      { label: 'Local Engine', value: 'SQLite (Zero-Latency Offline)' },
      { label: 'Cloud Backbone', value: 'Firebase Firestore Streams' },
      { label: 'Sync Architecture', value: 'Bidirectional Stream DAG' },
      { label: 'Receipt Output', value: 'Thermal PDF Printable' },
    ],
    summary:
      'A production-ready mobile POS system engineered for multi-cashier retail with bidirectional Firestore sync and instant offline SQLite performance.',
    overview:
      'CloudZone POS is a distributed, production-grade Point of Sale mobile application built with Flutter, SQLite, and Firebase. Designed for multi-cashier retail businesses without expensive centralized server hardware, the system couples a fast local SQLite database with real-time Firebase Firestore snapshot streams. Stock deductions on one cashier device propagate across all connected terminals within seconds, while queued offline mutations guarantee zero lost transactions during internet outages.',
    challenge:
      'Small to medium retail businesses frequently run multiple cashier terminals simultaneously, but lack the budget or infrastructure for dedicated on-premise servers. Common solutions suffer from sync collisions, silent SQLite foreign key constraint failures during cross-device document merges, and complete operational failure during network blackouts.',
    solution:
      'Architected a resilient dual-layer data pipeline: local SQLite handles instant sub-millisecond writes, a persistent SyncEngine drains transactions to Firestore via Dart streams, and dynamic PRAGMA FK-safe upserts ensure seamless document reconciliation across terminals. Included an instant remote factory reset signal that can wipe and log out all connected cashier devices simultaneously from the master admin console.',
    highlights: [
      'Bidirectional Real-Time Sync: Firestore snapshots() listeners sync stock and sales across devices in seconds without manual refresh',
      'Offline-First Local SQLite: Cashiers can process checkouts with zero connectivity; SyncEngine drains the queue upon reconnect',
      'FK-Safe Conflict-Free Merging: Solves SQLite foreign-key constraint conflicts during cross-terminal data replication',
      'Remote Factory Reset Protocol: Master admin can remotely wipe local SQLite databases and force-logout cashier sessions',
      'Dual Payment & Credit Tracking: Supports cash with change calculation and per-customer credit debt ledgers with cashier debt isolation',
      'Thermal PDF Receipt Engine: Generates printable 58mm/80mm receipts with native sharing and transaction reference IDs',
    ],
    developer: 'Archie S. Boiser',
    organization: 'Retail Production System · Philippines 🇵🇭',
    githubUrl: 'https://github.com/rchieeee',
    liveUrl: 'https://github.com/rchieeee',
  },
  {
    id: 'liem-barbershop',
    slug: 'liem-barbershop',
    name: 'Liêm Barber Shop — AI Booking & Shop OS',
    category: 'AI Concierge, Flutter & Supabase',
    tagline: 'Cross-platform Flutter & Supabase barbershop ecosystem with a dual-persona Gemini AI Concierge & Executive Copilot, Generative UI in-chat booking, and GiST zero double-booking.',
    year: '2026',
    featured: false,
    accent: 'from-sky-500/20 via-indigo-500/10 to-violet-500/5',
    badge: 'Cross-Platform AI App',
    heroImage: '/project-images/covers/liem-barbershop.webp',
    displayImage: '/project-images/covers/liem-barbershop.webp',
    images: liemBarbershopScreenshots,
    tools: [
      'Flutter 3 (Android / Web / Desktop)',
      'Dart',
      'Supabase (PostgreSQL 17)',
      'Deno Edge Functions',
      'Google Gemini API (Function Calling)',
      'Generative UI & In-Chat Booking',
      'PostgreSQL GiST Exclusion Constraints',
      'Row-Level Security (RLS) & 14+ RPCs',
      '6-Role Auth & Google OAuth',
      'Material 3 (Light & Dark Themes)',
      'Atomic Advisory-Lock AI Quotas',
      'Offline Bundled Typography & Cache',
    ],
    stats: [
      { label: 'AI Personas', value: 'Customer + Executive Copilot' },
      { label: 'Concurrency Guard', value: 'Postgres GiST Zero-Overlap' },
      { label: 'Backend Engine', value: '10 Tables · 14+ RPCs · 3 Edge Fns' },
      { label: 'Role Matrix', value: '6-Role RBAC + RLS Views' },
    ],
    summary:
      'A cross-platform Flutter & Supabase barbershop ecosystem uniting customer self-booking, live barber chair queues, dark-mode admin analytics, and a dual-persona Gemini AI assistant with Generative UI in-chat booking.',
    overview:
      'Liêm Barber Shop replaces fragmented chat booking and manual paper ledgers with a unified Flutter 3 application spanning Android, Web, and Desktop backed by Supabase (PostgreSQL 17, Auth, Storage, and Deno Edge Functions). AuthGate routes six database roles into purpose-built Customer, Barber, and Admin/Operations portals supporting Material 3 light/dark themes, VND (₫) pricing, and Vietnam (UTC+7) operational reporting.',
    challenge:
      'Barbershops running concurrent booking channels frequently suffer from double-booked time slots, lost haircut preference notes, zero-visibility chair queues, and manual daily cash reconciliation. At the same time, shipping an AI assistant directly inside a client app creates risks of exposing Gemini API keys, hallucinating unverified prices, or letting customers bypass rate limits.',
    solution:
      'Engineered an atomic backend using a PostgreSQL GiST exclusion constraint (appointments_staff_no_overlap) paired with 14+ Security-Definer RPCs and 5 RLS views so concurrent double-booking is impossible at the database layer. Kept GEMINI_API_KEY strictly inside the ai-chat Deno Edge Function with pg_advisory_xact_lock quotas (10 req/min, 200 req/day), grounding Customer Generative UI cards and Admin function-calling tools in live database records.',
    highlights: [
      'Dual-Persona Gemini AI Edge Function: Customer Liem AI Concierge & Operations Executive AI Assistant running server-side',
      'Generative UI & Direct In-Chat Booking: Renders interactive Style/Barber cards and _InChatBookingSheet inside chat threads',
      'PostgreSQL GiST Exclusion Constraint: Enforces zero double-booking across 8 AM–6 PM 30-min slots, 3 max upcoming, and 90-day horizon',
      'Atomic Advisory-Lock AI Quotas: Enforces 10 req/min and 200 req/day limits in Postgres via pg_advisory_xact_lock with HTTP 403 barber isolation',
      '10 Tables, 5 Security-Definer RLS Views & 3 Deno Edge Functions (ai-chat, create-staff, and transaction-preserving delete-account)',
      'Barber Chair Execution Flow: Live Today queue, Approve/Decline, Start Cut, saved clipper notes, VND checkout with tips, and verified feedback',
      'Security & Media Hardening: Magic-byte Storage validation, offline-bundled Manrope fonts, and 9 automated Flutter widget/security test suites',
    ],
    developer: 'Archie S. Boiser',
    organization: 'Liêm Barber Shop · Cross-Platform Flutter & Supabase System',
    githubUrl: null,
    liveUrl: null,
  },
]

export const experience = [
  {
    period: '2025 — Present',
    role: 'Generative Full-Stack AI Engineer',
    company: 'Independent Systems Engineering / AI Products',
    location: 'Remote · Philippines',
    description:
      'Architecting end-to-end full-stack systems, engineering generative AI products and LLM harnesses, and deploying high-performance web applications.',
    skills: ['React', 'Next.js', 'Node.js', 'Python', 'Generative AI', 'LLM Harnesses'],
  },
  {
    period: '2024 — 2025',
    role: 'Frontend & Full-Stack Developer',
    company: 'Web Solutions Studio',
    location: 'Davao / Remote',
    description:
      'Developed customer-facing web apps, built RESTful APIs, and optimized Core Web Vitals for high-traffic platforms.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL'],
  },
  {
    period: '2023 — 2024',
    role: 'Software Developer',
    company: 'Tech Solutions & Development',
    location: 'Philippines',
    description:
      'Implemented database schemas, backend services, and interactive dashboard modules for business automation systems.',
    skills: ['JavaScript', 'Node.js', 'Express', 'MySQL'],
  },
]

export const techCategories = [
  {
    name: 'Frontend Engineering',
    items: [
      { name: 'React 19', role: 'Server Components & Actions', badge: 'Core', iconId: 'react' },
      { name: 'Next.js (App Router)', role: 'SSR, Edge Middleware & Streaming', badge: 'Core', iconId: 'nextjs' },
      { name: 'TypeScript', role: 'Strict Type-Safety & Schemas', badge: 'Production', iconId: 'typescript' },
      { name: 'Tailwind CSS', role: 'Design Systems & Fluid Layouts', badge: 'Daily Driver', iconId: 'tailwind' },
      { name: 'JavaScript (ES6+)', role: 'Modern Async/Await & Web APIs', badge: 'Production', iconId: 'javascript' },
      { name: 'Vite', role: 'Sub-second HMR & Rollup Bundles', badge: 'Tooling', iconId: 'vite' },
      { name: 'HTML5 / CSS3', role: 'Semantic Architecture & Layouts', badge: 'Standard', iconId: 'html' },
      { name: 'Zustand & Cache', role: 'Global State & Optimistic UI', badge: 'Daily Driver', iconId: 'state' },
    ],
  },
  {
    name: 'Backend & APIs',
    items: [
      { name: 'Node.js', role: 'Event-Driven Runtime & Services', badge: 'Core', iconId: 'node' },
      { name: 'Express.js', role: 'REST Routing, Middlewares & Controllers', badge: 'Core', iconId: 'express' },
      { name: 'Python', role: 'Data Pipelines & Computer Vision', badge: 'Production', iconId: 'python' },
      { name: 'FastAPI / Flask', role: 'Asynchronous Python Web APIs', badge: 'Production', iconId: 'fastapi' },
      { name: 'RESTful APIs', role: 'Stateless Endpoint Architecture', badge: 'Standard', iconId: 'api' },
      { name: 'GraphQL', role: 'Typed Queries & Resolvers', badge: 'Advanced', iconId: 'graphql' },
      { name: 'WebSockets & Sync', role: 'Bidirectional Live Event Broadcast', badge: 'Realtime', iconId: 'websocket' },
      { name: 'Auth (JWT / OAuth / 3FA)', role: 'Secure Sessions & Multi-Factor', badge: 'Security', iconId: 'auth' },
    ],
  },
  {
    name: 'Databases & Cloud',
    items: [
      { name: 'PostgreSQL', role: 'Relational Schemas & Indexing', badge: 'Core', iconId: 'postgres' },
      { name: 'Supabase', role: 'Postgres BaaS, RLS & Realtime', badge: 'Daily Driver', iconId: 'supabase' },
      { name: 'Google Firestore', role: 'NoSQL Document Store & Offline Sync', badge: 'Production', iconId: 'firebase' },
      { name: 'Redis', role: 'In-Memory Caching & Rate-Limiting', badge: 'Performance', iconId: 'redis' },
      { name: 'Prisma ORM', role: 'Type-Safe DB Client & Migrations', badge: 'Daily Driver', iconId: 'prisma' },
      { name: 'Docker', role: 'Containerization & Isolated Envs', badge: 'DevOps', iconId: 'docker' },
      { name: 'Vercel / Cloudflare', role: 'Edge CDN, Serverless & DNS', badge: 'Production', iconId: 'vercel' },
      { name: 'Git & GitHub CI/CD', role: 'Branch Strategies & Workflows', badge: 'Standard', iconId: 'git' },
    ],
  },
  {
    name: 'CMS & Web Platforms',
    items: [
      { name: 'WordPress', role: 'Custom Themes, Custom Hooks & Loops', badge: 'Core', iconId: 'wordpress' },
      { name: 'WooCommerce', role: 'E-Commerce Storefronts & Checkout', badge: 'E-Commerce', iconId: 'woocommerce' },
      { name: 'PHP / MySQL', role: 'Backend Scripting & Relational DB', badge: 'Production', iconId: 'php' },
      { name: 'Advanced Custom Fields', role: 'ACF Pro Dynamic Meta Architecture', badge: 'Advanced', iconId: 'acf' },
      { name: 'Headless WP & REST', role: 'Decoupled React & Next.js Frontends', badge: 'Modern', iconId: 'headless' },
      { name: 'Speed & Web Vitals', role: 'Asset Minification, SEO & Caching', badge: 'Performance', iconId: 'speed' },
    ],
  },
  {
    name: 'AI Engineering & Tooling',
    items: [
      { name: 'Anthropic Claude API', role: 'Autonomous Reasoning & Coding Agents', badge: 'Daily Driver', iconId: 'claude' },
      { name: 'OpenAI (GPT-4o)', role: 'Function Calling & Structured Output', badge: 'Production', iconId: 'openai' },
      { name: 'Prompt Engineering', role: 'System Instructions, Few-Shot & Chains', badge: 'Specialized', iconId: 'prompt' },
      { name: 'AI Guardrails & Harnesses', role: 'Schema Assertions & Reliability', badge: 'Production', iconId: 'guardrail' },
      { name: 'RAG & Vector Search', role: 'Document Embeddings & Retrieval', badge: 'Advanced', iconId: 'rag' },
      { name: 'ArcFace Biometrics', role: 'Facial Vectors & FAISS Similarity', badge: 'Specialized', iconId: 'biometrics' },
    ],
  },
]

export const testimonials = [
  {
    quote:
      'Archie is a rare developer who truly grasps both the visual design nuances and the backend engineering logic. He delivers clean, maintainable code on tight deadlines.',
    author: 'Mark Dave',
    role: 'Lead Software Architect',
    initials: 'MD',
  },
  {
    quote:
      'His ability to implement modern AI workflows into real production features gave our project a huge competitive edge. Highly recommended for full-stack engineering.',
    author: 'Karlo Santos',
    role: 'Product Engineering Lead',
    initials: 'KS',
  },
  {
    quote:
      'Archie approaches problems with curiosity and engineering rigor. His attention to responsiveness, accessibility, and clean architecture is outstanding.',
    author: 'Janelle Cruz',
    role: 'Senior UI/UX Designer',
    initials: 'JC',
  },
]

export const terminalCommands = {
  help: `Available commands:
  • kaban       - Inspect KABAN Student Council Treasury System (Flagship)
  • norbertos   - Inspect Norberto's Pickle Kitchen Club & Booking PWA (Live Client)
  • pnp         - Inspect PNP-CCACGI Personnel Registry & Attendance Platform
  • checkpoint  - Inspect Checkpoint AI Biometric Campus Attendance System
  • cloudzone   - Inspect CloudZone POS Multi-Device Retail System (More Projects)
  • liem        - Inspect Liêm Barber Shop Flutter + Gemini AI Booking App
  • cv          - View Archie's verified CV / Resume (Google Docs)
  • play        - Launch Cyber Air Hockey 2D arcade game
  • intro       - Replay cinematic preloader sequence ("archie" -> "AI")
  • coffee      - Pang-kape & OpenAI Token Fund (GCash)
  • about       - View Archie's engineering bio & philosophy
  • projects    - List featured full-stack & AI projects
  • stack       - Inspect full technical toolchain
  • experience  - Review career timeline & roles
  • contact     - Get direct communication links
  • time        - Check live Manila timezone & node status
  • clear       - Clear terminal history`,
  intro: '✨ Replaying cinematic intro sequence ("archie" -> "AI" -> "generative AI projects")...',
  cv: `📄 Archie S. Boiser — Curriculum Vitae (CV) / Resume:
• Format: Google Docs (Online Verified Document)
• Link: https://docs.google.com/document/d/1jFywIG1bQW2eeNL0IP0srp_0gHVeRuuFc7xlvTqq0vE/edit?tab=t.0
• Role: Full-Stack Developer & Generative AI Builder
• Location: Lupon, Davao Oriental, Philippines (UTC+8)`,
  resume: `📄 Archie S. Boiser — Curriculum Vitae (CV) / Resume:
• Format: Google Docs (Online Verified Document)
• Link: https://docs.google.com/document/d/1jFywIG1bQW2eeNL0IP0srp_0gHVeRuuFc7xlvTqq0vE/edit?tab=t.0
• Role: Full-Stack Developer & Generative AI Builder
• Location: Lupon, Davao Oriental, Philippines (UTC+8)`,
  checkpoint: `🎯 Checkpoint — AI Biometric Campus Attendance System [Dual-Platform Vision]
• Client / Domain: Higher Education & Campus Event Attendance Platform
• Stack: React 19, React Native (Expo Go), Python (Flask), ArcFace, FAISS, Firestore
• Key Tech: 5-Angle Face Enrollment, ArcFace 512-D Vectors, LAN Wi-Fi Frame Streaming (<25ms), CameraX Magnetic Spring Tracking, Anti-Spoofing
• Developer: Archie S. Boiser`,
  biometrics: `🎯 Checkpoint — AI Biometric Campus Attendance System [Dual-Platform Vision]
• Client / Domain: Higher Education & Campus Event Attendance Platform
• Stack: React 19, React Native (Expo Go), Python (Flask), ArcFace, FAISS, Firestore
• Key Tech: 5-Angle Face Enrollment, ArcFace 512-D Vectors, LAN Wi-Fi Frame Streaming (<25ms), CameraX Magnetic Spring Tracking, Anti-Spoofing
• Developer: Archie S. Boiser`,
  kaban: `🏦 KABAN — Student Council Treasury System [Flagship Enterprise App]
• Type: Full-Stack Treasury & Transparency Platform (Real Council Production)
• Stack: Next.js 14, TypeScript, Supabase (PostgreSQL), 3-Factor Auth, Realtime
• Live Demo: https://treasurer-system.vercel.app
• GitHub: https://github.com/XeinQt/treasurerSystem
• Developers: Archie S. Boiser & Rico Alentijo`,
  treasury: `🏦 KABAN — Student Council Treasury System [Flagship Enterprise App]
• Type: Full-Stack Treasury & Transparency Platform (Real Council Production)
• Stack: Next.js 14, TypeScript, Supabase (PostgreSQL), 3-Factor Auth, Realtime
• Live Demo: https://treasurer-system.vercel.app
• GitHub: https://github.com/XeinQt/treasurerSystem
• Developers: Archie S. Boiser & Rico Alentijo`,
  norbertos: `🏓 Norberto's Pickle Kitchen — Club & Booking Platform [Live Client Production]
• Client / Venue: Indoor Pickleball Club (Rang-ay, Banaybanay, Davao Oriental)
• Stack: Next.js (App Router), TypeScript, Supabase (PostgreSQL), PWA, Tailwind CSS, Turnstile
• Key Tech: 1-Tap Booking PWA, 7 AM–1 AM 3-Court Matrix, 6 Revenue Streams, 5-Role RBAC, POS Register
• Live URL: https://www.norbertospicklekitchen.com
• Developer: Archie S. Boiser`,
  pickleball: `🏓 Norberto's Pickle Kitchen — Club & Booking Platform [Live Client Production]
• Client / Venue: Indoor Pickleball Club (Rang-ay, Banaybanay, Davao Oriental)
• Stack: Next.js (App Router), TypeScript, Supabase (PostgreSQL), PWA, Tailwind CSS, Turnstile
• Key Tech: 1-Tap Booking PWA, 7 AM–1 AM 3-Court Matrix, 6 Revenue Streams, 5-Role RBAC, POS Register
• Live URL: https://www.norbertospicklekitchen.com
• Developer: Archie S. Boiser`,
  cloudzone: `☁️ CloudZone POS — Multi-Device Retail System [Mobile Distributed POS]
• Type: Multi-Cashier Production Retail Mobile Application
• Stack: Flutter 3, Dart, Firebase Firestore, SQLite (Offline), Dart Streams
• Key Tech: Bidirectional Stream Sync, FK-Safe Replication, Remote Factory Reset
• Output: Thermal-printable PDF receipts & CSV sales export
• Developer: Archie S. Boiser`,
  pos: `☁️ CloudZone POS — Multi-Device Retail System [Mobile Distributed POS]
• Type: Multi-Cashier Production Retail Mobile Application
• Stack: Flutter 3, Dart, Firebase Firestore, SQLite (Offline), Dart Streams
• Key Tech: Bidirectional Stream Sync, FK-Safe Replication, Remote Factory Reset
• Output: Thermal-printable PDF receipts & CSV sales export
• Developer: Archie S. Boiser`,
  liem: `💈 Liêm Barber Shop — AI Booking & Shop OS [Cross-Platform AI App]
• Platforms: Flutter 3 (Android, Web, Desktop) + Supabase (PostgreSQL 17, Edge Functions)
• AI Engine: Dual-Persona Google Gemini (Customer AI Concierge + Executive AI Copilot)
• Key Tech: Generative UI In-Chat Booking, GiST Zero Double-Booking, 6-Role RBAC, 14+ RPCs
• Developer: Archie S. Boiser`,
  barbershop: `💈 Liêm Barber Shop — AI Booking & Shop OS [Cross-Platform AI App]
• Platforms: Flutter 3 (Android, Web, Desktop) + Supabase (PostgreSQL 17, Edge Functions)
• AI Engine: Dual-Persona Google Gemini (Customer AI Concierge + Executive AI Copilot)
• Key Tech: Generative UI In-Chat Booking, GiST Zero Double-Booking, 6-Role RBAC, 14+ RPCs
• Developer: Archie S. Boiser`,
  pnp: `🛡️ PNP-CCACGI — Personnel Registry & Attendance System [Civic Platform]
• Client: PNP COMMEL Auxiliary Cobra Civic Group Inc. (Camp Capt. Domingo E. Leonor, Davao City)
• Stack: React 19, TypeScript, Google Cloud Firestore, Firebase Auth, ExcelJS
• Live Demo: https://pnp-ccacgi.vercel.app/
• GitHub: https://github.com/rchieeee
• Key Tech: 1-Tap Roll Call, ~30KB Canvas Compression, 8-Digit OTP, 3-Stage Memos
• Developer: Archie S. Boiser`,
  ccacgi: `🛡️ PNP-CCACGI — Personnel Registry & Attendance System [Civic Platform]
• Client: PNP COMMEL Auxiliary Cobra Civic Group Inc. (Camp Capt. Domingo E. Leonor, Davao City)
• Stack: React 19, TypeScript, Google Cloud Firestore, Firebase Auth, ExcelJS
• Live Demo: https://pnp-ccacgi.vercel.app/
• GitHub: https://github.com/rchieeee
• Key Tech: 1-Tap Roll Call, ~30KB Canvas Compression, 8-Digit OTP, 3-Stage Memos
• Developer: Archie S. Boiser`,
  play: `Launching Archie Cyber Arcade [Multiplayer Arena]...`,
  coffee: `☕ Archie's Pang-Token & Kape Fund:
"Tabangi intawon si Archie mupalit ug OpenAI credits kay hapit na mahurot ang token!"

• GCash Number: +639635272862 (09635272862)
• Recipient: Archie S. Boiser
Daghan kaayong salamat sa support bai! 🚀`,
  donate: `☕ Archie's Pang-Token & Kape Fund:
"Tabangi intawon si Archie mupalit ug OpenAI credits kay hapit na mahurot ang token!"

• GCash Number: +639635272862 (09635272862)
• Recipient: Archie S. Boiser
Daghan kaayong salamat sa support bai! 🚀`,
  tip: `☕ Archie's Pang-Token & Kape Fund:
"Tabangi intawon si Archie mupalit ug OpenAI credits kay hapit na mahurot ang token!"

• GCash Number: +639635272862 (09635272862)
• Recipient: Archie S. Boiser
Daghan kaayong salamat sa support bai! 🚀`,
  about: `Archie S. Boiser — Generative Full-Stack AI Engineer
Based in Lupon, Davao Oriental, Philippines (UTC+8).
Architecting complete systems with AI, generative product development, scalable React/Next.js/Node backends, and deterministic LLM harnesses.`,
  projects: `Featured Projects:
1. KABAN — Student Council Treasury System (Next.js 14 + Supabase + 3FA)
2. Norberto's Pickle Kitchen — Club Booking PWA & Admin OS (Next.js + Supabase + POS)
3. PNP-CCACGI — Personnel & Attendance System (React 19 + Firestore + 1-Tap Roll Call)
4. Checkpoint — AI Biometric Attendance System (React 19 + Expo Go + ArcFace + FAISS)

More Projects ("See more projects" toggle):
5. CloudZone POS — Multi-Device Retail System (Flutter + Firestore + SQLite)
6. Liêm Barber Shop — AI Booking & Shop OS (Flutter + Supabase + Gemini AI)`,
  stack: `Tech Stack:
• Frontend: React 19, Next.js 14 (App Router), TypeScript, Tailwind CSS, Vite
• Mobile: React Native, Expo 57, Flutter 3, Dart, CameraX
• Computer Vision & AI: ArcFace (InsightFace), RetinaFace, FAISS Vector DB, Python, Flask
• Backend: Node.js, Express, Python, FastAPI, PostgreSQL, Supabase, Firebase Firestore
• CMS & Platforms: WordPress, WooCommerce, PHP, ACF, REST API
• Security & Realtime: Web Crypto 3FA, Cloudflare Turnstile, Supabase Realtime`,
  experience: `Timeline:
• 2025 - Present: Generative Full-Stack AI Engineer (Remote)
• 2024 - 2025: Frontend & Full-Stack Developer (Web Solutions Studio)
• 2023 - 2024: Software Developer (Tech Solutions & Development)`,
  contact: `Direct Contact:
• Email: archie.boiser05@gmail.com
• GitHub: https://github.com/rchieeee
• LinkedIn: https://linkedin.com/in/archie-boiser-552548344/`,
}
