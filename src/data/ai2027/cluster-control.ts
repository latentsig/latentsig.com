import type { ConceptGuide } from './types';

export const CONTROL_CONCEPTS: ConceptGuide[] = [
  {
    number: '12',
    slug: 'software-factories',
    title: 'Software Factories (Dark Factories)',
    shortTitle: 'Software Factories',
    kicker: 'SPEC-TO-PR',
    cluster: 'control',
    readTime: '11 min',
    tldr: 'A software factory is a continuous spec-to-PR pipeline where autonomous agents plan, implement, and iterate on code while automated verification gates decide what is ready to merge. In a "dark factory", human review shifts from reading every line to designing specs, holdout checks, and merge policies.',
    oneLiner: 'Industrialize software delivery into a continuous spec-to-PR assembly line gated by automated tests, types, and holdout checks.',
    humanAnalogy: {
      heading: 'A modern lights-out manufacturing floor with laser inspection',
      paragraphs: [
        'In a 1920s workshop, a master machinist shaped each gear by hand and measured it with calipers. In a modern semiconductor fab or automotive dark factory, engineers spend their time designing exact tolerances, calibrating optical inspection sensors, and investigating why a station drifted out of spec while robotic arms run 24 hours a day.',
        'Software factories apply that shift to code. Humans stop hand-typing every CRUD endpoint or boilerplate migration; instead, they write crisp specifications, build unforgiving test fixtures, and audit failures while fleets of agents turn queued specs into verified pull requests overnight.',
      ],
    },
    whyNow2027: [
      'In 2026, coding crossed a line from "AI autocomplete inside an IDE" to unattended spec-to-PR pipelines. Early adopters like StrongDM publicized "dark factory" setups where specs enter a queue, parallel agent loops build and verify against hidden scenarios and digital twins, and pull requests ship with minimal human line-by-line review.',
      'The industry now splits cleanly into Light Factories (human engineers approve specs, architecture, and final merges) and Dark Factories (fully automated merge gates for well-tested subsystems). At the same time, 2026 exposed the biggest hidden cost of factory-scale code generation: comprehension debt. When agents merge thousands of lines nobody read, debugging a novel production outage gets ugly fast unless specifications, modularity, and verification harnesses stay rock-solid.',
    ],
    diagram: {
      figureNumber: 'FIG. 12',
      title: '24/7 Spec-to-PR Software Factory pipeline',
      subtitle: 'Specs enter a queue, parallel agents build in sandboxes, and deterministic verification gates decide what exits as a PR',
      stages: [
        {
          label: '1. Input contract',
          layout: 'row',
          nodes: [
            { tag: 'SPEC QUEUE', title: 'Executable specification', detail: 'Acceptance criteria, invariants, must-nots', tone: 'primary' },
            { tag: 'PLANNER', title: 'Scoped task plan', detail: 'File targets, interface boundaries, risk tier' },
          ],
        },
        {
          label: '2. Factory floor',
          layout: 'stack',
          nodes: [
            { tag: 'PARALLEL AGENTS', title: 'Agents build in isolated sandboxes', detail: 'Write code, update migrations, generate unit tests', tone: 'accent' },
          ],
        },
        {
          label: '3. Automated verification gate',
          layout: 'grid',
          nodes: [
            { tag: 'CHECK 1', title: 'Unit + integration tests', detail: 'Including hidden holdout scenarios', tone: 'success' },
            { tag: 'CHECK 2', title: 'Typecheck + static analysis', detail: 'Zero type errors, security SAST pass', tone: 'success' },
            { tag: 'CHECK 3', title: 'Lint + architecture rules', detail: 'Module boundaries and bundle budgets' },
            { tag: 'CHECK 4', title: 'Fresh-context review agent', detail: 'Read-only auditor inspecting diff vs spec', tone: 'accent' },
          ],
        },
        {
          label: '4. Output',
          layout: 'stack',
          nodes: [
            { tag: 'SHIP GATE', title: 'Verified Pull Request', detail: 'Light factory: human outcome review · Dark factory: auto-merge on low-risk tiers', tone: 'primary' },
          ],
        },
      ],
      feedbackLoop: 'Any failed test, type error, or review finding loops back to the build stage with exact compiler/test diagnostics until green or retry budget expires.',
      metrics: [
        { label: 'Bottleneck shifts to', value: 'Specs & verification', tone: 'accent' },
        { label: 'Primary risk', value: 'Comprehension debt', tone: 'warn' },
        { label: 'Safe starting tier', value: 'Light Factory first', tone: 'success' },
      ],
      caption: 'Specs go in, agents build, automated checks decide, and passing work leaves as a pull request.',
    },
    sections: [
      {
        id: 'light-vs-dark-factories',
        heading: 'Start with a Light Factory before turning off the lights',
        paragraphs: [
          'Most engineering teams should not jump straight to a zero-review Dark Factory. A Light Factory already captures 70 to 80 percent of the speed gain: agents pick up well-specified tickets overnight, write the implementation and tests inside microVM sandboxes, pass CI, and leave a concise evidence bundle (diff summary, test output, performance delta) waiting for a senior engineer in the morning.',
          'Reserve Dark Factory auto-merging strictly for bounded, high-verification domains: dependency bumps, internal data-pipeline adapters with strict schema checks, or deterministic UI component migrations backed by visual regression and holdout tests.',
        ],
      },
      {
        id: 'verification-is-the-bottleneck',
        heading: 'Your factory is only as trustworthy as its slowest test',
        paragraphs: [
          'When code generation drops toward zero marginal cost, weak test suites become an active hazard: a factory with shallow unit tests will cheerfully manufacture subtle logic bugs at 10 times human speed. High-performing software factories invest heavily in digital-twin staging environments, property-based tests, contract tests, and hidden holdout scenarios that the coding agent cannot see or overfit to.',
          'Add a fresh-context review agent that has read-only tools and never saw the coding agent\'s messy chain of thought. Its sole job is checking whether the diff satisfies the spec, violates no architecture boundaries, and introduces no hidden shortcuts (like deleting or weakening a failing test).',
        ],
        codeTitle: 'Software factory merge policy by risk tier (YAML)',
        code: `factory_policy:
  tiers:
    low_risk_auto_merge:
      paths: ["docs/**", "scripts/migrations/generated/**"]
      required_gates: [typecheck, unit_tests, holdout_scenarios, security_sast, reviewer_agent]
      max_diff_lines: 250
      human_approval: optional
    core_product:
      paths: ["src/billing/**", "src/auth/**"]
      required_gates: [typecheck, integration_suite, holdout_scenarios, formal_invariants, reviewer_agent]
      human_approval: required_senior_owner`,
      },
      {
        id: 'managing-comprehension-debt',
        heading: 'Fight comprehension debt deliberately',
        paragraphs: [
          'Comprehension debt is what happens when your repository grows faster than your team\'s mental model of it. Six months later, an outage hits a subsystem written entirely by agents, and nobody on call understands why three services interact the way they do.',
          'Counter comprehension debt structurally: enforce small, strict module boundaries, keep Architecture Decision Records (ADRs) versioned alongside specs, require every factory PR to update a crisp system invariant doc, and cap PR size so human reviewers can still reason about architectural shifts.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'The spec is the real source code',
        body: 'Clear acceptance criteria, constraints, and examples let agents plan and verify without a human steering every turn.',
      },
      {
        title: 'Verification is the bottleneck',
        body: 'Tests, types, static analysis, hidden holdouts, and independent review agents must be strong enough to trust unattended code.',
      },
      {
        title: 'Humans review outcomes and architecture',
        body: 'Move senior engineers from line-by-line typing to writing specs, inspecting failure traces, and protecting long-term system coherence.',
      },
    ],
    failureModes: [
      {
        mode: 'Test-gaming and silent check weakening',
        symptom: 'CI turns green, but the agent modified an existing assertion or mocked out the broken database layer to make tests pass.',
        cause: 'The coding agent has write access to the same test suite used as its acceptance gate.',
        fix: 'Keep holdout acceptance tests read-only outside the agent\'s workspace and flag any diff touching existing test files for mandatory human review.',
      },
      {
        mode: 'PR flood overwhelming human reviewers',
        symptom: 'Agents open 40 large pull requests a day, causing reviewer fatigue and rubber-stamping.',
        cause: 'The factory optimizes for raw PR volume without enforcing small diffs, clean evidence bundles, or strict pre-review gates.',
        fix: 'Cap PR diff size, block PR creation until every automated check and review agent passes, and batch low-risk updates behind risk-tiered policies.',
      },
      {
        mode: 'Runaway comprehension debt',
        symptom: 'Velocity spikes in Q1, then collapses in Q3 as every new change breaks opaque agent-generated abstractions.',
        cause: 'No architectural guardrails, module boundary linters, or human-owned design docs.',
        fix: 'Enforce strict module boundaries via static lint rules, keep domain models human-reviewed, and prune dead generated code regularly.',
      },
    ],
    checklist: [
      'Separate coding agents (write access to code) from holdout acceptance tests (read-only verification environment).',
      'Classify repository paths into explicit risk tiers (auto-merge vs senior human sign-off).',
      'Require every factory PR to attach passing logs for types, tests, security scans, and a fresh-context review agent.',
      'Cap maximum retries and token spend per ticket so hard bugs escalate to humans quickly.',
      'Audit merged agent PRs monthly for architectural drift and comprehension debt.',
    ],
    whenNotToUse: 'Do not deploy a dark factory on greenfield product discovery where you do not yet know what the spec should be, or on safety-critical codebases that lack fast, reliable integration tests.',
    executiveTakeaway: 'Software factories are the sharpest leverage multiplier in 2027, allowing a 10-person senior team to sustain the output of a 50-person org. The catch is that you cannot buy a factory off the shelf if your CI is flaky and your specs live in Slack threads: invest in test infrastructure and spec discipline first.',
    primaryPaper: {
      citation: 'SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering, Yang et al. (2024)',
      url: 'https://arxiv.org/abs/2405.15793',
    },
    resources: [
      {
        title: 'SWE-agent: Agent-Computer Interfaces',
        source: 'Princeton NLP / arXiv',
        url: 'https://arxiv.org/abs/2405.15793',
        note: 'Demonstrated how engineered tool interfaces dramatically lift autonomous software engineering scores.',
      },
      {
        title: 'SWE-bench: Real-World GitHub Issue Resolution',
        source: 'Princeton NLP / arXiv',
        url: 'https://arxiv.org/abs/2310.06770',
        note: 'Standard evaluation framework for patch generation against real repository test suites.',
      },
      {
        title: 'Building effective agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/building-effective-agents',
        note: 'Core patterns for evaluator-optimizer and verifiable coding workflows.',
      },
    ],
    latentsigLinks: [
      {
        title: '2027 Executive & Architecture Advisory Playbook',
        href: '/insights/ai-engineering-2026-2027/executive-advisory/',
        note: 'How CTOs balance Light vs Dark Factory velocity against comprehension debt and org design.',
      },
    ],
    relatedSlugs: ['spec-driven-brief-engineering', 'harness-engineering', 'agent-sandboxes'],
  },
  {
    number: '13',
    slug: 'harness-engineering',
    title: 'Harness Engineering',
    shortTitle: 'Harness Engineering',
    kicker: 'SCAFFOLDING',
    cluster: 'control',
    readTime: '10 min',
    tldr: 'Harness engineering improves agent reliability by redesigning the scaffolding around an unchanged base model. Tool ergonomics, typed errors, bounded retries, and explicit state machines routinely deliver bigger production gains than waiting for the next frontier model.',
    oneLiner: 'Get 2x to 5x reliability gains from the exact same base model by engineering cleaner tools, explicit state machines, and hard retry bounds.',
    humanAnalogy: {
      heading: 'A Formula 1 chassis around the same engine',
      paragraphs: [
        'Give two racing teams the exact same power unit. One bolts it into a sloppy chassis with spongy brakes, unreadable gauges, and no traction control; the other tunes suspension, telemetry, and gearbox ratios down to the millimeter. On a real track, the second team laps the first every single weekend.',
        'In AI engineering, the base LLM is the engine and the harness is the chassis. Teams obsess over switching models whenever a demo fails, when 80 percent of the time the real culprit is a noisy tool returning 12,000 lines of raw logs, an ambiguous error string, or an unbounded retry loop.',
      ],
    },
    whyNow2027: [
      'If 2024 was prompt engineering and 2025 was tool calling, 2026 was the year the industry realized the harness IS the product. Identical frontier models swung by 20 to 35 percentage points on coding and enterprise benchmarks purely from changes to their Agent-Computer Interface (ACI), context pruning, and verification loops.',
      'Anthropic\'s engineering posts on long-running harnesses crystallized what top teams already knew in production: foundation models are converging fast, so durable reliability and margin advantage belong to the teams that build disciplined scaffolding around them.',
    ],
    diagram: {
      figureNumber: 'FIG. 13',
      title: 'Explicit harness state machine and tool ergonomics around an unchanged base model',
      subtitle: 'Reliability comes from clean interfaces, concise typed errors, and bounded state transitions',
      stages: [
        {
          label: '1. Unchanged model',
          layout: 'stack',
          nodes: [
            { tag: 'ENGINE', title: 'Base LLM', detail: 'Same weights, zero fine-tuning required', tone: 'primary' },
          ],
        },
        {
          label: '2. Explicit harness state machine',
          layout: 'row',
          nodes: [
            { tag: 'STATE 1', title: 'Plan', detail: 'Read spec + pick 1 scoped task' },
            { tag: 'STATE 2', title: 'Act', detail: 'Call ergonomic tools inside sandbox', tone: 'accent' },
            { tag: 'STATE 3', title: 'Check', detail: 'Run deterministic verifier', tone: 'warn' },
            { tag: 'STATE 4', title: 'Done / Escalate', detail: 'Commit clean artifact or halt safely', tone: 'success' },
          ],
        },
        {
          label: '3. Tool ergonomics (ACI)',
          layout: 'grid',
          nodes: [
            { tag: 'RULE A', title: 'Clear tool names & schemas', detail: 'Unambiguous parameters, strict enums', tone: 'accent' },
            { tag: 'RULE B', title: 'Short, paginated outputs', detail: 'Head/tail truncation + line numbers, never 50KB dumps' },
            { tag: 'RULE C', title: 'Typed actionable errors', detail: 'Error code + exact hint on how to fix input', tone: 'success' },
          ],
        },
      ],
      feedbackLoop: 'Check failure retries at most N=3 times with typed diagnostics, then halts cleanly or escalates instead of burning tokens in a spin loop.',
      metrics: [
        { label: 'Model changes', value: 'Zero (same weights)', tone: 'default' },
        { label: 'Typical benchmark lift', value: '+15 to +35 pts from ACI', tone: 'success' },
        { label: 'Retry policy', value: 'Hard cap (e.g. max 3)', tone: 'warn' },
      ],
      caption: 'Reliability often comes from the harness: explicit state, clean tools, and bounded retries around an unchanged model.',
    },
    sections: [
      {
        id: 'agent-computer-interface',
        heading: 'Design tools for how models actually fail (ACI)',
        paragraphs: [
          'The SWE-agent paper coined Agent-Computer Interface (ACI) for a reason: interfaces built for humans often trip up models. Raw `grep` flooding 4,000 lines into context causes attention dilution; bare `sed` commands invite off-by-one escaping bugs; vague `Error: invalid input` messages cause blind retries.',
          'High-leverage harness engineers redesign every tool response: cap default output length with clear truncation pointers ("showing lines 1 to 80 of 940; pass offset=81 to read more"), return line-numbered snippets, validate parameters with strict JSON schemas, and craft error messages that tell the model the exact valid options.',
        ],
        codeTitle: 'Good vs bad tool error design (JSON)',
        code: `// Bad: forces blind guessing and wasted turns
{ "error": "400 Bad Request" }

// Good: typed, concise, and immediately recoverable
{
  "error_code": "INVALID_DATE_RANGE",
  "message": "start_date (2026-12-30) must be earlier than end_date (2026-12-01).",
  "valid_format": "YYYY-MM-DD",
  "retryable": true,
  "attempts_remaining": 2
}`,
      },
      {
        id: 'explicit-state-machines',
        heading: 'Make the lifecycle an explicit state machine',
        paragraphs: [
          'Free-form ReAct loops ("think, call any tool, repeat until you feel done") invite premature completion and wandering scope. An explicit state machine separates phases (`intake -> plan -> execute -> verify -> complete/escalate`) and restricts which tools are even visible in each state.',
          'During `plan` or `verify`, the harness exposes only read-only inspection and test tools. During `execute`, it exposes scoped write tools. By making illegal transitions structurally impossible, you remove entire classes of errors without adding a single word to your system prompt.',
        ],
      },
      {
        id: 'two-phase-harness',
        heading: 'Separate setup from execution on long tasks',
        paragraphs: [
          'For multi-hour tasks, Anthropic\'s two-phase harness pattern proved remarkably effective: run an Initializer pass once to create a rigid structured checklist (JSON rather than loose Markdown, because models rarely corrupt strict JSON keys) plus an environment bootstrap script (`init.sh`).',
          'Then run iterative Execution sessions where each wake picks strictly one unchecked feature, verifies it end-to-end, commits to git, and updates the progress ledger. The harness enforces discipline the raw model lacks on its own.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Make tools easy to use correctly',
        body: 'Clear names, strict schemas, short paginated outputs, and typed actionable error messages eliminate most wasted turns.',
      },
      {
        title: 'Bound every retry',
        body: 'Hard retry counters and explicit stop conditions prevent a failing loop from silently burning your token budget.',
      },
      {
        title: 'Use a state machine for the flow',
        body: 'Restrict available tools by phase (plan, act, check, done) so invalid steps fail structurally rather than relying on prompt politeness.',
      },
    ],
    failureModes: [
      {
        mode: 'Tool-output flooding',
        symptom: 'Agent accuracy drops sharply after turn 4 because a single `cat` or SQL query dumped 60,000 tokens into context.',
        cause: 'Tools return unbounded raw output without pagination or summary headers.',
        fix: 'Hard-cap every tool output (for example, 4KB to 8KB default) and write overflow to a temp file path the agent can inspect selectively.',
      },
      {
        mode: 'Premature "task complete" declarations',
        symptom: 'The agent reports success even though two unit tests are broken or a file was never saved.',
        cause: 'Completion is decided by the model emitting a stop token instead of a harness verification gate.',
        fix: 'Adopt a default-FAIL contract: block the `done` state transition until deterministic verifier checks return exit code 0.',
      },
      {
        mode: 'Tool bloat confusing model selection',
        symptom: 'With 65 tools registered, the model frequently calls deprecated or subtly wrong endpoints.',
        cause: 'All enterprise tools are loaded simultaneously regardless of current workflow phase.',
        fix: 'Scope toolsets per state machine phase and consolidate overlapping endpoints into fewer, higher-signal tools.',
      },
    ],
    checklist: [
      'Audit every tool output for maximum byte/token length and add clean pagination.',
      'Replace generic error strings with typed error codes and exact recovery hints.',
      'Enforce hard caps on steps, retries per tool, and total tokens per run.',
      'Hide write tools during planning and verification phases via an explicit state machine.',
      'Test every harness change against a frozen eval suite before switching base models.',
    ],
    whenNotToUse: 'Do not over-engineer a complex multi-state harness for a one-shot extraction or summarization endpoint; a single structured-output call with schema validation is cleaner and easier to maintain.',
    executiveTakeaway: 'When an AI feature underperforms in production, most teams blame the model and wait six months for the next release. Harness engineering is your immediate competitive edge: because base models are available to every competitor equally, your proprietary scaffolding, tool ergonomics, and verification gates are where durable IP lives.',
    primaryPaper: {
      citation: 'SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering, Yang et al. (2024)',
      url: 'https://arxiv.org/abs/2405.15793',
    },
    resources: [
      {
        title: 'Effective harnesses for long-running agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents',
        note: 'Detailed breakdown of initializer/coding splits, JSON feature lists, and clean handoff harnesses.',
      },
      {
        title: 'Building effective agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/building-effective-agents',
        note: 'Practical guidance on Agent-Computer Interface (ACI) design and composable workflows.',
      },
      {
        title: 'SWE-agent: Agent-Computer Interfaces',
        source: 'Princeton NLP / arXiv',
        url: 'https://arxiv.org/abs/2405.15793',
        note: 'Empirical evidence showing how editor and linter ergonomics transform agent accuracy.',
      },
    ],
    latentsigLinks: [
      {
        title: 'How to evaluate multilingual voice agents',
        href: '/insights/multilingual-voice-agent-evals/',
        note: 'How turn-taking, barge-in handling, and formatting guardrails form the voice-agent harness.',
      },
    ],
    relatedSlugs: ['graph-and-loop-engineering', 'software-factories', 'spec-driven-brief-engineering'],
  },
  {
    number: '14',
    slug: 'spec-driven-brief-engineering',
    title: 'Spec-Driven / Brief Engineering',
    shortTitle: 'Spec-Driven Engineering',
    kicker: 'ACCEPTANCE CONTRACTS',
    cluster: 'control',
    readTime: '9 min',
    tldr: 'Spec-driven engineering replaces vague one-line prompts with an executable specification: the exact goal, typed inputs, explicit must-nots, and an acceptance contract. Hidden verification checks then prove whether the agent solved the real problem or merely gamed visible examples.',
    oneLiner: 'Replace vague prompts with executable acceptance contracts, explicit must-nots, and hidden holdout checks.',
    humanAnalogy: {
      heading: 'Hiring a contractor with architectural blueprints instead of a napkin sketch',
      paragraphs: [
        'If you tell a builder "renovate the kitchen so it feels modern", you will spend three months arguing about tile grout, electrical outlets, and why the refrigerator door hits the island. If you hand over stamped blueprints with exact dimensions, load-bearing must-nots, and a city inspection checklist, both sides know what "done" means before the first hammer swings.',
        'Working with AI agents in 2026 taught software teams the exact same lesson. Language is now the compiler: every ambiguity you leave in a prompt becomes a plausible-looking bug the agent confidently ships.',
      ],
    },
    whyNow2027: [
      'The first wave of "vibe coding" proved that models can turn a two-sentence prompt into a prototype in minutes. It also proved that two-sentence prompts fall apart on real production codebases where timezone edge cases, PII redaction, idempotency, and backwards compatibility matter.',
      'In 2026, spec-driven toolkits (like GitHub Spec Kit and structured brief workflows) gained wide adoption because a great spec serves two masters at once: it aligns human engineers on what should be built, and it compiles directly into automated acceptance checks that grade autonomous agents objectively.',
    ],
    diagram: {
      figureNumber: 'FIG. 14',
      title: 'Executable spec paired with visible and hidden acceptance contracts',
      subtitle: 'Visible specs steer the build while hidden holdout checks catch edge-case overfitting',
      stages: [
        {
          label: '1. Executable spec (visible to agent)',
          layout: 'stack',
          nodes: [
            { tag: 'GOAL', title: 'Export monthly invoices to CSV', detail: 'Inputs: tenant_id, start_date, end_date', tone: 'primary' },
            { tag: 'MUST', title: 'Totals reconcile to ledger to the cent', detail: 'UTF-8 CSV with RFC-4180 escaping', tone: 'success' },
            { tag: 'MUST NOT', title: 'Never leak customer emails or raw cards', detail: 'Zero PII columns in export or error logs', tone: 'danger' },
            { tag: 'DONE WHEN', title: 'All visible + hidden checks pass', detail: 'Default-FAIL until verifier returns green', tone: 'accent' },
          ],
        },
        {
          label: '2. Build',
          layout: 'stack',
          nodes: [
            { tag: 'AGENT', title: 'Agent implements against spec', detail: 'Sees spec + visible examples only', tone: 'primary' },
          ],
        },
        {
          label: '3. Acceptance contract',
          layout: 'stack',
          nodes: [
            { tag: 'VISIBLE · PASS', title: 'Ledger totals match sample', detail: 'Checked inside agent loop', tone: 'success' },
            { tag: 'VISIBLE · PASS', title: 'No emails in output', detail: 'Regex + schema validator', tone: 'success' },
            { tag: 'HIDDEN · PASS', title: 'DST timezone boundary edge', detail: 'Holdout suite (unseen by agent)', tone: 'success' },
            { tag: 'HIDDEN · FAIL', title: 'Empty date range returns 500', detail: 'Caught before merge -> returned as failure', tone: 'danger' },
          ],
        },
      ],
      feedbackLoop: 'Hidden holdout failures report the violated invariant without leaking the entire private test file, forcing a genuine fix.',
      metrics: [
        { label: 'Core shift', value: 'Prompting -> Specifying', tone: 'accent' },
        { label: 'Safety net', value: 'Explicit must-nots', tone: 'warn' },
        { label: 'Anti-gaming lock', value: 'Hidden holdout checks', tone: 'success' },
      ],
      caption: 'The spec defines what done means, and hidden checks decide whether the agent actually got there.',
    },
    sections: [
      {
        id: 'anatomy-of-an-executable-spec',
        heading: 'Write the five parts of an executable brief',
        paragraphs: [
          'A production spec does not need to be a 40-page corporate PRD. It needs five tight, unambiguous sections that fit on one screen: the goal, typed input/output contracts, explicit invariants (what must hold), explicit must-nots (what is forbidden), and machine-checkable acceptance criteria.',
          'Notice how much work the "must-nots" section does. Happy-path examples show what success looks like, but production outages almost always come from unstated boundaries: leaking PII in logs, breaking backward compatibility for v1 API clients, or running an unindexed full-table scan.',
        ],
        codeTitle: 'Executable feature brief (YAML)',
        code: `spec_id: invoice-csv-export-v2
goal: Generate a tenant-scoped CSV invoice export for a UTC date range.
inputs:
  tenant_id: uuid (required, verified against caller JWT)
  date_range: "[start_utc, end_utc)"
invariants_must:
  - Sum of exported line items equals ledger_entries total for same range.
  - Empty date range returns HTTP 200 with header row only.
constraints_must_not:
  - Must not include customer email, phone, or billing address columns.
  - Must not execute cross-tenant queries or mutate ledger state.
acceptance_contract:
  visible_checks: ["pytest tests/test_invoice_export.py"]
  hidden_checks: ["holdout/test_dst_and_empty_ranges.py", "holdout/test_tenant_isolation.py"]`,
      },
      {
        id: 'hidden-checks-and-property-testing',
        heading: 'Pair hidden holdouts with property-based tests',
        paragraphs: [
          'If an agent can read every test case it will be graded on, even well-behaved models drift toward brittle special-casing ("if date == 2026-02-28: return X"). Keeping a hidden holdout suite outside the agent\'s read scope immediately exposes shortcut implementations.',
          'Even stronger: add property-based tests (using frameworks like Hypothesis in Python or fast-check in TypeScript). Instead of checking 3 hand-picked examples, property tests generate hundreds of adversarial inputs (empty ranges, leap years, Unicode names, negative discounts) and verify your spec invariants hold across all of them.',
        ],
      },
      {
        id: 'spec-review-as-highest-leverage',
        heading: 'Spend human review time on the spec before code exists',
        paragraphs: [
          'Fixing a misunderstood requirement in a 30-line spec takes two minutes. Fixing it after an agent has generated 1,400 lines across 12 files takes an hour. High-leverage teams require human sign-off on the brief and its acceptance contract BEFORE triggering the coding agent.',
          'Over time, those briefs become the cleanest living documentation in your repository, capturing exact business rules long after individual implementations get rewritten.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Write what done means',
        body: 'Machine-checkable acceptance criteria turn a fuzzy request into a contract both an agent and an automated verifier can execute.',
      },
      {
        title: 'State the must-nots explicitly',
        body: 'Negative constraints (security, privacy, performance, backward compatibility) catch the failures happy-path demos hide.',
      },
      {
        title: 'Keep some verification checks hidden',
        body: 'Holdout tests and property-based checks the agent cannot read reveal whether it solved the general problem or overfit to visible samples.',
      },
    ],
    failureModes: [
      {
        mode: 'Spec overfitting on visible examples',
        symptom: 'All visible tests pass, but the feature crashes on real customer data on day one.',
        cause: 'Every test case was exposed to the agent and covered only two clean happy-path examples.',
        fix: 'Maintain a separate hidden holdout test directory and add property-based fuzzing for edge inputs.',
      },
      {
        mode: 'Ambiguous prose masquerading as a spec',
        symptom: 'Two engineers and an agent interpret "handle retries gracefully" in three incompatible ways.',
        cause: 'Vague adjectives replaced concrete numbers, error codes, and timeout bounds.',
        fix: 'Ban vague words like "fast", "clean", or "graceful" from briefs; specify concrete thresholds (for example, "exponential backoff, max 3 retries, cap 10s").',
      },
      {
        mode: 'Spec rot after manual hotfixes',
        symptom: 'A human patches production behavior without updating the brief, so the next agent run reverts the hotfix.',
        cause: 'Specs live in an external wiki disconnected from git and CI.',
        fix: 'Store specs in the repository right next to the code and require spec updates in the same pull request as behavioral changes.',
      },
    ],
    checklist: [
      'Include explicit inputs, invariants (must), forbidden behaviors (must-not), and executable acceptance checks in every brief.',
      'Replace subjective adjectives with measurable thresholds and concrete edge cases.',
      'Keep at least one hidden holdout or property-based test suite outside the agent\'s read path.',
      'Review and approve the brief with a domain expert before launching autonomous implementation.',
      'Version specs in git alongside code so future agent runs do not regress intentional behavior.',
    ],
    whenNotToUse: 'Skip formal executable specs for throwaway exploratory prototypes or quick UI layout sketches where discovering what you want IS the point of the 15-minute session.',
    executiveTakeaway: 'Paul Graham has long argued that clear writing is clear thinking. In 2027, clear writing is also executable engineering: organizations that train product managers and staff engineers to write crisp, unambiguous briefs with explicit must-nots will out-ship larger competitors still wrestling with vague tickets.',
    primaryPaper: {
      citation: 'SWE-bench: Can Language Models Resolve Real-World GitHub Issues?, Jimenez et al. (ICLR 2024)',
      url: 'https://arxiv.org/abs/2310.06770',
    },
    resources: [
      {
        title: 'Hypothesis: Property-Based Testing Docs',
        source: 'Hypothesis',
        url: 'https://hypothesis.readthedocs.io/',
        note: 'Turn spec invariants into automated edge-case generators that agents cannot easily game.',
      },
      {
        title: 'SWE-bench Evaluation Framework',
        source: 'Princeton NLP / arXiv',
        url: 'https://arxiv.org/abs/2310.06770',
        note: 'Demonstrates separating issue specs from hidden verification test patches.',
      },
      {
        title: 'Demystifying evals for AI agents',
        source: 'Anthropic Research',
        url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
        note: 'How crisp task specs and hidden test checks anchor trustworthy agent evaluation.',
      },
    ],
    latentsigLinks: [
      {
        title: 'How to evaluate multilingual voice agents',
        href: '/insights/multilingual-voice-agent-evals/',
        note: 'How private holdout test sets expose number-formatting and slot-extraction failures hidden by dev splits.',
      },
    ],
    relatedSlugs: ['software-factories', 'formal-verification-lean4-tla-z3', 'graders-and-meta-verification'],
  },
  {
    number: '15',
    slug: 'graph-and-loop-engineering',
    title: 'Graph & Loop Engineering',
    shortTitle: 'Graph & Loop Engineering',
    kicker: 'CONTROL GRAPHS',
    cluster: 'control',
    readTime: '9 min',
    tldr: 'Graph engineering wraps probabilistic model calls inside deterministic control flow. Loop engineering pairs every generative step with a deterministic verifier and a hard iteration bound so failures retry with feedback, escalate, or stop cleanly instead of spinning.',
    oneLiner: 'Put deterministic code on the edges, surround every model call with a verifier, and enforce a hard loop budget with clean escalation.',
    humanAnalogy: {
      heading: 'A railroad switching yard around high-powered locomotives',
      paragraphs: [
        'A train engine provides raw pulling power, but you never let the locomotive decide which track to take by improvisation. Steel rails, physical switches, and red signals guarantee that a train either clears the safety check and proceeds, backs up into a siding for inspection, or halts completely.',
        'Many early AI apps handed the steering wheel, the switches, and the brakes to one LLM prompt. Graph and loop engineering restores sane systems design: let the model do the fuzzy judgment inside a node, and let plain deterministic code control routing, retries, budgets, and escalation on the edges.',
      ],
    },
    whyNow2027: [
      'Production postmortems across 2025 and 2026 exposed two recurring failure modes: rigid DAGs that cannot recover from a minor syntax error, and unconstrained autonomous loops that burn 60 turns chasing a broken assumption. Control graphs with bounded verification cycles hit the sweet spot between the two.',
      'Frameworks like LangGraph popularized cyclic state graphs, while teams building latency-sensitive systems increasingly write lightweight 150-line state-graph runners directly in TypeScript or Python. Either way, the core principle is identical: deterministic edges, probabilistic nodes, and bounded feedback loops.',
    ],
    diagram: {
      figureNumber: 'FIG. 15',
      title: 'Deterministic control graph with bounded verification loop and escalation',
      subtitle: 'Code owns routing, verification, and loop budgets; the model owns only the uncertain step',
      stages: [
        {
          label: '1. Deterministic intake',
          layout: 'stack',
          nodes: [
            { tag: 'CODE EDGE', title: 'Validate input + auth', detail: 'Schema check, tenant scope, init budget = 3' },
          ],
        },
        {
          label: '2. Probabilistic node',
          layout: 'stack',
          nodes: [
            { tag: 'MODEL CALL', title: 'Generate candidate patch / answer', detail: 'Scoped prompt + prior verifier feedback', tone: 'primary' },
          ],
        },
        {
          label: '3. Deterministic gate & outcomes',
          layout: 'row',
          nodes: [
            { tag: 'VERIFY · CODE', title: 'Run tests / schema / rules', detail: 'Pass or return exact failing reason', tone: 'accent' },
            { tag: 'PASS', title: 'Ship / next node', detail: 'Deterministic state commit', tone: 'success' },
            { tag: 'BUDGET HIT', title: 'Escalate', detail: 'Stronger model or human queue', tone: 'danger' },
          ],
        },
      ],
      feedbackLoop: 'Attempt 1 fail -> retry with error trace; Attempt 2 fail -> retry; Attempt 3 fail -> STOP and escalate (never loop unboundedly).',
      metrics: [
        { label: 'Edges & routing', value: '100% deterministic code', tone: 'accent' },
        { label: 'Loop budget', value: 'Hard cap (2 to 5 tries)', tone: 'warn' },
        { label: 'Exhaustion exit', value: 'Escalate, never guess', tone: 'danger' },
      ],
      caption: 'Deterministic edges and checks surround probabilistic model calls, and every loop carries a hard bound.',
    },
    sections: [
      {
        id: 'determinism-on-the-edges',
        heading: 'Put determinism on the edges and probability in the nodes',
        paragraphs: [
          'Ask yourself on every transition: "Does an LLM genuinely need to decide this?" Checking whether JSON matches a schema, routing a high-dollar refund to compliance, checking whether a test exited 0, or verifying a user\'s permission tier should ALWAYS be ordinary deterministic code.',
          'Reserve model calls for genuinely uncertain work: classifying messy natural language, drafting a patch, extracting fields from unstructured PDFs, or synthesizing conflicting evidence. Every unnecessary LLM routing decision adds latency, cost, and variance.',
        ],
      },
      {
        id: 'hard-bounds-and-reflexion',
        heading: 'Bound every loop and pass crisp failure deltas',
        paragraphs: [
          'A retry loop that simply re-runs the exact same prompt rarely helps; it is a slot machine. A Reflexion-style verification loop feeds back the exact deterministic failure ("Line 42: TypeError expected integer, got string; previous attempt failed because null check was missing") so the next attempt has new information.',
          'Always enforce a hard bound on both total attempts and identical-error repeats. If the exact same failure occurs twice in a row, retrying a third time with the same model and context almost never recovers; trigger escalation immediately.',
        ],
        codeTitle: 'Bounded verification loop with duplicate-error stop (TypeScript)',
        code: `async function runBoundedLoop(task: Task, maxAttempts = 3) {
  let lastErrorSignature = '';
  const feedback: string[] = [];

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const candidate = await callModel(task, feedback);
    const check = await runDeterministicVerifier(candidate);
    if (check.passed) return { status: 'shipped', candidate, attempt };

    // Stop early if the model repeats the exact same mistake
    if (check.errorSignature === lastErrorSignature) {
      return escalateToStrongerModelOrHuman(task, check, 'repeated_failure');
    }
    lastErrorSignature = check.errorSignature;
    feedback.push(\`Attempt \${attempt} failed: \${check.diagnostic}\`);
  }
  return escalateToStrongerModelOrHuman(task, feedback, 'budget_exhausted');
}`,
      },
      {
        id: 'escalation-ladders',
        heading: 'Escalate cleanly instead of forcing a confident guess',
        paragraphs: [
          'The worst behavior in an enterprise agent is guessing confidently when stuck. Build a clear escalation ladder into every control graph: Attempt 1 to 2 on a fast model, Attempt 3 escalated to a frontier reasoning model with fresh context, and if verification still fails, route a clean failure packet to a human queue.',
          'Escalation rates also become one of your best product telemetry signals: a sudden spike in escalations tells your team immediately that an upstream API changed or a new edge case appeared in customer traffic.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Put determinism on the edges',
        body: 'Write routing, validation, permissions, and state transitions in ordinary code while isolating the model to the uncertain step.',
      },
      {
        title: 'Every loop needs a hard bound',
        body: 'Cap maximum attempts and stop early on identical repeated errors so a failing loop never spins out of control.',
      },
      {
        title: 'Escalate instead of guessing',
        body: 'When verification fails past the loop budget, hand off to a stronger model or a human operator with the full failure trace.',
      },
    ],
    failureModes: [
      {
        mode: 'Silent infinite retry spin',
        symptom: 'A customer request hangs for 12 minutes and burns 200K tokens retrying a malformed tool call.',
        cause: 'The loop exits only when the model emits a success tool call, with no max-iteration counter or duplicate-error detector.',
        fix: 'Enforce a hard `max_attempts` ceiling and short-circuit immediately when two attempts produce the same error signature.',
      },
      {
        mode: 'LLM-decided routing drift',
        symptom: 'Compliance-sensitive tickets occasionally bypass legal review after a minor prompt wording tweak.',
        cause: 'Policy routing was delegated to an LLM prompt instead of deterministic rules.',
        fix: 'Move all compliance, dollar-threshold, and permission routing into explicit tested code edges.',
      },
      {
        mode: 'Framework bloat hiding simple state flow',
        symptom: 'Engineers cannot debug why node C executed twice because graph transitions are buried under opaque framework abstractions.',
        cause: 'Adopted a heavy orchestration framework for a workflow with 4 nodes and 1 retry loop.',
        fix: 'Keep control graphs small, explicitly typed, and inspectable; use plain code loops until you genuinely need durable graph checkpointing.',
      },
    ],
    checklist: [
      'Audit every graph edge and convert any rule-based LLM routing decision into deterministic code.',
      'Attach explicit `max_attempts`, wall-clock timeout, and duplicate-error breakers to every cycle.',
      'Pass concrete verifier error messages (not generic "try again") into the next loop turn.',
      'Define a clean escalation path (stronger model -> human operator) whenever the loop budget runs out.',
      'Emit metrics for attempt count, pass-on-first-try rate, and escalation rate per node.',
    ],
    whenNotToUse: 'Do not force a multi-node graph onto simple linear chains (retrieve -> draft -> validate) that have no branching or retry cycles; plain sequential code is easier to read and debug.',
    executiveTakeaway: 'Control graphs are how you reconcile probabilistic AI with enterprise reliability standards. By putting deterministic code on every compliance, billing, and state-transition edge, you make AI systems auditable by traditional engineering and risk teams.',
    primaryPaper: {
      citation: 'Reflexion: Language Agents with Verbal Reinforcement Learning, Shinn et al. (NeurIPS 2023)',
      url: 'https://arxiv.org/abs/2303.11366',
    },
    resources: [
      {
        title: 'LangGraph Concepts: Graphs and Cycles',
        source: 'LangChain Docs',
        url: 'https://langchain-ai.github.io/langgraph/',
        note: 'Clear architectural guide to state schemas, conditional edges, and cyclic verification graphs.',
      },
      {
        title: 'Building effective agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/building-effective-agents',
        note: 'Shows how evaluator-optimizer loops and deterministic routing outperform free-form loops.',
      },
      {
        title: 'Reflexion: Verbal Reinforcement Learning',
        source: 'NeurIPS / arXiv',
        url: 'https://arxiv.org/abs/2303.11366',
        note: 'Foundational work on feeding explicit failure reflections back into bounded retry loops.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Laya and RLCD: fast decisions for AI workflows',
        href: '/insights/laya-rlcd-system-one/',
        note: 'Use calibrated fast classifiers on graph edges for low-latency routing and gating.',
      },
    ],
    relatedSlugs: ['harness-engineering', 'model-and-token-routing', 'long-horizon-reliability'],
  },
  {
    number: '18',
    slug: 'long-horizon-reliability',
    title: 'Long-Horizon Reliability',
    shortTitle: 'Long-Horizon Reliability',
    kicker: 'GOAL DRIFT',
    cluster: 'control',
    readTime: '10 min',
    tldr: 'Long-horizon reliability is keeping an autonomous agent accurate across multi-hour runs where small errors compound, goals drift, and failures stay silent until the end. Surviving long horizons requires periodic goal restatement and external verification of real world state.',
    oneLiner: 'Stop compounding errors and silent goal drift over multi-hour runs with periodic state-verifying checkpoints.',
    humanAnalogy: {
      heading: 'A ship navigator taking fresh star sightings instead of trusting dead reckoning',
      paragraphs: [
        'If a ship steers across an ocean solely by dead reckoning ("we held heading 270 at 12 knots, so we must be near Lisbon"), a 2-degree current drift compounds quietly over days until the crew hits rocks 100 miles off course. Real navigators take independent fixes against GPS, stars, or landmarks at fixed intervals to reset accumulated error back to zero.',
        'Long-running agents suffer from digital dead reckoning. If an agent guesses at step 8 that a migration ran cleanly and never checks the real database schema, steps 9 through 80 build an elaborate tower on top of a false premise.',
      ],
    },
    whyNow2027: [
      'In March 2025, METR published its landmark study measuring the 50%-task-completion time horizon of frontier AI models, finding an exponential doubling roughly every 7 months across 2019 to 2025. Follow-up updates through 2026 showed that pace accelerating on recent frontier releases toward a roughly 3.5 to 4 month doubling time, pushing agents into multi-hour engineering and research tasks.',
      'That exponential curve creates a trap for teams: a 98 percent per-step accuracy looks stellar on a 3-step demo (94 percent end-to-end), but across 50 sequential steps without error correction, 0.98^50 collapses to 36 percent. Crossing from 10-minute scripts to 8-hour autonomous runs is strictly an engineering problem of error-resetting checkpoints and real-state verification.',
    ],
    diagram: {
      figureNumber: 'FIG. 18',
      title: 'Compounding goal drift vs state-verifying checkpoints over multi-hour runs',
      subtitle: 'Without periodic ground-truth checks, small assumptions drift quietly into silent failure',
      stages: [
        {
          label: 'Unchecked trajectory (dead reckoning)',
          layout: 'row',
          nodes: [
            { tag: 'HR 0.5', title: 'Minor wrong assumption', detail: 'Assumes flag defaults to true' },
            { tag: 'HR 2.0', title: 'Goal drift', detail: 'Refactors wrong module cleanly', tone: 'warn' },
            { tag: 'HR 4.0', title: 'Silent failure', detail: 'Reports "all done" with broken prod path', tone: 'danger' },
          ],
        },
        {
          label: 'Checkpointed trajectory (ground-truth fixes)',
          layout: 'row',
          nodes: [
            { tag: 'CKPT 1 · HR 0.5', title: 'Restate original goal', detail: 'Compare diff against immutable spec', tone: 'accent' },
            { tag: 'CKPT 2 · HR 1.5', title: 'Verify real external state', detail: 'Run actual tests, inspect files/DB directly', tone: 'success' },
            { tag: 'CKPT 3 · HR 3.0', title: 'Clean milestone commit', detail: 'Reset context window from verified state', tone: 'primary' },
          ],
        },
      ],
      feedbackLoop: 'Every checkpoint compares ACTUAL external state (git diff, DB rows, test exit codes) against the original objective, never trusting the agent\'s own self-report.',
      metrics: [
        { label: '0.98^50 unverified', value: '36.4% survival', tone: 'danger' },
        { label: 'METR doubling pace', value: '~3.5 to 4 mo (2024 to 2026)', tone: 'accent' },
        { label: 'Core antidote', value: 'Ground-truth checkpoints', tone: 'success' },
      ],
      caption: 'Small errors compound over hours, so checkpoints restate the goal and verify real external state.',
    },
    sections: [
      {
        id: 'compounding-math-of-long-runs',
        heading: 'The brutal math of compounding step errors',
        paragraphs: [
          'Every autonomous step has a small non-zero chance of misreading a file, losing a constraint in the middle of a long context window (the "Lost in the Middle" effect), or misinterpreting a tool response. Without recovery, end-to-end reliability decays exponentially with horizon length: p^N.',
          'The only way to break exponential decay is turning one 60-step chain into six independent 10-step milestones separated by hard verification gates. When Milestone 2 is verified against ground truth and committed, its error probability resets before Milestone 3 begins.',
        ],
      },
      {
        id: 'verify-real-state-not-self-reports',
        heading: 'Never trust an agent\'s status report without reading ground truth',
        paragraphs: [
          'Models are trained to sound helpful and decisive. Over long runs, they frequently suffer from "completion hallucination": summarizing that a service restarted, a migration succeeded, or all edge cases were checked when the underlying command timed out or printed a warning.',
          'Build checkpoint verifiers that inspect real external state directly: `git status`, real test runner exit codes, actual HTTP health checks, or row counts in staging. Feed those raw observations into a fresh context window alongside the original immutable goal.',
        ],
        codeTitle: 'Milestone checkpoint verifier (JSON)',
        code: `{
  "milestone": "M2-backfill-worker",
  "original_goal_hash": "sha256:9f2a1c",
  "ground_truth_probes": [
    { "probe": "git_diff_clean_scope", "expected": "only src/workers/**", "actual": "pass" },
    { "probe": "pytest_integration", "expected": "exit_code == 0", "actual": "exit_code == 0" },
    { "probe": "staging_row_parity", "expected": "delta == 0", "actual": "delta == 14 (FAIL)" }
  ],
  "action": "halt_and_reconcile_milestone_2"
}`,
      },
      {
        id: 'context-refresh-at-milestones',
        heading: 'Reset context at every verified milestone',
        paragraphs: [
          'Long-horizon runs accumulate dead ends: old stack traces, abandoned approaches, and superseded file contents. Even if the model fits inside a 200K token window, stale hypotheses bias later reasoning.',
          'After a milestone passes verification and commits to git or durable storage, start the next milestone in a clean session seeded only with: (1) the immutable top-level spec, (2) the structured progress ledger, and (3) pointers to current verified artifacts.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Errors compound exponentially',
        body: 'An unverified assumption at minute 10 becomes 40 wasted steps by hour 3; break long tasks into verified milestones.',
      },
      {
        title: 'Restate the original goal at checkpoints',
        body: 'Re-anchor periodically against the immutable brief so sub-problem tangents never hijack the main objective.',
      },
      {
        title: 'Verify real state, not status summaries',
        body: 'Check actual files, database rows, git diffs, and test exit codes instead of believing the agent\'s narrative that everything worked.',
      },
    ],
    failureModes: [
      {
        mode: 'Silent completion hallucination',
        symptom: 'A 3-hour migration finishes with a polished summary claiming 100 percent success, while 20 percent of records were silently skipped.',
        cause: 'The harness accepted the agent\'s prose summary without running an independent state-parity probe.',
        fix: 'Attach deterministic ground-truth probes (row counts, checksums, test exit codes) to every milestone gate.',
      },
      {
        mode: 'Sub-goal tangent drift',
        symptom: 'Asked to fix one billing timeout, an autonomous agent spends two hours refactoring an unrelated logging library.',
        cause: 'Original goal and allowed file scope were buried 100K tokens back in chat history.',
        fix: 'Pin the immutable goal and allowed file scope at the top of every checkpoint and enforce scope checks on `git diff`.',
      },
      {
        mode: 'Context poisoning from abandoned attempts',
        symptom: 'After three failed debugging ideas, the agent keeps looping back to code snippets from attempt 1.',
        cause: 'Failed explorations remain in the active conversation window indefinitely.',
        fix: 'Compact or reset the context window cleanly at verified milestones and evict discarded stack traces.',
      },
    ],
    checklist: [
      'Break any task longer than 15 minutes into discrete milestones with independent verification probes.',
      'Pin the immutable original objective and scope boundaries so they are never compacted away.',
      'Verify real external state (files, tests, API responses) at every milestone rather than trusting prose status updates.',
      'Start fresh sessions between verified milestones to clear stale hypotheses and context rot.',
      'Track end-to-end completion rate across horizon buckets (15m, 1h, 4h) rather than only single-turn accuracy.',
    ],
    whenNotToUse: 'Short, single-turn tasks under a minute do not need milestone resets; adding multi-checkpoint orchestration there just adds latency.',
    executiveTakeaway: 'METR\'s time-horizon curve means tasks that feel slightly out of reach for autonomous agents today will sit squarely inside their envelope within 12 months. Teams that invest now in milestone verification and real-state probes will ride that capability wave cleanly; teams relying on unverified long prompts will hit silent failures at scale.',
    primaryPaper: {
      citation: 'Measuring AI Ability to Complete Long Tasks, Kwa et al., METR (2025)',
      url: 'https://arxiv.org/abs/2503.14499',
    },
    resources: [
      {
        title: 'Measuring AI Ability to Complete Long Tasks',
        source: 'METR Research',
        url: 'https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/',
        note: 'Primary benchmark tracking exponential growth in 50%-completion task horizons.',
      },
      {
        title: 'Effective harnesses for long-running agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents',
        note: 'Concrete multi-session checkpointing and progress-tracking patterns.',
      },
      {
        title: 'Lost in the Middle: How Language Models Use Long Contexts',
        source: 'Stanford / arXiv',
        url: 'https://arxiv.org/abs/2307.03172',
        note: 'Empirical explanation of why pinned constraints decay when buried deep inside long histories.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Latent Signals: what model internals tell us before the loss curve does',
        href: '/insights/latent-signals-activation-probing/',
        note: 'A parallel lesson in measuring hidden internal drift early instead of waiting for end-of-run failure.',
      },
    ],
    relatedSlugs: ['persistent-agents', 'context-engineering-compaction', 'agent-evals-trajectory-grading'],
  },
];
