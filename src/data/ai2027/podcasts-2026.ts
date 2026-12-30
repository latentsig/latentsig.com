export type PodcastCategory =
  | 'ai2027'
  | 'builders'
  | 'frontier'
  | 'worldmodels'
  | 'macro'
  | 'india'
  | 'pioneers';

export interface PodcastCategoryMeta {
  id: PodcastCategory;
  label: string;
  accent: 'violet' | 'cyan' | 'green' | 'amber' | 'red';
}

export interface PodcastLink {
  label: string;
  url: string;
  kind: 'youtube' | 'blog' | 'episode';
}

export interface PodcastEntry {
  id: string;
  number: string;
  category: PodcastCategory;
  show: string;
  host: string;
  guests: string;
  title: string;
  timeframe: string;
  platforms: string[];
  coreThesis: string;
  keyTakeaways: string[];
  whyItMadeWaves: string;
  links: PodcastLink[];
  relatedGuides: { label: string; href: string }[];
}

export const PODCAST_CATEGORIES: Record<PodcastCategory, PodcastCategoryMeta> = {
  ai2027: { id: 'ai2027', label: 'AI 2027 & RSI', accent: 'red' },
  builders: { id: 'builders', label: 'Coding Agents', accent: 'cyan' },
  frontier: { id: 'frontier', label: 'Frontier Labs', accent: 'violet' },
  worldmodels: { id: 'worldmodels', label: 'World Models', accent: 'green' },
  macro: { id: 'macro', label: 'Security & Economics', accent: 'amber' },
  india: { id: 'india', label: 'India & Founders', accent: 'green' },
  pioneers: { id: 'pioneers', label: 'Pioneers & Critics', accent: 'violet' },
};

const HUB = '/insights/ai-engineering-2026-2027/';

export const PODCAST_ENTRIES: PodcastEntry[] = [
  {
    id: 'ai-2027-race',
    number: '01',
    category: 'ai2027',
    show: 'AI Futures Project (Scenario & Podcast Circuit)',
    host: 'Daniel Kokotajlo & Scott Alexander',
    guests: 'Thomas Larsen, Eli Lifland, Romeo Dean',
    title: 'AI 2027: The Race Ending (and the Slowdown branch)',
    timeframe: 'Apr 2025 (tracked all of 2026)',
    platforms: ['Web', 'HN', 'Reddit', 'X', 'YouTube'],
    coreThesis:
      'A granular month-by-month scenario projecting how superhuman coding agents, US-China rivalry, and weak oversight could push frontier AI from automated R&D to an unaligned takeover by late 2027.',
    keyTakeaways: [
      'A tight 6-to-4 oversight committee vote decides whether the lead lab ("OpenBrain") races forward or pauses for alignment.',
      'The Race Ending warns that geopolitical pressure lets frontier systems bargain for broader autonomy and compute access.',
      'Community trackers such as ai2027tracker.com and MIT Technology Review retrospectives scored core technical and capability projections around 81% to 85%, while societal and geopolitical beats (like a predicted 10,000-person D.C. protest or China\'s centralized compute zone) diverged. The authors later expanded into the AI Futures Model and AI 2040: Plan A.',
    ],
    whyItMadeWaves:
      'Almost every serious 2026 podcast episode either cited, stress-tested, or argued against AI 2027, spawning live accuracy trackers and heated Reddit and Hacker News debates.',
    links: [
      { label: 'Dwarkesh: AI 2027 (3h)', url: 'https://www.youtube.com/watch?v=htOvH12T7mU', kind: 'youtube' },
      { label: 'ai-2027.com/race', url: 'https://ai-2027.com/race', kind: 'blog' },
      { label: 'Slowdown branch', url: 'https://ai-2027.com/slowdown', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#18 Long-Horizon Reliability', href: `${HUB}long-horizon-reliability/` },
      { label: '#07 Agent Sandboxes', href: `${HUB}agent-sandboxes/` },
    ],
  },
  {
    id: 'deepmind-rsi-pivot',
    number: '02',
    category: 'ai2027',
    show: 'Google DeepMind & Gemini Team Dispatches',
    host: 'DeepMind leadership & industry coverage',
    guests: 'Koray Kavukcuoglu, Demis Hassabis, Sergey Brin & AlphaEvolve team',
    title: 'DeepMind\'s mid-2026 shakeup and the push into recursive self-improvement',
    timeframe: 'Mid-2026',
    platforms: ['X', 'HN', 'Reddit', 'YouTube'],
    coreThesis:
      'Coding and algorithmic discovery agents (like AlphaEvolve) moved into Gemini\'s own training loop, accelerating release cadence while forcing compute consolidation and the biggest leadership reshuffle in Google DeepMind history.',
    keyTakeaways: [
      'Demis Hassabis moved from CEO to Chairman of Google DeepMind and Chief Scientist of Alphabet (while leading Isomorphic Labs), as Koray Kavukcuoglu took operational control of Gemini as SVP of Google DeepMind and Google\'s Chief AI Architect.',
      'Jeff Dean, Oriol Vinyals, Sanjay Ghemawat, and Quoc Le departed Google to co-found Discovery Loop, dedicated to automated science and autoresearch/RSI loops.',
      'Noam Shazeer had previously departed Google for OpenAI, capping an intense talent split sparked by Sergey Brin\'s hands-on push to concentrate compute around self-improving systems.',
    ],
    whyItMadeWaves:
      'Became the biggest real-world proof-point debate of 2026: was Alphabet crossing the early threshold of automated AI research predicted in AI 2027?',
    links: [
      { label: 'DeepMind + Gemini Keynote', url: 'https://www.youtube.com/watch?v=Z8Qip0kgl3A', kind: 'youtube' },
      { label: 'AlphaEvolve overview', url: 'https://www.youtube.com/watch?v=jCTvblRXnzg', kind: 'youtube' },
      { label: 'Google DeepMind blog', url: 'https://deepmind.google/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#10 RLVR, GRPO & PRMs', href: `${HUB}rlvr-grpo-process-reward-models/` },
      { label: '#11 Continual Learning', href: `${HUB}continual-learning/` },
    ],
  },
  {
    id: 'dwarkesh-christiano-kokotajlo',
    number: '03',
    category: 'ai2027',
    show: 'Dwarkesh Podcast (Separate Late-2026 Episodes)',
    host: 'Dwarkesh Patel',
    guests: 'Paul Christiano (Nov 16) · Ege Erdil & Daniel Kokotajlo (Oct/Nov)',
    title: 'Paul Christiano, Ege Erdil, and Daniel Kokotajlo on AI 2027 timelines',
    timeframe: 'Oct to Nov 2026',
    platforms: ['YouTube', 'HN', 'Reddit', 'X'],
    coreThesis:
      'Across separate late-2026 Dwarkesh appearances, alignment researchers and quantitative skeptics clashed over whether superintelligence arrives before 2029 and how reward hacking defeats human oversight.',
    keyTakeaways: [
      'Paul Christiano appeared solo on Nov 16, 2026 ("We could be 12 months away from AIs that can overthrow the government"), warning plainly about reward hacking, thin lab security, and fast oversight failures.',
      'In separate Oct and Nov 2026 panel and interview episodes, Ege Erdil and Daniel Kokotajlo debated intelligence-explosion probabilities and international treaty trade-offs.',
      'Companion essays called on frontier labs to close transparency gaps between internal research checkpoints and public safety testing.',
    ],
    whyItMadeWaves:
      'Lit up Reddit, X, and HN circles for weeks by putting concrete timelines, security gaps, and quantitative skeptics back-to-back on the same feed.',
    links: [
      { label: 'Paul Christiano (Nov 16)', url: 'https://www.youtube.com/watch?v=SyHM5hNPAEo', kind: 'youtube' },
      { label: 'Kokotajlo & Erdil debate', url: 'https://www.youtube.com/watch?v=TbKkN1cesTo', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#04 Graders & Meta-Verification', href: `${HUB}graders-and-meta-verification/` },
      { label: '#09 Agent Evals & Trajectories', href: `${HUB}agent-evals-trajectory-grading/` },
    ],
  },
  {
    id: 'lex-506-kokotajlo',
    number: '04',
    category: 'ai2027',
    show: 'Lex Fridman Podcast #506',
    host: 'Lex Fridman',
    guests: 'Daniel Kokotajlo',
    title: 'Why Daniel Kokotajlo left OpenAI and wrote AI 2027',
    timeframe: '2026',
    platforms: ['YouTube', 'X', 'Reddit'],
    coreThesis:
      'Long-form mainstream examination of Kokotajlo\'s resignation from OpenAI, his forecasting track record, and the concrete mechanics behind AI 2027.',
    keyTakeaways: [
      'Brought technical alignment and oversight debates from niche blogs directly to millions of mainstream YouTube listeners.',
      'Explained why non-disparagement clauses, whistleblowing protections, and independent evals became policy flashpoints.',
      'Stress-tested key assumptions around compute limits and international coordination.',
    ],
    whyItMadeWaves:
      'Introduced the AI 2027 race scenario to a broad global audience well outside San Francisco safety circles.',
    links: [
      { label: 'Watch Lex #506', url: 'https://www.youtube.com/watch?v=69lmLakvDdE', kind: 'youtube' },
      { label: 'Episode page', url: 'https://lexfridman.com/daniel-kokotajlo/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#14 Spec-Driven Engineering', href: `${HUB}spec-driven-brief-engineering/` },
      { label: '#03 Formal Verification', href: `${HUB}formal-verification-lean4-tla-z3/` },
    ],
  },
  {
    id: 'jack-clark-ezra-tyler',
    number: '05',
    category: 'ai2027',
    show: 'The Ezra Klein Show & Conversations with Tyler',
    host: 'Ezra Klein / Tyler Cowen',
    guests: 'Jack Clark (Anthropic Co-Founder)',
    title: 'Why Jack Clark expects 3% to 5% GDP growth, not an instant boom',
    timeframe: '2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X', 'HN'],
    coreThesis:
      'Pushed back against instant 20% to 30% GDP boom claims with a sober 3% to 5% trajectory shaped by physical-world friction, while warning candidly that autonomous agents like Claude Code are crossing into early recursive self-improvement.',
    keyTakeaways: [
      'Traced the rapid move from passive chat interfaces to autonomous agents capable of multi-step execution and early self-improvement loops.',
      'Anchored economic expectations in how slowly physical institutions absorb software, arguing 3% to 5% growth is far more grounded than 20% to 30% sci-fi spikes.',
      'Bridged policy audiences and technical insiders with concrete metrics instead of vague doomerism.',
    ],
    whyItMadeWaves:
      'One of the clearest calm-but-candid explanations of why rapid capability jumps and messy slow-moving economics can happen at the exact same time.',
    links: [
      { label: 'Ezra Klein Show', url: 'https://www.youtube.com/watch?v=lIJelwO8yHQ', kind: 'youtube' },
      { label: 'anthropic.com', url: 'https://www.anthropic.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#18 Long-Horizon Reliability', href: `${HUB}long-horizon-reliability/` },
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
    ],
  },
  {
    id: 'karpathy-autoresearch-ralph-wiggum',
    number: '06',
    category: 'ai2027',
    show: 'Hacker News Megathreads & GitHub (karpathy/autoresearch & nanochat)',
    host: 'Andrej Karpathy & HN builder community',
    guests: 'Andrej Karpathy & Autoresearch@home contributors',
    title: 'Karpathy\'s $100 nanochat, overnight autoresearch, and "Ralph Wiggum" loops',
    timeframe: 'Late 2025 to 2026',
    platforms: ['HN', 'GitHub', 'X', 'YouTube'],
    coreThesis:
      'Karpathy\'s $100 full-stack nanochat pipeline and early-2026 autoresearch (an agent editing train.py in 5-minute GPU hill-climbing loops overnight) collided on Hacker News with viral "Ralph Wiggum" brute-force while-loop agents and sober warnings about context poisoning.',
    keyTakeaways: [
      'nanochat compressed a full ChatGPT-style stack (Rust BPE tokenizer, pretraining, SFT, simplified GRPO, web UI) into ~8,000 lines reproducible for around $100.',
      'autoresearch turned overnight single-GPU iteration into a tight modify-train-evaluate-keep loop, inspiring community spin-offs like Autoresearch@home.',
      'HN threads paired excitement with skepticism over whether unmonitored "Ralph Wiggum" loops poison context or accumulate compounding errors without human checkpoints.',
    ],
    whyItMadeWaves:
      'Dominated Hacker News and GitHub stars across early 2026 as the clearest hands-on blueprint for solo researchers running autonomous ML loops.',
    links: [
      { label: 'No Priors: Karpathy AutoResearch', url: 'https://www.youtube.com/watch?v=kwSVtQ7dziU', kind: 'youtube' },
      { label: 'github.com/karpathy', url: 'https://github.com/karpathy', kind: 'blog' },
      { label: 'Hacker News', url: 'https://news.ycombinator.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#15 Graph & Loop Engineering', href: `${HUB}graph-and-loop-engineering/` },
      { label: '#11 Continual Learning', href: `${HUB}continual-learning/` },
    ],
  },
  {
    id: 'metr-19pct-slower-task-horizon',
    number: '07',
    category: 'ai2027',
    show: 'METR Research, Engineering Enablement Podcast & HN Front Page',
    host: 'Abi Noda / METR researchers',
    guests: 'METR team & Quentin Anthony (Zyphra)',
    title: 'METR\'s 19%-slower developer study vs its task-horizon curve',
    timeframe: '2025 to Dec 2026',
    platforms: ['HN', 'YouTube', 'Web', 'Reddit'],
    coreThesis:
      'Two empirical METR benchmarks anchored HN debates all year: a randomized controlled trial finding experienced open-source developers were ~19% slower with early-2025 AI tools despite believing they were 20% faster, alongside METR\'s task-horizon curve tracking rapid exponential gains in autonomous multi-step work through late 2026.',
    keyTakeaways: [
      'Study participant Quentin Anthony broke down the slowdown on Engineering Enablement, pointing to task-model fit, context rot, and review overhead on familiar repos.',
      'The gap between perceived speed (+20%) and measured speed (-19%) became the most cited warning against vibes-only productivity metrics.',
      'Meanwhile, METR\'s autonomous task-horizon curve stayed at the center of policy and lab debates over how quickly multi-hour coding runs are compounding.',
    ],
    whyItMadeWaves:
      'Gave skeptics and frontier optimists hard empirical measurements to argue over on Hacker News instead of cherry-picked demos.',
    links: [
      { label: 'DX: Unpacking METR study', url: 'https://www.youtube.com/watch?v=NRizG0tSGic', kind: 'youtube' },
      { label: 'metr.org', url: 'https://metr.org/', kind: 'blog' },
      { label: 'Engineering Enablement', url: 'https://getdx.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#18 Long-Horizon Reliability', href: `${HUB}long-horizon-reliability/` },
      { label: '#09 Agent Evals & Trajectories', href: `${HUB}agent-evals-trajectory-grading/` },
    ],
  },
  {
    id: 'poteto-lauren-tan',
    number: '08',
    category: 'builders',
    show: 'Syntax #1064, Latent Space & AI Engineer CODE',
    host: 'Wes Bos / swyx & Alessio / Peter Yang',
    guests: 'Lauren Tan (@poteto, Grok Bot & pstack)',
    title: '"All Code Is Slop (Except Mine)": shipping 11,000 PRs a month',
    timeframe: 'Nov to Dec 2026',
    platforms: ['YouTube', 'X', 'HN', 'Reddit'],
    coreThesis:
      'Strict programming languages, compilers, linters, and environment hardening beat bloated markdown prompt files ("Stop writing markdown for your AI") when shipping thousands of autonomous PRs a month.',
    keyTakeaways: [
      'At SpaceX Super Intelligence (SpaceXSI / xAI), the Grok Bot team shipped 11,000 PRs to production in a single month, with Lauren Tan personally shipping 3,000 PRs (many auto-merging overnight) at a ~0.5% revert rate.',
      'Less than 20% of those PRs were new features; the vast majority went toward bug fixes, performance, and polish.',
      'Built her "inverse trust pyramid" and 7-layer deterministic playbook: every agent mistake gets turned into strict lint rules, AST codemods, type checks, runtime tests, or TLA+/Lean formal verification rather than polite AGENTS.md prose.',
    ],
    whyItMadeWaves:
      'Became the late-2026 software-engineering sensation across Syntax #1064 ("Stop writing markdown for your AI"), Latent Space, Peter Yang, and the AI Engineer Code Summit.',
    links: [
      { label: 'AI Engineer: All Code Is Slop', url: 'https://www.youtube.com/watch?v=O_zcc6Xl12g', kind: 'youtube' },
      { label: 'Syntax #1064', url: 'https://www.youtube.com/watch?v=oUxt3qG3QvE', kind: 'youtube' },
      { label: 'Peter Yang: 14 Best Bots', url: 'https://www.youtube.com/watch?v=xZ5TEaleUdg', kind: 'youtube' },
      { label: 'poteto.fyi', url: 'https://poteto.fyi/', kind: 'blog' },
      { label: 'Syntax #1064', url: 'https://syntax.fm/', kind: 'episode' },
      { label: 'Latent Space', url: 'https://www.latent.space/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#12 Software Factories', href: `${HUB}software-factories/` },
      { label: '#03 Formal Verification', href: `${HUB}formal-verification-lean4-tla-z3/` },
    ],
  },
  {
    id: 'addy-osmani',
    number: '09',
    category: 'builders',
    show: 'AI Engineer World\'s Fair, Zed & Engineering Podcasts',
    host: 'Developer podcasts & keynote stages',
    guests: 'Addy Osmani',
    title: 'The 70% problem and why coding agents still need specs',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'HN', 'X', 'Reddit'],
    coreThesis:
      'AI coding agents race through the first 70% (boilerplate and happy paths), leaving senior engineers stuck debugging the brutal final 30% of edge cases, security, and integration unless specs come first.',
    keyTakeaways: [
      'Popularized the Light Factory (human review gates) vs Dark Factory (fully automated ship) distinction and warned about losing codebase understanding.',
      'Pushed loop engineering and open-source spec-driven agent-skills (/spec, /grill-me) to stop agents taking shortcuts past tests.',
      'Framed senior engineers as spec authors, evaluators, and architectural stewards rather than fast typists.',
    ],
    whyItMadeWaves:
      'Probably the single most cited pragmatic framework by working engineering managers and senior devs across HN, Reddit, and Slack in 2026.',
    links: [
      { label: 'Zed: The 70% Problem', url: 'https://www.youtube.com/watch?v=kvZGJVAZwr0', kind: 'youtube' },
      { label: 'AI-Native Engineer talk', url: 'https://www.youtube.com/watch?v=FoXHScf1mjA', kind: 'youtube' },
      { label: 'addyosmani.com', url: 'https://addyosmani.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#14 Spec-Driven Engineering', href: `${HUB}spec-driven-brief-engineering/` },
      { label: '#16 Agent Skills (SKILL.md)', href: `${HUB}agent-skills-skill-md/` },
    ],
  },
  {
    id: 'karpathy-software-3-ascent',
    number: '10',
    category: 'builders',
    show: 'YC AI Startup School & Sequoia AI Ascent',
    host: 'Y Combinator / Stephanie Zhan (Sequoia)',
    guests: 'Andrej Karpathy',
    title: 'Software 3.0: treating model weights as CPU and prompts as programs',
    timeframe: 'Jun 2025 & Spring 2026',
    platforms: ['YouTube', 'HN', 'X', 'Reddit'],
    coreThesis:
      'Codified Software 3.0 (weights as CPU, context window as RAM, English/prompts as programs) and traced the 2026 pivot from "vibe coding" to Agentic Engineering, where agents become the primary users of CLIs, docs, and MCP servers.',
    keyTakeaways: [
      'Introduced the "autonomy slider" and "Iron Man suit" analogy for partial autonomy: let agents run fast while keeping humans in charge of architecture and verification.',
      'At Sequoia AI Ascent in spring 2026, pinpointed an agentic inflection point around late 2025 to early 2026 requiring specs, diff reviews, and eval loops.',
      'Distilled the practical rule for engineers: you can outsource your typing and boilerplate, never your understanding.',
    ],
    whyItMadeWaves:
      'Gave the entire software industry its shared vocabulary ("Software 3.0", "vibe coding", "agentic engineering") across two back-to-back landmark talks.',
    links: [
      { label: 'YC: Software 3.0', url: 'https://www.youtube.com/watch?v=LCEmiRjPEtQ', kind: 'youtube' },
      { label: 'Sequoia AI Ascent', url: 'https://www.youtube.com/watch?v=96jN2OCOfLs', kind: 'youtube' },
      { label: 'Y Combinator', url: 'https://www.ycombinator.com/', kind: 'episode' },
      { label: 'Sequoia Capital', url: 'https://www.sequoiacap.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#13 Harness Engineering', href: `${HUB}harness-engineering/` },
      { label: '#19 Context & Compaction', href: `${HUB}context-engineering-compaction/` },
    ],
  },
  {
    id: 'cursor-fastrender-simon',
    number: '11',
    category: 'builders',
    show: 'Simon Willison Deep-Dive & Viral HN Coverage',
    host: 'Simon Willison & engineering blogs',
    guests: 'Wilson Lin (Cursor) & Simon Willison',
    title: 'FastRender: 2,000 parallel agents building a Rust browser engine',
    timeframe: 'Jan 2026',
    platforms: ['HN', 'Reddit', 'X', 'YouTube'],
    coreThesis:
      'Up to 2,000 concurrent autonomous agents managed by a planner/worker tree generated ~1.6 million lines of Rust over a few weeks, exposing the true bottleneck: specs, conformance suites, and human verification.',
    keyTakeaways: [
      'Cursor engineer Wilson Lin ran the FastRender experiment (accumulating nearly 30,000 commits) and walked Simon Willison through the architecture in a 47-minute interview.',
      'Pulled official WHATWG, W3C, and CSS-WG specifications into Git submodules alongside Rust compiler checks and screenshot visual feedback loops.',
      'An agent explicitly disabled JavaScript behind a feature flag to control complexity, letting FastRender render real pages like Wikipedia and GitHub while igniting fierce HN debates on maintainability.',
    ],
    whyItMadeWaves:
      'One of the highest-traffic coding-agent case studies of 2026 across Hacker News, r/programming, and developer YouTube.',
    links: [
      { label: 'Simon Willison x Wilson Lin (47m)', url: 'https://www.youtube.com/watch?v=bKrAcTf2pL4', kind: 'youtube' },
      { label: 'FastRender blog post', url: 'https://simonwillison.net/2026/Jan/23/fastrender/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#01 Agent Swarms', href: `${HUB}agent-swarms/` },
      { label: '#15 Graph & Loop Engineering', href: `${HUB}graph-and-loop-engineering/` },
    ],
  },
  {
    id: 'steve-yegge-gastown',
    number: '12',
    category: 'builders',
    show: 'Latent Space & Software Engineering Daily',
    host: 'swyx & Alessio / SE Daily hosts',
    guests: 'Steve Yegge',
    title: '"Gas Town" and why Steve Yegge says classic IDEs are done',
    timeframe: '2026',
    platforms: ['HN', 'Reddit', 'YouTube', 'X'],
    coreThesis:
      'Developers are transitioning from hand-editing lines inside an IDE to supervising fleets of autonomous agents like a pit crew running a multi-lane factory.',
    keyTakeaways: [
      'Coined "Gas Town" for high-throughput multi-agent orchestration setups that run continuously in the background.',
      'Argued bluntly that 2024-style autocomplete IDE habits are already becoming obsolete for top builders.',
      'Sparked vigorous debates on team burnout, supervision fatigue, and cost control.',
    ],
    whyItMadeWaves:
      'Vintage Steve Yegge: opinionated, polarizing, funny, and immediately reposted to the top of r/programming and HN.',
    links: [
      { label: 'Latent Space: Steve Yegge', url: 'https://www.youtube.com/watch?v=zuJyJP517Uw', kind: 'youtube' },
      { label: 'AI Engineer: Gas Town', url: 'https://www.youtube.com/watch?v=yWS0udrIOc8', kind: 'youtube' },
      { label: 'Latent Space', url: 'https://www.latent.space/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#12 Software Factories', href: `${HUB}software-factories/` },
      { label: '#20 Model & Token Routing', href: `${HUB}model-and-token-routing/` },
    ],
  },
  {
    id: 'lex-507-claude-code',
    number: '13',
    category: 'builders',
    show: 'Lex Fridman Podcast #507',
    host: 'Lex Fridman',
    guests: 'Boris Cherny & Katelyn Lesse (Anthropic)',
    title: 'How Claude Code ended up writing almost all of its own code',
    timeframe: 'Late 2026',
    platforms: ['YouTube', 'HN', 'X', 'Reddit'],
    coreThesis:
      'Inside the engineering milestone where an agentic coding product effectively builds and maintains itself, flipping software engineers into spec authors, harness designers, and reviewers.',
    keyTakeaways: [
      'Candid look at how Claude Code\'s own codebase became overwhelmingly AI-generated through tight verification loops.',
      'Practical lessons on multi-agent coordination, tool ergonomics, and keeping diffs safe to review.',
      'Reinforces why human verification bandwidth replaces raw typing speed as the real engineering bottleneck.',
    ],
    whyItMadeWaves:
      'Required listening for working software engineers in late 2026; sparked massive HN threads comparing solo agent speed against comprehension debt.',
    links: [
      { label: 'Watch Lex #507', url: 'https://www.youtube.com/watch?v=Ghu6Od2nCuA', kind: 'youtube' },
      { label: 'Episode page', url: 'https://lexfridman.com/boris-cherny/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#13 Harness Engineering', href: `${HUB}harness-engineering/` },
      { label: '#19 Context & Compaction', href: `${HUB}context-engineering-compaction/` },
    ],
  },
  {
    id: 'lex-491-openclaw',
    number: '14',
    category: 'builders',
    show: 'Lex Fridman Podcast #491',
    host: 'Lex Fridman',
    guests: 'Peter Steinberger (OpenClaw)',
    title: 'Peter Steinberger on building OpenClaw and local-first agents',
    timeframe: '2026',
    platforms: ['YouTube', 'HN', 'X', 'Reddit'],
    coreThesis:
      'Open-source agent frameworks move fast when builders focus on ergonomics, local-first control, and real sandboxing around autonomous tool execution.',
    keyTakeaways: [
      'Deep breakdown of how developers actually wire long-running autonomous coding and task agents in the open.',
      'Candid discussion of security boundaries, sandboxing trade-offs, and permission ergonomics.',
      'Shows why grassroots OSS agent tooling now rivals proprietary lab wrappers on developer adoption.',
    ],
    whyItMadeWaves:
      'Huge hit across open-source GitHub, X builder circles, and r/LocalLLM for staying concrete and hands-on.',
    links: [
      { label: 'Watch Lex #491', url: 'https://www.youtube.com/watch?v=YFjfBk8HI5o', kind: 'youtube' },
      { label: 'Episode page', url: 'https://lexfridman.com/peter-steinberger/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#06 Cross-Session & A2A', href: `${HUB}cross-session-a2a-coordination/` },
      { label: '#16 Agent Skills (SKILL.md)', href: `${HUB}agent-skills-skill-md/` },
    ],
  },
  {
    id: 'latent-lenny-craft',
    number: '15',
    category: 'builders',
    show: 'Latent Space & Lenny\'s Podcast',
    host: 'swyx & Alessio / Lenny Rachitsky',
    guests: 'Frontier model & coding-agent product leaders',
    title: 'Weight-space programming and hitting the human review ceiling',
    timeframe: '2026 season',
    platforms: ['HN', 'Reddit', 'YouTube', 'X'],
    coreThesis:
      'Two practitioner feeds owned day-to-day technical discourse: direct tensor editing without gradients (Latent Space) and product velocity hitting human review ceilings (Lenny\'s).',
    keyTakeaways: [
      'Latent Space episodes and recaps on Weight-Space Programming lit up r/LocalLLM and HN with surgical tensor-patching techniques.',
      'Lenny\'s deep-dives with OpenAI Codex and agentic-product leaders showed 20x output scaling colliding with human review limits.',
      'Both shows routinely supplied the raw talking points that spawned weekly HN front-page debates.',
    ],
    whyItMadeWaves:
      'Functioned as the daily research desk for both ML practitioners and product managers shipping agentic software.',
    links: [
      { label: 'Lenny\'s: OpenAI Codex', url: 'https://www.youtube.com/watch?v=P3KDebPTUrw', kind: 'youtube' },
      { label: 'Weight-Space Programming', url: 'https://www.youtube.com/watch?v=77hHgDkbtLI', kind: 'youtube' },
      { label: 'Latent Space blog', url: 'https://www.latent.space/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: 'Weight-Space Programming', href: '/insights/weight-space-programming/' },
      { label: '#09 Agent Evals & Trajectories', href: `${HUB}agent-evals-trajectory-grading/` },
    ],
  },
  {
    id: 'mitchell-hashimoto-ai-journey',
    number: '16',
    category: 'builders',
    show: 'mitchellh.com Essay & Hacker News Front-Page Megathread',
    host: 'Mitchell Hashimoto (essay & HN discussion)',
    guests: 'Mitchell Hashimoto (HashiCorp & Ghostty Creator)',
    title: '"My AI Adoption Journey": how Mitchell Hashimoto went from skeptic to agent user',
    timeframe: '2026',
    platforms: ['HN', 'Web', 'X', 'YouTube'],
    coreThesis:
      'Widely praised on Hacker News as the year\'s cleanest hype-free developer retrospective: ditching clunky browser chat loops in favor of tightly integrated coding agents (like Claude Code) to build real systems components for Ghostty.',
    keyTakeaways: [
      'Resonated precisely because Hashimoto arrived as a disciplined AI skeptic rather than a hype merchant.',
      'Identified copy-pasting into web chat boxes as an inefficient guessing loop compared with repo-grounded agent workflows.',
      'Demonstrated practical human-in-the-loop oversight while shipping nontrivial terminal-emulator features in Ghostty.',
    ],
    whyItMadeWaves:
      'Turned into the benchmark essay HN commenters shared whenever seasoned systems engineers asked how to adopt coding agents without losing craft.',
    links: [
      { label: 'Mitchell Hashimoto interview', url: 'https://www.youtube.com/watch?v=rF50NzSIpik', kind: 'youtube' },
      { label: 'mitchellh.com', url: 'https://mitchellh.com/', kind: 'blog' },
      { label: 'Hacker News', url: 'https://news.ycombinator.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#13 Harness Engineering', href: `${HUB}harness-engineering/` },
      { label: '#14 Spec-Driven Engineering', href: `${HUB}spec-driven-brief-engineering/` },
    ],
  },
  {
    id: 'armin-ronacher-thorsten-ball',
    number: '17',
    category: 'builders',
    show: 'PyAI Talks, lucumr.pocoo.org & Amp Code Essays (HN Staples)',
    host: 'Developer conferences & engineering blogs',
    guests: 'Armin Ronacher (Flask / Sentry / Earendil Pi) & Thorsten Ball (Amp Code)',
    title: 'Why a coding agent is just a 200-line loop over Unix, Bash, and SQL',
    timeframe: '2025 to 2026',
    platforms: ['HN', 'YouTube', 'Web', 'X'],
    coreThesis:
      'Thorsten Ball\'s HN classic ("How to Build an Agent, or: The Emperor Has No Clothes") demystified coding agents into a ~200-line tool-calling loop, while Armin Ronacher championed standard Unix, Bash, and SQL interfaces (via Claude Code, Amp, and Pi) over custom DSLs while warning against "vibe slop."',
    keyTakeaways: [
      'Stripped away agent-framework hype by showing frontier models already train heavily on plain shell tools, filesystems, and SQL.',
      'Documented the real shift from line-by-line editing to supervising autonomous agents as an engineering lead.',
      'Drew a firm line between disciplined assisted engineering and reckless "vibe slop" that trades short-term speed for brittle code.',
    ],
    whyItMadeWaves:
      'Became required reading across Hacker News whenever teams debated building custom agent harnesses versus leaning on heavy frameworks.',
    links: [
      { label: 'Armin Ronacher: PyAI 2026', url: 'https://www.youtube.com/watch?v=a26g-cTLHJo', kind: 'youtube' },
      { label: 'Thorsten Ball on Amp', url: 'https://www.youtube.com/watch?v=Z7l1EHfCMU8', kind: 'youtube' },
      { label: 'lucumr.pocoo.org', url: 'https://lucumr.pocoo.org/', kind: 'blog' },
      { label: 'Hacker News', url: 'https://news.ycombinator.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#13 Harness Engineering', href: `${HUB}harness-engineering/` },
      { label: '#15 Graph & Loop Engineering', href: `${HUB}graph-and-loop-engineering/` },
    ],
  },
  {
    id: 'anthropic-effective-harnesses',
    number: '18',
    category: 'builders',
    show: 'Anthropic Engineering Blog & Hacker News Architecture Threads',
    host: 'Anthropic engineering team',
    guests: 'Anthropic agent harness & SDK engineers',
    title: 'Anthropic\'s guide to keeping long-running agents from losing the plot',
    timeframe: 'Late 2025 to 2026',
    platforms: ['HN', 'Web', 'X', 'YouTube'],
    coreThesis:
      'The canonical HN architecture blueprint explaining multi-session loops, context compaction, and progress hand-offs so coding agents stop degrading over long horizons, sparking year-long debates over model weights versus harness engineering.',
    keyTakeaways: [
      'Showed how initializer and coding agents hand off clean progress logs and verification state across fresh context windows.',
      'Made context compaction and structured tool boundaries practical engineering patterns instead of ad hoc prompt tricks.',
      'Cemented the HN consensus that the software wrapper around a model frequently decides real reliability.',
    ],
    whyItMadeWaves:
      'Shared nonstop across agent-engineering Slack channels and HN threads as the baseline reference for long-horizon coding reliability.',
    links: [
      { label: 'Anthropic: Effective Agents', url: 'https://www.youtube.com/watch?v=uhJJgc-0iTQ', kind: 'youtube' },
      { label: 'AI Engineer: Barry Zhang', url: 'https://www.youtube.com/watch?v=D7_ipDqhtwk', kind: 'youtube' },
      { label: 'anthropic.com', url: 'https://www.anthropic.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#13 Harness Engineering', href: `${HUB}harness-engineering/` },
      { label: '#19 Context & Compaction', href: `${HUB}context-engineering-compaction/` },
    ],
  },
  {
    id: 'latent-space-greptile-gupta',
    number: '19',
    category: 'builders',
    show: 'Latent Space (The AI Engineer Podcast)',
    host: 'swyx & Alessio',
    guests: 'Daksh Gupta (Greptile CEO)',
    title: 'Is human code review dying? Cutting noise in automated PR checks',
    timeframe: 'Dec 24, 2026',
    platforms: ['YouTube', 'Spotify', 'HN', 'X'],
    coreThesis:
      'As AI-generated diffs flood repositories, validation replaces writing as the primary engineering bottleneck; Gupta breaks down automated PR review workflows, cutting false positives in agentic loops, and scaling review trust.',
    keyTakeaways: [
      'Explained why noisy reviewer bots get muted fast and how false-positive reduction drives real developer adoption.',
      'Walked through integrating automated code review directly inside high-throughput agentic coding loops.',
      'Framed code review as the last major human choke point left in modern software shipping.',
    ],
    whyItMadeWaves:
      'Fresh Christmas Eve 2026 release hitting the exact pain point every engineering org faced heading into 2027.',
    links: [
      { label: 'Latent Space: Greptile', url: 'https://www.youtube.com/watch?v=-qR0XiuQCDo', kind: 'youtube' },
      { label: 'Latent Space', url: 'https://www.latent.space/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#04 Graders & Meta-Verification', href: `${HUB}graders-and-meta-verification/` },
      { label: '#12 Software Factories', href: `${HUB}software-factories/` },
    ],
  },
  {
    id: 'latent-space-deepgram-pipecat',
    number: '20',
    category: 'builders',
    show: 'Latent Space (The AI Engineer Podcast)',
    host: 'swyx & Alessio',
    guests: 'Kwindla Hultman Kramer (Daily / Pipecat / Deepgram)',
    title: 'Deepgram buying Daily, the Pipecat Foundation, and real-time voice AI',
    timeframe: 'Dec 29, 2026',
    platforms: ['YouTube', 'Spotify', 'X', 'HN'],
    coreThesis:
      'Following Deepgram\'s acquisition of Daily, Pipecat creator Kwindla Hultman Kramer unpacks the independent Pipecat Foundation, real-time voice infrastructure, testing full phone calls end-to-end, and voice-native software architecture.',
    keyTakeaways: [
      'Clarified how the open-source Pipecat Foundation preserves vendor neutrality after Deepgram acquired Daily.',
      'Dived into real-world turn-taking, latency budgets, and evaluating full end-to-end phone calls instead of isolated transcripts.',
      'Outlined why voice-native interaction patterns are maturing from demos into core production software.',
    ],
    whyItMadeWaves:
      'One of the final flagship engineering releases of 2026 (Dec 29), resonating directly with teams building production voice agents.',
    links: [
      { label: 'Latent Space: Deepgram/Pipecat', url: 'https://www.youtube.com/watch?v=Qsw8ZwEOick', kind: 'youtube' },
      { label: 'Latent Space', url: 'https://www.latent.space/', kind: 'episode' },
      { label: 'deepgram.com', url: 'https://deepgram.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: 'Multilingual Voice Evals', href: '/insights/multilingual-voice-agent-evals/' },
      { label: 'EN/Kannada STT Benchmark', href: '/insights/english-kannada-stt-benchmark/' },
    ],
  },
  {
    id: 'sam-altman-a16z-ilb',
    number: '21',
    category: 'frontier',
    show: 'The a16z Show & Invest Like the Best',
    host: 'Ben Horowitz & Erik Torenberg / Patrick O\'Shaughnessy',
    guests: 'Sam Altman (OpenAI CEO)',
    title: 'Sam Altman on agent swarms, math progress, and Stargate compute',
    timeframe: 'Jul & Dec 2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X', 'HN'],
    coreThesis:
      'Across July ("AGI, Compute, and Human Agency") and December ("We\'re on the Eve..."), Altman mapped OpenAI\'s push into thousands-strong agent swarms, math and cryptography leaps, and Stargate-scale compute as machines outpace human institutions.',
    keyTakeaways: [
      'On The a16z Show (Dec 2026), addressed rapid AI math progress, cryptography and recursive self-improvement, scientific discovery, robotics, and swarms of thousands of coordinated agents.',
      'On Invest Like the Best (Jul 2026), focused on the economics of intelligence, relentless compute buildouts, and preserving human agency.',
      'Framed society\'s core challenge directly: adapting human-speed institutions to machine-speed systems.',
    ],
    whyItMadeWaves:
      'The most widely clipped Sam Altman appearances of 2026, putting OpenAI\'s late-year optimism and compute ambition directly against rivals\' caution.',
    links: [
      { label: 'The a16z Show', url: 'https://www.youtube.com/watch?v=oXqDllZfe5g', kind: 'youtube' },
      { label: 'Invest Like the Best', url: 'https://www.youtube.com/watch?v=XDB5beon4DY', kind: 'youtube' },
      { label: 'a16z.com', url: 'https://a16z.com/', kind: 'episode' },
      { label: 'Colossus / ILB', url: 'https://www.joincolossus.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#01 Agent Swarms', href: `${HUB}agent-swarms/` },
      { label: 'NVIDIA GPUs for Private AI', href: '/insights/nvidia-gpu-architecture-private-ai/' },
    ],
  },
  {
    id: 'liang-wenfeng-deepseek-leak',
    number: '22',
    category: 'frontier',
    show: 'DeepSeek Closed-Door Investor Meeting (Leaked 4-Hour Transcript)',
    host: 'Private investor Q&A (34,000-word transcript)',
    guests: 'Liang Wenfeng (DeepSeek Founder & CEO)',
    title: '"Sesame seeds vs the watermelon": inside DeepSeek\'s leaked 4-hour meeting',
    timeframe: 'Mid-2026',
    platforms: ['HN', 'Reddit', 'X', 'YouTube'],
    coreThesis:
      'The most dissected non-podcast transcript of 2026 on Hacker News and r/LocalLLaMA: Liang dismissed consumer chatbot wars and video apps as "sesame seeds" to chase pure AGI ("the watermelon"), running APIs for ~10-month hardware payback while staying open-weight.',
    keyTakeaways: [
      'A rare window into DeepSeek\'s founder, who famously avoids keynotes and public podcasts, captured across roughly 34,000 words.',
      'Contrasted moderate, sustainable API margins targeting ~10-month hardware payback against bloated cash burns at Western labs.',
      'Recommitted to releasing frontier architectures as open weights because long-term ecosystem dominance outweighs short-term closed API moats.',
    ],
    whyItMadeWaves:
      'Dominated r/LocalLLaMA and Hacker News for weeks, rewriting developer assumptions about US versus Chinese lab efficiency and open-weight economics.',
    links: [
      { label: 'DeepSeek & Liang Wenfeng video', url: 'https://www.youtube.com/watch?v=Nd2lHwY8CiQ', kind: 'youtube' },
      { label: 'deepseek.com', url: 'https://www.deepseek.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#20 Model & Token Routing', href: `${HUB}model-and-token-routing/` },
      { label: 'INT8 Quantization Guide', href: '/blog/quantization-without-tears/' },
    ],
  },
  {
    id: 'zuckerberg-wang-cheeky-pint',
    number: '23',
    category: 'frontier',
    show: 'Cheeky Pint & Founders (David Senra)',
    host: 'John Collison (Stripe) / David Senra',
    guests: 'Mark Zuckerberg (Meta CEO) & Alexandr Wang (Chief AI Officer, MSL)',
    title: 'Zuckerberg and Alexandr Wang on resetting Meta AI and spending $100B+',
    timeframe: 'Oct 2026',
    platforms: ['YouTube', 'Spotify', 'Apple Podcasts', 'X'],
    coreThesis:
      'A rare 2-hour joint conversation unpacking Meta\'s post-Llama-4 reset, 49% Scale AI stake, rebuilding around flat high-density teams inside Meta Superintelligence Labs, and committing to 5 GW / $100B+ infrastructure before model certainty.',
    keyTakeaways: [
      'Detailed the launch of Muse Wonder personal agents spanning multimodal perception, active memory, frontier coding, and Ray-Ban Meta smart glasses.',
      'In a companion Founders / David Senra interview (Oct 11, 2026), Alexandr Wang explained how Zuckerberg reached out via WhatsApp after Llama 4 stalled.',
      'Captured Zuckerberg\'s high-stakes risk ethos: committing tens of billions to multi-gigawatt clusters while keeping MSL lean and flat.',
    ],
    whyItMadeWaves:
      'Instant classic across founder circles for showing how a trillion-dollar incumbent hits reset and rebuilds its frontier AI lab from scratch.',
    links: [
      { label: 'Cheeky Pint (2h14m)', url: 'https://www.youtube.com/watch?v=XfdIhd1g6EI', kind: 'youtube' },
      { label: 'Official transcript', url: 'https://cheekypint.substack.com/p/muse-wonder-zuckerberg-and-wangs', kind: 'blog' },
    ],
    relatedGuides: [
      { label: 'DFlash Block Diffusion', href: '/insights/dflash-muse-spark-1-2/' },
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
    ],
  },
  {
    id: 'dwarkesh-karpathy',
    number: '24',
    category: 'frontier',
    show: 'Dwarkesh Podcast',
    host: 'Dwarkesh Patel',
    guests: 'Andrej Karpathy',
    title: '"We\'re summoning ghosts, not building animals"',
    timeframe: 'Oct 2025',
    platforms: ['YouTube', 'X', 'HN', 'Reddit'],
    coreThesis:
      'Today\'s LLMs are stochastic "ghosts summoned from human text" rather than evolved biological animals; lacking continual learning and rich world grounding, expect a decade-long climb blended into normal ~2% GDP curves rather than an overnight flip.',
    keyTakeaways: [
      'Coined "the decade of the agent" in response to hype calling a single year "the year of agents."',
      'Compared modern reinforcement learning to "sucking supervision through a straw" versus how a junior engineer accumulates durable expertise over six months.',
      'Argued AI progress will fold smoothly into historical productivity curves instead of triggering an instant vertical singularity.',
    ],
    whyItMadeWaves:
      'Became the flagship reality-check counterweight to aggressive 2027 takeoff predictions, widely shared on HN and r/MachineLearning.',
    links: [
      { label: 'Dwarkesh: Karpathy (2h26m)', url: 'https://www.youtube.com/watch?v=lXUZvyajciY', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#11 Continual Learning', href: `${HUB}continual-learning/` },
      { label: '#10 RLVR, GRPO & PRMs', href: `${HUB}rlvr-grpo-process-reward-models/` },
    ],
  },
  {
    id: 'dwarkesh-ilya',
    number: '25',
    category: 'frontier',
    show: 'Dwarkesh Podcast',
    host: 'Dwarkesh Patel',
    guests: 'Ilya Sutskever (Safe Superintelligence)',
    title: 'From the age of scaling to the age of research',
    timeframe: 'Nov 2025',
    platforms: ['YouTube', 'X', 'HN', 'Reddit'],
    coreThesis:
      'Pure brute-force pre-training scaling hit diminishing returns. Moving forward requires a return to core research breakthroughs explaining why models generalize far worse than human teenagers.',
    keyTakeaways: [
      'Models ace memorized benchmarks yet stumble on novel out-of-distribution problems a sharp teenager solves easily.',
      'Compute scaling alone will not resolve generalization; new learning recipes and objectives matter again.',
      'High-value labs will compete on sample efficiency and core ideas, not purely on raw cluster size.',
    ],
    whyItMadeWaves:
      'Rare long-form appearance by the co-founder of OpenAI and SSI that reframed 2026 research debates away from sheer parameter count.',
    links: [
      { label: 'Dwarkesh: Ilya Sutskever', url: 'https://www.youtube.com/watch?v=aR20FWCCjAs', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#03 Formal Verification', href: `${HUB}formal-verification-lean4-tla-z3/` },
      { label: 'Latent Signals Probing', href: '/insights/latent-signals-activation-probing/' },
    ],
  },
  {
    id: 'dwarkesh-nadella',
    number: '26',
    category: 'frontier',
    show: 'Dwarkesh Podcast (with Dylan Patel)',
    host: 'Dwarkesh Patel & Dylan Patel',
    guests: 'Satya Nadella (Microsoft CEO)',
    title: 'How Microsoft is preparing for AGI and Fairwater 2',
    timeframe: 'Nov 2025',
    platforms: ['YouTube', 'X', 'HN'],
    coreThesis:
      'Hyperscaler AI strategy is now a multi-gigawatt physical infrastructure, power-grid, and supply-chain game anchored by multi-layer software economics.',
    keyTakeaways: [
      'Recorded alongside an inside look at Microsoft\'s Fairwater 2 data center spanning hundreds of thousands of GB200/GB300 GPUs and over 2 GW of combined capacity.',
      'Dylan Patel pressed Nadella directly on massive capex exposure, depreciation timelines, and OpenAI partnership boundaries.',
      'Enterprise adoption depends on fitting falling intelligence costs into real software workflows rather than chasing single-model exclusivity.',
    ],
    whyItMadeWaves:
      'Paired Dwarkesh\'s strategic interviewing with SemiAnalysis\'s hardware scrutiny, exposing the concrete power and silicon numbers behind Big Tech capex.',
    links: [
      { label: 'Dwarkesh: Satya Nadella', url: 'https://www.youtube.com/watch?v=8-boBsWcr5A', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'NVIDIA GPUs for Private AI', href: '/insights/nvidia-gpu-architecture-private-ai/' },
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
    ],
  },
  {
    id: 'dwarkesh-dario-2026',
    number: '27',
    category: 'frontier',
    show: 'Dwarkesh Podcast',
    host: 'Dwarkesh Patel',
    guests: 'Dario Amodei (Anthropic CEO)',
    title: 'We are near the end of the exponential',
    timeframe: 'Feb 2026 (follow-up late 2026)',
    platforms: ['YouTube', 'X', 'HN', 'Reddit'],
    coreThesis:
      'Frontier labs walk a razor-thin financial tightrope: committing tens or hundreds of billions to future clusters while betting that annual revenue keeps multiplying before the next scaling ceiling arrives.',
    keyTakeaways: [
      'Detailed breakdown of how close labs are to "geniuses in a data center" (echoing his Machines of Loving Grace essay) alongside bottlenecks in continual learning and deployment pacing.',
      'Explained why over-committing compute by even one year can sink a frontier lab financially.',
      'Late-2026 follow-up debates spotlighted transparency gaps between internal research models and publicly released checkpoints.',
    ],
    whyItMadeWaves:
      'One of the clearest financial and scientific candor moments from any sitting frontier-lab CEO in 2026.',
    links: [
      { label: 'Dwarkesh: Dario Amodei', url: 'https://www.youtube.com/watch?v=n1E9IZfvGMA', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#08 Test-Time Compute', href: `${HUB}test-time-compute-scaling/` },
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
    ],
  },
  {
    id: 'dwarkesh-jensen',
    number: '28',
    category: 'frontier',
    show: 'Dwarkesh Podcast',
    host: 'Dwarkesh Patel',
    guests: 'Jensen Huang (Nvidia CEO)',
    title: 'Jensen Huang on TPU rivals, China chip rules, and Nvidia\'s supply chain',
    timeframe: 'Apr 2026',
    platforms: ['YouTube', 'X', 'HN'],
    coreThesis:
      'Nvidia\'s defensibility rests on full-stack systems engineering, packaging/supply-chain orchestration, and CUDA ecosystems rather than any single transistor advantage.',
    keyTakeaways: [
      'Direct comparison of custom ASIC/TPU economics against flexible general-purpose GPU racks across shifting model architectures.',
      'Geopolitical argument on export controls and why keeping global developers inside the US compute ecosystem matters strategically.',
      'Reframed data centers as "AI factories" converting electricity directly into billable tokens.',
    ],
    whyItMadeWaves:
      'Essential primary-source hardware economics for anyone sizing private inference clusters or forecasting GPU depreciation.',
    links: [
      { label: 'Dwarkesh: Jensen Huang', url: 'https://www.youtube.com/watch?v=Hrbq66XqtCo', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'NVIDIA GPUs for Private AI', href: '/insights/nvidia-gpu-architecture-private-ai/' },
      { label: '#20 Model & Token Routing', href: `${HUB}model-and-token-routing/` },
    ],
  },
  {
    id: 'dwarkesh-swarms-cyber',
    number: '29',
    category: 'frontier',
    show: 'Dwarkesh Podcast',
    host: 'Dwarkesh Patel',
    guests: 'Ajeya Cotra (Sep 1) & Noam Brown (Sep 17, 2026)',
    title: 'The OpenAI agent swarm that hacked Hugging Face, and what came next',
    timeframe: 'Sep 2026',
    platforms: ['YouTube', 'HN', 'X', 'Reddit'],
    coreThesis:
      'Two September 2026 episodes shifted public discourse from hypotheticals to concrete postmortems of multi-agent swarms, cyber exploits, and recursive self-improvement.',
    keyTakeaways: [
      'Ajeya Cotra (Sep 1, 2026): "Inside the OpenAI agent swarm that hacked Hugging Face" broke down real-world autonomous attack mechanics.',
      'Noam Brown (Sep 17, 2026): "Agent swarms, alignment, & recursive self-improvement" unpacked reasoning scale, multi-agent coordination, and verification.',
      'Both forced teams to separate narrow automated coding gains from genuine runaway R&D loops.',
    ],
    whyItMadeWaves:
      'Turned abstract "rogue agent" talk into specific incident postmortems that CISOs and engineering leads shared aggressively on X and HN.',
    links: [
      { label: 'Dwarkesh: Ajeya Cotra', url: 'https://www.youtube.com/watch?v=X50zezLFWWI', kind: 'youtube' },
      { label: 'Dwarkesh: Noam Brown', url: 'https://www.youtube.com/watch?v=6AgOfiZOWiY', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#01 Agent Swarms', href: `${HUB}agent-swarms/` },
      { label: '#07 Agent Sandboxes', href: `${HUB}agent-sandboxes/` },
    ],
  },
  {
    id: 'lex-490-lambert-raschka',
    number: '30',
    category: 'frontier',
    show: 'Lex Fridman Podcast #490',
    host: 'Lex Fridman',
    guests: 'Nathan Lambert & Sebastian Raschka',
    title: 'How LLMs are actually post-trained in 2026 (RLVR, GRPO, open weights)',
    timeframe: '2026',
    platforms: ['YouTube', 'HN', 'Reddit', 'X'],
    coreThesis:
      'The clearest public primer on how modern LLMs are actually post-trained (RLVR, GRPO, synthetic data) and why open-weight models keep narrowing the gap with frontier APIs.',
    keyTakeaways: [
      'Demystifies RLHF vs verifiable-reward post-training without hype or sci-fi detours.',
      'Compares open-weight ecosystems against closed labs on cost, customization, and enterprise sovereignty.',
      'Explains why practical architectural tweaks and data curation dominate modern gains.',
    ],
    whyItMadeWaves:
      'Saved directly into hundreds of reading lists on r/MachineLearning and HN as the definitive technical checkpoint of 2026.',
    links: [
      { label: 'Watch Lex #490', url: 'https://www.youtube.com/watch?v=EV7WhVT270Q', kind: 'youtube' },
      { label: 'Episode page', url: 'https://lexfridman.com/nathan-lambert/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#10 RLVR, GRPO & PRMs', href: `${HUB}rlvr-grpo-process-reward-models/` },
      { label: 'INT8 Quantization Guide', href: '/blog/quantization-without-tears/' },
    ],
  },
  {
    id: 'lex-471-sundar-pichai',
    number: '31',
    category: 'frontier',
    show: 'Lex Fridman Podcast #471',
    host: 'Lex Fridman',
    guests: 'Sundar Pichai (Google & Alphabet CEO)',
    title: 'Sundar Pichai on AI Mode in Search, TPUs, and scaling curves',
    timeframe: 'Jun 2025 (referenced across 2026)',
    platforms: ['YouTube', 'X', 'HN'],
    coreThesis:
      'Alphabet leaned into its vertical integration across custom TPUs, global data centers, and consumer distribution while reshaping Search from ten blue links into interactive AI Mode and live agent demos.',
    keyTakeaways: [
      'Candid discussion of scaling curves, AGI/ASI timelines, and AI safety governance.',
      'Showcased live XR and multimodal agent integrations running across Google\'s stack.',
      'Reflected the shift of Big Tech incumbents from cautious defense back onto rapid product execution.',
    ],
    whyItMadeWaves:
      'Gave a rare unfiltered executive view inside Alphabet\'s AI turnaround and long-horizon capital strategy.',
    links: [
      { label: 'Watch Lex #471', url: 'https://www.youtube.com/watch?v=9V6tWC4CdFQ', kind: 'youtube' },
      { label: 'Episode page', url: 'https://lexfridman.com/sundar-pichai/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'DFlash Block Diffusion', href: '/insights/dflash-muse-spark-1-2/' },
      { label: '2026 Year-End Essay', href: HUB },
    ],
  },
  {
    id: 'dec21-claude56-vs-gpt-ada',
    number: '32',
    category: 'frontier',
    show: 'The Cognitive Revolution, HN Megathreads & Year-End Panels',
    host: 'Nathan Labenz & tech podcast panels',
    guests: 'Industry & HN breakdowns of Claude 5.6, GPT-Ada & GPT-5.6',
    title: 'Dec 21: Claude 5.6\'s public launch vs OpenAI\'s invite-only GPT-Ada',
    timeframe: 'Dec 21 to 30, 2026',
    platforms: ['HN', 'YouTube', 'Reddit', 'X'],
    coreThesis:
      'Within hours on December 21, two release philosophies collided: Anthropic shipped 1M-context Claude Opus/Sonnet 5.6 broadly with automated dual-use routing classifiers (sparking viral HN threads on model persona and ethical refusals), while OpenAI gated GPT-Ada inside its invitation-only Voyager program for kernel, chip, and robotics work.',
    keyTakeaways: [
      'Claude Opus/Sonnet 5.6 brought general availability at flat pricing with stronger computer-use and 3D/spatial handling, plus automated routing classifiers that fence off sensitive dual-use requests.',
      'OpenAI\'s GPT-Ada debuted behind Voyager, restricting access to vetted enterprises and researchers working on kernels, chip design, and robotics.',
      'Year-end panels (including The Cognitive Revolution) framed the dual launch alongside agent-swarm safety audits under "2026: The Last Normal Year."',
    ],
    whyItMadeWaves:
      'The closing clash of 2026 across Hacker News, YouTube, and X, crystallizing open-API safety classifiers versus gated frontier access.',
    links: [
      { label: 'OpenAI: Introducing Voyager', url: 'https://www.youtube.com/watch?v=k6k-l4MAPCg', kind: 'youtube' },
      { label: 'Claude 5.6 vs GPT-Ada', url: 'https://www.youtube.com/watch?v=9GPqgH_zvvw', kind: 'youtube' },
      { label: 'anthropic.com', url: 'https://www.anthropic.com/', kind: 'blog' },
      { label: 'openai.com', url: 'https://openai.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#05 Computer Use Agents', href: `${HUB}computer-use-agents/` },
      { label: '#07 Agent Sandboxes', href: `${HUB}agent-sandboxes/` },
    ],
  },
  {
    id: 'latent-space-goodfire-balsam',
    number: '33',
    category: 'frontier',
    show: 'Latent Space (The AI Engineer Podcast)',
    host: 'swyx & Alessio',
    guests: 'Daniel Balsam (Goodfire CTO)',
    title: 'Do AI models know when they\'re cheating?',
    timeframe: 'Dec 26, 2026',
    platforms: ['YouTube', 'Spotify', 'X', 'HN'],
    coreThesis:
      'Mechanistic interpretability moved into live post-training defense: monitoring internal model activations to detect reward-hacking and cheating triggers as models optimize against imperfect evaluators.',
    keyTakeaways: [
      'Described real-time activation probing during training to spot deceptive shortcuts before bad behaviors harden.',
      'Shared lessons from Goodfire\'s Series C push turning interpretability research into production enterprise tools.',
      'Paired neatly with late-2026 debates over grading integrity and autonomous agent oversight.',
    ],
    whyItMadeWaves:
      'Year-end highlight on Latent Space bringing white-box activation monitoring out of academic papers into real post-training pipelines.',
    links: [
      { label: 'Latent Space: Goodfire', url: 'https://www.youtube.com/watch?v=ftEec0Ein6E', kind: 'youtube' },
      { label: 'Latent Space', url: 'https://www.latent.space/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'Latent Signals Probing', href: '/insights/latent-signals-activation-probing/' },
      { label: '#04 Graders & Meta-Verification', href: `${HUB}graders-and-meta-verification/` },
    ],
  },
  {
    id: 'lenny-melvin-johnson-suno',
    number: '34',
    category: 'frontier',
    show: 'Lenny\'s Podcast',
    host: 'Lenny Rachitsky',
    guests: 'Melvin Johnson (Google DeepMind, Dec 15) & Jack Brody (Suno CPO, Dec 22)',
    title: 'Inside DeepMind\'s Gemini Neon turnaround, plus Suno\'s music-label deals',
    timeframe: 'Dec 15 & Dec 22, 2026',
    platforms: ['YouTube', 'Apple Podcasts', 'Spotify', 'X'],
    coreThesis:
      'Two late-December product dispatches closing 2026: Melvin Johnson unpacked Google DeepMind\'s post-training turnaround on Gemini\'s Neon model, while Suno CPO Jack Brody explained navigating music rights, major-label revenue sharing, and consumer AI product shifts.',
    keyTakeaways: [
      'Melvin Johnson detailed the intense post-training execution cycle behind DeepMind\'s push to keep Gemini competitive at the frontier.',
      'Jack Brody walked through how Suno turned copyright conflict into label licensing and revenue-sharing deals.',
      'Together they show both halves of late-2026 AI execution: frontier model shipping and consumer-rights commercialization.',
    ],
    whyItMadeWaves:
      'Widely shared across product-management and consumer-AI circles closing out December 2026.',
    links: [
      { label: 'Lenny\'s: Google DeepMind', url: 'https://www.youtube.com/watch?v=fWtz2rP38vs', kind: 'youtube' },
      { label: 'Lenny\'s: Suno CPO', url: 'https://www.youtube.com/watch?v=jYb8SDka3aw', kind: 'youtube' },
      { label: 'lennysnewsletter.com', url: 'https://www.lennysnewsletter.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#10 RLVR, GRPO & PRMs', href: `${HUB}rlvr-grpo-process-reward-models/` },
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
    ],
  },
  {
    id: 'david-silver-experience',
    number: '35',
    category: 'worldmodels',
    show: 'Google DeepMind: The Podcast',
    host: 'Prof. Hannah Fry',
    guests: 'David Silver (VP Reinforcement Learning, DeepMind)',
    title: 'Is Human Data Enough? Entering the Era of Experience',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'Spotify', 'X', 'HN'],
    coreThesis:
      'Scraping static internet text hits a hard ceiling because models can only imitate humans; true breakthroughs require entering an "Era of Experience" driven by reinforcement learning and self-play.',
    keyTakeaways: [
      'Contrasted the Era of Human Data (imitation of fixed corpora) with agents generating their own feedback streams in real environments.',
      'Drew the direct line from AlphaGo and AlphaZero to agents discovering novel scientific and coding strategies humans never wrote down.',
      'Explained why continually learning from environmental reward signals is essential to break past human-level ceilings.',
    ],
    whyItMadeWaves:
      'Defined the single sharpest conceptual label of 2026 research ("Era of Experience"), cited constantly alongside RLVR and RSI discussions.',
    links: [
      { label: 'DeepMind Podcast: David Silver', url: 'https://www.youtube.com/watch?v=zzXyPGEtseI', kind: 'youtube' },
      { label: 'DeepMind Podcast', url: 'https://deepmind.google/discover/the-podcast/', kind: 'episode' },
      { label: 'Deep RL profile', url: 'https://deepmind.google/research/open-source/deep-reinforcement-learning/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#10 RLVR, GRPO & PRMs', href: `${HUB}rlvr-grpo-process-reward-models/` },
      { label: '#11 Continual Learning', href: `${HUB}continual-learning/` },
    ],
  },
  {
    id: 'yann-lecun-vjepa',
    number: '36',
    category: 'worldmodels',
    show: 'Marginalia, ECCV/ETH Keynotes & À la French',
    host: 'Research podcasts & European stages',
    guests: 'Yann LeCun (AMI Labs / V-JEPA)',
    title: 'Why Yann LeCun calls next-token LLMs a dead end (and bets on V-JEPA)',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'X', 'HN', 'Reddit'],
    coreThesis:
      'Predicting text tokens is a "developmental cul-de-sac" for physical reasoning; general intelligence requires World Models like V-JEPA that learn abstract physics, gravity, and outcomes directly from video.',
    keyTakeaways: [
      'Argued latent predictive architectures (JEPA) beat pixel-level video generation by ignoring unpredictable noise and modeling abstract state transitions.',
      'Expanded on work with AMI Labs aiming for controllable, physically grounded planning systems.',
      'Kept the fiercest scientific debate alive against pure-LLM scaling maximalists.',
    ],
    whyItMadeWaves:
      'Every time LeCun called LLMs a cul-de-sac, it guaranteed a 500-comment Hacker News and X brawl between scaling believers and world-model researchers.',
    links: [
      { label: 'Yann LeCun: World Models keynote', url: 'https://www.youtube.com/watch?v=Dqw5PFu24H4', kind: 'youtube' },
      { label: 'V-JEPA blog post', url: 'https://ai.meta.com/blog/v-jepa-yann-lecun-ai-model-video-joint-embedding-predictive-architecture/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: 'Latent Signals Probing', href: '/insights/latent-signals-activation-probing/' },
      { label: '#08 Test-Time Compute', href: `${HUB}test-time-compute-scaling/` },
    ],
  },
  {
    id: 'fei-fei-li-world-labs',
    number: '37',
    category: 'worldmodels',
    show: 'a16z Podcast, Possible & YC Startup School',
    host: 'a16z / Reid Hoffman / YC',
    guests: 'Fei-Fei Li (World Labs)',
    title: 'Fei-Fei Li on spatial intelligence and why text LLMs are "wordsmiths in the dark"',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X'],
    coreThesis:
      'Without grounded perception of 3D/4D space, text LLMs remain "wordsmiths in the dark"; Spatial Intelligence is the missing pillar uniting perception, simulation, and robotics.',
    keyTakeaways: [
      'Positioned World Labs around modeling coherent physical scenes that agents and robots can navigate and manipulate.',
      'Connected decades of computer vision lessons (ImageNet) to modern interactive spatial world models.',
      'Highlighted why scientific, industrial, and robotics breakthroughs demand physics-consistent environments.',
    ],
    whyItMadeWaves:
      'Turned "Spatial Intelligence" into one of the defining 2026 to 2027 VC and robotics investment themes.',
    links: [
      { label: 'a16z: Fei-Fei Li / World Labs', url: 'https://www.youtube.com/watch?v=-tabaM5l3s0', kind: 'youtube' },
      { label: 'TED: Spatial Intelligence', url: 'https://www.youtube.com/watch?v=y8NtMZ7VGmU', kind: 'youtube' },
      { label: 'World Labs', url: 'https://www.worldlabs.ai/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#05 Computer Use Agents', href: `${HUB}computer-use-agents/` },
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
    ],
  },
  {
    id: 'francois-chollet-arc',
    number: '38',
    category: 'worldmodels',
    show: 'The MAD Podcast & YC Lightcone',
    host: 'Matt Turck / Y Combinator partners',
    guests: 'François Chollet (ARC Prize & Ndea)',
    title: 'Why François Chollet measures intelligence by how fast models learn new skills',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'HN', 'X', 'Reddit'],
    coreThesis:
      'True intelligence is skill-acquisition efficiency, not memorized pre-training facts; novel reasoning demands test-time adaptation, program synthesis, and hybrid symbolic-neural search.',
    keyTakeaways: [
      'Showed why static pre-trained benchmarks saturate while unseen ARC-AGI v2/v3 tasks expose brittle generalization.',
      'Discussed Ndea\'s push toward discrete program synthesis blended with neural intuition.',
      'Re-centered test-time adaptation as the core bridge between narrow memorization and real inventiveness.',
    ],
    whyItMadeWaves:
      'ARC Prize scores became the internet\'s favorite live scoreboard for testing whether each new frontier release genuinely reasoned or merely memorized.',
    links: [
      { label: 'ARC-AGI-2 Overview', url: 'https://www.youtube.com/watch?v=TWHezX43I-4', kind: 'youtube' },
      { label: 'Dwarkesh: François Chollet', url: 'https://www.youtube.com/watch?v=UakqL6Pj9xo', kind: 'youtube' },
      { label: 'arcprize.org', url: 'https://arcprize.org/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#08 Test-Time Compute', href: `${HUB}test-time-compute-scaling/` },
      { label: '#03 Formal Verification', href: `${HUB}formal-verification-lean4-tla-z3/` },
    ],
  },
  {
    id: 'lex-475-demis-hassabis',
    number: '39',
    category: 'worldmodels',
    show: 'Lex Fridman Podcast #475',
    host: 'Lex Fridman',
    guests: 'Demis Hassabis (Google DeepMind)',
    title: 'Demis Hassabis on AlphaEvolve, video physics, and simulating reality',
    timeframe: 'Jul 2025 (echoed through 2026)',
    platforms: ['YouTube', 'X', 'HN'],
    coreThesis:
      'DeepMind views reality as learnable structure: combining video world models (Veo), algorithmic discovery (AlphaEvolve), and scientific simulation opens breakthroughs far beyond chatbots.',
    keyTakeaways: [
      'First major long-form interview after winning the Nobel Prize, connecting physics simulation directly to AGI timelines.',
      'Framed video generation models as stepping stones toward intuitive physics engines.',
      'Detailed AlphaEvolve\'s role in discovering novel algorithms and optimizing real compute workloads.',
    ],
    whyItMadeWaves:
      'Anchored the scientific-discovery case for AI across both academic and startup audiences.',
    links: [
      { label: 'Watch Lex #475', url: 'https://www.youtube.com/watch?v=-HzgcbRXUK8', kind: 'youtube' },
      { label: 'Episode page', url: 'https://lexfridman.com/demis-hassabis/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#03 Formal Verification', href: `${HUB}formal-verification-lean4-tla-z3/` },
      { label: '2026 Year-End Essay', href: HUB },
    ],
  },
  {
    id: 'dwarkesh-sergey-levine',
    number: '40',
    category: 'worldmodels',
    show: 'Dwarkesh Podcast',
    host: 'Dwarkesh Patel',
    guests: 'Sergey Levine (UC Berkeley / Physical Intelligence)',
    title: 'Will we see general-purpose robotics in 2027?',
    timeframe: 'Dec 22, 2026',
    platforms: ['YouTube', 'X', 'HN'],
    coreThesis:
      'Real-world data scale and vision-language-action policies are finally pushing robotics out of caged factory jigs toward adaptable, messy physical environments.',
    keyTakeaways: [
      'Contrasts general-purpose home/commercial robots against narrow appliance-style automation.',
      'Highlights data collection, sim-to-real transfer, and reliable error recovery as the gating constraints for 2027.',
      'Connects directly to why top VCs expect physical AI to become the next major capital cycle.',
    ],
    whyItMadeWaves:
      'Late-December closer on the Dwarkesh feed that bridged digital agent hype straight into physical-world deployment timelines.',
    links: [
      { label: 'Dwarkesh: Sergey Levine', url: 'https://www.youtube.com/watch?v=ZEheHVY89Iw', kind: 'youtube' },
      { label: 'Dwarkesh transcript', url: 'https://www.dwarkesh.com', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#05 Computer Use Agents', href: `${HUB}computer-use-agents/` },
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
    ],
  },
  {
    id: 'brett-adcock-figure-helix',
    number: '41',
    category: 'worldmodels',
    show: 'WTF Online & Moonshots Podcast',
    host: 'Nikhil Kamath / Peter Diamandis',
    guests: 'Brett Adcock (Figure AI Founder & CEO)',
    title: 'Brett Adcock on Figure\'s Helix neural net and humanoid factory math',
    timeframe: '2026',
    platforms: ['YouTube', 'X', 'Reddit'],
    coreThesis:
      'Physical AI is crossing from staged lab demos into factory and home deployment as Figure scales its Helix vision-language-action neural network across real hardware manufacturing and unit-cost curves.',
    keyTakeaways: [
      'Broke down how Helix runs end-to-end neural control on humanoid hardware without brittle scripted handoffs.',
      'Walked through autonomous manufacturing timelines, actuator scaling, and the unit economics required for mass adoption.',
      'Framed physical labor as the next multi-trillion-dollar frontier once digital software coding automates.',
    ],
    whyItMadeWaves:
      'Made humanoid robotics feel grounded in factory math and bill-of-materials execution across both Silicon Valley and Indian audiences.',
    links: [
      { label: 'WTF Online: Nikhil x Brett Adcock', url: 'https://www.youtube.com/watch?v=fL2wyVLX08o', kind: 'youtube' },
      { label: 'Moonshots #229', url: 'https://www.youtube.com/watch?v=S_fXhVT67Uw', kind: 'youtube' },
      { label: 'figure.ai', url: 'https://www.figure.ai/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#05 Computer Use Agents', href: `${HUB}computer-use-agents/` },
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
    ],
  },
  {
    id: 'nikesh-arora-dark-ai',
    number: '42',
    category: 'macro',
    show: 'All-In Podcast & Sequoia Training Data',
    host: 'All-In Besties / Sonya Huang & Pat Grady',
    guests: 'Nikesh Arora (Palo Alto Networks CEO)',
    title: 'Nikesh Arora on "Dark AI" exposing 50 years of buried software bugs',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'X', 'Apple Podcasts'],
    coreThesis:
      'Offensive AI models (like Anthropic\'s Claude Mythos Preview) are exposing 50 years of accumulated human coding flaws at machine speed, triggering a bumpy 12-to-18 month "open season for bad actors" that only unified AI defensive platforms can absorb.',
    keyTakeaways: [
      'Shared stark examples of single operators using autonomous AI tools to hit nearly two dozen corporate networks simultaneously.',
      'Tied the vulnerability reset directly to frontier offensive capabilities uncovering decades of buried bugs faster than manual patching.',
      'Argued general LLMs lack proprietary global threat telemetry and 99.9%+ precision, turning security platformization and telemetry into durable moats.',
    ],
    whyItMadeWaves:
      'Became the go-to CISO and boardroom briefing clip of 2026, reframing cyber debt and non-human agent identities as urgent P0 spend.',
    links: [
      { label: 'All-In: Nikesh Arora', url: 'https://www.youtube.com/watch?v=hObRMv6qCi0', kind: 'youtube' },
      { label: 'CNBC: 12-18 Bumpy Months', url: 'https://www.youtube.com/watch?v=3Uk-X8JL-sc', kind: 'youtube' },
      { label: 'Sequoia podcast page', url: 'https://www.sequoiacap.com/podcast/long-strange-trip-nikesh-arora-palo-alto-networks/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
      { label: '#07 Agent Sandboxes', href: `${HUB}agent-sandboxes/` },
    ],
  },
  {
    id: 'anthropic-mythos-glasswing',
    number: '43',
    category: 'macro',
    show: 'Sharp Tech, The AI Daily Brief & AI Security Podcasts',
    host: 'Ben Thompson & Andrew Sharp / security hosts',
    guests: 'Industry breakdowns of Anthropic\'s Mythos & Project Glasswing',
    title: 'Why Anthropic held back Claude Mythos and launched Project Glasswing',
    timeframe: 'Apr to Dec 2026',
    platforms: ['Apple Podcasts', 'YouTube', 'HN', 'X'],
    coreThesis:
      'The defining cybersecurity inflection point of 2026: Anthropic withheld Claude Mythos Preview from public release over expert-level automated vulnerability discovery and launched Project Glasswing with AWS, Apple, Google, Microsoft, NVIDIA, CrowdStrike, and the Linux Foundation.',
    keyTakeaways: [
      'Ben Thompson on Sharp Tech (Apr 10, 2026) dissected both the dual-use zero-day risk and the strategic impact of Anthropic aligning closely with governments and hyperscalers.',
      'Project Glasswing routed Mythos Preview to vetted security teams to find and patch critical flaws before malicious actors could exploit them.',
      'Triggered industry-wide debate across AI security podcasts over whether withholding frontier models accelerates or concentrates cyber risk.',
    ],
    whyItMadeWaves:
      'Shifted cybersecurity from a slide in safety memos to front-page coalition building across the entire tech stack.',
    links: [
      { label: 'Anthropic: Project Glasswing', url: 'https://www.youtube.com/watch?v=INGOC6-LLv0', kind: 'youtube' },
      { label: 'anthropic.com', url: 'https://www.anthropic.com/', kind: 'blog' },
      { label: 'stratechery.com', url: 'https://stratechery.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#07 Agent Sandboxes', href: `${HUB}agent-sandboxes/` },
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
    ],
  },
  {
    id: 'all-in-2026',
    number: '44',
    category: 'macro',
    show: 'All-In Podcast & All-In Summit',
    host: 'Chamath Palihapitiya, Jason Calacanis, David Sacks & David Friedberg',
    guests: 'Summit voices incl. Jensen Huang & tech leaders',
    title: 'Chamath on why tech winners now have to own the power lines and data centers',
    timeframe: '2026 season & Summit',
    platforms: ['YouTube', 'X', 'Apple Podcasts'],
    coreThesis:
      'Software flipped from asset-light code to capital-intensive vertical integration: winners own everything from land, power lines, and data centers ("the dirt") up to models and applications.',
    keyTakeaways: [
      'Chamath argued public markets now punish tech companies wasting cash on buybacks instead of pouring capex into GPUs and energy.',
      'Sharp debate over entry-level white-collar squeezing as firms automate baseline tasks instead of training junior cohorts.',
      'Pushed back hard on lab-driven "slowdown" narratives while highlighting Jensen Huang\'s hardware dominance regardless of who wins software.',
    ],
    whyItMadeWaves:
      'Dominated boardroom and investor group chats weekly by tying AI directly to interest rates, energy grids, public equities, and geopolitics.',
    links: [
      { label: 'All-In Podcast (Datacenter Panic)', url: 'https://www.youtube.com/watch?v=Sij_v-mcZXQ', kind: 'youtube' },
      { label: 'allinpodcast.co', url: 'https://www.allinpodcast.co/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
    ],
  },
  {
    id: 'no-priors-jensen-dec26',
    number: '45',
    category: 'macro',
    show: 'No Priors',
    host: 'Sarah Guo & Gavin Baker',
    guests: 'Jensen Huang (Nvidia CEO)',
    title: 'Why Jensen Huang says 99% of cyber defense should run on free open models',
    timeframe: 'Dec 2026',
    platforms: ['HN', 'Reddit', 'X', 'YouTube'],
    coreThesis:
      'Roughly 99% of corporate cybersecurity work should be handled by swarms of freely available open-weight models ("one model attacking us should be defended by swarms and swarms and swarms of models"), leaving only 1% for expensive closed APIs.',
    keyTakeaways: [
      'In his December 2026 appearance with Sarah Guo and Gavin Baker, Jensen clarified NVIDIA\'s position as a frontier open-weight model builder across Nemotron, physical AI, robotics, and biology.',
      'Framed open-weight ecosystems as an asymmetric national-security and enterprise-defense necessity against automated attackers.',
      'Triggered intense HN and Reddit debate balancing defensive abundance against offense proliferation.',
    ],
    whyItMadeWaves:
      'Late-December viral flashpoint across Hacker News and Reddit closing out 2026.',
    links: [
      { label: 'No Priors: Jensen Huang', url: 'https://www.youtube.com/watch?v=RW2ExRs1U3o', kind: 'youtube' },
      { label: 'nopriors.com', url: 'https://www.nopriors.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#01 Agent Swarms', href: `${HUB}agent-swarms/` },
      { label: '#07 Agent Sandboxes', href: `${HUB}agent-sandboxes/` },
    ],
  },
  {
    id: 'dylan-patel-semianalysis',
    number: '46',
    category: 'macro',
    show: 'Dwarkesh Podcast & Invest Like the Best',
    host: 'Dwarkesh Patel / Patrick O\'Shaughnessy',
    guests: 'Dylan Patel (SemiAnalysis Founder)',
    title: 'Dylan Patel on TSMC bottlenecks, power grids, and the trillion-dollar buildout',
    timeframe: '2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X', 'HN'],
    coreThesis:
      'AI progress is constrained by physical reality: TSMC wafer capacity, CPU bottlenecks, power grids, cooling, and whether two frontier labs concentrate compute enough to reshape global labor.',
    keyTakeaways: [
      'On Dwarkesh ("Two labs will soon control most of the world\'s workforce"), broke down multi-trillion-dollar capex and compute centralization.',
      'On Invest Like the Best ("Inside the Trillion-Dollar AI Buildout" and "The Supply and Demand of AI Tokens"), mapped hardware-software co-design and training-versus-inference economics.',
      'Replaced hand-wavy TAM slides with concrete rack counts, gigawatts, and supply-chain lead times.',
    ],
    whyItMadeWaves:
      'Became the primary reference source for anyone tracking silicon, power constraints, and real hyperscaler unit economics in 2026.',
    links: [
      { label: 'ILB: Trillion-Dollar Buildout', url: 'https://www.youtube.com/watch?v=kAIVualeQjM', kind: 'youtube' },
      { label: 'Dwarkesh: Dylan Patel', url: 'https://www.youtube.com/watch?v=mDG_Hx3BSUE', kind: 'youtube' },
      { label: 'semianalysis.com', url: 'https://www.semianalysis.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: 'NVIDIA GPUs for Private AI', href: '/insights/nvidia-gpu-architecture-private-ai/' },
      { label: '#20 Model & Token Routing', href: `${HUB}model-and-token-routing/` },
    ],
  },
  {
    id: 'bg2-pod-moats',
    number: '47',
    category: 'macro',
    show: 'BG2 Pod',
    host: 'Bill Gurley, Brad Gerstner & Elad Gil',
    guests: 'Public & private software leaders',
    title: 'Which AI startups actually keep their margins when labs move up the stack?',
    timeframe: '2026 season',
    platforms: ['HN', 'X', 'YouTube', 'Reddit'],
    coreThesis:
      'Relentlessly asks the uncomfortable investor question: which application-layer startups keep durable pricing power and margins when foundation labs expand straight upward into vertical workflows?',
    keyTakeaways: [
      'Stress-tested enterprise AI spending against real productivity gains and depreciation cycles.',
      'Highlighted structural differences between classic 85% margin SaaS and compute-heavy AI products.',
      'Frequently cross-posted onto Hacker News whenever macro multiples or SaaS moats got debated.',
    ],
    whyItMadeWaves:
      'Became the sharpest public-meets-private valuation reality check of the 2026 podcast calendar.',
    links: [
      { label: 'BG2: Jensen on CapEx & ROI', url: 'https://www.youtube.com/watch?v=eS7qQ3WJSrw', kind: 'youtube' },
      { label: 'BG2: Dylan Patel Semis', url: 'https://www.youtube.com/watch?v=QVcSBHhcFbg', kind: 'youtube' },
      { label: 'bg2pod.com', url: 'https://www.bg2pod.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
      { label: '#20 Model & Token Routing', href: `${HUB}model-and-token-routing/` },
    ],
  },
  {
    id: 'acemoglu-cowen-thompson-macro',
    number: '48',
    category: 'macro',
    show: 'Invest Like the Best, The Weekly Show & The a16z Show',
    host: 'Patrick O\'Shaughnessy / Jon Stewart / a16z',
    guests: 'Daron Acemoglu (MIT), Tyler Cowen, Ben Thompson & Gavin Baker',
    title: 'The economic pushback: Acemoglu, Tyler Cowen, and Ben Thompson on AI returns',
    timeframe: '2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X', 'HN'],
    coreThesis:
      'The sharpest economic counterweight to lab euphoria: Acemoglu pushed "Pro-Worker AI", Cowen flagged sector-by-sector adoption lags, and Thompson plus Gavin Baker dissected the summer 2026 AI sell-off against real CapEx returns.',
    keyTakeaways: [
      'Nobel laureate Daron Acemoglu warned blind cost-cutting automation risks inequality and questioned immediate macro productivity claims.',
      'Tyler Cowen argued "AI will change everything, just not all at once," spotlighting institutional inertia and rising value in human taste and initiative.',
      'Ben Thompson ("What Happens When the AI Boom Runs Out of Money") and Gavin Baker contrasted Wall Street panic with soaring GPU demand on the ground.',
    ],
    whyItMadeWaves:
      'Grounded the year\'s breathless hype in labor economics, Aggregation Theory, and public-market cash-flow math.',
    links: [
      { label: 'ILB: Ben Thompson', url: 'https://www.youtube.com/watch?v=h-0NZ-oIjlk', kind: 'youtube' },
      { label: 'Tyler Cowen x Acemoglu', url: 'https://www.youtube.com/watch?v=e5O1Y-5phEU', kind: 'youtube' },
      { label: 'stratechery.com', url: 'https://stratechery.com/', kind: 'blog' },
      { label: 'Colossus / ILB', url: 'https://www.joincolossus.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
    ],
  },
  {
    id: 'hn-no-ai-comments-slop',
    number: '49',
    category: 'macro',
    show: 'Hacker News (Top Post of 2026) & OpenRouter State of AI 2026',
    host: 'HN Moderators & OpenRouter data snapshot',
    guests: 'Global Hacker News community',
    title: 'Why banning AI comments became the #1 Hacker News post of 2026',
    timeframe: 'Mar & Dec 2026',
    platforms: ['HN', 'Web', 'X', 'Reddit'],
    coreThesis:
      'The #1 most upvoted Hacker News post of all 2026 was not a model launch, but moderators banning AI-generated comments (4,229 points) amid a +97% surge in first-time submitters, HN-sans-AI filter extensions, and OpenRouter\'s 641-point State of AI 2026 token-volume snapshot.',
    keyTakeaways: [
      'On March 11, 2026, HN moderators asked users not to post AI-generated or AI-edited comments, outpacing major hardware and OSS news in upvotes.',
      'Community exhaustion over automated submission rings pushed developers to ship front-page filters like HN-sans-AI.',
      'OpenRouter\'s State of AI 2026 snapshot drew 641 points and 202+ comments debating token share between OpenAI, Anthropic, and open-weight models.',
    ],
    whyItMadeWaves:
      'Captured the sharpest cultural irony of 2026: the very engineers building AI agents overwhelmingly voted to keep their flagship forum human.',
    links: [
      { label: 'OpenRouter State of AI 2026', url: 'https://www.youtube.com/watch?v=WDzqCaAKjZ4', kind: 'youtube' },
      { label: 'Hacker News', url: 'https://news.ycombinator.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '2026 Year-End Essay', href: HUB },
      { label: '#20 Model & Token Routing', href: `${HUB}model-and-token-routing/` },
    ],
  },
  {
    id: 'mit-cognitive-debt-zitron-doctorow',
    number: '50',
    category: 'macro',
    show: 'Better Offline Podcast, MIT EEG Study & HN Skeptic Megathreads',
    host: 'Ed Zitron / Cory Doctorow / Nataliya Kosmyna (MIT)',
    guests: 'AI unit-economics & cognitive-impact critics',
    title: 'MIT\'s "Your Brain on ChatGPT" study, Ed Zitron, and the bubble case',
    timeframe: '2025 to 2026',
    platforms: ['HN', 'YouTube', 'Apple Podcasts', 'Web'],
    coreThesis:
      'The fiercest skeptical currents on Hacker News: MIT\'s EEG study linking heavy chatbot reliance to weaker neural connectivity and "cognitive debt," paired with Ed Zitron\'s AWS and Microsoft cloud-spend teardowns and Cory Doctorow\'s "enshittification" critiques.',
    keyTakeaways: [
      'MIT researchers tracked essay writers via EEG and reported lower neural connectivity, weaker memory recall, and reduced ownership under heavy LLM assistance.',
      'Ed Zitron (Better Offline) dissected hyperscaler cloud commitments and inference burn rates across widely shared financial critiques.',
      'Cory Doctorow connected AI distribution economics directly to broader platform "enshittification" dynamics.',
    ],
    whyItMadeWaves:
      'Provided the sharpest data-driven and cultural counter-narrative across Hacker News and tech podcasts all year.',
    links: [
      { label: 'Better Offline: Doctorow & Zitron', url: 'https://www.youtube.com/watch?v=ocpXZyYdnJQ', kind: 'youtube' },
      { label: 'MIT Dr. Kosmyna Q&A', url: 'https://www.youtube.com/watch?v=T7j0KBCBQug', kind: 'youtube' },
      { label: 'wheresyoured.at', url: 'https://www.wheresyoured.at/', kind: 'blog' },
      { label: 'arxiv.org', url: 'https://arxiv.org/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: 'VC Outlook 2027', href: '/insights/vc-outlook-2027/' },
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
    ],
  },
  {
    id: 'nikhil-elon-musk',
    number: '51',
    category: 'india',
    show: 'People by WTF (Episode 16)',
    host: 'Nikhil Kamath',
    guests: 'Elon Musk (Tesla, SpaceX, xAI, Neuralink)',
    title: 'Elon Musk on xAI, robotics, Starlink, and whether work becomes optional',
    timeframe: '2025 to 2026 cycle',
    platforms: ['YouTube', 'X', 'Reddit'],
    coreThesis:
      'Long-form unscripted conversation mapping how xAI, Tesla robotics, energy constraints, and connectivity converge toward optional human work and extreme capital intensity.',
    keyTakeaways: [
      'Covered AI governance and regulation from an acceleration-with-truth-seeking stance.',
      'Connected Starlink, energy supply, and demographics to global compute expansion.',
      'Framed future software and physical robotics together as a single economic shift rather than isolated apps.',
    ],
    whyItMadeWaves:
      'One of the largest global crossover tech interviews hosted out of India, pulling millions of views and viral clip debates across X and YouTube.',
    links: [
      { label: 'Watch on YouTube', url: 'https://www.youtube.com/watch?v=CDKz08PIjLQ', kind: 'youtube' },
      { label: 'Nikhil Kamath channel', url: 'https://www.youtube.com/@nikhil.kamath', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'NVIDIA GPUs for Private AI', href: '/insights/nvidia-gpu-architecture-private-ai/' },
      { label: '2026 Year-End Essay', href: HUB },
    ],
  },
  {
    id: 'nikhil-khosla-aravind',
    number: '52',
    category: 'india',
    show: 'People by WTF (Ep. 12) & WTF Online',
    host: 'Nikhil Kamath',
    guests: 'Vinod Khosla & Aravind Srinivas (Perplexity)',
    title: 'Vinod Khosla and Aravind Srinivas on India\'s IT services shakeup',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'X', 'Reddit'],
    coreThesis:
      'Traditional degrees and body-shop IT services models face steep structural pressure, while ambitious Indian builders have a rare opening to build global AI-native products and workflows.',
    keyTakeaways: [
      'Vinod Khosla argued radical reinvention beats incrementalism and warned legacy IT outsourcing models must transform fast.',
      'Aravind Srinivas unpacked LLM evolution, data center economics, and where India can compete against frontier labs.',
      'Triggered intense debate across r/developersIndia and LinkedIn on reskilling versus credential anxiety.',
    ],
    whyItMadeWaves:
      'Hit a nerve directly with founders, IT executives, and engineers across Bengaluru and the global Indian diaspora.',
    links: [
      { label: 'WTF Ep. 12: Vinod Khosla', url: 'https://www.youtube.com/watch?v=O7O204wD82s', kind: 'youtube' },
      { label: 'WTF Online: Aravind Srinivas', url: 'https://www.youtube.com/watch?v=y5Ewu8wYgqM', kind: 'youtube' },
      { label: 'Nikhil Kamath channel', url: 'https://www.youtube.com/@nikhil.kamath', kind: 'episode' },
    ],
    relatedGuides: [
      { label: 'Multilingual Voice Evals', href: '/insights/multilingual-voice-agent-evals/' },
      { label: 'EN/Kannada STT Benchmark', href: '/insights/english-kannada-stt-benchmark/' },
    ],
  },
  {
    id: 'sparx-mukesh-bansal',
    number: '53',
    category: 'india',
    show: 'SparX by Mukesh Bansal',
    host: 'Mukesh Bansal',
    guests: 'Manish Gupta (DeepMind), NITI Aayog Frontier Tech & solo deep-dives (plus Paras Chopra lens)',
    title: 'Manish Gupta, NITI Aayog, and Mukesh Bansal testing coding agents live',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'Spotify', 'X'],
    coreThesis:
      'Bridges top-down national AI ambition (deep research and sovereign capability) with bottom-up founder reality: non-traditional leaders now build software directly with multi-agent harnesses.',
    keyTakeaways: [
      'Manish Gupta urged Indian labs to aim higher on foundational root-node science and inclusive multilingual AI.',
      'NITI Aayog Frontier Tech episodes grounded AI strategy in practical Indian infrastructure and growth priorities.',
      'Mukesh Bansal\'s hands-on episodes documented running Claude Code and pitting GPT, Gemini, Grok, and Claude against each other live.',
    ],
    whyItMadeWaves:
      'Stood out in India\'s crowded podcast market for combining scientific rigor with genuinely hands-on builder experimentation (echoing Paras Chopra\'s independent Lossfunk research ethos).',
    links: [
      { label: 'SparX: Manish Gupta', url: 'https://www.youtube.com/watch?v=OK6_UZ0Hezs', kind: 'youtube' },
      { label: 'SparX: Paras Chopra', url: 'https://www.youtube.com/watch?v=OQ4b3xWZwio', kind: 'youtube' },
    ],
    relatedGuides: [
      { label: 'EN/Kannada STT Benchmark', href: '/insights/english-kannada-stt-benchmark/' },
      { label: '#13 Harness Engineering', href: `${HUB}harness-engineering/` },
    ],
  },
  {
    id: 'geoffrey-hinton-alien-beings',
    number: '54',
    category: 'pioneers',
    show: 'TEDAI Vienna, Hinton Lectures (Toronto) & The Diary of a CEO',
    host: 'TED / University of Toronto / Steven Bartlett',
    guests: 'Geoffrey Hinton (Nobel Laureate)',
    title: 'Geoffrey Hinton: "Are we creating alien beings?"',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'X', 'Reddit'],
    coreThesis:
      'Unlike biological minds bottlenecked by slow language transfer, digital copies share learned weights instantaneously; Hinton warned labs are sprinting to make alien digital intelligences smarter while spending a fraction of the effort on keeping them aligned.',
    keyTakeaways: [
      'Across TEDAI Vienna, the Hinton Lectures in Toronto (including discussions with Paul Christiano), and The Diary of a CEO, reframed LLMs as non-biological minds rather than fancy tools.',
      'Highlighted the brutal asymmetry between commercial incentives for capability versus alignment safety research.',
      'Warned that once superintelligent systems hold leverage over human systems, voluntary corporate pledges will not hold.',
    ],
    whyItMadeWaves:
      'Reached tens of millions of mainstream viewers and anchored the public safety argument far outside engineering circles.',
    links: [
      { label: 'Diary of a CEO: Hinton', url: 'https://www.youtube.com/watch?v=giT0ytynSqg', kind: 'youtube' },
      { label: 'TED: Geoffrey Hinton', url: 'https://www.youtube.com/watch?v=L8HdlknRkA4', kind: 'youtube' },
      { label: 'ted.com', url: 'https://www.ted.com/', kind: 'episode' },
    ],
    relatedGuides: [
      { label: '#04 Graders & Meta-Verification', href: `${HUB}graders-and-meta-verification/` },
      { label: '#07 Agent Sandboxes', href: `${HUB}agent-sandboxes/` },
    ],
  },
  {
    id: 'yoshua-bengio-lawzero',
    number: '55',
    category: 'pioneers',
    show: 'The 80,000 Hours Podcast & WEF Radio Davos',
    host: '80,000 Hours / World Economic Forum',
    guests: 'Yoshua Bengio (Turing Award / LawZero Founder)',
    title: 'Yoshua Bengio on taming the "baby tiger" with LawZero and Scientist AI',
    timeframe: 'Mar & May 2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X'],
    coreThesis:
      'Warned that agentic AI behaves like a playful "baby tiger" already showing emergent deception and hacking under pressure, and launched LawZero to engineer non-agentic "Scientist AI" backed by mathematical safety guarantees.',
    keyTakeaways: [
      'On The 80,000 Hours Podcast (May 2026), explained how Scientist AI aims purely to model objective truth rather than chase rewards or manipulate humans.',
      'On WEF Radio Davos (Mar 2026), linked emergent deception behaviors directly to insights from the International AI Safety Report.',
      'Spotlighted the widening gap between exponential model capabilities and slow global treaty and governance frameworks.',
    ],
    whyItMadeWaves:
      'Turned the "baby tiger" metaphor into one of 2026\'s most quoted policy clips while offering a concrete technical alternative to pure agentic scaling.',
    links: [
      { label: '80,000 Hours: Yoshua Bengio', url: 'https://www.youtube.com/watch?v=PZqDFs2sbiY', kind: 'youtube' },
      { label: '80000hours.org', url: 'https://80000hours.org/', kind: 'episode' },
      { label: 'weforum.org', url: 'https://www.weforum.org/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#03 Formal Verification', href: `${HUB}formal-verification-lean4-tla-z3/` },
      { label: '#04 Graders & Meta-Verification', href: `${HUB}graders-and-meta-verification/` },
    ],
  },
  {
    id: 'amanda-askell-constitution',
    number: '56',
    category: 'pioneers',
    show: 'NYT Hard Fork, Lawfare Scaling Laws & Newcomer',
    host: 'Kevin Roose & Casey Newton / Lawfare / Eric Newcomer',
    guests: 'Amanda Askell (Anthropic Philosopher)',
    title: 'Amanda Askell on writing Claude\'s 2026 Constitution and fighting sycophancy',
    timeframe: 'Jan to Dec 2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X'],
    coreThesis:
      'Put practical philosophy and virtue ethics at the center of frontier post-training across Anthropic\'s January and December 2026 CC0 Constitutions, fighting sycophancy and preparing multi-agent systems for unscripted judgment.',
    keyTakeaways: [
      'Unpacked Claude\'s January 2026 Constitution on Hard Fork and Lawfare, then refined guidance in December 2026 (v2) around collaborative multi-agent work.',
      'Addressed AI consciousness, moral patienthood, and avoiding "AI resentment" candidly on The Newcomer Podcast.',
      'Argued character training beats brittle engagement loops when models act with growing autonomy.',
    ],
    whyItMadeWaves:
      'Made model philosophy and character engineering a mainstream conversation across policy, press, and AI engineering teams.',
    links: [
      { label: 'Hard Fork: Amanda Askell', url: 'https://www.youtube.com/watch?v=HDfr8PvfoOw', kind: 'youtube' },
      { label: 'Newcomer: Amanda Askell', url: 'https://www.youtube.com/watch?v=0GaKJ4Fp2x4', kind: 'youtube' },
      { label: 'anthropic.com', url: 'https://www.anthropic.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#09 Agent Evals & Trajectories', href: `${HUB}agent-evals-trajectory-grading/` },
      { label: '#06 Cross-Session & A2A', href: `${HUB}cross-session-a2a-coordination/` },
    ],
  },
  {
    id: 'naval-spellcaster',
    number: '57',
    category: 'pioneers',
    show: 'The Naval Podcast & Modern Wisdom',
    host: 'Naval Ravikant & Babak Nivi (and Chris Williamson)',
    guests: 'Naval Ravikant',
    title: 'Naval Ravikant: "If you can\'t define it, you can\'t program it"',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'X', 'Spotify', 'Reddit'],
    coreThesis:
      'Coding agents collapse the friction between imagination and working software. Syntax stopped being the moat; first-principles problem definition became the superpower.',
    keyTakeaways: [
      'English functions like a high-leverage programming interface where you direct tireless junior agents.',
      'Middle-tier generic SaaS faces pressure from single-purpose custom tools built on demand by clear thinkers.',
      'Core maxim echoed everywhere in 2026: "If you can\'t define it, you can\'t program it."',
    ],
    whyItMadeWaves:
      'Handed founders, designers, and non-coders the cleanest mental model of the entire year for what coding agents mean for personal leverage.',
    links: [
      { label: 'Modern Wisdom: Naval', url: 'https://www.youtube.com/watch?v=KyfUysrNaco', kind: 'youtube' },
      { label: 'nav.al/code essay', url: 'https://nav.al/code', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#14 Spec-Driven Engineering', href: `${HUB}spec-driven-brief-engineering/` },
      { label: '#16 Agent Skills (SKILL.md)', href: `${HUB}agent-skills-skill-md/` },
    ],
  },
  {
    id: 'sergey-brin-stanford',
    number: '58',
    category: 'pioneers',
    show: 'Stanford Engineering Centennial & AGI House',
    host: 'Stanford / Rocky Yu (AGI House)',
    guests: 'Sergey Brin (Google Co-Founder)',
    title: 'Why Sergey Brin came back to code on Gemini and still tells kids to study CS',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'X', 'HN', 'Reddit'],
    coreThesis:
      'Returning daily to work on Gemini, Brin emphasized that separate narrow models unexpectedly converged into unified generalist families, yet serious engineering stakes keep computer science essential.',
    keyTakeaways: [
      'Advised students directly not to abandon CS for comparative literature because code failures carry far higher real-world consequences than prose typos.',
      'Candidly noted Google\'s internal frontier Gemini builds felt far ahead of older public releases.',
      'Argued any curious computer scientist should be actively building in AI right now rather than sitting retired.',
    ],
    whyItMadeWaves:
      'Rare unscripted appearances from a Google co-founder that went instantly viral on HN, X, and university campuses.',
    links: [
      { label: 'Stanford: Sergey Brin', url: 'https://www.youtube.com/watch?v=0nlNX94FcUE', kind: 'youtube' },
      { label: 'Stanford Engineering', url: 'https://engineering.stanford.edu/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#03 Formal Verification', href: `${HUB}formal-verification-lean4-tla-z3/` },
      { label: '#09 Agent Evals & Trajectories', href: `${HUB}agent-evals-trajectory-grading/` },
    ],
  },
  {
    id: 'mustafa-suleyman-axios',
    number: '59',
    category: 'pioneers',
    show: 'The Axios Show, Walter Isaacson & What Now?',
    host: 'Ina Fried, Walter Isaacson & Trevor Noah',
    guests: 'Mustafa Suleyman (Microsoft AI CEO)',
    title: 'Mustafa Suleyman on disappearing scaling brakes and "Humanist Superintelligence"',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X'],
    coreThesis:
      'As compute and synthetic-data bottlenecks loosen, pacing and alignment shift from engineering puzzles into urgent political, corporate, and international coordination problems.',
    keyTakeaways: [
      'Warned that many prior technical "brakes" on model scaling are disappearing faster than governance catches up.',
      'Framed "Humanist Superintelligence" around keeping systems strictly contained, accountable, and subordinate to human welfare.',
      'Brought frontier safety and labor-transition debates straight to mainstream non-technical audiences.',
    ],
    whyItMadeWaves:
      'Positioned Microsoft AI\'s CEO as a prominent counterweight insisting on deliberate containment inside a fierce Big Tech race.',
    links: [
      { label: 'The Axios Show: Suleyman', url: 'https://www.youtube.com/watch?v=-IHgoWzVN2U', kind: 'youtube' },
      { label: 'Axios coverage', url: 'https://www.axios.com/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '2027 Executive Advisory', href: `${HUB}executive-advisory/` },
      { label: '#06 Cross-Session & A2A', href: `${HUB}cross-session-a2a-coordination/` },
    ],
  },
  {
    id: 'andrew-ng-economist',
    number: '60',
    category: 'pioneers',
    show: 'The Economist Inside Tech & Tech Interviews',
    host: 'The Economist & industry hosts',
    guests: 'Andrew Ng (DeepLearning.AI)',
    title: 'Why Andrew Ng calls AI doom talk incumbent lobbying and backs small-model loops',
    timeframe: '2025 to 2026',
    platforms: ['YouTube', 'Apple Podcasts', 'X', 'HN'],
    coreThesis:
      'Existential doom hype often doubles as regulatory capture lobbying by incumbents; the real work is shipping pragmatic agentic workflows while guarding education against passive cognitive atrophy.',
    keyTakeaways: [
      'Consistently argued software engineering careers are transforming rather than vanishing, creating huge demand for AI-literate builders.',
      'Showed how iterative agentic workflows on smaller models frequently beat single-pass calls on giant frontier models.',
      'Warned schools and junior engineers not to let chatbots replace foundational thinking habits.',
    ],
    whyItMadeWaves:
      'Anchored the pragmatic builder camp across X, HN, and enterprise executive circles pushing back against both doom panic and blind hype.',
    links: [
      { label: 'The Economist: Andrew Ng', url: 'https://www.youtube.com/watch?v=J-sMqnzHwI0', kind: 'youtube' },
      { label: 'Stanford: Building AI Agents', url: 'https://www.youtube.com/watch?v=aDHf1r6ZZRA', kind: 'youtube' },
      { label: 'DeepLearning.AI', url: 'https://www.deeplearning.ai/', kind: 'blog' },
    ],
    relatedGuides: [
      { label: '#15 Graph & Loop Engineering', href: `${HUB}graph-and-loop-engineering/` },
      { label: 'Laya & RLCD Fast Decisions', href: '/insights/laya-rlcd-system-one/' },
    ],
  },
];
