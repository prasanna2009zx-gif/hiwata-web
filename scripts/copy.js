/**
 * Centralized copy & structured data for HIWATA — Rising Spark.
 * Edit this module to rename the brand, swap copy, or adjust connectors/tiers.
 */

export const BRAND = {
  name: 'HIWATA',
  legalName: 'HIWATA — Rising Spark',
  tagline: 'Rising Spark',
  title: 'HIWATA — Rising Spark',
  media: {
    metalRingsVideo: 'https://www.draftly.space/preset-sites/linkworks/media/metal-rings.mp4'
  }
};

export const CATEGORIES = [
  'All',
  'Sales',
  'Finance',
  'Support',
  'Messaging',
  'Data',
  'Dev'
];

export const CONNECTORS = [
  // Sales (4)
  { id: 'contacts-crm', name: 'Contacts CRM', category: 'Sales', icon: 'users', action: 'upsert contact', triggers: ['contact.created', 'contact.updated', 'contact.merged'] },
  { id: 'deal-pipeline', name: 'Deal Pipeline', category: 'Sales', icon: 'funnel', action: 'update deal', triggers: ['deal.won', 'deal.stage_changed', 'deal.lost'] },
  { id: 'lead-forms', name: 'Lead Forms', category: 'Sales', icon: 'form', action: 'submit lead', triggers: ['form.submitted', 'lead.qualified', 'lead.scored'] },
  { id: 'e-sign', name: 'E-Sign', category: 'Sales', icon: 'pen', action: 'send envelope', triggers: ['envelope.sent', 'envelope.signed', 'envelope.declined'] },

  // Finance (4)
  { id: 'invoicing', name: 'Invoicing', category: 'Finance', icon: 'invoice', action: 'create invoice', triggers: ['invoice.created', 'invoice.sent', 'invoice.overdue'] },
  { id: 'payments', name: 'Payments', category: 'Finance', icon: 'card', action: 'capture charge', triggers: ['payment.succeeded', 'payment.failed', 'refund.issued'] },
  { id: 'subscriptions', name: 'Subscriptions', category: 'Finance', icon: 'repeat', action: 'sync plan', triggers: ['subscription.started', 'subscription.renewed', 'subscription.canceled'] },
  { id: 'ledger', name: 'Ledger', category: 'Finance', icon: 'book', action: 'post entry', triggers: ['journal.posted', 'period.closed', 'account.reconciled'] },

  // Support (4)
  { id: 'support-desk', name: 'Support Desk', category: 'Support', icon: 'lifebuoy', action: 'open ticket', triggers: ['ticket.created', 'ticket.escalated', 'ticket.solved'] },
  { id: 'live-chat', name: 'Live Chat', category: 'Support', icon: 'chat', action: 'route thread', triggers: ['conversation.started', 'message.received', 'thread.closed'] },
  { id: 'status-page', name: 'Status Page', category: 'Support', icon: 'pulse', action: 'post incident', triggers: ['incident.opened', 'incident.updated', 'incident.resolved'] },
  { id: 'knowledge-base', name: 'Knowledge Base', category: 'Support', icon: 'doc', action: 'publish article', triggers: ['article.published', 'article.updated', 'article.flagged'] },

  // Messaging (4)
  { id: 'email-sender', name: 'Email Sender', category: 'Messaging', icon: 'mail', action: 'send email', triggers: ['email.delivered', 'email.bounced', 'email.opened'] },
  { id: 'sms-gateway', name: 'SMS Gateway', category: 'Messaging', icon: 'phone', action: 'send message', triggers: ['sms.sent', 'sms.delivered', 'sms.replied'] },
  { id: 'team-chat', name: 'Team Chat', category: 'Messaging', icon: 'hash', action: 'send message', triggers: ['message.posted', 'mention.created', 'channel.archived'] },
  { id: 'calendar', name: 'Calendar', category: 'Messaging', icon: 'calendar', action: 'book event', triggers: ['event.created', 'event.rescheduled', 'event.canceled'] },

  // Data (4)
  { id: 'data-warehouse', name: 'Data Warehouse', category: 'Data', icon: 'layers', action: 'load row', triggers: ['table.synced', 'batch.completed', 'schema.drifted'] },
  { id: 'sql-database', name: 'SQL Database', category: 'Data', icon: 'db', action: 'upsert row', triggers: ['row.inserted', 'row.updated', 'row.deleted'] },
  { id: 'spreadsheet', name: 'Spreadsheet', category: 'Data', icon: 'sheet', action: 'append row', triggers: ['row.appended', 'sheet.updated', 'sheet.exported'] },
  { id: 'analytics', name: 'Analytics', category: 'Data', icon: 'chart', action: 'track event', triggers: ['goal.reached', 'cohort.updated', 'anomaly.detected'] },

  // Dev (4)
  { id: 'issue-tracker', name: 'Issue Tracker', category: 'Dev', icon: 'issue', action: 'create issue', triggers: ['issue.opened', 'issue.assigned', 'issue.closed'] },
  { id: 'source-repo', name: 'Source Repo', category: 'Dev', icon: 'git', action: 'open PR', triggers: ['push.received', 'pr.merged', 'tag.created'] },
  { id: 'ci-pipeline', name: 'CI Pipeline', category: 'Dev', icon: 'bolt', action: 'trigger build', triggers: ['build.started', 'build.passed', 'build.failed'] },
  { id: 'webhooks', name: 'Webhooks', category: 'Dev', icon: 'hook', action: 'POST payload', triggers: ['webhook.received', 'webhook.retried', 'webhook.failed'] }
];

export const ORBIT_NODES = [
  { id: 'contacts-crm', label: 'Contacts CRM', ring: 'blue', stage: 'deliver', rate: 120, latency: 22, angle: -82 },
  { id: 'invoicing', label: 'Invoicing', ring: 'copper', stage: 'map', rate: 479, latency: 53, angle: -44 },
  { id: 'support-desk', label: 'Support Desk', ring: 'copper', stage: 'validate', rate: 284, latency: 38, angle: -8 },
  { id: 'team-chat', label: 'Team Chat', ring: 'copper', stage: 'deliver', rate: 912, latency: 19, angle: 28 },
  { id: 'data-warehouse', label: 'Data Warehouse', ring: 'silver', stage: 'map', rate: 640, latency: 61, angle: 64 },
  { id: 'calendar', label: 'Calendar', ring: 'silver', stage: 'validate', rate: 84, latency: 29, angle: 102 },
  { id: 'source-repo', label: 'Source Repo', ring: 'silver', stage: 'deliver', rate: 205, latency: 34, angle: 138 },
  { id: 'payments', label: 'Payments', ring: 'blue', stage: 'validate', rate: 530, latency: 41, angle: 174 },
  { id: 'email-sender', label: 'Email Sender', ring: 'blue', stage: 'deliver', rate: 718, latency: 27, angle: 210 },
  { id: 'analytics', label: 'Analytics', ring: 'blue', stage: 'map', rate: 865, latency: 45, angle: 244 }
];

export const UPTIME_INCIDENTS = {
  24: 'Elevated latency, 14 minutes',
  62: 'Delayed deliveries, 9 minutes'
};

export const PRICING_PRICES = {
  monthly: { free: '$0', team: '$49', scale: 'Custom' },
  annual: { free: '$0', team: '$39', scale: 'Custom' }
};

export const MESSAGES = {
  orbitIdle: 'Hover a node to trace its link',
  emailError: 'That email looks off. Try name@company.com.',
  emailSuccess: 'Check your inbox. Your workspace is warming up.',
  copyDefault: 'Copy payload',
  copyDone: 'Copied',
  running: 'running…',
  signinSuccess: 'Magic link sent. Check your inbox to open your workspace.',
  contactSuccess: 'Message received. An engineer will reply within one business day.'
};

const ICON_PATHS = {
  users: '<circle cx="9" cy="7.5" r="2.75"/><path d="M3.5 16.5c.6-2.7 2.8-4.2 5.5-4.2s4.9 1.5 5.5 4.2"/><circle cx="15.2" cy="8.2" r="2"/><path d="M15.4 12.6c1.5.4 2.7 1.4 3.1 3.1"/>',
  funnel: '<path d="M3 4.5h14l-5.3 6.2v4.6L8.3 17v-6.3z"/>',
  form: '<rect x="3.5" y="3.5" width="13" height="13" rx="2"/><path d="M6.5 7.5h7M6.5 10.5h7M6.5 13.5h4"/>',
  pen: '<path d="m12.8 4.2 3 3-8.6 8.6-3.7.7.7-3.7z"/><path d="m11.2 5.8 3 3"/>',
  invoice: '<path d="M5 3.2h10v13.6l-2-1.2-1.5 1.2L10 15.6l-1.5 1.2L7 15.6l-2 1.2z"/><path d="M7.5 7h5M7.5 10h5M7.5 13h3"/>',
  card: '<rect x="2.5" y="5" width="15" height="10" rx="2"/><path d="M2.5 8.5h15M6 12.2h3"/>',
  repeat: '<path d="M4.5 9a4.5 4.5 0 0 1 4.5-4.5h6"/><path d="m13 2.5 2 2-2 2"/><path d="M15.5 11a4.5 4.5 0 0 1-4.5 4.5H5"/><path d="m7 17.5-2-2 2-2"/>',
  book: '<path d="M4 4.5h5a2 2 0 0 1 2 2v10a2 2 0 0 0-2-1.5H4zM16 4.5h-5a2 2 0 0 0-2 2v10a2 2 0 0 1 2-1.5h5z"/>',
  lifebuoy: '<circle cx="10" cy="10" r="6.8"/><circle cx="10" cy="10" r="2.8"/><path d="m5.2 5.2 2.8 2.8m4 4 2.8 2.8m0-9.6L12 8m-4 4-2.8 2.8"/>',
  chat: '<path d="M3.5 5.5A2 2 0 0 1 5.5 3.5h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8.5l-4 3v-3h-1z"/>',
  pulse: '<path d="M2.5 10.5h3.2l1.8-4.5 3 8 2.2-5 1.3 1.5h3.5"/>',
  doc: '<path d="M5.5 3.2h6.5L15 6.2v10.6H5.5z"/><path d="M12 3.2v3h3M8 10h4.5M8 13h4.5"/>',
  mail: '<rect x="2.8" y="4.5" width="14.4" height="11" rx="2"/><path d="m3.5 5.5 6.5 5 6.5-5"/>',
  phone: '<rect x="5.5" y="2.8" width="9" height="14.4" rx="2"/><path d="M8.8 14.3h2.4"/>',
  hash: '<path d="M4.5 7.5h11M3.8 12.5h11M8.2 3.5l-1.5 13M13.2 3.5l-1.5 13"/>',
  calendar: '<rect x="3" y="4.5" width="14" height="12" rx="2"/><path d="M3 8.2h14M6.8 2.8v3M13.2 2.8v3"/>',
  layers: '<path d="m10 3.2 7 3.8-7 3.8-7-3.8z"/><path d="m3 10.5 7 3.8 7-3.8"/><path d="m3 13.8 7 3.5 7-3.5"/>',
  db: '<ellipse cx="10" cy="5.5" rx="6.2" ry="2.5"/><path d="M3.8 5.5v4.5c0 1.4 2.8 2.5 6.2 2.5s6.2-1.1 6.2-2.5V5.5"/><path d="M3.8 10v4.5c0 1.4 2.8 2.5 6.2 2.5s6.2-1.1 6.2-2.5V10"/>',
  sheet: '<rect x="3.2" y="3.5" width="13.6" height="13" rx="1.8"/><path d="M3.2 7.8h13.6M3.2 12h13.6M8.2 7.8v8.7"/>',
  chart: '<path d="M3.5 16.5h13"/><path d="M6 16.5v-5M10 16.5v-9M14 16.5v-6.8"/>',
  issue: '<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="1.4" fill="currentColor" stroke="none"/>',
  git: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="15" r="2"/><circle cx="14" cy="7.5" r="2"/><path d="M6 7v6M8 14c3.5 0 6-1.4 6-4.5"/>',
  bolt: '<path d="M11.2 2.8 4.8 11h4.6l-.8 6.2 6.4-8.2h-4.6z"/>',
  hook: '<circle cx="6.2" cy="13.8" r="2.2"/><circle cx="13.8" cy="13.8" r="2.2"/><circle cx="10" cy="6.2" r="2.2"/><path d="m8.7 8.1-1.6 3.5m4.2-3.5 1.6 3.5m-4.5 2.2h3.2"/>'
};

/**
 * Raw inner SVG primitives (20x20 coordinate space) for placing inside an
 * existing <svg> group (<g>) without creating nested <svg> viewports.
 */
export function getConnectorIconPaths(name) {
  return ICON_PATHS[name] || ICON_PATHS.hook;
}

/**
 * Standalone 20x20 stroke SVG icon for HTML containers.
 */
export function getConnectorIconSvg(name) {
  return `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${getConnectorIconPaths(name)}</svg>`;
}

/* ==========================================================================
   HIWATA — Rising Spark data for middle sections ONLY
   (#benefits / #build / #connectors)
   ========================================================================== */

export const HIWATA_CATEGORIES = [
  'All',
  'AI & ML',
  'Data',
  'Web',
  'Systems',
  'Product',
  'Research'
];

export const HIWATA_TRACKS = [
  // AI & ML (4)
  { id: 'prompt-design', name: 'Prompt Design', category: 'AI & ML', icon: 'bolt', action: 'ship prompt kit', triggers: ['lab.started', 'prompt.eval_passed', 'kit.published'] },
  { id: 'llm-apps', name: 'LLM Apps', category: 'AI & ML', icon: 'chat', action: 'deploy AI app', triggers: ['model.connected', 'guardrail.passed', 'app.shipped'] },
  { id: 'rag-systems', name: 'RAG Systems', category: 'AI & ML', icon: 'layers', action: 'index knowledge', triggers: ['docs.chunked', 'retrieval.tuned', 'index.live'] },
  { id: 'ai-agents', name: 'AI Agents', category: 'AI & ML', icon: 'hook', action: 'launch agent', triggers: ['tool.wired', 'trace.verified', 'agent.deployed'] },

  // Data (4)
  { id: 'python-core', name: 'Python Core', category: 'Data', icon: 'repeat', action: 'complete module', triggers: ['notebook.passed', 'script.linted', 'project.shipped'] },
  { id: 'sql-analytics', name: 'SQL Analytics', category: 'Data', icon: 'db', action: 'publish query', triggers: ['query.optimized', 'join.verified', 'report.shared'] },
  { id: 'pandas-labs', name: 'Pandas Labs', category: 'Data', icon: 'sheet', action: 'clean dataset', triggers: ['schema.cleaned', 'pipeline.run', 'csv.retired'] },
  { id: 'data-viz', name: 'Data Viz', category: 'Data', icon: 'chart', action: 'build visual', triggers: ['chart.drafted', 'story.reviewed', 'deck.live'] },

  // Web (4)
  { id: 'html-css', name: 'HTML & CSS', category: 'Web', icon: 'form', action: 'style layout', triggers: ['grid.responsive', 'a11y.checked', 'site.deployed'] },
  { id: 'typescript', name: 'TypeScript', category: 'Web', icon: 'doc', action: 'type module', triggers: ['types.strict', 'build.green', 'pkg.published'] },
  { id: 'react-studio', name: 'React Studio', category: 'Web', icon: 'pulse', action: 'ship UI app', triggers: ['state.wired', 'tests.passed', 'demo.live'] },
  { id: 'fullstack-api', name: 'Fullstack API', category: 'Web', icon: 'card', action: 'expose endpoint', triggers: ['route.tested', 'auth.added', 'api.deployed'] },

  // Systems (4)
  { id: 'linux-shell', name: 'Linux Shell', category: 'Systems', icon: 'issue', action: 'automate task', triggers: ['script.created', 'cron.scheduled', 'ops.passed'] },
  { id: 'git-workflow', name: 'Git Workflow', category: 'Systems', icon: 'git', action: 'merge PR', triggers: ['branch.opened', 'review.approved', 'pr.merged'] },
  { id: 'docker-labs', name: 'Docker Labs', category: 'Systems', icon: 'invoice', action: 'build container', triggers: ['image.built', 'scan.passed', 'stack.up'] },
  { id: 'cloud-deploy', name: 'Cloud Deploy', category: 'Systems', icon: 'calendar', action: 'push live URL', triggers: ['env.configured', 'tls.verified', 'release.live'] },

  // Product (4)
  { id: 'ui-systems', name: 'UI Systems', category: 'Product', icon: 'pen', action: 'publish tokens', triggers: ['scale.defined', 'figma.synced', 'tokens.live'] },
  { id: 'rapid-proto', name: 'Rapid Proto', category: 'Product', icon: 'funnel', action: 'test concept', triggers: ['wire.sketched', 'users.tested', 'mvp.shipped'] },
  { id: 'tech-writing', name: 'Tech Writing', category: 'Product', icon: 'book', action: 'ship case study', triggers: ['outline.done', 'draft.reviewed', 'post.published'] },
  { id: 'pitch-craft', name: 'Pitch Craft', category: 'Product', icon: 'users', action: 'present demo', triggers: ['story.locked', 'demo.rehearsed', 'cohort.pitched'] },

  // Research (4)
  { id: 'paper-reading', name: 'Paper Reading', category: 'Research', icon: 'mail', action: 'post notes', triggers: ['paper.read', 'math.mapped', 'notes.shared'] },
  { id: 'eval-suites', name: 'Eval Suites', category: 'Research', icon: 'lifebuoy', action: 'run benchmark', triggers: ['dataset.pinned', 'eval.scored', 'drift.checked'] },
  { id: 'math-for-ml', name: 'Math for ML', category: 'Research', icon: 'hash', action: 'solve proof', triggers: ['vectors.passed', 'grad.verified', 'quiz.cleared'] },
  { id: 'open-source', name: 'Open Source', category: 'Research', icon: 'phone', action: 'land commit', triggers: ['issue.claimed', 'patch.tested', 'commit.merged'] }
];

export const HIWATA_MESSAGES = {
  copyDefault: 'Copy syllabus',
  copyDone: 'Copied',
  running: 'building…'
};
