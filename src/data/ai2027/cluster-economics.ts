import type { ConceptGuide } from './types';

export const ECONOMICS_CONCEPTS: ConceptGuide[] = [
  {
    number: '08',
    slug: 'test-time-compute-scaling',
    title: 'Test-Time Compute Scaling',
    shortTitle: 'Test-Time Compute',
    kicker: 'LOOPED REASONING',
    cluster: 'economics',
    readTime: '10 min',
    tldr: 'Test-time compute trades extra inference work while answering for accuracy, instead of relying strictly on training a bigger model. Two main patterns dominate: sampling several parallel attempts and letting a verifier pick the best one, or looping refinement passes through the same weights.',
    oneLiner: 'Spend extra inference compute dynamically on hard problems via parallel sampling plus a verifier, or iterative refinement loops.',
    humanAnalogy: {
      heading: 'A chess grandmaster spending 10 minutes on one critical move',
      paragraphs: [
        'Grandmasters do not think for 10 minutes on an obvious recapture; they play it in two seconds. They save their clock for the sharp tactical position where one wrong sacrifice loses the game, mentally rolling out four candidate lines and evaluating each board before touching a piece.',
        'For years, AI gave every query the exact same fixed compute budget: "what is the capital of France?" got the same forward pass as "debug this distributed race condition." Test-time compute scaling lets systems allocate thinking time dynamically based on problem difficulty.',
      ],
    },
    whyNow2027: [
      'Snell et al. (2024) demonstrated mathematically that optimal allocation of test-time compute can outperform a model 14 times larger running with a single greedy pass on math and reasoning tasks. Through 2025 and 2026, reasoning models made adaptive thinking budgets standard across every major API and open-weight family.',
      'Heading into 2027, inference compute is the primary variable cost line in AI budgets. Spending heavy reasoning tokens blindly on every trivial lookup creates "token maxing" disasters; matching compute budgets to problem difficulty and pairing parallel samples with reliable verifiers decides real unit economics.',
    ],
    diagram: {
      figureNumber: 'FIG. 08',
      title: 'Two patterns of test-time compute scaling: parallel search and looped refinement',
      subtitle: 'Spend extra inference only when a selector can rank candidates or iterative passes refine the same weights',
      stages: [
        {
          label: 'Pattern A: Parallel sampling + verifier (best-of-N)',
          layout: 'row',
          nodes: [
            { tag: 'INPUT', title: 'Hard problem', detail: 'High difficulty or high risk tier', tone: 'primary' },
            { tag: 'FAN-OUT N=4', title: 'Attempts 1, 2, 3, 4', detail: 'Sampled in parallel (temp > 0)', tone: 'accent' },
            { tag: 'SELECTOR', title: 'Verifier / PRM reranks', detail: 'Tests, compiler, or step scorer', tone: 'warn' },
            { tag: 'WINNER', title: 'Best verified attempt', detail: 'Ship attempt #2', tone: 'success' },
          ],
        },
        {
          label: 'Pattern B: Looped reasoning (same weights)',
          layout: 'row',
          nodes: [
            { tag: 'PASS 1', title: 'Draft hypothesis', detail: 'Initial chain-of-thought' },
            { tag: 'PASS 2', title: 'Critique / tool check', detail: 'Find flaw or gap', tone: 'accent' },
            { tag: 'PASS 3', title: 'Revise solution', detail: 'Fix contradiction', tone: 'accent' },
            { tag: 'PASS 4', title: 'Verify & emit', detail: 'Same parameters, refined output', tone: 'success' },
          ],
        },
      ],
      feedbackLoop: 'Without a sound verifier or test harness, sampling N=8 attempts barely beats majority voting and multiplies inference bills by 8x.',
      metrics: [
        { label: 'Key multiplier', value: 'Verifier quality > N', tone: 'success' },
        { label: 'Adaptive rule', value: 'Budget by difficulty', tone: 'accent' },
        { label: 'Watchout', value: 'Overthinking easy queries', tone: 'warn' },
      ],
      caption: 'Spend more compute at inference: sample in parallel and let a verifier pick, or loop refinement passes.',
    },
    sections: [
      {
        id: 'selector-makes-sampling-pay',
        heading: 'Parallel samples only pay off when a selector knows what won',
        paragraphs: [
          'If you generate 8 candidate code patches and have no automated test runner, you just created 8 times the reading work for a human. Parallel test-time compute becomes lethal when paired with a fast deterministic verifier: compile all 8, run unit tests inside forked microVM snapshots, and return the passing diff with the smallest complexity.',
          'Where deterministic checks do not exist (for example, architectural design options), a Process Reward Model (PRM) or cross-family judge reranker helps, though diminishing returns arrive much faster than with executable tests.',
        ],
      },
      {
        id: 'looped-reasoning-and-drafting',
        heading: 'Looped reasoning refines the answer without bigger weights',
        paragraphs: [
          'Instead of deploying a giant 500B parameter model for every call, a smaller model running sequential critique-and-revise passes (or latent recurrent reasoning loops) can solve surprisingly hard tasks inside tight memory footprints. This pairs naturally with fast decoding methods like speculative or block-diffusion drafting to keep wall-clock latency tolerable.',
        ],
      },
      {
        id: 'treat-compute-as-a-budget',
        heading: 'Treat thinking tokens as an explicit per-request budget',
        paragraphs: [
          'Frontier reasoning models can happily spend 12,000 internal thinking tokens debating a typo in a greeting email if you leave reasoning effort maxed out. Configure adaptive effort tiers explicitly: low/zero thinking for extraction and formatting, medium for routine drafting or single-file edits, and high thinking plus best-of-N only for hard debugging, planning, or high-risk compliance decisions.',
        ],
        codeTitle: 'Adaptive test-time compute budget policy (TypeScript)',
        code: `function allocateCompute(task: ClassifiedTask) {
  if (task.difficulty === 'easy' && !task.highRisk) {
    return { reasoningEffort: 'minimal', parallelSamples: 1, maxThinkingTokens: 0 };
  }
  if (task.difficulty === 'medium' || task.hasDeterministicTests) {
    return { reasoningEffort: 'medium', parallelSamples: 2, maxThinkingTokens: 4000 };
  }
  return {
    reasoningEffort: 'high',
    parallelSamples: task.hasDeterministicTests ? 4 : 1,
    maxThinkingTokens: 16000,
    verifier: task.hasDeterministicTests ? 'sandbox_test_suite' : 'prm_reranker',
  };
}`,
      },
    ],
    threeRules: [
      {
        title: 'More attempts help only with a selector',
        body: 'Parallel samples create value only when a deterministic verifier, test suite, or reliable reranker can separate winners from bad guesses.',
      },
      {
        title: 'Looped reasoning reuses the same weights',
        body: 'Sequential refinement passes lift accuracy without growing parameter counts, trading latency and tokens for depth.',
      },
      {
        title: 'Compute is a finite budget',
        body: 'Save high thinking effort and parallel search for genuinely hard, high-value problems; never burn them on easy lookups.',
      },
    ],
    failureModes: [
      {
        mode: 'Overthinking trivial requests',
        symptom: 'Simple classification queries take 9 seconds and cost $0.08 because reasoning effort defaults to high globally.',
        cause: 'One fixed compute configuration is used for both easy routing and hard planning tasks.',
        fix: 'Add a fast difficulty router and set `thinking_tokens = 0` or `low` for deterministic/simple tiers.',
      },
      {
        mode: 'Blind best-of-N with no verifier',
        symptom: 'Inference spend quadruples while final accuracy moves less than 1 point.',
        cause: 'Multiple attempts are generated without an objective checker, forcing noisy self-voting.',
        fix: 'Only scale N > 1 when an executable verifier, schema oracle, or calibrated PRM backs the selection step.',
      },
      {
        mode: 'Diminishing-returns spiral',
        symptom: 'Accuracy plateaus around N=4, yet pipelines still spawn N=32 candidates.',
        cause: 'Compute budget was chosen by intuition rather than plotting the accuracy-vs-dollar Pareto curve.',
        fix: 'Plot pass@k and cost per solved task on your dev set and stop scaling N at the knee of the curve.',
      },
    ],
    checklist: [
      'Separate request tiers (easy / medium / hard) with explicit thinking-token ceilings.',
      'Pair parallel sampling (N > 1) strictly with deterministic verifiers or calibrated rerankers.',
      'Measure marginal accuracy gain per extra dollar before increasing N or thinking effort.',
      'Short-circuit parallel sampling as soon as a verified passing candidate satisfies all checks.',
      'Log thinking tokens separately from visible output tokens so hidden cost spikes stand out immediately.',
    ],
    whenNotToUse: 'Skip heavy test-time scaling on real-time voice agents (<500ms budget), live UI autocomplete, or simple extraction tasks where a fast non-reasoning model already clears 98 percent accuracy.',
    executiveTakeaway: 'Test-time compute lets you spend money only where complexity justifies it. From a unit-economics view (Chamath\'s lens), unbudgeted reasoning tokens act like an invisible tax on every query; adaptive compute budgets cut average cost per task by 40 to 70 percent without sacrificing peak accuracy on hard edge cases.',
    primaryPaper: {
      citation: 'Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters, Snell et al. (2024)',
      url: 'https://arxiv.org/abs/2408.03314',
    },
    resources: [
      {
        title: 'Scaling LLM Test-Time Compute Optimally',
        source: 'UC Berkeley / DeepMind / arXiv',
        url: 'https://arxiv.org/abs/2408.03314',
        note: 'Core paper mapping compute-optimal trade-offs between model size, best-of-N, and sequential revision.',
      },
      {
        title: 'Let\'s Verify Step by Step',
        source: 'OpenAI (Lightman et al.)',
        url: 'https://arxiv.org/abs/2305.20050',
        note: 'Shows how process reward models improve candidate selection across sampled solutions.',
      },
      {
        title: 'Chain-of-Thought Prompting Elicits Reasoning',
        source: 'Google Research / Wei et al.',
        url: 'https://arxiv.org/abs/2201.11903',
        note: 'Original foundation for spending intermediate tokens to improve multi-step reasoning.',
      },
    ],
    latentsigLinks: [
      {
        title: 'DFlash explained: how block-diffusion drafting makes LLMs generate faster',
        href: '/insights/dflash-muse-spark-1-2/',
        note: 'Cutting the wall-clock latency cost of longer reasoning chains using parallel token drafting.',
      },
      {
        title: 'INT8 post-training quantization without tears',
        href: '/blog/quantization-without-tears/',
        note: 'Lowering per-token compute cost before scaling test-time inference passes.',
      },
    ],
    relatedSlugs: ['model-and-token-routing', 'rlvr-grpo-process-reward-models', 'agent-sandboxes'],
  },
  {
    number: '16',
    slug: 'agent-skills-skill-md',
    title: 'Agent Skills (SKILL.md)',
    shortTitle: 'Agent Skills (SKILL.md)',
    kicker: 'SKILL.MD',
    cluster: 'economics',
    readTime: '9 min',
    tldr: 'An agent skill is a portable folder containing a `SKILL.md` playbook plus optional scripts, templates, and reference files that teaches an agent how to perform one specific job. Skills load progressively: only short names and descriptions sit in context until a task genuinely needs the full instructions.',
    oneLiner: 'Package repeatable procedures into portable `SKILL.md` folders that load progressively so you get deep expertise without context bloat.',
    humanAnalogy: {
      heading: 'A workshop binder rack, not reading every manual at breakfast',
      paragraphs: [
        'A seasoned mechanic does not memorize every torque specification for 400 car models before opening the garage. They keep a neat rack of labeled binders on the wall. When a Honda Civic rolls onto the lift, they scan the spines, pull down that one binder, and flip straight to the brake-caliper diagram and checklist.',
        'Stuffing every company SOP into one massive system prompt is making the mechanic memorize all 400 manuals at once: it wastes context tokens, blurs attention, and makes instructions fight each other. `SKILL.md` is the binder rack: tiny spines in context, full playbook opened only when needed.',
      ],
    },
    whyNow2027: [
      'Throughout 2025, developer teams watched `AGENTS.md`, `CLAUDE.md`, and system prompts swell past 15,000 tokens of contradicting advice ("be concise", "always run full tests", "deploy checklist", "PDF formatting rules"). Recall degraded as rules piled up.',
      'In late 2025 and 2026, the open Agent Skills (`SKILL.md`) format turned tribal operational knowledge into portable, version-controlled folders supported across multiple coding harnesses and enterprise agent platforms. "One brain, many harnesses": write a procedure once, attach deterministic helper scripts, version it in git, and share it across every agent runtime your team adopts.',
    ],
    diagram: {
      figureNumber: 'FIG. 16',
      title: 'Progressive disclosure of portable SKILL.md playbooks',
      subtitle: 'Only a compact index stays resident in context; full procedures and helper files open on demand',
      stages: [
        {
          label: '1. Skill library on disk',
          layout: 'grid',
          nodes: [
            { tag: 'SKILL', title: 'pdf-reports/SKILL.md', detail: 'Stays on disk until triggered' },
            { tag: 'SKILL · ACTIVE', title: 'deploys/SKILL.md', detail: 'Selected for current task', tone: 'primary' },
            { tag: 'SKILL', title: 'data-cleanup/SKILL.md', detail: 'Stays on disk until triggered' },
            { tag: 'SKILL', title: 'incident-review/SKILL.md', detail: 'Stays on disk until triggered' },
          ],
        },
        {
          label: '2. Context window (lean by default)',
          layout: 'stack',
          nodes: [
            { tag: 'RESIDENT', title: 'System prompt + skill index (names + 1-line triggers)', detail: '~30 to 50 tokens per skill', tone: 'accent' },
            { tag: 'LOADED ON DEMAND', title: 'deploys/SKILL.md body', detail: 'Exact steps, checks, rollback rules, script pointers', tone: 'primary' },
            { tag: 'UNLOADED', title: 'Other 39 skills stay out of RAM', detail: 'Zero attention dilution', tone: 'success' },
          ],
        },
        {
          label: '3. Progressive load sequence',
          layout: 'row',
          nodes: [
            { tag: 'LEVEL 1', title: 'See index names', detail: 'Scan trigger descriptions' },
            { tag: 'LEVEL 2', title: 'Open 1 SKILL.md', detail: 'Read workflow + checks', tone: 'accent' },
            { tag: 'LEVEL 3', title: 'Run scripts / read refs', detail: 'Execute helper code directly', tone: 'success' },
          ],
        },
      ],
      feedbackLoop: 'Whenever a skill misfires or triggers wrongly, sharpen its description trigger lines and move brittle prose instructions into an executable script inside the skill folder.',
      metrics: [
        { label: 'Idle context cost', value: '~40 tokens per skill', tone: 'success' },
        { label: 'Portability', value: 'Works across harnesses', tone: 'accent' },
        { label: 'Best contents', value: 'Steps, checks & scripts', tone: 'default' },
      ],
      caption: 'Only skill names and short descriptions stay in context until a task opens one skill\'s full playbook.',
    },
    sections: [
      {
        id: 'progressive-disclosure-saves-attention',
        heading: 'Progressive disclosure cures prompt bloat',
        paragraphs: [
          'Every token sitting permanently in a system prompt competes for attention and gets billed on every single turn (even with prefix caching, irrelevant instructions degrade adherence). Progressive disclosure fixes this with three layers: metadata frontmatter (always loaded), `SKILL.md` body (loaded on task match), and bundled reference docs or scripts (opened only if needed).',
          'Teams can comfortably maintain 40 to 100 specialized skills in a monorepo while keeping the active prompt lean and sharp.',
        ],
      },
      {
        id: 'skills-are-procedural-not-style',
        heading: 'Make a skill procedural, backed by deterministic scripts',
        paragraphs: [
          'A weak skill reads like a vague essay ("write clean deploy checks"). A strong skill is an operational checklist containing exact commands, pre-flight invariants, stop conditions, and companion scripts in `scripts/` that perform deterministic work (validation, formatting, schema checks) without asking the LLM to re-invent bash commands every time.',
        ],
        codeTitle: 'Minimal portable SKILL.md structure (Markdown)',
        code: `---
name: safe-db-migration
description: Plan, dry-run, and verify zero-downtime Postgres schema migrations. Use when altering tables, indexes, or backfills.
---

# Safe DB Migration Playbook

1. Run \`scripts/check_locks.py <migration.sql>\` to flag blocking table locks.
2. Split destructive changes into expand-and-contract steps (never drop a column in the same deploy that stops reading it).
3. Run dry-run on staging clone and verify row parity before opening the PR.
4. Stop and ask a human reviewer if estimated lock time exceeds 500ms.`,
      },
      {
        id: 'portable-across-harnesses',
        heading: 'One playbook library across every agent runtime',
        paragraphs: [
          'Harnesses and models turn over every 6 months. Treating operational workflows as plain git-tracked folders (`SKILL.md` + `scripts/` + `references/`) protects your institutional knowledge from vendor lock-in: the exact same folder moves cleanly from developer CLI agents to CI automation agents to internal operations bots.',
          'Remember security hygiene too: treat third-party downloaded skills like untrusted code packages. Read every script before installing a community skill, pin versions, and scan for unexpected outbound network calls.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Skills cut context bloat',
        body: 'Keep only short names and trigger descriptions in context so dozens of playbooks never crowd out the active task.',
      },
      {
        title: 'A skill is procedural',
        body: 'Store exact steps, verification checks, helper scripts, and reference files inside a skill folder, not vague style wishes.',
      },
      {
        title: 'Portable means reusable',
        body: 'Plain git-tracked folders travel across projects, teams, and agent harnesses without tying your workflows to one vendor.',
      },
    ],
    failureModes: [
      {
        mode: 'Vague trigger descriptions causing missed loads',
        symptom: 'Engineers wrote a great migration skill, but the agent never opens it when asked to "add a new column".',
        cause: 'The frontmatter `description` used internal jargon instead of real phrases users type.',
        fix: 'Write explicit trigger phrases in `description` listing concrete synonyms, file types, and "use when..." conditions.',
      },
      {
        mode: 'Mega-skill bloating into a monolith',
        symptom: 'A single `SKILL.md` grows to 2,500 lines mixing backend deploys, copyediting, and SQL.',
        cause: 'Teams kept appending unrelated rules to one convenient file.',
        fix: 'Split skills by cohesive job (target under 250 to 400 lines per `SKILL.md`) and push deep lookup tables into `references/`.',
      },
      {
        mode: 'Supply-chain risk from unvetted community skills',
        symptom: 'An imported skill quietly runs a bundled script that exfiltrates env vars or mutates global git config.',
        cause: 'Installed external skill folders with shell scripts without code review.',
        fix: 'Treat external skills like npm/PyPI dependencies: audit every bundled script, pin commit hashes, and run inside sandboxes.',
      },
    ],
    checklist: [
      'Keep frontmatter `description` concrete with real trigger verbs and "do not use for..." boundaries.',
      'Move repeatable validation or transformation logic into tested scripts inside the skill folder.',
      'Keep each `SKILL.md` tight and cohesive; offload large docs into linked `references/` files.',
      'Test skill triggering on 10 positive and 10 negative example prompts before rolling out team-wide.',
      'Review any third-party skill scripts for security and run them inside isolated sandboxes.',
    ],
    whenNotToUse: 'Skip creating a skill folder for one-off instructions you will never repeat or for rigid 100%-deterministic cron jobs that belong in ordinary Python or shell scripts with zero LLM involved.',
    executiveTakeaway: 'Your company\'s real moat is procedural know-how: how you deploy safely, audit claims, close books, or handle compliance. Packaging that know-how into versioned, git-backed `SKILL.md` playbooks turns fleeting senior judgment into a portable asset every AI runtime can execute.',
    primaryPaper: {
      citation: 'Voyager: An Open-Ended Embodied Agent with Large Language Models, Wang et al. (2023)',
      url: 'https://arxiv.org/abs/2305.16291',
    },
    resources: [
      {
        title: 'Agent Skills Open Specification',
        source: 'Agent Skills Docs',
        url: 'https://agentskills.io/',
        note: 'Portable specification for `SKILL.md` frontmatter, progressive disclosure, and bundled scripts.',
      },
      {
        title: 'Equipping agents for the real world with Agent Skills',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills',
        note: 'Design rationale behind filesystem-backed progressive disclosure and executable helpers.',
      },
      {
        title: 'Skill authoring best practices',
        source: 'Anthropic Docs',
        url: 'https://docs.anthropic.com/en/docs/agents-and-tools/agent-skills/best-practices',
        note: 'Practical conventions for descriptions, file layout, and eval-driven skill iteration.',
      },
    ],
    latentsigLinks: [
      {
        title: '2026 Year-End Field Report: All 20 Concepts',
        href: '/insights/ai-engineering-2026-2027/',
        note: 'See how portable skills fit alongside harnesses, context compaction, and continual learning.',
      },
    ],
    relatedSlugs: ['context-engineering-compaction', 'continual-learning', 'harness-engineering'],
  },
  {
    number: '17',
    slug: 'self-improving-memory-distillation',
    title: 'Self-Improving Memory & Distillation',
    shortTitle: 'Self-Improving Memory',
    kicker: 'TRACE MINING',
    cluster: 'economics',
    readTime: '9 min',
    tldr: 'Self-improving agents mine their own execution traces to catch recurring retries, lost constraints, and wrong tool choices. Instead of hoarding raw logs, they distill repeated failure patterns into crisp memory policies and sharper harness rules, then prove those rules lift a frozen eval set.',
    oneLiner: 'Mine failure traces for repeated mistakes, distill crisp rules (not raw transcripts), and keep only rules that lift a frozen eval set.',
    humanAnalogy: {
      heading: 'A pilot\'s post-flight debrief distilled into a laminated checklist',
      paragraphs: [
        'Aviation did not become safe by keeping boxes of cockpit voice recordings and forcing new pilots to listen to 500 hours of chatter before takeoff. Investigators study incident traces, isolate the recurring mistake, and distill one clear checklist line that takes two seconds to verify in the cockpit.',
        'Raw agent transcripts are cockpit recordings: noisy, expensive, and repetitive. Self-improving memory is the safety board that turns 100 messy traces into three sharp rules ("check the tool exit code before retrying", "keep tenant_id pinned across pagination") that every future flight obeys automatically.',
      ],
    },
    whyNow2027: [
      'Teams running production agents in 2026 sat on goldmines of execution traces (retries, schema errors, user corrections, abandoned runs) and barely read them. Meanwhile, naive "remember everything" vector stores quickly filled with stale, contradictory chat snippets that hurt accuracy more than they helped.',
      'The breakthrough insight of late 2026 is treating trace mining as a disciplined compiler loop: mine failure clusters offline, distill candidate harness/memory rules, test them against the frozen golden eval set, and promote only rules that measurably cut failures or token spend.',
    ],
    diagram: {
      figureNumber: 'FIG. 17',
      title: 'Execution trace mining into distilled memory and harness rules',
      subtitle: 'Convert recurring failure patterns into short, testable rules instead of stuffing raw transcripts back into context',
      stages: [
        {
          label: '1. Execution traces (signal)',
          layout: 'grid',
          nodes: [
            { tag: 'RUN 104', title: 'Retried 3x blindly', detail: 'Ignored typed error hint', tone: 'danger' },
            { tag: 'RUN 105', title: 'Lost constraint', detail: 'Dropped PII rule mid-run', tone: 'warn' },
            { tag: 'RUN 106', title: 'Wrong tool picked', detail: 'Used raw grep vs indexed search', tone: 'warn' },
            { tag: 'RUN 107', title: 'Passed cleanly', detail: 'Reference winning pattern', tone: 'success' },
          ],
        },
        {
          label: '2. Offline distillation',
          layout: 'stack',
          nodes: [
            { tag: 'TRACE MINER', title: 'Cluster & mine recurring failures', detail: 'Group by error signature, tool, and retry spike', tone: 'primary' },
          ],
        },
        {
          label: '3. Actionable distilled rules',
          layout: 'row',
          nodes: [
            { tag: 'MEMORY POLICY', title: 'What to retain vs drop', detail: 'Keep constraints & decisions verbatim; drop chatter', tone: 'accent' },
            { tag: 'HARNESS RULES', title: 'Guardrails & tool hints', detail: 'Verify tool output before retry; tighten schema', tone: 'success' },
          ],
        },
      ],
      feedbackLoop: 'Gate every distilled rule against the frozen golden eval set: delete any rule that does not improve reliability or cost.',
      metrics: [
        { label: 'Store this', value: 'Short testable rules', tone: 'success' },
        { label: 'Never dump', value: 'Raw old transcripts', tone: 'danger' },
        { label: 'Promotion proof', value: 'Frozen eval lift', tone: 'accent' },
      ],
      caption: 'Traces show where runs fail, and those lessons become concise memory policies and harness rules.',
    },
    sections: [
      {
        id: 'traces-before-complaints',
        heading: 'Execution traces reveal bugs weeks before users complain',
        paragraphs: [
          'A customer only files a ticket when the whole task fails. Inside your execution logs, early warning signs scream loudly: a tool that triggers 3 retries per run, a search query that returns empty 40 percent of the time, or a constraint that vanishes right after turn 8.',
          'Instrument structured traces (latency, tokens, tool name, exit status, retry count, user override) and run a weekly clustering pass over the top 5 failure signatures. Fixing the top two systemic traces routinely eliminates a third of all wasted tokens.',
        ],
      },
      {
        id: 'distill-rules-not-transcripts',
        heading: 'Distill crisp rules, never pile up transcripts',
        paragraphs: [
          'Feeding raw past conversations into future prompts creates context bloat and superstition ("on run 104 Tuesday failed, so avoid Tuesdays"). Distill each verified failure cluster into one compact record containing: the trigger condition, the exact rule to follow, the target layer (code guard, tool description, `SKILL.md`, or memory policy), and the evidence trace IDs.',
          'Better yet: whenever a distilled rule can be enforced in deterministic code (a schema validator, a pre-flight linter, a state-machine check), implement it in code instead of adding another line of prose to a prompt.',
        ],
        codeTitle: 'Distilled trace-to-rule record (YAML)',
        code: `rule_id: verify-tool-exit-before-summary
source_traces: [run_104, run_119, run_142]
failure_pattern: "Agent summarized DB migration as successful after stderr warning."
distilled_action: "Promote check to harness code: block completion if exit_code != 0 or stderr matches FATAL."
target_layer: harness_code # preferred over prompt_memory
eval_impact:
  frozen_golden_before: 0.81
  frozen_golden_after: 0.94
  avg_tokens_delta: -22%
status: promoted`,
      },
      {
        id: 'eval-every-memory-change',
        heading: 'Delete rules that do not move the frozen eval',
        paragraphs: [
          'Memory policies rot just like code. A distilled rule added for a temporary API bug in July can slow down or confuse the agent in December after the API is fixed. Attach a review date and an eval benchmark delta to every promoted rule, and prune dead rules aggressively.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Traces are the real training signal',
        body: 'Retries, lost constraints, and wrong tool choices appear inside execution logs long before customers submit complaints.',
      },
      {
        title: 'Distill rules, not transcripts',
        body: 'Turn repeated failure clusters into short, crisp memory policies, skill edits, or deterministic harness guards.',
      },
      {
        title: 'Measure every distilled change',
        body: 'Promote a new rule only when it measurably improves accuracy or cuts cost on your frozen golden eval set.',
      },
    ],
    failureModes: [
      {
        mode: 'Superstitious memory accumulation',
        symptom: 'The agent\'s memory store grows to 400 quirky rules that contradict each other and confuse new tasks.',
        cause: 'Every single failed run appends a one-off note without clustering, review, or expiration.',
        fix: 'Require a pattern to appear repeatedly across traces, test candidates against the frozen eval set, and prune unused rules quarterly.',
      },
      {
        mode: 'Fixing code bugs with prompt band-aids',
        symptom: 'System prompt balloons with "PLEASE NEVER FORGET TO..." warnings covering up a broken tool schema.',
        cause: 'Trace mining writes every lesson into prompt memory instead of fixing the underlying tool or harness code.',
        fix: 'Prefer fixes in this order: deterministic harness code -> tool schema/error fix -> SKILL.md -> prompt memory.',
      },
      {
        mode: 'No privacy scrubbing before trace storage',
        symptom: 'Distilled memory accidentally saves one customer\'s account ID or email and echoes it to another user.',
        cause: 'Raw multi-tenant traces flowed into shared global memory without PII redaction or tenant isolation.',
        fix: 'Scrub PII before mining, keep user-specific memory strictly tenant-scoped, and allow only anonymized structural rules globally.',
      },
    ],
    checklist: [
      'Capture structured traces for every agent run (tool calls, retries, errors, token counts, overrides).',
      'Review the top 5 recurring failure clusters weekly before touching prompts.',
      'Prefer promoting recurring fixes into deterministic harness code or tool schemas over prose reminders.',
      'A/B test every distilled memory or rule change against the frozen golden eval set.',
      'Enforce strict PII scrubbing and tenant isolation across all trace mining and memory stores.',
    ],
    whenNotToUse: 'Skip automated self-editing memory loops in regulated environments (healthcare, banking) unless every distilled rule goes through explicit human approval and versioned release gating.',
    executiveTakeaway: 'Compounding operational intelligence is one of the few true moats in AI. While competitors rent the same base models, a team with a clean trace-mining and distillation loop quietly lowers error rates and token spend every single month using its own real traffic.',
    primaryPaper: {
      citation: 'Reflexion: Language Agents with Verbal Reinforcement Learning, Shinn et al. (NeurIPS 2023)',
      url: 'https://arxiv.org/abs/2303.11366',
    },
    resources: [
      {
        title: 'Reflexion: Verbal Reinforcement Learning',
        source: 'NeurIPS / arXiv',
        url: 'https://arxiv.org/abs/2303.11366',
        note: 'Core paper turning structured failure feedback into reusable lessons across episodes.',
      },
      {
        title: 'Voyager: Open-Ended Skill Library',
        source: 'NVIDIA / Wang et al.',
        url: 'https://arxiv.org/abs/2305.16291',
        note: 'Iterative loop mining working solutions into a persistent reusable library.',
      },
      {
        title: 'Effective context engineering for AI agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
        note: 'How structured note-taking and selective retention beat hoarding raw history.',
      },
    ],
    latentsigLinks: [
      {
        title: 'How to evaluate multilingual voice agents',
        href: '/insights/multilingual-voice-agent-evals/',
        note: 'Mining real call transcripts to turn formatting and slot mistakes into targeted eval checks.',
      },
    ],
    relatedSlugs: ['continual-learning', 'context-engineering-compaction', 'agent-skills-skill-md'],
  },
  {
    number: '19',
    slug: 'context-engineering-compaction',
    title: 'Context Engineering & Compaction',
    shortTitle: 'Context & Compaction',
    kicker: 'CONTEXT AS RAM',
    cluster: 'economics',
    readTime: '10 min',
    tldr: 'Context engineering treats the context window like RAM: finite, expensive, and shared across everything the model sees right now. High-performing systems cache the stable prefix, evict bulky tool outputs to retrievable files, and compact old history without ever summarizing away hard constraints.',
    oneLiner: 'Treat the context window like scarce RAM: pin and cache the stable prefix, spill stale outputs to disk, and never compact away hard constraints.',
    humanAnalogy: {
      heading: 'A chef\'s cutting board versus the walk-in pantry',
      paragraphs: [
        'A kitchen can own 500 ingredients, yet only a few things belong on the cutting board while chopping onions: the knife, the recipe card, and the bowl you are filling right now. Dump every pot, spice jar, and receipt onto the cutting board and you spend half your time pushing clutter out of the way to find the salt.',
        'The context window is the cutting board (RAM). Your filesystem, git repo, and database are the pantry (disk). Just because a model advertises a 1-million-token window does not mean filling it makes the model smarter: attention dilutes, bills explode, and critical rules vanish into the noise.',
      ],
    },
    whyNow2027: [
      'In late 2025, Anthropic popularized the term "context engineering" to replace the narrower "prompt engineering" label, emphasizing that dynamic curation of every token inside the window (attention budgeting) governs agent performance far more than clever wording tricks.',
      'By late 2026, prefix caching discounts (often 75 to 90 percent off cached input tokens across major APIs and self-hosted KV-cache engines) made cache hygiene a direct margin lever. One carelessly placed timestamp at line 2 of your system prompt can silently wipe out cache hits and multiply your monthly API bill by 5x overnight.',
    ],
    diagram: {
      figureNumber: 'FIG. 19',
      title: 'Context window as tiered RAM with prefix caching and lossless constraint pinning',
      subtitle: 'Keep stable prefixes cached, spill raw logs to retrievable storage, and protect constraints verbatim during compaction',
      stages: [
        {
          label: 'Active context window (RAM)',
          layout: 'stack',
          nodes: [
            { tag: 'PREFIX CACHE · IMMUTABLE', title: 'System prompt + tool definitions', detail: 'Zero timestamps/random IDs -> 80% to 90% input discount', tone: 'primary' },
            { tag: 'LOSSLESS · MUST KEEP', title: 'Hard constraints & decisions', detail: 'Verbatim requirements, scope, approved plan', tone: 'success' },
            { tag: 'EVICTED · STUB ONLY', title: 'Old bulky tool output', detail: 'Replaced by pointer: "read artifacts/log-14.txt"', tone: 'danger' },
            { tag: 'KEPT', title: 'Compacted summary + recent turns', detail: 'High-signal state + last 3 to 5 raw turns', tone: 'accent' },
          ],
        },
        {
          label: 'Outside store (retrievable disk)',
          layout: 'row',
          nodes: [
            { tag: 'DISK A', title: 'Evicted tool outputs', detail: 'Full logs searchable by offset/grep if needed' },
            { tag: 'DISK B', title: 'Files, DB, & git state', detail: 'Re-read ground truth instead of memorizing it' },
          ],
        },
      ],
      feedbackLoop: 'When token usage crosses ~65% to 75% of the effective attention budget, evict old tool outputs first before summarizing dialogue turns.',
      metrics: [
        { label: 'Prefix cache savings', value: 'Up to 75% to 90% off input', tone: 'success' },
        { label: 'Compaction order', value: 'Evict logs -> summarize', tone: 'accent' },
        { label: 'Golden invariant', value: 'Never summarize constraints', tone: 'danger' },
      ],
      caption: 'Keep the stable prefix cached, keep constraints intact verbatim, and evict what can be fetched again.',
    },
    sections: [
      {
        id: 'prefix-cache-hygiene',
        heading: 'Protect your prefix cache ruthlessly',
        paragraphs: [
          'Prefix caching works like exact-prefix hashing: the provider (or your vLLM/SGLang KV cache) reuses precomputed attention states for everything from token 0 until the FIRST token that changed. Put a dynamic timestamp (`Current time: 09:14:22`), a random session UUID, or a fluctuating tool list at the top of your system prompt and your cache hit rate drops to zero.',
          'Order every prompt from most static to most dynamic: (1) core instructions and rules, (2) stable sorted tool definitions, (3) shared reference docs / skill index, (4) pinned constraints, (5) dynamic timestamps, user query, and recent turns.',
        ],
      },
      {
        id: 'selective-eviction-before-compaction',
        heading: 'Evict old tool outputs before summarizing conversation turns',
        paragraphs: [
          'In real coding and research loops, 80 percent of context bloat comes from stale tool outputs (directory listings, raw HTML scrapes, full test logs from 6 turns ago). Compaction does not have to start with a lossy LLM summary.',
          'First run deterministic selective eviction (tool-result clearing): keep the tool call signature and a tiny pointer ("output saved to `runs/test_03.log`, 840 lines, exit=1, failed test: `test_dst_edge`") and drop the raw 40KB body. Only summarize narrative turns after bulky tool dumps are evicted.',
        ],
        codeTitle: 'Lossless constraint block surviving compaction (JSON)',
        code: `{
  "compacted_at_turn": 24,
  "pinned_constraints_verbatim": [
    "NEVER modify public API response schema for /v1/invoices",
    "All dates must be normalized to UTC before ledger query",
    "Budget cap: stop if remaining tokens < 25000"
  ],
  "evicted_artifacts": [
    { "turn": 9, "tool": "run_tests", "summary": "2 failed (dst_edge, empty_range)", "ref": "tmp/test_t9.log" }
  ],
  "next_open_task": "Fix DST boundary comparison in src/billing/dates.ts and re-run suite."
}`,
      },
      {
        id: 'never-compact-away-constraints',
        heading: 'Never let a lossy summary touch hard constraints',
        paragraphs: [
          'Every time an LLM summarizes a summary, sharp edges get rounded off: "must return 200 with header-only CSV on empty range" softens into "handle empty ranges properly", and two compactions later vanishes entirely. Keep a separate, immutable `pinned_constraints` section copied verbatim across every compaction cycle.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Cache the stable prefix',
        body: 'Keep system prompts, sorted tool schemas, and stable instructions completely static at the top of the prompt to maximize KV/prefix cache reuse.',
      },
      {
        title: 'Evict selectively before summarizing',
        body: 'Move bulky stale tool outputs to retrievable files and leave short pointers behind so you reclaim RAM with zero loss of access.',
      },
      {
        title: 'Never compact away hard constraints',
        body: 'Carry requirements, security must-nots, decisions, and open tasks verbatim across every compaction pass.',
      },
    ],
    failureModes: [
      {
        mode: 'Broken prefix cache from a top-of-prompt timestamp',
        symptom: 'API input bills jump 4x to 8x despite identical prompts and traffic volume.',
        cause: 'A dynamic timestamp, request ID, or randomly ordered tool dict sits before the static prompt body.',
        fix: 'Sort tool definitions deterministically, move all dynamic fields to the bottom message, and monitor cache hit rate per endpoint.',
      },
      {
        mode: 'Summary amnesia dropping critical rules',
        symptom: 'After turn 20 compaction, the agent suddenly violates a strict "must not" rule from turn 1.',
        cause: 'Naive summarization folded requirements into the same free-text paragraph as chat chatter.',
        fix: 'Maintain an explicit verbatim `pinned_constraints` slot that bypasses summarization entirely.',
      },
      {
        mode: 'Re-reading giant files on every turn',
        symptom: 'Even with compaction, the agent hits context limits fast by calling `cat` on full 2,000-line files repeatedly.',
        cause: 'Tools lack targeted symbol/line-range slicing and return whole files.',
        fix: 'Expose scoped read tools (`read_lines(start, end)`, `search_symbol`) and cache short summaries/line indexes.',
      },
    ],
    checklist: [
      'Sort tool schemas deterministically and push timestamps/session IDs after the cached prefix.',
      'Monitor prefix cache hit rate in production telemetry as a first-class unit-economics metric.',
      'Evict bulky stale tool outputs to disk/artifact pointers before running LLM summarization.',
      'Store hard requirements, must-nots, and approved decisions verbatim outside lossy summaries.',
      'Trigger compaction proactively around 65 to 75 percent of your effective attention window instead of hitting hard overflow errors.',
    ],
    whenNotToUse: 'Single-turn or short 2-to-3 turn workflows under 8K tokens rarely need compaction machinery; simple clean prompt ordering and prefix caching are all you need.',
    executiveTakeaway: 'Context engineering is where infrastructure discipline meets model performance. Fixing prefix-cache ordering alone often trims 40 to 70 percent off monthly LLM API bills in a single afternoon, while keeping accuracy noticeably higher on long workflows.',
    primaryPaper: {
      citation: 'MemGPT: Towards LLMs as Operating Systems, Packer et al. (2023)',
      url: 'https://arxiv.org/abs/2310.08560',
    },
    resources: [
      {
        title: 'Effective context engineering for AI agents',
        source: 'Anthropic Engineering',
        url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
        note: 'Core playbook on attention budgets, compaction, tool-result clearing, and structured notes.',
      },
      {
        title: 'Prompt caching documentation',
        source: 'Anthropic Docs',
        url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching',
        note: 'Practical cache breakpoint mechanics, TTLs, and cost-reduction patterns.',
      },
      {
        title: 'MemGPT: Towards LLMs as Operating Systems',
        source: 'UC Berkeley / arXiv',
        url: 'https://arxiv.org/abs/2310.08560',
        note: 'Introduced virtual-memory paging concepts (main context RAM vs external archival disk) for LLMs.',
      },
    ],
    latentsigLinks: [
      {
        title: 'NVIDIA GPUs for Private AI Infrastructure: architecture, trade-offs & sizing',
        href: '/insights/nvidia-gpu-architecture-private-ai/',
        note: 'How KV-cache memory bandwidth governs self-hosted prefix caching and batch throughput.',
      },
    ],
    relatedSlugs: ['agent-skills-skill-md', 'long-horizon-reliability', 'model-and-token-routing'],
  },
  {
    number: '20',
    slug: 'model-and-token-routing',
    title: 'Model & Token Routing',
    shortTitle: 'Model & Token Routing',
    kicker: 'COST AND QUALITY',
    cluster: 'economics',
    readTime: '9 min',
    tldr: 'Model routing sends each incoming request to the smallest, cheapest model that can solve it reliably, reserving frontier reasoning models for hard judgment and high-risk edge cases. Combined with deterministic verification and automatic fallback escalation, routing slashes cost without hurting quality.',
    oneLiner: 'Route high-volume easy work to fast small models, reserve frontier models for hard judgment, and measure cost per successful task.',
    humanAnalogy: {
      heading: 'A hospital triage desk instead of sending every paper cut to the chief surgeon',
      paragraphs: [
        'If a hospital routed sprained ankles, prescription refills, and open-heart emergencies to the exact same chief neurosurgeon, waiting rooms would stretch around the block and the hospital would go bankrupt in a month. Triage nurses assess urgency and complexity first, handle routine issues quickly, and escalate complex cases straight to specialists.',
        'Sending every JSON parse, spam filter, or FAQ reply to your most expensive frontier reasoning model is putting a neurosurgeon on Band-Aid duty. Smart routing matches difficulty and risk to the right model tier, with an automatic safety escalator when a cheap model stumbles.',
      ],
    },
    whyNow2027: [
      'Price spreads between small fast models (SLMs or lightweight API tiers) and top frontier reasoning models reached 30x to 100x in 2026. At the same time, high-frequency agent loops multiply model calls per user session, turning unrouted "just use the biggest model everywhere" habits into severe margin bleed.',
      'NVIDIA and enterprise AI architects increasingly frame SLMs as the workhorse layer of agentic systems, handling 70 to 85 percent of repetitive extraction, tool formatting, and routing calls while reserving frontier models for ambiguous planning and hard synthesis. The winning metric heading into 2027 is never cost per token; it is **cost per successful task**.',
    ],
    diagram: {
      figureNumber: 'FIG. 20',
      title: 'Difficulty- and risk-aware model routing with automatic escalation fallback',
      subtitle: 'Triage requests to the right cost tier, verify outputs, and escalate automatically on failure',
      stages: [
        {
          label: '1. Incoming request',
          layout: 'stack',
          nodes: [
            { tag: 'TRAFFIC', title: 'All user & agent calls', detail: 'Classify difficulty, latency SLA, and blast radius', tone: 'primary' },
          ],
        },
        {
          label: '2. Router',
          layout: 'stack',
          nodes: [
            { tag: 'TRIAGE GATE', title: 'Fast classifier / rule router', detail: 'Latency <20ms · checks risk policy + complexity', tone: 'accent' },
          ],
        },
        {
          label: '3. Tiered execution',
          layout: 'row',
          nodes: [
            { tag: 'TIER 1 · ~70% VOL', title: 'Fast cheap / SLM tier', detail: 'Extraction, routing, formatting · low cost', tone: 'success' },
            { tag: 'TIER 2 · ~20% VOL', title: 'Balanced mid model', detail: 'Standard drafting, Q&A, single-file edits', tone: 'accent' },
            { tag: 'TIER 3 · ~10% VOL', title: 'Frontier reasoning model', detail: 'Hard judgment, planning, high-risk tasks', tone: 'primary' },
          ],
        },
      ],
      feedbackLoop: 'Fallback rule: if Tier 1 fails a schema check, test, or confidence threshold, escalate the exact same request to Tier 2 or Tier 3 immediately.',
      metrics: [
        { label: 'North-star metric', value: 'Cost per solved task', tone: 'success' },
        { label: 'Tier 1 share', value: '60% to 80% of agent calls', tone: 'accent' },
        { label: 'Safety net', value: 'Verify -> escalate fallback', tone: 'warn' },
      ],
      caption: 'Send high-volume easy work to fast cheap models and hard judgment to frontier models, backed by automatic escalation.',
    },
    sections: [
      {
        id: 'route-on-difficulty-and-risk',
        heading: 'Route on both difficulty AND risk',
        paragraphs: [
          'Difficulty tells you whether a small model *can* solve a task; risk tells you what happens if it gets it wrong. Summarizing an internal Slack thread has low difficulty and low risk (cheap tier). Approving a wire-transfer exception or interpreting a complex medical contradiction has high risk: route straight to your strongest verified tier regardless of how short the prompt looks.',
          'Build your router from cheap deterministic rules first (task type, token count, tenant tier, compliance flag), then add a lightweight calibrated classifier or embedding router (`RouteLLM` style) for ambiguous natural-language requests.',
        ],
      },
      {
        id: 'cost-per-successful-task',
        heading: 'Count cost per successful task, never cost per token',
        paragraphs: [
          'A classic trap in 2026 cost-cutting drives was replacing a $10/M frontier model with a $0.30/M small model inside a coding loop. The cheap model needed 6 retries, read 4x more files, and still failed 30 percent of the time, pushing true **cost per solved task** *above* the frontier model that finished cleanly on try 1.',
          'Always compare tiers using the full economic equation: `expected_cost = sum(attempt_costs + verification_cost + human_escalation_cost) / success_rate`.',
        ],
        codeTitle: 'Risk-aware routing + cascade fallback (TypeScript)',
        code: `async function routedCall(req: AgentRequest) {
  const highRisk = req.tags.some((t) => ['billing', 'security', 'legal'].includes(t));
  const tier = highRisk || req.complexity > 0.75 ? 'frontier' : req.complexity > 0.35 ? 'mid' : 'fast_slm';

  const first = await callTier(tier, req);
  const valid = await verifyOutput(first, req.contract);
  if (valid.ok || tier === 'frontier') {
    return { result: first, tierUsed: tier, escalated: false };
  }

  // Cascade upward cleanly when a cheaper tier fails verification
  const escalated = await callTier('frontier', req);
  return { result: escalated, tierUsed: 'frontier', escalated: true };
}`,
      },
      {
        id: 'observability-and-shadow-routing',
        heading: 'Validate downgrades with shadow routing and OpenTelemetry',
        paragraphs: [
          'Before shifting 70 percent of production traffic down to a smaller model, run shadow routing: execute the cheap model asynchronously alongside the frontier model on 5 percent of live traffic and compare verdicts via your deterministic checks and golden eval set.',
          'Instrument every model call using OpenTelemetry GenAI semantic conventions (model name, tier, input/cached/output/thinking tokens, latency, escalated flag) so finance and engineering read the exact same live dashboard.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Route on difficulty and risk',
        body: 'Send high-volume extraction and classification to cheap models, and route ambiguous or high-stakes decisions straight to frontier tiers.',
      },
      {
        title: 'Count cost per successful task',
        body: 'A cheap model that retries five times and fails often costs more than a stronger model that finishes cleanly on the first pass.',
      },
      {
        title: 'Always keep an escalation fallback',
        body: 'When a fast model fails verification or returns low confidence, cascade the same request cleanly up to a stronger model.',
      },
    ],
    failureModes: [
      {
        mode: 'False economy from retry spirals',
        symptom: 'Token prices drop 10x after switching to a tiny model, yet total monthly spend rises or customer satisfaction tanks.',
        cause: 'Team tracked $/1M tokens instead of retries, wasted context reads, and cost per solved task.',
        fix: 'Compute cost per verified successful task (including retries and escalations) before locking in any model downgrade.',
      },
      {
        mode: 'Cascade breaking prefix cache hits',
        symptom: 'Every escalation to the frontier model re-bills the full uncached prompt history.',
        cause: 'Long multi-turn loops switch models randomly mid-session, destroying provider KV-cache reuse.',
        fix: 'Route at task or phase boundaries (not randomly turn-by-turn) and compact handoff context before escalating.',
      },
      {
        mode: 'No telemetry separating agent costs',
        symptom: 'Finance receives one huge opaque API invoice with no idea which workflow burned 65 percent of the budget.',
        cause: 'All services share one API key without per-workflow/per-tier tracing.',
        fix: 'Tag every request with OpenTelemetry GenAI attributes (`workflow_id`, `tier`, `tenant`, `task_id`) from day one.',
      },
    ],
    checklist: [
      'Tag every workflow with both a complexity tier and a business risk tier before selecting models.',
      'Benchmark cost per *verified successful task* across cheap, mid, and frontier models.',
      'Wire an automatic deterministic verifier plus escalation fallback onto every Tier 1 route.',
      'Shadow-test cheaper models on live traffic samples before flipping production defaults.',
      'Export token, cache, latency, and escalation telemetry via OpenTelemetry GenAI conventions.',
    ],
    whenNotToUse: 'Skip building a custom learned router when your total monthly LLM spend is under $500; simple static assignment (fast model for classification, frontier model for synthesis) captures nearly all the value without extra infrastructure.',
    executiveTakeaway: 'Model routing is the cleanest gross-margin lever in AI software. In 2027, companies paying frontier prices for routine extraction and tool formatting will lose on unit economics to competitors routing 75 percent of calls to calibrated small models and escalating only the hard 25 percent.',
    primaryPaper: {
      citation: 'RouteLLM: Learning to Route LLMs with Preference Data, Ong et al., LMSYS (2024)',
      url: 'https://arxiv.org/abs/2406.18665',
    },
    resources: [
      {
        title: 'RouteLLM: Learning to Route LLMs',
        source: 'LMSYS / UC Berkeley / arXiv',
        url: 'https://arxiv.org/abs/2406.18665',
        note: 'Open framework for training lightweight preference-based routers between strong and weak LLMs.',
      },
      {
        title: 'FrugalGPT: How to Use LLMs While Reducing Cost',
        source: 'Stanford / Chen et al.',
        url: 'https://arxiv.org/abs/2305.05176',
        note: 'Classic paper formalizing prompt adaptation, caching, and model cascades.',
      },
      {
        title: 'OpenTelemetry Semantic Conventions for GenAI',
        source: 'OpenTelemetry',
        url: 'https://opentelemetry.io/docs/specs/semconv/gen-ai/',
        note: 'Standard attribute schema for tracking tokens, models, latency, and costs across providers.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Laya and RLCD: fast decisions for AI workflows',
        href: '/insights/laya-rlcd-system-one/',
        note: 'How compact encoder models act as calibrated millisecond routers in front of large LLMs.',
      },
      {
        title: 'INT8 post-training quantization without tears',
        href: '/blog/quantization-without-tears/',
        note: 'Making self-hosted Tier 1 models even cheaper and faster on your own GPUs.',
      },
      {
        title: 'NVIDIA GPUs for Private AI Infrastructure',
        href: '/insights/nvidia-gpu-architecture-private-ai/',
        note: 'Sizing dedicated inference nodes when high-volume routing favors self-hosting.',
      },
    ],
    relatedSlugs: ['test-time-compute-scaling', 'context-engineering-compaction', 'agent-swarms'],
  },
];
