import type { ConceptGuide } from './types';

export const RUNTIME_CONCEPTS: ConceptGuide[] = [
  {
    number: '01',
    slug: 'agent-swarms',
    title: 'Agent Swarms',
    shortTitle: 'Agent Swarms',
    kicker: 'FAN-OUT / FAN-IN',
    cluster: 'runtime',
    readTime: '10 min',
    tldr: 'An agent swarm runs specialized workers in parallel under a coordinator. Workers claim isolated tasks from a shared board, and an explicit merge or arbitration step settles conflicts before anything ships.',
    oneLiner: 'Split independent work across parallel workers, coordinate through a shared board, and arbitrate conflicts before merging.',
    humanAnalogy: {
      heading: 'A busy restaurant kitchen at dinner service',
      paragraphs: [
        'Picture a dinner rush where one chef tries to chop vegetables, sear steaks, plate desserts, and wash pans in sequence. Tables wait an hour and cold plates go out the door. A real kitchen solves this by splitting stations: grill, saute, garde-manger, and pastry work in parallel while the expediter reads tickets from a shared rail.',
        'The expediter is the key role everyone forgets when building multi-agent systems. If the grill station and the sauce station both decide what a dish needs without reading the same ticket, you get duplicate steaks and missing sides. An agent swarm works only when the ticket rail (the shared task board) is strict, each station owns a clean slice of work, and one arbiter inspects every plate before it leaves the pass.',
      ],
    },
    whyNow2027: [
      'Through 2025, most teams tried to stuff research, coding, review, and testing into one mega-prompt running in a single loop. As context windows filled with tool output, quality decayed and wall-clock latency stretched into tens of minutes. In 2026, parallel fan-out architectures replaced monolithic loops for broad code migrations, multi-source research, and parallel security triage.',
      'Anthropic reported in its multi-agent research writeup that an orchestrator-worker setup outperformed a single frontier agent on breadth-first research tasks by over 90 percent, while also burning roughly 15 times more tokens than plain chat. Heading into 2027, the engineering challenge is no longer spawning five workers; it is deciding when parallelism justifies the token multiplier and stopping workers from colliding on shared files or contradicting each other.',
    ],
    diagram: {
      figureNumber: 'FIG. 01',
      title: 'Coordinator, shared task board, and fan-out / fan-in arbitration',
      subtitle: 'Workers claim independent tasks with explicit ownership and return typed artifacts to a merge gate',
      stages: [
        {
          label: '1. Coordinator',
          layout: 'stack',
          nodes: [
            {
              tag: 'PLANNER',
              title: 'Coordinator splits work',
              detail: 'Decomposes goal into independent units with token budget and stop rules',
              tone: 'primary',
            },
          ],
        },
        {
          label: '2. Shared task board (contract)',
          layout: 'stack',
          nodes: [
            { tag: 'TASK 1 · DONE', title: 'Audit API routes', detail: 'owner: researcher · artifact: routes.json', tone: 'success' },
            { tag: 'TASK 2 · RUNNING', title: 'Patch auth handler', detail: 'owner: coder-1 · lease: 90s', tone: 'accent' },
            { tag: 'TASK 3 · RUNNING', title: 'Write contract tests', detail: 'owner: tester-1 · lease: 90s', tone: 'accent' },
            { tag: 'TASK 4 · FAILED', title: 'Migrate webhook worker', detail: 'retry 1/2 · queued for fallback', tone: 'danger' },
          ],
        },
        {
          label: '3. Parallel workers (fan-out)',
          layout: 'grid',
          nodes: [
            { tag: 'WORKER A', title: 'Researcher', detail: 'Read-only search and evidence index' },
            { tag: 'WORKER B', title: 'Coder', detail: 'Isolated branch or worktree edits' },
            { tag: 'WORKER C', title: 'Reviewer', detail: 'Diff inspection against spec' },
            { tag: 'WORKER D', title: 'Tester', detail: 'Executes suite in sandbox' },
          ],
        },
        {
          label: '4. Fan-in gate',
          layout: 'stack',
          nodes: [
            {
              tag: 'ARBITER',
              title: 'Merge and conflict arbitration',
              detail: 'Deduplicates findings, resolves conflicting diffs, verifies budget and acceptance checks',
              tone: 'primary',
            },
          ],
        },
      ],
      feedbackLoop: 'Conflicts or failed verification return a scoped rework ticket to the board rather than restarting the whole swarm.',
      metrics: [
        { label: 'Task independence', value: 'Required for fan-out', tone: 'accent' },
        { label: 'Token multiplier', value: '4x to 15x vs single chat', tone: 'warn' },
        { label: 'Conflict resolution', value: 'Explicit arbiter gate', tone: 'success' },
      ],
      caption: 'Workers claim tasks from one board, and arbitration settles conflicts before any result is merged.',
    },
    sections: [
      {
        id: 'decomposing-for-independence',
        heading: 'Fan out only truly independent work',
        paragraphs: [
          'Parallel agents multiply throughput only when subtasks do not depend on each other\'s intermediate guesses. Reviewing 12 independent pull requests, searching 6 distinct document corpora, or running 4 competing solution strategies across isolated git worktrees are clean fan-out candidates.',
          'Sequential software design where Step B depends on the database schema invented in Step A is a terrible fan-out candidate. If you fan out coupled work anyway, workers invent incompatible interfaces and your merge step spends more tokens untangling contradictions than a single agent would have spent doing the job cleanly.',
        ],
        bullets: [
          'Map the dependency DAG before spawning workers; run dependent edges sequentially and only fan out sibling leaves.',
          'Give each worker a distinct read/write scope (specific directories, branches, or namespaces) so file collisions become structurally impossible.',
          'Pass compressed handoff artifacts between stages instead of forwarding full conversation transcripts.',
        ],
      },
      {
        id: 'shared-board-as-contract',
        heading: 'Make the shared board an enforceable contract',
        paragraphs: [
          'Casual swarms coordinate by letting agents chat back and forth in free-form English. That looks impressive in a demo and collapses in production: two workers claim the same bug, a third re-edits a finished file, and nobody knows whether a silent worker crashed or is still thinking.',
          'Production swarms replace chat coordination with a typed task board backed by atomic leases. Every task carries an ID, an owner, a lease expiration timestamp, input pointers, a required output schema, and a hard token cap.',
        ],
        codeTitle: 'Task board lease schema (JSON)',
        code: `{
  "task_id": "migrate-billing-webhooks",
  "status": "running",
  "owner": "worker-coder-02",
  "lease_expires_at": "2026-12-27T09:15:00Z",
  "write_scope": ["src/billing/webhooks/**"],
  "max_tokens": 35000,
  "max_attempts": 2,
  "output_contract": {
    "artifact_path": "artifacts/webhook-diff.patch",
    "required_checks": ["npm run typecheck", "npm test billing"]
  }
}`,
      },
      {
        id: 'arbitration-and-budget-guards',
        heading: 'Design the fan-in arbiter and runaway kill switches',
        paragraphs: [
          'Fan-in is where swarms win or lose. A naive coordinator concatenates worker outputs and hopes they agree. A production arbiter deduplicates overlapping claims, verifies code patches against a real test runner, and uses a deterministic tie-breaker (test pass rate, type check, or schema validity) before asking a stronger model to settle remaining disagreements.',
          'Every swarm also needs three circuit breakers at the coordinator level: a per-worker wall-clock timeout (to stop stragglers from stalling the whole fan-in), a global token ceiling across all children, and a deduplication check so a retried task never triggers duplicate external writes.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Fan out only independent work',
        body: 'Split a task into pieces that do not need each other\'s intermediate outputs, or workers will block and contradict one another.',
      },
      {
        title: 'The shared board is the contract',
        body: 'Every task needs an atomic owner, a lease timeout, a write scope, and a required output schema so two workers never collide.',
      },
      {
        title: 'Plan for swarm failure modes',
        body: 'Stragglers, duplicate claims, conflicting answers, and runaway token spend require hard timeouts, deduplication, arbitration, and a global budget.',
      },
    ],
    failureModes: [
      {
        mode: 'Duplicate and colliding edits',
        symptom: 'Two coding workers modify the same utility file and overwrite each other\'s fixes during merge.',
        cause: 'Tasks were assigned by loose prompt text without exclusive file ownership or isolated git worktrees.',
        fix: 'Enforce disjoint write scopes on the task board and run each coding worker in its own git worktree or sandbox branch.',
      },
      {
        mode: 'The 15x token blowup',
        symptom: 'A routine triage workflow spends $8 of tokens per run because five workers re-read the entire repository.',
        cause: 'Workers lacked scoped context slices and the coordinator had no global token cap.',
        fix: 'Pre-index shared files once in the coordinator, route routine workers to smaller models, and enforce hard per-task and swarm-wide token ceilings.',
      },
      {
        mode: 'Straggler deadlock at fan-in',
        symptom: 'Four workers finish in 40 seconds while one stuck worker holds up the merge for 15 minutes.',
        cause: 'The fan-in barrier waits unconditionally for 100 percent of children without lease expirations.',
        fix: 'Attach a lease deadline to every task, cancel expired workers cleanly, and either retry on a fallback model or merge partial verified results with explicit gaps.',
      },
    ],
    checklist: [
      'Confirm the workload actually has parallelizable subproblems before replacing a single-agent loop.',
      'Back the shared task board with atomic claim/lease semantics and explicit write scopes.',
      'Set both per-worker and swarm-wide token, dollar, and wall-clock budgets.',
      'Use deterministic checks (tests, schemas, linters) inside the fan-in arbiter before relying on an LLM summary.',
      'Log every worker trace under one parent correlation ID so you can inspect cost and latency per subtask.',
    ],
    whenNotToUse: 'Skip swarms for tightly coupled sequential tasks, low-budget workflows where a single well-harnessed model already hits your accuracy target, or interactive chat where 300ms latency matters more than breadth.',
    executiveTakeaway: 'Swarms trade token cost for calendar time and recall breadth. Before funding a multi-agent rollout, require your engineering team to benchmark a single well-tuned agent first, then measure cost per solved task with and without fan-out. Uncapped swarms are one of the fastest ways to trigger a token-budget surprise in production.',
    primaryPaper: {
      citation: 'AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation, Wu et al. (2023)',
      url: 'https://arxiv.org/abs/2308.08155',
    },
    resources: [
      {
        title: 'How we built our multi-agent research system',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/how-we-built-our-multi-agent-research-system',
        note: 'Detailed account of orchestrator-worker scaling, token multipliers, and prompt/tool failure modes.',
      },
      {
        title: 'AutoGen: Multi-Agent Conversation Framework',
        source: 'Microsoft Research / arXiv',
        url: 'https://arxiv.org/abs/2308.08155',
        note: 'Foundational paper on programmable multi-agent conversation topologies and code execution.',
      },
      {
        title: 'Building effective agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/building-effective-agents',
        note: 'Clear taxonomy of workflows vs autonomous agents and when simpler patterns win.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Laya and RLCD: fast decisions for AI workflows',
        href: '/insights/laya-rlcd-system-one/',
        note: 'Use cheap, fast classifiers inside coordinators to route and filter work before spawning expensive LLM workers.',
      },
    ],
    relatedSlugs: ['cross-session-a2a-coordination', 'software-factories', 'model-and-token-routing'],
  },
  {
    number: '02',
    slug: 'persistent-agents',
    title: 'Persistent Agents',
    shortTitle: 'Persistent Agents',
    kicker: 'DURABLE STATE',
    cluster: 'runtime',
    readTime: '10 min',
    tldr: 'A persistent agent works across hours, days, or weeks without keeping a fragile process alive in memory. It stores durable state externally, wakes on schedules or events, and resumes cleanly from its last checkpoint after any crash.',
    oneLiner: 'Move state out of RAM into durable checkpoints so agents wake on triggers, sleep between steps, and survive crashes without re-running side effects.',
    humanAnalogy: {
      heading: 'A hospital ward shift chart, not one sleepless doctor',
      paragraphs: [
        'No hospital expects a single doctor to stay awake for 72 straight hours holding a patient\'s entire history in their head. Instead, doctors work bounded shifts and update one durable chart: vitals, medications already given, pending lab results, and the exact conditions that should wake the on-call nurse.',
        'If a power outage resets a terminal or a new specialist rotates in, nobody injects the same antibiotic twice because the chart records both intent and completed action. A persistent agent applies the same discipline to software: short, clean execution wakes backed by an external durable state store.',
      ],
    },
    whyNow2027: [
      'Real business work rarely finishes in a 15-second HTTP request. Vendor onboarding, incident remediation, invoice reconciliation, and overnight codebase migrations wait on webhooks, CI builds, human approvals, and external rate limits. Naive while-true Python loops die whenever a container restarts, an API returns 503, or a context window overflows.',
      'In late 2025 and 2026, durable execution engines like Temporal and checkpointed graph runtimes like LangGraph became standard infrastructure for production agents. At the same time, Anthropic\'s long-running harness guidance showed how pairing structured state files (like feature-list JSON and git commits) with fresh wake sessions prevents context rot over multi-day builds.',
    ],
    diagram: {
      figureNumber: 'FIG. 02',
      title: 'Event-driven wakes, durable checkpoints, and crash recovery',
      subtitle: 'Short stateless runs read and commit to an external state store instead of holding one fragile loop in memory',
      stages: [
        {
          label: '1. Wake triggers',
          layout: 'stack',
          nodes: [
            { tag: 'CRON', title: 'Scheduled wake', detail: 'Every 15m or nightly reconciliation' },
            { tag: 'ROUTINE', title: 'Queued routine', detail: 'Next pending item from work backlog' },
            { tag: 'EVENT', title: 'External webhook', detail: 'PR merged, CI failed, email arrived', tone: 'accent' },
          ],
        },
        {
          label: '2. Ephemeral execution shifts',
          layout: 'row',
          nodes: [
            { tag: 'RUN 1', title: 'Plan + call API', detail: 'Writes checkpoint #1 -> sleeps', tone: 'primary' },
            { tag: 'RUN 2 · CRASH', title: 'Process killed mid-step', detail: 'Resumes from checkpoint #1 safely', tone: 'danger' },
            { tag: 'RUN 3', title: 'Verify + complete', detail: 'Idempotent replay -> checkpoint #2', tone: 'success' },
          ],
        },
        {
          label: '3. External durable store',
          layout: 'stack',
          nodes: [
            {
              tag: 'DURABLE STATE',
              title: 'Plan, progress, pending work, handoffs, idempotency keys',
              detail: 'Stored in Postgres / Temporal / Git outside the worker process',
              tone: 'accent',
            },
          ],
        },
      ],
      feedbackLoop: 'On crash or container eviction, the scheduler replays from the last committed checkpoint while idempotency keys block duplicate payments or emails.',
      metrics: [
        { label: 'Process lifetime', value: 'Short wakes, zero idle RAM', tone: 'accent' },
        { label: 'Crash recovery', value: 'Replay from last checkpoint', tone: 'success' },
        { label: 'Side-effect safety', value: 'Idempotency key required', tone: 'warn' },
      ],
      caption: 'The agent sleeps between wakes, writes checkpoints to durable state, and resumes cleanly after a crash.',
    },
    sections: [
      {
        id: 'state-outside-process',
        heading: 'State lives outside the process, never in RAM',
        paragraphs: [
          'The first rule of durable agents is that a worker container is disposable at any millisecond. Your plan, completed steps, tool results, open approvals, and artifact references must live in an external transactional store (Postgres, SQLite on persistent volume, Temporal event history, or a git repository).',
          'Separating state from execution also solves context rot. Instead of dragging 180,000 tokens of stale history across three days, each wake loads a crisp state snapshot plus only the artifacts required for the next step.',
        ],
      },
      {
        id: 'wakes-replace-loops',
        heading: 'Replace infinite loops with event-driven wakes',
        paragraphs: [
          'Holding an open process while waiting two hours for a human to click Approve wastes memory, risks silent socket drops, and complicates deployments. Instead, the agent writes its waiting state ("awaiting approval on PR #412"), emits a notification, and exits completely.',
          'When a cron schedule fires, a CI webhook arrives, or a human submits approval, the orchestrator wakes a fresh worker. That worker reads the persisted state, performs one bounded step, checkpoints the result, and goes back to sleep.',
        ],
        codeTitle: 'Durable checkpoint record with idempotency ledger (JSON)',
        code: `{
  "workflow_id": "refund-case-88412",
  "checkpoint_seq": 4,
  "status": "waiting_for_event",
  "waiting_on": "stripe.refund.settled",
  "next_wake_timeout": "2026-12-28T09:00:00Z",
  "completed_side_effects": [
    {
      "step": "issue_refund",
      "idempotency_key": "refund-case-88412:step-3:v1",
      "external_ref": "re_3Q9xK2L",
      "committed_at": "2026-12-27T08:41:12Z"
    }
  ],
  "pending_goal": "Send final confirmation email once Stripe webhook confirms settlement"
}`,
      },
      {
        id: 'idempotent-side-effects',
        heading: 'Make every external side effect safe to replay',
        paragraphs: [
          'Checkpointing before a tool call prevents lost intent, and checkpointing after records completion. The danger zone sits in between: what if the worker sends an invoice or charges a card, and crashes 50 milliseconds before writing the post-step checkpoint?',
          'Without idempotency keys, recovery replays the step and charges the customer twice. Every write tool exposed to a persistent agent must accept a deterministic idempotency key derived from (workflow_id, step_id, attempt_version) and check an internal ledger or provider-side deduplication header before mutating external state.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'State lives outside the process',
        body: 'Persist plans, progress, artifacts, and pending wakes in a durable database or workflow engine so a restart never erases work.',
      },
      {
        title: 'Wakes replace one long loop',
        body: 'Let cron schedules, routines, and event webhooks trigger short, bounded runs that read state, act once, and checkpoint again.',
      },
      {
        title: 'Make every step safe to retry',
        body: 'Checkpoint before and after side effects and attach deterministic idempotency keys so crash replay never pays, deletes, or emails twice.',
      },
    ],
    failureModes: [
      {
        mode: 'Double side effects on crash replay',
        symptom: 'Customers receive two refund emails or duplicate Jira tickets after a worker pod restarts.',
        cause: 'The agent crashed between calling an external API and persisting the completion checkpoint, and the tool lacked an idempotency key.',
        fix: 'Require deterministic idempotency keys on every mutating tool call and persist an outbox record before calling external services.',
      },
      {
        mode: 'Zombie waiting workflows',
        symptom: 'Hundreds of workflows stay stuck in waiting_for_approval forever when a webhook is missed.',
        cause: 'Wakes depend only on external webhooks with no dead-man timer or reconciliation sweep.',
        fix: 'Pair every event wait with a scheduled timeout wake that polls external state or escalates to a human owner.',
      },
      {
        mode: 'Schema drift across multi-day runs',
        symptom: 'A deployment updates agent code while 40 persistent workflows are mid-flight, causing deserialization crashes on wake.',
        cause: 'Checkpoint records are unversioned and tightly coupled to in-memory code objects.',
        fix: 'Version every persisted state schema (schema_version) and support backward-compatible readers or workflow versioning (as in Temporal).',
      },
    ],
    checklist: [
      'Kill the worker process mid-run during staging tests and verify the workflow resumes cleanly with zero duplicate side effects.',
      'Ensure every mutating tool (email, payment, PR merge, database write) enforces an idempotency key.',
      'Attach explicit timeout wakes and escalation paths to every human-in-the-loop pause.',
      'Version checkpoint schemas so rolling deploys do not break sleeping agents.',
      'Keep each wake bounded by step count and token budget so one wake cannot turn into a runaway loop.',
    ],
    whenNotToUse: 'Skip durable execution engines for stateless single-turn endpoints (classification, search, quick drafting) that complete in under 10 seconds and have no external side effects; a simple HTTP call with standard retries is faster and cheaper.',
    executiveTakeaway: 'Persistence is what turns an impressive chatbot into an operational teammate that can manage multi-day business processes. It is also where financial and reputational liability live: insist on idempotency guarantees and audit logs before allowing any long-running agent to touch billing, CRM, or customer communications.',
    primaryPaper: {
      citation: 'Generative Agents: Interactive Simulacra of Human Behavior, Park et al. (2023)',
      url: 'https://arxiv.org/abs/2304.03442',
    },
    resources: [
      {
        title: 'Durable Execution Concepts',
        source: 'Temporal Docs',
        url: 'https://docs.temporal.io/',
        note: 'Industry-standard blueprint for event-sourced workflow replay, timers, and crash-safe execution.',
      },
      {
        title: 'Persistence and Checkpointing',
        source: 'LangGraph Docs',
        url: 'https://langchain-ai.github.io/langgraph/',
        note: 'Practical state checkpointing, thread replay, and human-in-the-loop interrupts for agent graphs.',
      },
      {
        title: 'Effective harnesses for long-running agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents',
        note: 'Two-phase initializer and session-handoff pattern for agents working across multiple context windows.',
      },
    ],
    latentsigLinks: [
      {
        title: 'How to evaluate multilingual voice agents',
        href: '/insights/multilingual-voice-agent-evals/',
        note: 'How stateful call workflows preserve context and avoid double-booking across noisy real-time turns.',
      },
    ],
    relatedSlugs: ['cross-session-a2a-coordination', 'long-horizon-reliability', 'harness-engineering'],
  },
  {
    number: '05',
    slug: 'computer-use-agents',
    title: 'Computer Use Agents (CUA)',
    shortTitle: 'Computer Use Agents',
    kicker: 'GUI VISION-ACTION',
    cluster: 'runtime',
    readTime: '10 min',
    tldr: 'A computer use agent operates software through the same screen, mouse, and keyboard a person uses. It reads pixels and accessibility trees, grounds intent into coordinates, executes an action, and verifies the resulting screen before moving on.',
    oneLiner: 'Operate legacy GUIs and browsers through a vision-action-verify loop when clean APIs do not exist.',
    humanAnalogy: {
      heading: 'Guiding a colleague over a screen-share call',
      paragraphs: [
        'Imagine talking a coworker through an old ERP web portal over Zoom where you cannot touch the mouse yourself. You look at their screen, say "click the blue Export CSV button just below the date filter", wait for the page to refresh, and check whether a download bar actually appeared before giving the next instruction.',
        'If a cookie banner pops up or the layout shifts by 60 pixels on a smaller monitor, blind instructions click the wrong button. Computer use agents face that exact challenge on every turn: seeing accurately, grounding clicks to real UI elements, and noticing immediately when a click did not do what they expected.',
      ],
    },
    whyNow2027: [
      'Most enterprise value still sits behind legacy software with no modern API: insurance portals, hospital EHRs, ERP dashboards, customs forms, and desktop accounting tools. Computer use agents bridge that last mile without waiting two years for an IT integration project.',
      'Benchmarks in 2026 tell a clear story of both progress and fragility. While specialized systems crossed 90 percent on original OSWorld-Verified tasks (above the ~72.4 percent human baseline on narrow tasks), OSWorld 2.0 introduced harder multi-application desktop flows where leading frontier rollouts still drop into the 72 to 82 percent range. Grounding accuracy and stuck-state recovery, not raw chat intelligence, decide whether a CUA survives real production.',
    ],
    diagram: {
      figureNumber: 'FIG. 05',
      title: 'The GUI vision-action-verify loop',
      subtitle: 'Read pixels plus accessibility tree, ground target coordinates, execute input, and confirm state change',
      stages: [
        {
          label: '1. Observe UI state',
          layout: 'row',
          nodes: [
            { tag: 'CAPTURE', title: 'Screenshot + DOM / UI tree', detail: 'Viewport pixels plus semantic roles and bounding boxes', tone: 'accent' },
            { tag: 'PERCEIVE', title: 'Vision-action model', detail: 'Maps goal ("click submit") to target element and grounded (x, y)', tone: 'primary' },
          ],
        },
        {
          label: '2. Execute inside runtime',
          layout: 'row',
          nodes: [
            { tag: 'ACT', title: 'Click, type, scroll, hotkeys', detail: 'Dispatched into headless browser or isolated desktop VM' },
            { tag: 'VERIFY', title: 'Check post-action screen', detail: 'Compare URL, DOM delta, or screenshot hash; detect stuck loop', tone: 'success' },
          ],
        },
      ],
      feedbackLoop: 'If the screen did not change after 2 tries (modal popup, stale coordinates, disabled button), trigger recovery: dismiss overlay, re-scroll, or escalate.',
      metrics: [
        { label: 'OSWorld 2.0 frontier', value: '72% to 82% multi-app', tone: 'warn' },
        { label: 'Preferred runtime', value: 'Headless browser + sandbox VM', tone: 'accent' },
        { label: 'Highest-ROI fix', value: 'DOM/a11y tree + pixel fusion', tone: 'success' },
      ],
      caption: 'The agent reads the screen, grounds a target coordinate, acts, and verifies the new screen before continuing.',
    },
    sections: [
      {
        id: 'grounding-intent-to-coordinates',
        heading: 'Grounding turns vague intent into exact pixels',
        paragraphs: [
          'The hardest step in CUA is visual grounding: translating "open the Q4 tax filter" into exact (x, y) coordinates at the current resolution and DPI scaling. A 15-pixel miss can click "Delete" instead of "Download".',
          'Strong production systems rarely rely on raw screenshots alone. Whenever an accessibility tree or browser DOM is available (via Playwright or OS accessibility APIs), they fuse labeled bounding boxes with the screenshot so the model selects a verified element handle first and falls back to raw pixel coordinates only for canvas apps or legacy remote desktops.',
        ],
      },
      {
        id: 'headless-browser-and-isolation',
        heading: 'Run inside headless browsers and sandboxed desktops',
        paragraphs: [
          'Running a CUA on an employee\'s live laptop is an operational hazard: stray keystrokes, accidental window focus changes, and exposed session cookies create immediate security risk. Headless browser runtimes (Playwright, Browserbase) or isolated microVM desktops give you deterministic viewport sizes, clean accessibility trees, video traces, and strict network allowlists.',
          'Always prefer an API or MCP tool over GUI clicking whenever one exists. Use hybrid execution: handle structured reads and writes via APIs, and reserve CUA strictly for the legacy UI steps that have no programmatic alternative.',
        ],
        codeTitle: 'Verified GUI action step contract (TypeScript)',
        code: `interface CuaStepResult {
  action: { type: 'click' | 'type' | 'key' | 'scroll'; x?: number; y?: number; text?: string };
  pre_state: { url: string; dom_hash: string; screenshot_id: string };
  post_state: { url: string; dom_hash: string; screenshot_id: string };
  state_changed: boolean;
  requires_confirmation: boolean; // true for submit, transfer, delete, publish
}`,
      },
      {
        id: 'recovery-and-prompt-injection',
        heading: 'Recovery loops and indirect prompt injection defense',
        paragraphs: [
          'Single clicks look easy; 20-step workflows fail on popups, session timeouts, lazy-loaded spinners, and CAPTCHAs. Build explicit post-action verification: if two consecutive actions leave the DOM hash and screenshot unchanged, stop clicking blindly and run a recovery branch (dismiss modal, wait for network idle, or hand off to a human).',
          'GUI agents also face acute indirect prompt injection: a hostile web page or incoming email rendered on screen can contain hidden text instructing the agent to exfiltrate credentials. Enforce domain allowlists, read-only sessions where possible, and mandatory human approval before any irreversible click.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Grounding turns intent into coordinates',
        body: 'Combine screenshots with accessibility trees or DOM element IDs whenever possible; small coordinate misses break whole workflows.',
      },
      {
        title: 'Headless browsers and sandboxes are the runtime',
        body: 'Isolate browser and desktop sessions with fixed viewports, network allowlists, and full video trace recording.',
      },
      {
        title: 'Recovery loops matter more than one click',
        body: 'Verify the screen after every action, detect unchanged states quickly, and pause for human handoff on auth walls or irreversible submits.',
      },
    ],
    failureModes: [
      {
        mode: 'Coordinate drift across resolutions',
        symptom: 'Clicks hit empty whitespace or adjacent buttons when deployed from local dev to cloud containers.',
        cause: 'Model coordinates were calibrated at 2x Retina DPI locally while the cloud container runs 1x 1280x720.',
        fix: 'Lock a fixed logical viewport size, normalize coordinates to a 0 to 1000 grid, and prefer DOM/accessibility selectors over raw pixels.',
      },
      {
        mode: 'Infinite click-loop on silent overlays',
        symptom: 'The agent clicks the same Submit button 18 times while a toast error or cookie modal blocks interaction.',
        cause: 'The harness never checks whether the DOM or visual state actually changed between turns.',
        fix: 'Compute a pre/post state diff on every turn and abort or switch to modal-dismissal recovery after two no-op actions.',
      },
      {
        mode: 'Indirect prompt injection from untrusted pages',
        symptom: 'An agent summarizing an external vendor page follows hidden instructions embedded in the page text to open an internal tab.',
        cause: 'Untrusted web content shares the same browser profile and privilege level as internal enterprise apps.',
        fix: 'Isolate each task in a fresh ephemeral browser profile with strict domain allowlists and human confirmation on state-changing clicks.',
      },
    ],
    checklist: [
      'Confirm no official API, CLI, or MCP connector exists before choosing GUI automation.',
      'Use fixed viewport dimensions and pair accessibility trees with visual screenshots.',
      'Record full step-by-step screenshots and DOM diffs for every production run so failures are debuggable.',
      'Gate irreversible clicks (payments, deletions, external sends) behind deterministic human confirmation.',
      'Never attempt to bypass CAPTCHAs or bot-protection walls; route those steps cleanly to a human operator.',
    ],
    whenNotToUse: 'Never use a CUA when a stable REST API, GraphQL endpoint, SQL query, or CLI exists. APIs are 50x faster, 100x cheaper, and orders of magnitude more reliable than pixel clicking.',
    executiveTakeaway: 'Computer use agents enable automation across legacy portals that traditional RPA scripts constantly broke on. Treat them like privileged contractors: isolate their desktop environment, record every screen action for audit compliance, and deploy them only where API integration is genuinely blocked.',
    primaryPaper: {
      citation: 'OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments, Xie et al. (2024)',
      url: 'https://arxiv.org/abs/2404.07972',
    },
    resources: [
      {
        title: 'Computer use documentation',
        source: 'Anthropic Docs',
        url: 'https://docs.anthropic.com/en/docs/agents-and-tools/computer-use',
        note: 'Official reference loop, safety controls, and container isolation guidance for GUI agents.',
      },
      {
        title: 'OSWorld: Real Computer Environments Benchmark',
        source: 'HKU / arXiv',
        url: 'https://arxiv.org/abs/2404.07972',
        note: 'Benchmark covering real Ubuntu, Windows, and macOS multi-application desktop workflows.',
      },
      {
        title: 'WebArena: A Realistic Web Environment',
        source: 'CMU / arXiv',
        url: 'https://arxiv.org/abs/2307.13854',
        note: 'Self-hosted web environments for reproducible browser-agent testing.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Benchmarking 5 speech-to-text models for English and Kannada voice agents',
        href: '/insights/english-kannada-stt-benchmark/',
        note: 'Similar real-world multimodal grounding trade-offs where accuracy, latency, and cost interact directly.',
      },
    ],
    relatedSlugs: ['agent-sandboxes', 'harness-engineering', 'agent-evals-trajectory-grading'],
  },
  {
    number: '06',
    slug: 'cross-session-a2a-coordination',
    title: 'Cross-Session & A2A Coordination',
    shortTitle: 'Cross-Session & A2A',
    kicker: 'A2A MESSAGING',
    cluster: 'runtime',
    readTime: '10 min',
    tldr: 'Real engineering and enterprise work spans separate sessions, machines, and vendor boundaries. Cross-session handoffs persist state onto shared boards, while the Agent2Agent (A2A) protocol lets independent agents discover and delegate tasks remotely without exposing their internals.',
    oneLiner: 'Hand off work cleanly across sessions, devices, and vendors using durable task boards and the open Agent2Agent (A2A) protocol.',
    humanAnalogy: {
      heading: 'A supply-chain shipping manifest between two companies',
      paragraphs: [
        'When a manufacturer in Bengaluru ships components to an assembly plant in Munich, the two companies do not share internal factory cameras or employee notebooks. They exchange a standardized bill of lading, track container status asynchronously, and verify signed delivery receipts at the dock.',
        'Within one team, engineers hand off across laptops and cloud runners via a shared ticket board and git commits. Across teams or external vendors, agents need that same shipping-manifest standard: a way to advertise capabilities, accept a remote job, stream status updates, and return verified artifacts without leaking proprietary prompts or internal memory.',
      ],
    },
    whyNow2027: [
      'Early multi-agent frameworks assumed every agent lived inside one Python process written by the same team. That breaks immediately in real organizations where HR runs on one vendor stack, finance on another, and engineering agents run across local developer laptops and cloud CI.',
      'Between April 2025 and 2026, Google\'s Agent2Agent (A2A) protocol moved to Linux Foundation governance under the Agentic AI Foundation, reached v1.0, and gathered over 150 supporting organizations. By late 2026, the clean architectural split settled across the industry: MCP connects a single agent to its own tools and data, while A2A connects independent agents across organizational and cloud boundaries.',
    ],
    diagram: {
      figureNumber: 'FIG. 06',
      title: 'Cross-session handoff board paired with A2A remote delegation',
      subtitle: 'Sessions pass durable artifacts across time and devices while A2A bridges opaque external agents',
      stages: [
        {
          label: 'Session A (local laptop)',
          layout: 'stack',
          nodes: [
            { tag: 'PLANNER', title: 'Agent A scopes migration', detail: 'Generates schema diff + handoff note', tone: 'primary' },
            { tag: 'POST', title: 'Writes durable handoff', detail: 'Goal, verified state, artifact URI, open risks' },
          ],
        },
        {
          label: 'Shared task board (memory)',
          layout: 'stack',
          nodes: [
            { tag: 'HANDOFF · DONE', title: 'schema_v2.sql verified', detail: 'from: agent-a · sha256 verified', tone: 'success' },
            { tag: 'CLAIMED · B', title: 'Migrate billing endpoints', detail: 'owner: cloud-agent-b · async', tone: 'accent' },
            { tag: 'OPEN', title: 'Run regression suite', detail: 'depends_on: billing endpoints' },
          ],
        },
        {
          label: 'Session B (cloud / remote vendor)',
          layout: 'stack',
          nodes: [
            { tag: 'A2A TRIGGER', title: 'Agent B wakes via A2A', detail: 'Discovers signed Agent Card · JSON-RPC / gRPC + SSE', tone: 'primary' },
            { tag: 'REPLY', title: 'Streams task status + artifact', detail: 'Internal prompts and tools stay opaque' },
          ],
        },
      ],
      feedbackLoop: 'A2A asynchronous messages wake remote agents across clouds without sharing raw transcripts, credentials, or internal context windows.',
      metrics: [
        { label: 'MCP layer', value: 'Agent <-> Tools & Data', tone: 'accent' },
        { label: 'A2A layer', value: 'Agent <-> Agent (v1.0 LF)', tone: 'success' },
        { label: 'Privacy model', value: 'Opaque black-box boundary', tone: 'default' },
      ],
      caption: 'Sessions hand off through durable boards and A2A messages across devices, time zones, and company boundaries.',
    },
    sections: [
      {
        id: 'handoffs-survive-restarts',
        heading: 'Write handoff notes that assume total amnesia',
        paragraphs: [
          'When Session A ends on a laptop and Session B wakes in the cloud four hours later, Session B knows nothing that was not written down. Do not dump a raw 90-turn transcript into Session B; write a structured handoff packet containing the original goal, exact files or artifacts already produced, verified facts vs open hypotheses, and the single next action.',
          'Pairing handoff notes with content-addressed artifacts (git commit SHAs, S3 URIs, or signed diff patches) ensures the next agent verifies ground truth rather than trusting a stale summary.',
        ],
      },
      {
        id: 'mcp-vs-a2a',
        heading: 'Use MCP for tools, A2A for delegation across boundaries',
        paragraphs: [
          'A frequent architecture mistake in 2026 was treating MCP and A2A as rival standards. They sit at different layers. Model Context Protocol (MCP) is the vertical plug connecting an agent to its own databases, repos, and SaaS APIs. Agent2Agent (A2A) is the horizontal wire connecting two autonomous agents that each have their own private prompts, memory, and MCP tools.',
          'Under A2A, each remote agent publishes a signed Agent Card declaring its identity, supported skills, authentication scheme, and streaming endpoints (JSON-RPC 2.0, REST, or gRPC with Server-Sent Events). Calling agents delegate a typed task object and subscribe to lifecycle transitions (submitted, working, input-required, completed, failed).',
        ],
        codeTitle: 'Minimal A2A Agent Card + task delegation envelope (JSON)',
        code: `{
  "agent_card": {
    "name": "security-compliance-reviewer",
    "version": "1.2.0",
    "endpoint": "https://sec-agent.internal/a2a",
    "auth": { "scheme": "oauth2_mtls", "scopes": ["audit:read"] },
    "skills": [{ "id": "soc2-diff-audit", "streaming": true }]
  },
  "task_request": {
    "task_id": "a2a-99214",
    "skill_id": "soc2-diff-audit",
    "artifacts": [{ "uri": "git://repo/commit/83972e4", "media_type": "text/x-diff" }],
    "callback_mode": "sse_async"
  }
}`,
      },
      {
        id: 'trust-and-identity-boundaries',
        heading: 'Enforce zero-trust identity at every A2A hop',
        paragraphs: [
          'Cross-agent messaging introduces a classic distributed-systems threat: the confused deputy problem. If Agent A delegates to Agent B on behalf of User X, Agent B must never execute with broad service-account rights that exceed User X\'s permissions.',
          'Sign Agent Cards, propagate scoped short-lived tokens (OAuth token exchange / mTLS), and log the full delegation chain (human_actor -> agent_a -> agent_b) so security teams can trace every remote action back to an accountable owner.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Handoffs must survive a restart',
        body: 'Persist the goal, verified progress, artifact hashes, and next step to a durable board before any session closes.',
      },
      {
        title: 'The board is shared memory between sessions',
        body: 'Keep task status, owners, and artifact links on one board so a fresh agent knows immediately what is done and what is blocked.',
      },
      {
        title: 'A2A messages are scoped remote triggers',
        body: 'Treat remote agents as opaque black boxes behind signed Agent Cards, scoped credentials, and asynchronous task lifecycles.',
      },
    ],
    failureModes: [
      {
        mode: 'Telephone-game context loss across handoffs',
        symptom: 'By the third session handoff, the agent forgets a critical security constraint mentioned in Session 1.',
        cause: 'Each session re-summarizes the previous summary instead of preserving an immutable constraints block.',
        fix: 'Keep an append-only constraints field verbatim on the task record and link directly to source specs rather than re-summarizing them.',
      },
      {
        mode: 'Confused deputy privilege escalation',
        symptom: 'A low-privilege support agent triggers a finance agent via A2A that runs with admin write permissions.',
        cause: 'The remote agent authenticates the caller with a static shared API key instead of propagating scoped user claims.',
        fix: 'Use per-task scoped OAuth tokens or mTLS claims that intersect the originating user\'s permissions with the remote agent\'s least-privilege role.',
      },
      {
        mode: 'Synchronous RPC timeouts on long remote tasks',
        symptom: 'Agent A drops the connection after 60 seconds while Agent B keeps working and silently completes an untracked action.',
        cause: 'Long-horizon delegation was wired over blocking HTTP calls instead of async task IDs and status polling/SSE.',
        fix: 'Use A2A async task lifecycles with durable task IDs, webhook/SSE updates, and idempotent status checks.',
      },
    ],
    checklist: [
      'Separate internal tool access (MCP) from cross-boundary agent delegation (A2A).',
      'Standardize a structured handoff schema with immutable constraints and artifact URIs.',
      'Sign Agent Cards and verify caller identity with short-lived scoped tokens on every remote hop.',
      'Handle A2A `input-required` and async timeout states gracefully instead of blocking HTTP threads.',
      'Propagate distributed trace IDs (OpenTelemetry) across every session and A2A boundary.',
    ],
    whenNotToUse: 'Do not introduce A2A networking overhead between two helper prompts inside the same codebase owned by the same team. In-process function calls or a shared local board are far simpler until you cross team, cloud, or vendor boundaries.',
    executiveTakeaway: 'A2A plus MCP is how enterprises avoid getting trapped inside a single AI vendor\'s walled garden. Insist that every internal and third-party agent platform you buy supports open MCP tool connections, A2A task delegation, and auditable non-human identity propagation.',
    primaryPaper: {
      citation: 'AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation, Wu et al. (2023)',
      url: 'https://arxiv.org/abs/2308.08155',
    },
    resources: [
      {
        title: 'Agent2Agent (A2A) Protocol Specification',
        source: 'Linux Foundation / A2A Project',
        url: 'https://a2a-protocol.org/',
        note: 'Official open specification for Agent Cards, JSON-RPC/gRPC transports, and async task lifecycles.',
      },
      {
        title: 'How we built our multi-agent research system',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/how-we-built-our-multi-agent-research-system',
        note: 'Real-world lessons on passing clean artifacts and avoiding context explosion between agents.',
      },
      {
        title: 'OpenTelemetry GenAI Semantic Conventions',
        source: 'OpenTelemetry',
        url: 'https://opentelemetry.io/docs/specs/semconv/gen-ai/',
        note: 'Standard trace propagation across multi-agent and cross-session boundaries.',
      },
    ],
    latentsigLinks: [
      {
        title: '2027 Executive & Architecture Advisory Playbook',
        href: '/insights/ai-engineering-2026-2027/executive-advisory/',
        note: 'How CISOs and CTOs govern non-human agent identities and vendor boundaries across the enterprise.',
      },
    ],
    relatedSlugs: ['agent-swarms', 'persistent-agents', 'agent-sandboxes'],
  },
  {
    number: '07',
    slug: 'agent-sandboxes',
    title: 'Agent Sandboxes',
    shortTitle: 'Agent Sandboxes',
    kicker: 'MICROVM ISOLATION',
    cluster: 'runtime',
    readTime: '9 min',
    tldr: 'An agent sandbox is a throwaway isolated machine where model-generated code and tool calls execute safely. Hardware-isolated microVMs and ephemeral snapshots keep untrusted code away from host files, credentials, and unrestricted networks.',
    oneLiner: 'Execute every agent command inside a throwaway microVM with isolated filesystems, egress allowlists, and instant snapshot rollback.',
    humanAnalogy: {
      heading: 'A bomb-disposal glovebox, not your kitchen table',
      paragraphs: [
        'Chemists do not mix reactive compounds on the same desk where they keep their wallet and house keys. They work inside a sealed fume hood with reinforced gloves, a filtered exhaust line, and a tray they can dump and replace in seconds if a reaction boils over.',
        'Giving an autonomous coding agent raw shell access on a developer laptop or production server is mixing chemicals on your kitchen table. Even an honest agent makes mistakes (`rm -rf`, leaking `.env` into a log, running a malicious npm postinstall script). A microVM sandbox is the glovebox: fast to spin up, sealed from the host, and disposable when a run goes sideways.',
      ],
    },
    whyNow2027: [
      'As coding and operations agents shifted from suggesting snippets to running terminal commands autonomously in 2026, container escape and credential-exfiltration incidents stopped being theoretical. Prompt injection embedded inside a GitHub issue, dependency README, or web page can trick an agent into reading `~/.aws/credentials` or curling secrets to an external host.',
      'Plain Docker containers share the host Linux kernel, which is too thin a wall for untrusted AI-generated code. Hardware-virtualized microVMs (Firecracker, Cloud Hypervisor) and application-kernel sandboxes (gVisor) exposed through developer platforms like E2B and Modal made sub-second isolated sandboxes with copy-on-write snapshot rollback the baseline security layer for 2027.',
    ],
    diagram: {
      figureNumber: 'FIG. 07',
      title: 'Ephemeral microVM sandbox with egress allowlist and snapshot rollback',
      subtitle: 'Hardware virtualization separates agent execution from host secrets, processes, and open internet access',
      stages: [
        {
          label: '1. Agent proposes',
          layout: 'stack',
          nodes: [
            { tag: 'UNTRUSTED INPUT', title: 'Generated code + shell commands', detail: 'Treat all model output as untrusted code', tone: 'primary' },
          ],
        },
        {
          label: '2. Ephemeral microVM (Firecracker / E2B / Modal / gVisor)',
          layout: 'grid',
          nodes: [
            { tag: 'KERNEL BOUNDARY', title: 'Dedicated guest kernel', detail: 'Zero host processes or host socket mounts', tone: 'accent' },
            { tag: 'FILESYSTEM', title: 'Isolated copy-on-write repo', detail: 'Only task workspace mounted; zero host ~/.ssh or .env' },
            { tag: 'NETWORK', title: 'Strict egress allowlist', detail: 'Default-deny outbound traffic; proxy injects scoped tokens', tone: 'warn' },
            { tag: 'SECRETS', title: 'No raw secrets in env', detail: 'Brokered API proxy keeps long-lived keys outside the VM', tone: 'success' },
          ],
        },
        {
          label: '3. Snapshot lifecycle',
          layout: 'row',
          nodes: [
            { tag: 'BASE SNAPSHOT', title: 'Clean warm image', detail: 'Boots in <250ms with deps preinstalled', tone: 'success' },
            { tag: 'DIRTY RUN', title: 'Tests fail or state breaks', detail: 'Discard VM immediately', tone: 'danger' },
            { tag: 'ROLLBACK', title: 'Restore clean snapshot', detail: 'Retry cleanly without debugging a corrupted box', tone: 'accent' },
          ],
        },
      ],
      feedbackLoop: 'Never debug a dirty sandbox: restore a known-clean snapshot in milliseconds and replay with the updated patch.',
      metrics: [
        { label: 'Isolation tier', value: 'Hardware microVM / gVisor', tone: 'success' },
        { label: 'Cold-to-warm boot', value: '125ms to 500ms snapshot', tone: 'accent' },
        { label: 'Default egress', value: 'Deny all except allowlist', tone: 'warn' },
      ],
      caption: 'Untrusted code runs in a throwaway isolated machine, and a bad run rolls back to a clean snapshot.',
    },
    sections: [
      {
        id: 'hardware-boundary-vs-containers',
        heading: 'Why microVMs beat plain Docker for untrusted agent code',
        paragraphs: [
          'Standard Docker containers isolate namespaces and cgroups, but every container still makes syscalls directly against the shared host Linux kernel. That is acceptable for trusted first-party microservices; it is weak defense-in-depth when an autonomous model is installing arbitrary packages and executing generated binaries.',
          'Firecracker microVMs run each sandbox inside its own lightweight KVM guest kernel with a tiny virtual device surface, booting in roughly 125 milliseconds from a memory snapshot. Where KVM nested virtualization is unavailable, gVisor intercepts syscalls in a user-space application kernel to shrink the host attack surface dramatically.',
        ],
      },
      {
        id: 'brokered-secrets-and-egress',
        heading: 'Keep raw credentials out of the sandbox completely',
        paragraphs: [
          'Putting `OPENAI_API_KEY` or `GITHUB_TOKEN` inside the sandbox environment defeats half the purpose of sandboxing: one prompt-injected `env | curl ...` exfiltrates the key. Instead, place a tiny outbound HTTP proxy on the host side of the VM.',
          'The sandbox sends requests to the proxy without ever holding raw tokens. The proxy checks the destination domain against a strict allowlist (for example, `registry.npmjs.org` and `api.github.com/repos/org/repo`), injects a short-lived scoped credential on the wire, and logs every byte leaving the box.',
        ],
        codeTitle: 'Sandbox policy manifest (YAML)',
        code: `sandbox:
  runtime: firecracker-microvm
  snapshot: repo-node22-warm-v4
  limits:
    vcpu: 2
    memory_mb: 2048
    wall_timeout_sec: 180
    disk_quota_mb: 4096
  network:
    default_policy: deny
    egress_allowlist:
      - pypi.org
      - registry.npmjs.org
  credentials:
    inject_via_host_proxy: true
    allow_env_secrets: false`,
      },
      {
        id: 'snapshot-and-branch',
        heading: 'Use snapshots for fast branching and deterministic rollbacks',
        paragraphs: [
          'MicroVM snapshots are not only a security tool; they are a speed and reliability multiplier. Pre-bake a warm snapshot with repository dependencies installed so every agent attempt boots in under half a second.',
          'When an agent explores three candidate fixes (or runs test-time search), fork three identical microVMs from the exact same memory snapshot. If an attempt corrupts the database or breaks dependencies, destroy the VM and fork a clean copy instead of letting the agent waste 10 turns trying to repair its own mess.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'MicroVMs isolate at the hardware boundary',
        body: 'Give every untrusted agent run its own guest kernel via Firecracker, E2B, Modal, or gVisor instead of sharing a bare host kernel.',
      },
      {
        title: 'Lock down files, network, and secrets',
        body: 'Mount only an isolated workspace copy, default-deny outbound network traffic, and inject scoped credentials through a host proxy.',
      },
      {
        title: 'Snapshot, fork, and roll back',
        body: 'Start every attempt from a clean warm snapshot and discard corrupted VMs rather than debugging dirty state.',
      },
    ],
    failureModes: [
      {
        mode: 'Secret exfiltration via prompt-injected shell command',
        symptom: 'A malicious README or test fixture tricks a coding agent into reading environment variables and posting them externally.',
        cause: 'Raw API keys were passed into the sandbox environment and outbound internet access was unrestricted.',
        fix: 'Remove all raw secrets from the VM, deny default egress, and broker approved API calls through an audited host proxy.',
      },
      {
        mode: 'Slow cold starts killing iteration speed',
        symptom: 'Every agent run spends 45 seconds running `npm install` or `pip install` before running a single test.',
        cause: 'Sandboxes boot from a blank base OS image instead of a pre-warmed dependency snapshot.',
        fix: 'Rebuild warm filesystem/memory snapshots automatically on main-branch dependency changes so runs boot in under 500ms.',
      },
      {
        mode: 'Resource exhaustion (fork bombs and disk fill)',
        symptom: 'A buggy generated script spawns thousands of processes or writes 50GB of logs, knocking over neighbor workloads.',
        cause: 'Missing CPU, memory, PID, disk, and wall-clock cgroup/VM quotas.',
        fix: 'Enforce strict per-sandbox vCPU, RAM, disk, and wall-time caps at the hypervisor layer.',
      },
    ],
    checklist: [
      'Treat every line of model-generated code and every shell command as untrusted input.',
      'Run execution in hardware-isolated microVMs (or gVisor where nested KVM is absent).',
      'Block default outbound network egress and maintain an explicit domain allowlist.',
      'Never expose long-lived cloud or git tokens inside the guest VM environment.',
      'Pre-warm snapshots with dependencies and automatically destroy sandboxes on completion or timeout.',
    ],
    whenNotToUse: 'Pure text-generation or read-only retrieval agents that never execute code, shell commands, or browser actions do not need microVM sandboxes; focus on input/output validation and least-privilege API scopes instead.',
    executiveTakeaway: 'For CISOs and CTOs, sandboxing is non-negotiable infrastructure before giving agents write or execution authority. As Nikesh Arora and enterprise security teams emphasized throughout 2026, autonomous execution at machine speed turns small configuration mistakes into instant breaches unless hardware isolation and egress controls sit underneath every agent.',
    primaryPaper: {
      citation: 'Firecracker: Lightweight Virtualization for Serverless Applications, Agache et al. (USENIX NSDI 2020)',
      url: 'https://www.usenix.org/conference/nsdi20/presentation/agache',
    },
    resources: [
      {
        title: 'Firecracker MicroVM Architecture',
        source: 'AWS / Firecracker Open Source',
        url: 'https://firecracker-microvm.github.io/',
        note: 'Open-source KVM microVM powering AWS Lambda and modern agent sandbox platforms.',
      },
      {
        title: 'Secure Sandboxing for AI Agents',
        source: 'E2B Docs',
        url: 'https://e2b.dev/docs',
        note: 'Developer SDK for spinning up ephemeral Firecracker sandboxes with fast snapshots.',
      },
      {
        title: 'gVisor: Application Kernel Isolation',
        source: 'Google / gVisor Docs',
        url: 'https://gvisor.dev/docs/',
        note: 'User-space kernel sandbox useful inside Kubernetes clusters without nested KVM.',
      },
    ],
    latentsigLinks: [
      {
        title: 'NVIDIA GPUs for Private AI Infrastructure: architecture, trade-offs & sizing',
        href: '/insights/nvidia-gpu-architecture-private-ai/',
        note: 'Planning private compute clusters when sensitive workloads cannot leave your security perimeter.',
      },
    ],
    relatedSlugs: ['computer-use-agents', 'software-factories', 'harness-engineering'],
  },
];
