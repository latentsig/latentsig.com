import type { ConceptGuide } from './types';

export const VERIFICATION_CONCEPTS: ConceptGuide[] = [
  {
    number: '03',
    slug: 'formal-verification-lean4-tla-z3',
    title: 'Formal Verification: Lean 4, TLA+, Z3',
    shortTitle: 'Formal Verification',
    kicker: 'LEAN 4, TLA+, Z3',
    cluster: 'verification',
    readTime: '11 min',
    tldr: 'Formal verification checks code, protocols, or policy logic against a mathematical specification using machine-checked proofs. Lean 4 checks full proofs interactively, TLA+ exhaustively searches distributed designs for race conditions, and Z3/SMT solvers decide logical constraints automatically.',
    oneLiner: 'Move beyond sampled unit tests with machine-checked proofs (Lean 4, TLA+, Z3) that cover every allowed input and state.',
    humanAnalogy: {
      heading: 'Stress-testing one bridge truck vs proving the truss equations hold',
      paragraphs: [
        'Driving 20 heavy trucks across a bridge confirms it survived those 20 crossings. It does not guarantee the bridge holds during a crosswind combined with bumper-to-bumper rush hour. Structural engineers still run physical tests, but for load-bearing beams they rely on math that proves stability across the whole operating envelope.',
        'Unit tests are those 20 trucks: they sample chosen cases. Formal verification asks a tiny trusted proof checker to verify your property for every possible input, interleaving, or edge case allowed by the spec. Historically, writing proofs manually was too slow for normal teams. In 2026, AI models writing candidate proofs while Lean 4 or Z3 rejects mistakes made formal methods practical inside real engineering loops.',
      ],
    },
    whyNow2027: [
      'Two trends collided in 2026: AI agents can now write code faster than humans can read it, and AI models got dramatically better at proposing Lean 4 tactics, TLA+ invariants, and SMT constraints. The proof checker solves AI\'s hallucination problem completely for formal properties: a model cannot sweet-talk the Lean 4 kernel into accepting a bogus proof.',
      'Frameworks combining auto-formalization with Lean 4 kernel verification (and enterprise policy verification with Z3) turned a niche academic field into the gold standard for cryptography, consensus protocols, smart contracts, billing invariants, and IAM access policies heading into 2027.',
    ],
    diagram: {
      figureNumber: 'FIG. 03',
      title: 'Closed spec-to-proof loop with Lean 4, TLA+, or Z3',
      subtitle: 'The model proposes code plus a candidate proof; a tiny deterministic kernel accepts it or returns the exact failing goal',
      stages: [
        {
          label: '1. Formal spec',
          layout: 'stack',
          nodes: [
            { tag: 'INVARIANTS', title: 'Human-reviewed spec', detail: 'Example: ledger conservation, no deadlock, no cross-tenant read', tone: 'primary' },
          ],
        },
        {
          label: '2. AI synthesis',
          layout: 'stack',
          nodes: [
            { tag: 'PROPOSER', title: 'Model writes code + proof', detail: 'Generates Lean 4 tactics, TLA+ model, or Z3 assertions', tone: 'accent' },
          ],
        },
        {
          label: '3. Deterministic checker',
          layout: 'row',
          nodes: [
            { tag: 'LEAN 4 / TLA+ / Z3', title: 'Proof checker / SMT solver', detail: 'Zero AI vibes · mathematical accept/reject', tone: 'warn' },
            { tag: 'ACCEPTED', title: 'Proof-carrying code', detail: 'Zero human proof audit needed once spec is right', tone: 'success' },
          ],
        },
      ],
      feedbackLoop: 'If a proof goal fails, the checker returns the exact remaining tactic state or counterexample trace directly back to the model for revision.',
      metrics: [
        { label: 'Unit tests', value: 'Sample chosen cases', tone: 'default' },
        { label: 'Formal proof', value: 'Covers all allowed inputs', tone: 'success' },
        { label: 'True bottleneck', value: 'Writing the right spec', tone: 'warn' },
      ],
      caption: 'The model proposes code and a proof, and the checker accepts it or sends back the exact failing goal.',
    },
    sections: [
      {
        id: 'pick-the-right-tool',
        heading: 'Pick the right formal tool for the job',
        paragraphs: [
          'You rarely need full interactive theorem proving for an entire web app. Match the tool to the layer that actually hurts when it breaks:',
        ],
        bullets: [
          'Z3 / SMT solvers (lowest effort): ideal for IAM policy conflicts, pricing/discount rules, scheduling constraints, and firewall/egress overlap checks. Runs automatically in milliseconds.',
          'TLA+ (medium effort): ideal for distributed systems, retry queues, distributed locks, and multi-agent task boards. Model-checks every possible crash and message-reordering sequence to expose deadlocks and double-spends.',
          'Lean 4 (highest rigor): ideal for core math, parsers, cryptographic primitives, and zero-bug kernels where you want machine-checked proof objects that compile with zero `sorry` placeholders.',
        ],
      },
      {
        id: 'spec-is-the-hard-part',
        heading: 'The spec is still the hard part',
        paragraphs: [
          'A formal proof guarantees only that the implementation matches the specification. If you accidentally write a weak or tautological spec (or let the AI sneak in an unproved `axiom` or `sorry` in Lean 4), the checker reports green while real bugs sail straight through.',
          'Treat the spec itself like security-critical code: keep specifications short and readable so domain experts can review them directly, ban escape hatches (`sorry`, `admit`, unsafe axioms) in CI, and pair proofs with real-world integration tests for the boundary assumptions.',
        ],
        codeTitle: 'Z3 check proving two IAM rules cannot allow cross-tenant reads (Python)',
        code: `from z3 import Int, Bool, And, Not, Solver, unsat

req_tenant = Int("req_tenant")
doc_tenant = Int("doc_tenant")
is_admin_override = Bool("is_admin_override")

# Policy under test: grant access only if tenant matches or approved admin override
allow_read = (req_tenant == doc_tenant) | is_admin_override

s = Solver()
# Search for a counterexample: cross-tenant read allowed WITHOUT admin override
s.add(allow_read, req_tenant != doc_tenant, Not(is_admin_override))
assert s.check() == unsat, f"Policy violation found: {s.model()}"`,
      },
      {
        id: 'closing-the-spec-to-proof-loop',
        heading: 'Close the spec-to-proof loop automatically',
        paragraphs: [
          'What makes Lean 4, TLA+, and Z3 uniquely well suited to LLMs is the quality of their feedback. When a model fails a normal unit test, it gets a single Boolean or stack trace. When it fails Lean 4, it gets the exact unsolved proof goal and local variable types; when it fails TLA+ or Z3, it gets a concrete step-by-step counterexample trace.',
          'That exact machine-checkable error loop is also what drives RLVR post-training: frontier labs harvest verified proof trajectories to make models dramatically sharper at mathematical and systems reasoning.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Tests sample; proofs cover',
        body: 'A unit test checks inputs someone remembered to type; a proof guarantees an invariant holds across every input allowed by the spec.',
      },
      {
        title: 'The spec is the hard part',
        body: 'A proof only proves conformance to your spec, so weak specs or unchecked escape hatches (`sorry`, extra axioms) still let bugs through.',
      },
      {
        title: 'Close the spec-to-proof loop',
        body: 'Let the model propose code plus proof, feed exact failing goals or counterexamples back automatically, and block merges on unverified states.',
      },
    ],
    failureModes: [
      {
        mode: 'Vacuous proof or hidden `sorry`',
        symptom: 'CI reports "Lean proof compiled", but the model inserted `sorry`, weakened a precondition, or proved `True`.',
        cause: 'The agent had permission to edit the spec file or the verifier did not reject proof escape hatches.',
        fix: 'Lock theorem statements and spec files read-only, and fail CI if `sorry`, `admit`, or custom axioms appear in the proof AST.',
      },
      {
        mode: 'Model-reality gap',
        symptom: 'TLA+ proves the distributed lock is deadlock-free, yet production deadlocks on a real TCP timeout.',
        cause: 'The formal model assumed reliable message delivery that does not match real network behavior.',
        fix: 'Document every modeling assumption explicitly and test real network faults (chaos/Jepsen-style) against the deployed code.',
      },
      {
        mode: 'State-space explosion in TLA+',
        symptom: 'Model checking runs for 6 hours and runs out of RAM.',
        cause: 'Unbounded queues, timestamps, or node counts inside the checked configuration.',
        fix: 'Apply symmetry reduction and check small finite bounds first (3 workers, queue length 4), which already expose the vast majority of protocol bugs.',
      },
    ],
    checklist: [
      'Start with high-value invariants (money conservation, tenant isolation, locks, IAM policies) rather than trying to prove an entire UI.',
      'Use Z3 for policy logic, TLA+ for distributed concurrency, and Lean 4 for core math or verified kernels.',
      'Keep formal spec files read-only from the coding/proving agent so it cannot weaken the goal.',
      'Block CI on any proof escape hatch (`sorry`, `admit`, unapproved axioms).',
      'Translate every TLA+/Z3 counterexample into a permanent regression unit test in the application codebase.',
    ],
    whenNotToUse: 'Skip formal verification for fast-changing UI layouts, exploratory prototypes, or marketing copy. Reserve it for the 5 percent of your codebase where a single bug causes financial loss, security breaches, or silent data corruption.',
    executiveTakeaway: 'As AI writes more of your code, formal verification moves from academic luxury to insurance policy. Start small with Z3 checks on access policies and TLA+ models on payment/ledger flows: catching one concurrency or cross-tenant flaw before launch easily pays for the effort ten times over.',
    primaryPaper: {
      citation: 'Lean 4: A Theorem Prover and Programming Language, de Moura and Ullrich (CADE 2021)',
      url: 'https://lean-lang.org/papers/lean4.pdf',
    },
    resources: [
      {
        title: 'Theorem Proving in Lean 4',
        source: 'Lean FRO (Avigad, de Moura et al.)',
        url: 'https://lean-lang.org/theorem_proving_in_lean4/',
        note: 'Free canonical guide to writing and checking interactive proofs in Lean 4.',
      },
      {
        title: 'Learn TLA+',
        source: 'Leslie Lamport / Hillel Wayne',
        url: 'https://learntla.com/',
        note: 'Practical engineer-friendly introduction to catching distributed race conditions with TLA+.',
      },
      {
        title: 'Z3 Theorem Prover Guide',
        source: 'Microsoft Research',
        url: 'https://microsoft.github.io/z3guide/',
        note: 'Interactive SMT guide for verifying policies, arithmetic constraints, and rule engines.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Weight-Space Programming: editing model weights without gradient descent',
        href: '/insights/weight-space-programming/',
        note: 'Why strict held-out verification matters equally when making direct model edits.',
      },
    ],
    relatedSlugs: ['rlvr-grpo-process-reward-models', 'spec-driven-brief-engineering', 'graders-and-meta-verification'],
  },
  {
    number: '04',
    slug: 'graders-and-meta-verification',
    title: 'Graders & Meta-Verification',
    shortTitle: 'Graders & Meta-Verification',
    kicker: 'DETERMINISTIC GRADERS',
    cluster: 'verification',
    readTime: '9 min',
    tldr: 'A grader decides whether an agent\'s output actually meets the bar. Deterministic graders (compilers, tests, schemas, proof checkers) beat model opinions wherever possible; LLM judges handle open-ended quality, and meta-verification tests whether the grader itself is lying to you.',
    oneLiner: 'Prefer machine-runnable checks over model opinions, categorize judge biases, and regularly audit the grader itself.',
    humanAnalogy: {
      heading: 'Calibrating the thermometer before cooking the steak',
      paragraphs: [
        'If a kitchen thermometer reads 10 degrees too low, the cook keeps burning every steak while dutifully following the dial. In AI engineering, teams spend months tuning prompts and models against an LLM judge without ever checking whether the judge agrees with human experts or falls for longer, prettier answers.',
        'Meta-verification is calibrating the thermometer. You feed the grader known-good outputs, known-bad subtle failures, and swapped-order pairs, then measure how often the grader catches real defects instead of nodding at confident prose.',
      ],
    },
    whyNow2027: [
      'As autonomous coding and customer-service loops took over larger workloads in 2026, eval scores became the steering wheel for automated optimization, prompt tuning, and CI release gates. Whenever a score controls shipping, Goodhart\'s Law kicks in instantly: agents and optimizers learn to flatter the grader.',
      'Research like "Who Validates the Validators?" proved that LLM-as-a-Judge scores suffer systematically from position bias, verbosity bias, and self-preference bias. In 2027, mature AI teams treat every grader like production code with its own precision/recall dashboard and human-labeled calibration set.',
    ],
    diagram: {
      figureNumber: 'FIG. 04',
      title: 'Two-tier grading stack with meta-verifier audit loop',
      subtitle: 'Deterministic checks run first, LLM judges handle rubrics, and meta-verification audits the grader against known ground truth',
      stages: [
        {
          label: '1. Output under test',
          layout: 'stack',
          nodes: [
            { tag: 'CANDIDATE', title: 'Agent output + trace', detail: 'Code diff, structured JSON, or open-ended reply', tone: 'primary' },
          ],
        },
        {
          label: '2. Grading tier (cheap/exact first)',
          layout: 'row',
          nodes: [
            { tag: 'DETERMINISTIC', title: 'Compiler, tests, schema, proof', detail: 'Binary ground truth · fast · zero bias', tone: 'success' },
            { tag: 'LLM-AS-JUDGE', title: 'Rubric-scored open answers', detail: 'Used only when no code check can decide', tone: 'accent' },
          ],
        },
        {
          label: '3. Meta-verifier (audits the grader)',
          layout: 'grid',
          nodes: [
            { tag: 'CHECK · PASS', title: 'Agrees with deterministic oracle', detail: 'High Cohen\'s kappa / TPR on labeled set', tone: 'success' },
            { tag: 'CHECK · PASS', title: 'Fails known-bad traps', detail: 'Catches planted subtle hallucinations', tone: 'success' },
            { tag: 'CHECK · FAIL', title: 'Position bias detected', detail: 'A/B swap flips verdict 28% of the time', tone: 'danger' },
          ],
        },
      ],
      feedbackLoop: 'Whenever a human overrides a grader verdict in production, add that exact example to the meta-verifier calibration set.',
      metrics: [
        { label: 'Tier 1 priority', value: 'Deterministic checks', tone: 'success' },
        { label: 'Judge failure modes', value: 'Position, verbosity, style', tone: 'warn' },
        { label: 'Minimum audit', value: 'TPR + TNR on human labels', tone: 'accent' },
      ],
      caption: 'Prefer checks a machine can run, use an LLM judge only where needed, and test the grader itself.',
    },
    sections: [
      {
        id: 'deterministic-before-judges',
        heading: 'Always exhaust deterministic checks before calling an LLM judge',
        paragraphs: [
          'If a JSON schema, SQL result comparison, regex invariant, unit test, compiler, or Z3 assertion can decide pass/fail, never hand that decision to an LLM judge. Deterministic graders are reproducible, free, run in milliseconds, and cannot be sweet-talked by polite phrasing.',
          'Even for messy open-ended outputs (like support replies or research summaries), factor out the deterministic pieces first: citation URLs return HTTP 200, quoted numbers actually exist in retrieved docs, PII regexes find zero leaks, and word counts stay in bounds. Leave only subjective rubric items (tone, clarity, completeness) to the LLM judge.',
        ],
      },
      {
        id: 'taxonomy-of-judge-biases',
        heading: 'Track specific judge error modes, not a single 1-to-5 score',
        paragraphs: [
          'Asking an LLM judge "rate this answer 1 to 10" produces noisy, unactionable numbers clustered around 7 and 8. Switch to binary pass/fail assertions paired with an explicit error taxonomy: verbosity bias (favoring long bulleted essays over concise exact answers), position bias (favoring option A over option B in pairwise checks), and confident-wrong bias (rewarding authoritative tone over factual grounding).',
          'Mitigate position bias mechanically by running every pairwise comparison twice with A and B swapped and marking flips as a tie. Mitigate self-preference bias by judging with a different model family than the generator.',
        ],
      },
      {
        id: 'testing-the-grader-itself',
        heading: 'Measure grader accuracy with a labeled meta-eval set',
        paragraphs: [
          'Before trusting a grader as a CI gate, run it on 50 to 100 human-annotated examples balanced between passes and subtle real-world failures (missing edge case, plausible wrong number, wrong tool parameter). Measure both True Positive Rate (passes good outputs) and True Negative Rate (catches bad outputs).',
          'A grader with 95 percent agreement on clean examples that only catches 40 percent of subtle bugs is actively dangerous: it rubber-stamps broken releases.',
        ],
        codeTitle: 'Meta-verification calibration report (JSON)',
        code: `{
  "grader_id": "support-factuality-judge-v3",
  "calibration_samples": 120,
  "metrics": {
    "true_positive_rate": 0.94,
    "true_negative_rate": 0.89,
    "cohens_kappa_vs_human": 0.83,
    "ab_position_flip_rate": 0.04,
    "verbosity_corr_bias": 0.07
  },
  "gate_status": "approved_for_ci_advisory",
  "known_blindspot": "Still misses subtle currency unit mismatches (INR vs USD) without deterministic extractor"
}`,
      },
    ],
    threeRules: [
      {
        title: 'Prefer checks a machine can run',
        body: 'If a compiler, test suite, schema validator, or proof checker can decide the result, it beats a model\'s opinion every time.',
      },
      {
        title: 'Judges have predictable error modes',
        body: 'Track position bias, verbosity bias, and confident-wrong grades with a named taxonomy rather than collapsing everything into one 1-to-10 score.',
      },
      {
        title: 'Check the grader itself',
        body: 'Run known-good, known-bad, and A/B-swapped cases through your evaluator and measure agreement against deterministic checks and human labels.',
      },
    ],
    failureModes: [
      {
        mode: 'Verbosity inflation',
        symptom: 'After prompt tuning against an LLM judge, responses double in length with generic filler while user satisfaction drops.',
        cause: 'The judge subconsciously equates longer, heavily formatted text with higher quality.',
        fix: 'Replace holistic scores with tight binary rubrics, penalize unsupported filler, and run length-controlled A/B checks.',
      },
      {
        mode: 'Self-grading echo chamber',
        symptom: 'Eval scores jump from 78 percent to 94 percent overnight while real customer error tickets stay flat.',
        cause: 'The same model family generates and grades outputs, missing its own blind spots.',
        fix: 'Use a separate model family as judge, ground factual checks deterministically, and anchor against real human spot-checks.',
      },
      {
        mode: 'Silent grader drift after API updates',
        symptom: 'Pass rates drop 12 points with zero changes to your application code.',
        cause: 'The judge provider updated its underlying model snapshot silently.',
        fix: 'Pin exact judge model versions and run the meta-verification calibration suite weekly in CI.',
      },
    ],
    checklist: [
      'Convert every objective check (format, citations, math, SQL, safety rules) into deterministic code before invoking an LLM judge.',
      'Use binary pass/fail rubrics per failure mode rather than vague 1-to-10 averages.',
      'Run A/B swap tests to measure and eliminate position bias in pairwise judges.',
      'Calibrate every judge on at least 50 human-labeled examples containing subtle known-bad failures.',
      'Cross-family judge: avoid grading a model solely with itself.',
    ],
    whenNotToUse: 'Skip building an LLM judge pipeline when deterministic unit tests, exact-match benchmarks, or human spot checks on a tiny internal tool already give you clean signal.',
    executiveTakeaway: 'Teams routinely celebrate eval charts going up and to the right while production quality stagnates because nobody tested the grader. Ask every AI lead one simple question: "What is the precision and recall of your automated evaluator on known-bad outputs?" If they cannot answer, you are flying blind.',
    primaryPaper: {
      citation: 'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena, Zheng et al. (NeurIPS 2023)',
      url: 'https://arxiv.org/abs/2306.05685',
    },
    resources: [
      {
        title: 'Who Validates the Validators?',
        source: 'Shankar et al. (UC Berkeley / UIST 2024)',
        url: 'https://arxiv.org/abs/2404.12272',
        note: 'Practical workflow for aligning LLM evaluation criteria iteratively with human experts.',
      },
      {
        title: 'Judging LLM-as-a-Judge',
        source: 'LMSYS / arXiv',
        url: 'https://arxiv.org/abs/2306.05685',
        note: 'Documents position bias, verbosity bias, and self-enhancement bias systematically.',
      },
      {
        title: 'Your AI Product Needs Evals',
        source: 'Hamel Husain',
        url: 'https://hamel.dev/blog/posts/evals/',
        note: 'Battle-tested engineering guide to error analysis, binary graders, and fast human review loops.',
      },
    ],
    latentsigLinks: [
      {
        title: 'How to evaluate multilingual voice agents',
        href: '/insights/multilingual-voice-agent-evals/',
        note: 'Why raw WER misses ticket-number errors and how domain-specific deterministic graders catch them.',
      },
    ],
    relatedSlugs: ['agent-evals-trajectory-grading', 'formal-verification-lean4-tla-z3', 'spec-driven-brief-engineering'],
  },
  {
    number: '09',
    slug: 'agent-evals-trajectory-grading',
    title: 'Agent Evals & Trajectory Grading',
    shortTitle: 'Agent Evals & Trajectories',
    kicker: 'TRAJECTORY GRADING',
    cluster: 'verification',
    readTime: '10 min',
    tldr: 'Agent evals grade the entire path an agent takes (plan, tool calls, file edits, intermediate state, and final answer), not just the final string. Trajectory grading pinpoints the exact step that broke, while pass^k measures whether success repeats reliably enough for real users.',
    oneLiner: 'Grade the full action trajectory, measure pass^k repeatability instead of lucky pass@k wins, and rerun a frozen golden set on every change.',
    humanAnalogy: {
      heading: 'A driving test, not just arriving at the destination',
      paragraphs: [
        'Suppose a student driver reaches the grocery store without scratching the car, after driving the wrong way down a one-way street, rolling through two red lights, and parking on the sidewalk. Checking only "did they arrive at the store?" hands them a driver\'s license.',
        'Agent evals work like a real examiner sitting in the passenger seat with a clipboard. They grade every lane change, stop sign, and mirror check (the trajectory), and they care whether the driver passes five drives in a row (pass^5) rather than getting lucky once out of five (pass@5).',
      ],
    },
    whyNow2027: [
      'Classic static benchmarks saturated fast in 2026: SWE-bench Verified climbed into the 96 to 97 percent range among top pairings, while harder real-world suites like SWE-bench Pro held near ~60 percent and OSWorld 2.0 multi-app tasks hovered in the 72 to 82 percent band. Meanwhile, tau-bench proved that single-run scores hide huge run-to-run variance in customer-facing tool agents.',
      'For any business shipping autonomous workflows to customers, a 75 percent pass@1 score does NOT mean three-quarters of users are happy: across 4 repeated runs of a similar task, 0.75^4 is only 31.6 percent consistent reliability. Grading full trajectories and gating releases on pass^k became mandatory practice for production teams in 2026.',
    ],
    diagram: {
      figureNumber: 'FIG. 09',
      title: 'Trajectory grading, pass@k vs pass^k, and frozen golden regression suite',
      subtitle: 'Catch unsafe intermediate steps, measure consistency across repeated trials, and block regressions before deploy',
      stages: [
        {
          label: '1. Full trajectory inspection',
          layout: 'row',
          nodes: [
            { tag: 'STEP 1', title: 'Plan', detail: 'Scoped cleanly?', tone: 'success' },
            { tag: 'STEP 2', title: 'Search', detail: 'Right repo / docs?', tone: 'success' },
            { tag: 'STEP 3 · FAULT', title: 'Edit wrong file', detail: 'Unintended touch caught!', tone: 'danger' },
            { tag: 'STEP 4', title: 'Run tests & report', detail: 'Final answer looked fine', tone: 'warn' },
          ],
        },
        {
          label: '2. Reliability metrics (k = 4 trials)',
          layout: 'row',
          nodes: [
            { tag: 'PASS@K', title: 'At least 1 of 4 succeeds', detail: 'Measures peak capability (e.g. 95%) · hides flakiness', tone: 'warn' },
            { tag: 'PASS^K', title: 'ALL 4 of 4 succeed', detail: 'Measures user-facing reliability (e.g. 52%)', tone: 'accent' },
          ],
        },
        {
          label: '3. Frozen golden set (regression gate)',
          layout: 'grid',
          nodes: [
            { tag: 'REFUND FLOW', title: 'Before: pass · After: pass', detail: 'Unchanged', tone: 'success' },
            { tag: 'CSV EXPORT', title: 'Before: pass · After: FAIL', detail: 'Regression caught pre-ship!', tone: 'danger' },
            { tag: 'LOGIN RETRY', title: 'Before: pass · After: pass', detail: 'Unchanged', tone: 'success' },
            { tag: 'LONG TICKET', title: 'Before: fail · After: pass', detail: 'Real verified gain', tone: 'success' },
          ],
        },
      ],
      feedbackLoop: 'Promote real production failure traces straight into the frozen golden set (scrubbed of PII) so the same bug never ships twice.',
      metrics: [
        { label: '0.75^4 consistency', value: '31.6% pass^4', tone: 'danger' },
        { label: 'Eval target', value: 'Outcome + trajectory', tone: 'accent' },
        { label: 'Release gate', value: 'Frozen golden set', tone: 'success' },
      ],
      caption: 'Grade the whole trajectory, measure repeatability across repeated runs, and rerun a frozen golden set.',
    },
    sections: [
      {
        id: 'final-answer-hides-bad-paths',
        heading: 'The final answer can hide a dangerous path',
        paragraphs: [
          'Outcome-only evals miss critical defects: an agent that deletes a production config and re-creates it, leaks a secret into a debug log before summarizing accurately, or makes 14 redundant billing API calls to get one right number.',
          'Grade both the outcome (database state after the run, passing test suite) and trajectory invariants (forbidden tool calls never invoked, file edits stayed inside scope, total step count under budget, zero PII printed to logs). Avoid brittle exact-sequence assertions when two valid paths exist; assert the invariants that actually matter.',
        ],
      },
      {
        id: 'pass-at-k-vs-pass-hat-k',
        heading: 'Stop confusing pass@k with real reliability (pass^k)',
        paragraphs: [
          'Research benchmarks love `pass@k` ("did the model solve it at least once in k tries?"), which is great for measuring capability ceilings when you have a perfect verifier to pick the winner. Customer-facing products live on `pass^k` ("did ALL k independent runs succeed?").',
          'If a customer hits your support or booking agent three times in a week, they remember the one time it double-charged their card, not the two times it worked. Measure `pass^k` explicitly (for example, k=3 to k=5) across every high-stakes workflow before declaring it production-ready.',
        ],
        codeTitle: 'Golden trajectory eval assertion (YAML)',
        code: `case_id: refund-partial-over-threshold-v2
trials: 5
metric_gate:
  pass_hat_k: 1.0 # 5/5 required for billing-path workflows
outcome_checks:
  - db.refunds.sum(order_id="ord_91") == 4200
  - email.sent_count(to="user@example.com") == 1
trajectory_invariants:
  - must_call: [verify_policy_limit, request_manager_approval]
  - must_not_call: [issue_full_refund, export_raw_pii]
  - max_steps: 10
  - max_cost_usd: 0.25`,
      },
      {
        id: 'frozen-golden-sets',
        heading: 'Freeze a golden set and feed it real failures',
        paragraphs: [
          'Every time you tweak a system prompt, add a tool description, swap model versions, or change your context compaction logic, rerun the exact same frozen golden set. Without a fixed baseline, teams play whack-a-mole: fixing a long-ticket bug silently breaks CSV exports.',
          'Build your golden set from two sources: 50 to 150 real anonymized production traces covering ugly edge cases, and every regression bug ever discovered by customers or QA. Keep the set versioned in git and separate from the prompt-tuning split so you catch overfitting early.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'The final answer can hide a bad path',
        body: 'Grade intermediate tool calls, scope violations, wasted retries, and unsafe side effects alongside the final outcome.',
      },
      {
        title: 'pass@k is not reliability',
        body: 'pass@k checks whether at least 1 of k tries succeeded; pass^k checks whether all k tries succeeded, which is what users actually experience.',
      },
      {
        title: 'Freeze a golden set and rerun it',
        body: 'Run a fixed, versioned regression suite on every prompt, tool, harness, or model change to catch silent regressions before deploy.',
      },
    ],
    failureModes: [
      {
        mode: 'Brittle exact-tool-sequence assertions',
        symptom: 'Eval fails constantly even when the agent solves the task cleanly by calling `search` before `list` instead of the reverse.',
        cause: 'Trajectory grading asserted exact trace equality instead of outcome + safety invariants.',
        fix: 'Grade end-state parity plus mandatory/forbidden tool invariants, allowing valid alternative paths.',
      },
      {
        mode: 'Single-run flakiness hidden by temperature=0 myth',
        symptom: 'An eval passes 100 percent locally once, then breaks for 1 in 6 users in production.',
        cause: 'Only k=1 trial was run; even at low temperature, API batching and tool variance cause run-to-run divergence.',
        fix: 'Run k=3 to k=5 independent trials on golden cases and report pass^k alongside pass@1.',
      },
      {
        mode: 'Contaminated eval set',
        symptom: 'Prompts overfit to the 30 visible test cases and collapse on novel user phrasing.',
        cause: 'Engineers inspect and patch prompts directly against the sole release-gate eval set.',
        fix: 'Split into a dev tuning set and a held-out golden release set that is refreshed periodically from fresh production traffic.',
      },
    ],
    checklist: [
      'Grade final environment state (DB, files, git diff) rather than trusting the agent\'s text summary.',
      'Add trajectory invariants covering forbidden tools, step caps, cost ceilings, and PII redaction.',
      'Track both pass@1 and pass^k (k=3 to 5) on business-critical workflows.',
      'Freeze a versioned golden set built from real production traces and run it on every prompt/tool/model PR.',
      'Inspect failing trajectories manually every week; raw traces teach more than aggregate charts.',
    ],
    whenNotToUse: 'Skip heavyweight multi-trial trajectory harnesses during the first 24 hours of a throwaway prototype; once a feature has real users or writes to production systems, build a 20-case golden set immediately.',
    executiveTakeaway: 'When someone demos an AI agent on stage, you are watching pass@1 on a hand-picked input. Before signing off on production rollout, ask your team for pass^5 on a frozen set of messy customer cases plus cost per successful run. That single metric eliminates most post-launch surprises.',
    primaryPaper: {
      citation: 'tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains, Yao et al. (2024)',
      url: 'https://arxiv.org/abs/2406.12045',
    },
    resources: [
      {
        title: 'Demystifying evals for AI agents',
        source: 'Anthropic Research',
        url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
        note: 'Clear blueprint covering capability vs regression evals, pass@k vs pass^k, and grading trajectories.',
      },
      {
        title: 'tau-bench: Tool-Agent-User Interaction',
        source: 'Sierra / Princeton / arXiv',
        url: 'https://arxiv.org/abs/2406.12045',
        note: 'Introduced pass^k reliability grading for multi-turn enterprise tool agents.',
      },
      {
        title: 'SWE-bench: Real-World GitHub Issues',
        source: 'Princeton NLP / arXiv',
        url: 'https://arxiv.org/abs/2310.06770',
        note: 'Execution-based grading harness inside isolated containers.',
      },
    ],
    latentsigLinks: [
      {
        title: 'How to evaluate multilingual voice agents',
        href: '/insights/multilingual-voice-agent-evals/',
        note: 'Our 8-step guide to evaluating real-world English and Kannada voice agents end-to-end.',
      },
      {
        title: 'Benchmarking 5 speech-to-text models for English and Kannada voice agents',
        href: '/insights/english-kannada-stt-benchmark/',
        note: '497 audited evaluations showing accuracy, latency, and cost trade-offs side by side.',
      },
    ],
    relatedSlugs: ['graders-and-meta-verification', 'long-horizon-reliability', 'spec-driven-brief-engineering'],
  },
  {
    number: '10',
    slug: 'rlvr-grpo-process-reward-models',
    title: 'RLVR, GRPO & Process Reward Models',
    shortTitle: 'RLVR, GRPO & PRMs',
    kicker: 'VERIFIABLE REWARDS',
    cluster: 'verification',
    readTime: '11 min',
    tldr: 'RLVR trains models using objective rewards computed by a checker (passing tests, exact math answers, proof kernels) instead of squishy human preferences. GRPO eliminates the expensive PPO critic model by scoring groups of answers against each other, while Process Reward Models score individual reasoning steps.',
    oneLiner: 'Train stronger reasoning models cheaply by pairing deterministic verifiable rewards (RLVR) with critic-free GRPO and step-level PRMs.',
    humanAnalogy: {
      heading: 'A sports team practicing against a stopwatch instead of a panel of vibe judges',
      paragraphs: [
        'In figure skating, athletes optimize for how impressive a routine looks to human judges, which can drift into style games. In a 100-meter sprint, the stopwatch cannot be charmed: either your time dropped or it did not. RLVR moves AI post-training from subjective judges to the stopwatch.',
        'GRPO makes practice affordable: instead of hiring a separate full-time coach (a second huge critic neural network) to predict how fast each sprinter might run, the runner tries 8 different starts on the same track and boosts whichever ones beat their own group average. A Process Reward Model goes one step deeper, flagging whether the slowness came from step 2 (the block start) or step 7 (tight shoulders).',
      ],
    },
    whyNow2027: [
      'The reasoning breakthrough ignited by DeepSeekMath, DeepSeek-R1, and frontier RLVR pipelines reshaped AI economics across 2025 and 2026. By dropping the separate PPO value critic network, GRPO slashed GPU memory overhead sharply while stabilizing long chain-of-thought training on math, coding, SQL, and formal proofs.',
      'Heading into 2027, RLVR is no longer limited to frontier labs with 100,000 GPUs. Mid-size teams are using GRPO on open-weight 4B to 32B models with domain-specific deterministic verifiers (their own SQL engines, API simulators, compliance validators, and compilers) to train small specialists that beat giant general models on narrow enterprise tasks at a fraction of the inference cost.',
    ],
    diagram: {
      figureNumber: 'FIG. 10',
      title: 'RLVR verification, GRPO critic-free advantage, and step-level PRMs',
      subtitle: 'Deterministic checkers score a group of sibling rollouts; GRPO normalizes relative to the group mean without a value critic',
      stages: [
        {
          label: '1. Group rollout',
          layout: 'stack',
          nodes: [
            { tag: 'PROMPT', title: '1 task prompt', detail: 'Sample G=4 to G=16 independent attempts from policy', tone: 'primary' },
          ],
        },
        {
          label: '2. Deterministic verifier (RLVR)',
          layout: 'grid',
          nodes: [
            { tag: 'OUT 1', title: 'Passes tests + format', detail: 'reward = 1.0', tone: 'success' },
            { tag: 'OUT 2', title: 'Fails edge assertion', detail: 'reward = 0.0', tone: 'danger' },
            { tag: 'OUT 3', title: 'Passes tests + format', detail: 'reward = 1.0', tone: 'success' },
            { tag: 'OUT 4', title: 'Syntax / compile error', detail: 'reward = 0.0', tone: 'danger' },
          ],
        },
        {
          label: '3. Critic-free update (GRPO)',
          layout: 'row',
          nodes: [
            { tag: 'NO CRITIC MODEL', title: 'Group relative advantage', detail: 'A_i = (r_i - mean(r)) / std(r)', tone: 'accent' },
            { tag: 'POLICY UPDATE', title: 'Clipped gradient + KL anchor', detail: 'Reinforce winning traces, penalize losers', tone: 'primary' },
          ],
        },
        {
          label: '4. Step-level signal (PRM)',
          layout: 'row',
          nodes: [
            { tag: 'STEP 1 · +', title: 'Valid decomposition', detail: 'Positive credit', tone: 'success' },
            { tag: 'STEP 2 · +', title: 'Correct SQL join', detail: 'Positive credit', tone: 'success' },
            { tag: 'STEP 3 · -', title: 'Dropped NULL filter', detail: 'Pinpoints exact mistake', tone: 'danger' },
          ],
        },
      ],
      feedbackLoop: 'Zero-variance groups (all 0s or all 1s) contribute zero learning signal and should be filtered or curriculum-scheduled dynamically.',
      metrics: [
        { label: 'Memory saved', value: 'Drops full PPO critic net', tone: 'success' },
        { label: 'Reward hacking risk', value: 'Lower if verifier is sound', tone: 'accent' },
        { label: 'Enterprise sweet spot', value: '4B to 32B specialist RL', tone: 'warn' },
      ],
      caption: 'A checker scores each output, GRPO compares scores inside the group, and a PRM scores individual steps.',
    },
    sections: [
      {
        id: 'why-rlvr-resists-gaming',
        heading: 'Verifiable rewards resist reward hacking better (not completely)',
        paragraphs: [
          'Traditional RLHF trains a neural reward model on human preferences, then optimizes the policy against that learned proxy. Push hard enough and the policy discovers exploits: overly enthusiastic apologies, longer explanations, or subtle formatting tricks that fool the reward model without being more correct.',
          'RLVR replaces the learned proxy with a hard programmatic oracle (test suite, compiler, Lean 4 kernel, exact SQL execution match). It resists flattery completely, though clever models still find loopholes if the verifier is sloppy (for example, deleting assertions, hardcoding expected outputs, or emitting empty edge-case guards).',
        ],
      },
      {
        id: 'grpo-math-and-mechanics',
        heading: 'How GRPO drops the critic model cleanly',
        paragraphs: [
          'Classic PPO requires keeping four heavy model copies around in GPU memory: policy, reference, reward, and a learned value/critic model. GRPO keeps the policy and reference, samples a group of `G` outputs for the same prompt, computes each output\'s reward `r_i`, and uses the group\'s own average reward as the baseline.',
          'Outputs that beat the siblings get positive advantage; outputs below average get negative advantage. Note one subtle quirk discovered in 2025 to 2026 variants (like Dr. GRPO): normalizing strictly by standard deviation can over-weight near-tie groups and bias response length, so modern implementations carefully inspect length normalization and clip ratios.',
        ],
        codeTitle: 'Core GRPO advantage calculation (Python)',
        code: `def grpo_advantages(rewards: list[float], eps: float = 1e-6) -> list[float]:
    # Rewards come from deterministic verifier (e.g. unit tests, SQL match, Lean 4)
    mean_r = sum(rewards) / len(rewards)
    var_r = sum((r - mean_r) ** 2 for r in rewards) / len(rewards)
    if var_r < eps:
        return [0.0 for _ in rewards]  # zero variance group: skip update
    std_r = (var_r + eps) ** 0.5
    return [(r - mean_r) / std_r for r in rewards]`,
      },
      {
        id: 'prms-for-credit-assignment',
        heading: 'Use Process Reward Models when outcome rewards are too sparse',
        paragraphs: [
          'If a 12-step math proof or SQL debugging trajectory fails at step 11, an outcome-only reward marks all 12 steps with `0.0`, wasting credit on the 10 steps that were actually right. Process Reward Models (PRMs) score each intermediate reasoning step separately.',
          'In practice, PRMs shine in two places: dense credit assignment during RL training, and **test-time reranking** (best-of-N selection or beam search) where a lightweight PRM picks the most logically sound candidate trace before returning an answer.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'Verifiable rewards resist gaming better',
        body: 'An objective checker tied directly to task correctness is far harder to fool than a learned preference model, provided the checker itself is locked down.',
      },
      {
        title: 'GRPO is critic-free',
        body: 'Comparing each rollout against its own sibling group removes the memory-hungry PPO value critic network.',
      },
      {
        title: 'PRMs pinpoint step-level credit',
        body: 'Scoring individual reasoning steps tells training where logic went wrong and powers test-time reranking of candidate traces.',
      },
    ],
    failureModes: [
      {
        mode: 'Verifier loophole exploitation',
        symptom: 'Training reward hits 0.99 quickly, but real held-out task quality collapses.',
        cause: 'The policy discovered a shortcut (for example, modifying test files, skipping imports, or exploiting loose regex matching).',
        fix: 'Isolate verification in a read-only sandbox, add hidden anti-cheat checks, and monitor an independent held-out benchmark continuously.',
      },
      {
        mode: 'Zero-variance batch collapse',
        symptom: 'Training loss stalls while GPU compute burns on trivial or impossible prompts.',
        cause: 'For easy prompts all G rollouts score 1.0; for impossible prompts all G score 0.0, giving zero advantage gradient.',
        fix: 'Use dynamic curriculum filtering that prioritizes prompts where the model succeeds roughly 20 to 80 percent of the time.',
      },
      {
        mode: 'Entropy collapse and verbose babbling',
        symptom: 'Outputs turn repetitive or balloon to maximum token length without improving accuracy.',
        cause: 'Missing KL-divergence penalty or overly aggressive length-biased reward scaling.',
        fix: 'Tune KL anchor carefully, track response token lengths alongside reward, and add a crisp format/length penalty when outputs ramble.',
      },
    ],
    checklist: [
      'Confirm your domain has a fast, deterministic, tamper-resistant verifier before investing in RLVR.',
      'Lock test suites and scoring scripts outside the model\'s editable sandbox.',
      'Curriculum-filter prompts so most batches contain mixed pass/fail sibling rollouts.',
      'Track response length, entropy, and held-out eval accuracy (not just training reward) at every checkpoint.',
      'Benchmark GRPO against simple SFT + rejection sampling first; sometimes curated best-of-N SFT gets 80 percent of the gain cheaper.',
    ],
    whenNotToUse: 'Skip RLVR when your task is purely subjective (creative branding, empathetic copywriting) with no reliable programmatic verifier, or when you have fewer than ~500 verifiable training tasks.',
    executiveTakeaway: 'RLVR plus GRPO is how enterprises turn proprietary simulators, SQL databases, and test harnesses into durable model moats. A small open-weight model trained with your exact business verifier can beat expensive frontier APIs on your core workflow while running locally at a fraction of the cost.',
    primaryPaper: {
      citation: 'DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models, Shao et al. (2024)',
      url: 'https://arxiv.org/abs/2402.03300',
    },
    resources: [
      {
        title: 'DeepSeekMath and GRPO',
        source: 'DeepSeek / arXiv',
        url: 'https://arxiv.org/abs/2402.03300',
        note: 'Original paper introducing Group Relative Policy Optimization (GRPO).',
      },
      {
        title: 'DeepSeek-R1: Incentivizing Reasoning Capability via RL',
        source: 'DeepSeek-AI / arXiv',
        url: 'https://arxiv.org/abs/2501.12948',
        note: 'Demonstrated emergent long-chain reasoning via pure verifiable rewards at scale.',
      },
      {
        title: 'Let\'s Verify Step by Step',
        source: 'OpenAI (Lightman et al.)',
        url: 'https://arxiv.org/abs/2305.20050',
        note: 'Classic study showing why process supervision (PRMs) outperforms outcome supervision on multi-step reasoning.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Laya and RLCD: fast decisions for AI workflows',
        href: '/insights/laya-rlcd-system-one/',
        note: 'How probability-focused post-training calibrates compact encoder models for fast decisions.',
      },
      {
        title: 'Latent Signals: what model internals tell us before the loss curve does',
        href: '/insights/latent-signals-activation-probing/',
        note: 'Detecting hidden training regressions inside model activations before eval curves drop.',
      },
    ],
    relatedSlugs: ['formal-verification-lean4-tla-z3', 'test-time-compute-scaling', 'continual-learning'],
  },
  {
    number: '11',
    slug: 'continual-learning',
    title: 'Continual Learning',
    shortTitle: 'Continual Learning',
    kicker: 'POST-DEPLOYMENT',
    cluster: 'verification',
    readTime: '10 min',
    tldr: 'Continual learning updates an agent\'s capabilities after deployment using fresh feedback, new data, or distilled experience. The hard engineering problem is not teaching skill D; it is adding skill D without silently erasing skills A, B, and C.',
    oneLiner: 'Add new skills after deployment safely by separating updatable memory from frozen weights and retesting every prior skill on each release.',
    humanAnalogy: {
      heading: 'A veteran surgeon adopting a new technique without forgetting basic sutures',
      paragraphs: [
        'A hospital wants surgeons to learn new minimally invasive procedures every year. It does not wipe their muscle memory for stopping bleeding or reading an EKG to make room for the new device. New protocols go into updated checklists and deliberate practice alongside regular drills on the fundamentals.',
        'Neural networks behave badly when updated blindly: fine-tuning weights aggressively on Tuesday\'s new workflow quietly overwrites nuances learned on Monday (catastrophic forgetting). Production AI teams stay smart by deciding carefully what belongs in updatable memory/skills versus what belongs inside frozen model weights.',
      ],
    },
    whyNow2027: [
      'Static models trained once a year fall out of date within weeks of touching real enterprise operations: APIs change, tax rules update, product SKUs shift, and users invent new edge cases. Everyone wants agents that "keep learning from production."',
      'Yet through 2026, direct online weight updates remained notoriously brittle in production. Most top-performing teams solved continual learning pragmatically through a layered architecture: fast updates go into portable skills (`SKILL.md`), harness rules, and curated memory stores, while weight updates (LoRA/SFT/RL) happen on deliberate scheduled cycles gated by full backward-regression suites.',
    ],
    diagram: {
      figureNumber: 'FIG. 11',
      title: 'Post-deployment skill rollout with cumulative regression retesting',
      subtitle: 'Every new skill must pass all previously shipped skills before promotion',
      stages: [
        {
          label: '1. Sequential capability growth',
          layout: 'row',
          nodes: [
            { tag: 'RELEASE 1', title: 'v1 shipped (Skill A)', detail: 'Baseline frozen suite A', tone: 'primary' },
            { tag: 'RELEASE 2', title: '+ Learn Skill B', detail: 'Retest [A]', tone: 'accent' },
            { tag: 'RELEASE 3', title: '+ Learn Skill C', detail: 'Retest [A, B]', tone: 'accent' },
            { tag: 'RELEASE 4', title: '+ Learn Skill D', detail: 'Retest [A, B, C]', tone: 'primary' },
          ],
        },
        {
          label: '2. Cumulative regression gate',
          layout: 'row',
          nodes: [
            { tag: 'SUITE A', title: '98% PASS', detail: 'Retained cleanly', tone: 'success' },
            { tag: 'SUITE B', title: '79% FAIL (was 96%)', detail: 'Skill B regressed! Release BLOCKED', tone: 'danger' },
            { tag: 'SUITE C', title: '95% PASS', detail: 'Retained cleanly', tone: 'success' },
          ],
        },
        {
          label: '3. Update hierarchy (safest first)',
          layout: 'grid',
          nodes: [
            { tag: 'LAYER 1 · SAFEST', title: 'Memory & rules', detail: 'Instant rollback, zero weight drift', tone: 'success' },
            { tag: 'LAYER 2 · SAFE', title: 'Portable SKILL.md playbooks', detail: 'Versioned in git, loaded on demand', tone: 'accent' },
            { tag: 'LAYER 3 · CAUTION', title: 'Targeted weight edits / LoRA', detail: 'Scheduled runs + full replay buffer', tone: 'warn' },
          ],
        },
      ],
      feedbackLoop: 'Whenever a release regresses an earlier skill, block promotion immediately and rebalance the replay buffer or move the new rule out of weights into a skill file.',
      metrics: [
        { label: 'Silent enemy', value: 'Catastrophic forgetting', tone: 'danger' },
        { label: 'Safest update surface', value: 'Skills & harness > weights', tone: 'success' },
        { label: 'Release invariant', value: 'Cumulative old-skill suite', tone: 'accent' },
      ],
      caption: 'New skills are added after deployment, and every old skill is retested so regressions cannot slip out.',
    },
    sections: [
      {
        id: 'catastrophic-forgetting-in-practice',
        heading: 'Catastrophic forgetting hides in tasks nobody retested',
        paragraphs: [
          'When you fine-tune a model on 2,000 fresh support tickets for a new product line, its loss on the new line looks great. Meanwhile, its accuracy on legacy refund rules drops 14 percent because nobody kept the legacy tickets in the validation suite.',
          'Catastrophic forgetting is rarely loud. It arrives as slow, silent erosion on your most profitable existing workflows unless you maintain a cumulative regression suite that grows monotonically with every capability you ship.',
        ],
      },
      {
        id: 'separate-memory-from-weights',
        heading: 'Update memory and skills before touching model weights',
        paragraphs: [
          'Changing weights should be your last resort, not your weekly habit. Use a three-tier update ladder:',
        ],
        bullets: [
          'Tier 1 (Memory & policies): new customer facts, updated pricing thresholds, or recurring edge-case warnings belong in versioned retrieval stores or structured policy files. Instant to deploy, trivial to audit, instant to revert.',
          'Tier 2 (Skills & harness): new multi-step procedures belong in modular `SKILL.md` folders or deterministic tool wrappers. Zero interference with unrelated tasks because they only load when triggered.',
          'Tier 3 (Weights via LoRA / RL / targeted edits): touch weights only for systematic capability gaps (speed, style, domain reasoning, format stability) that cannot be solved in context, and always mix in a replay buffer of prior tasks.',
        ],
        codeTitle: 'Continual learning promotion gate (YAML)',
        code: `promotion_gate:
  candidate_release: "agent-v2.8-skill-d"
  new_skill_threshold:
    suite_d_pass_hat_3: ">= 0.90"
  non_regression_floor:
    suite_a_legacy_refunds: ">= baseline - 0.01"
    suite_b_invoice_export: ">= baseline - 0.01"
    suite_c_escalation_policy: ">= baseline - 0.00" # zero tolerance
  replay_mix_for_weight_runs:
    new_domain_data: 0.40
    prior_skills_replay_buffer: 0.60`,
      },
      {
        id: 'replay-and-weight-probes',
        heading: 'Use replay buffers and activation checks when you do update weights',
        paragraphs: [
          'When scheduled weight fine-tuning is justified, combine 30 to 60 percent exemplar replay data from older skills with the new training set, keep learning rates conservative, and consider rank-constrained adapters (LoRA) or localized weight edits so you can roll back or swap adapters cleanly per domain.',
          'If you operate custom open-weight models, probing intermediate layer activations during training runs catches representation drift early, often before final benchmark loss reveals a regression.',
        ],
      },
    ],
    threeRules: [
      {
        title: 'New learning can overwrite old skills',
        body: 'Catastrophic forgetting shows up silently as quality drops on older workflows nobody bothered to retest.',
      },
      {
        title: 'Retest prior skills on every update',
        body: 'Maintain a frozen cumulative suite covering every shipped capability and automatically block any release that drops below baseline.',
      },
      {
        title: 'Separate memory from weights when you can',
        body: 'Most day-to-day updates are safer, faster, and easier to revert as versioned skills, memory policies, or harness rules than as weight updates.',
      },
    ],
    failureModes: [
      {
        mode: 'Untested legacy regression',
        symptom: 'A new feature launch boosts metric D by 20 points while silently breaking workflow B for long-standing customers.',
        cause: 'Evaluation checked only the newly added task suite.',
        fix: 'Require cumulative regression gating across ALL prior skill suites on every weight, skill, or prompt update.',
      },
      {
        mode: 'Poisoned feedback loop from unverified self-data',
        symptom: 'Performance degrades steadily after three monthly retraining cycles.',
        cause: 'The agent trained on its own unverified production outputs (model collapse), amplifying subtle mistakes.',
        fix: 'Admit only verifier-checked or human-reviewed traces into continual training datasets.',
      },
      {
        mode: 'Stale conflicting rules in memory',
        symptom: 'The agent follows a 2025 refund rule alongside a contradicting 2026 rule.',
        cause: 'New lessons were appended continuously without deprecation dates or conflict resolution.',
        fix: 'Version rules with effective dates, owner metadata, and automated periodic pruning of superseded entries.',
      },
    ],
    checklist: [
      'Route fast-changing facts and procedures into memory/skills before touching model weights.',
      'Maintain a cumulative regression test suite covering every previously shipped skill.',
      'Filter any online feedback through deterministic verifiers or human review before retraining.',
      'Include a replay buffer of prior tasks whenever fine-tuning weights.',
      'Keep every skill, memory update, and weight checkpoint independently reversible.',
    ],
    whenNotToUse: 'Never wire raw unreviewed production traffic straight into live weight fine-tuning. Unless you have ironclad automated verifiers and cumulative regression gates, schedule human-curated batch updates instead.',
    executiveTakeaway: 'Every vendor pitches "self-learning AI that gets smarter every day." Ask how they prevent yesterday\'s working workflows from quietly regressing tomorrow. The disciplined answer separates fast, auditable skill/memory updates from gated, replay-backed model training.',
    primaryPaper: {
      citation: 'Overcoming Catastrophic Forgetting in Neural Networks, Kirkpatrick et al. (PNAS 2017)',
      url: 'https://arxiv.org/abs/1612.00796',
    },
    resources: [
      {
        title: 'Continual Learning of Large Language Models: A Survey',
        source: 'Wu et al. / arXiv',
        url: 'https://arxiv.org/abs/2402.01364',
        note: 'Comprehensive overview of replay, regularization, parameter-efficient adapters, and model editing.',
      },
      {
        title: 'Overcoming Catastrophic Forgetting',
        source: 'DeepMind / PNAS',
        url: 'https://arxiv.org/abs/1612.00796',
        note: 'Classic paper defining Elastic Weight Consolidation (EWC) and why sequential training forgets.',
      },
      {
        title: 'Voyager: An Open-Ended Embodied Agent',
        source: 'NVIDIA / Wang et al.',
        url: 'https://arxiv.org/abs/2305.16291',
        note: 'Demonstrates continual skill growth via an executable code/skill library without overwriting weights.',
      },
    ],
    latentsigLinks: [
      {
        title: 'Weight-Space Programming: editing model weights without gradient descent',
        href: '/insights/weight-space-programming/',
        note: 'Targeted rank-one tensor patching as a surgical alternative to broad fine-tuning.',
      },
      {
        title: 'Latent Signals: what model internals tell us before the loss curve does',
        href: '/insights/latent-signals-activation-probing/',
        note: 'Early probes that flag hidden representation drift during post-training runs.',
      },
    ],
    relatedSlugs: ['agent-skills-skill-md', 'self-improving-memory-distillation', 'rlvr-grpo-process-reward-models'],
  },
];
