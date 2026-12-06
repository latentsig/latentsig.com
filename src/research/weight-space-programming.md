---
title: "Weight-Space Programming: editing model weights without gradient descent"
subtitle: "How frontier models diagnose and patch neural network tensors in place, what OpenMed's clinical edits actually change, what a run costs, and whether MedGemma is a good target."
author: "Latentsig AI Research"
date: "December 2026"
reading_time: "14 min"
status: "Systems explainer · architecture & cost analysis"
---

# Weight-Space Programming: editing model weights without gradient descent

For most of deep learning's history, model weights have been write-only numbers. Engineers design the architecture, curate a dataset, choose an optimizer like Adam, and let backpropagation adjust millions or billions of floating-point values until the loss curve drops. Nobody opens a checkpoint in Python to fix a bug by hand.

**Weight-Space Programming (WSP)** challenges that habit. Introduced by MIT CSAIL researchers Rikiya Takehi, Jayden Teoh, Alex Zhang, and Omar Khattab in November 2026 (*Sparks of Weight-Space Programming*), the method gives a frontier language model a Python kernel with direct access to a smaller model's tensors and a small diagnostic budget. Instead of running gradient descent, the frontier model inspects activations and weight matrices, identifies the exact direction or neuron causing a failure, and edits those numbers directly.

In late 2026, **OpenMed** applied this approach to sub-billion-parameter clinical checkpoints (`OpenMed/Qwen3.5-0.8B-WSP-Clinical-Direct` and `OpenMed/Qwen3-0.6B-WSP-Clinical`), lifting MedQA-USMLE accuracy by 14 to 22 points without a single fine-tuning pass. That result raised three practical questions for engineering teams: how the edit actually works under the hood, what it really costs to run a WSP session, and whether larger medical models like **MedGemma** can be tuned the same way.

<aside class="truth-note">
  <strong>The one-sentence idea</strong>
  <p>Weight-Space Programming treats a trained neural network's weights as editable code: a frontier model inspects activations, isolates a specific failure direction in a matrix like <code>o_proj</code>, and applies a surgical linear edit instead of running backpropagation.</p>
</aside>

## What Weight-Space Programming actually does

Standard fine-tuning and WSP solve different kinds of problems, and they move through completely different loops.

In supervised fine-tuning (SFT) or LoRA, you feed thousands of input-output pairs through the model, compute a scalar loss, differentiate through every layer, and update millions of parameters at once. That process is effective for teaching new knowledge or shifting style across a broad distribution, but it is blunt. Fixing one narrow pathology (such as a reasoning loop or a broken output format) often requires a curated dataset, GPU hours, and careful tuning to avoid degrading unrelated skills.

In Weight-Space Programming, there are no gradients and no training epochs. You give a strong reasoning model (such as GPT-6 Astra or GPT-6 Sol) a sandboxed Python environment containing the target checkpoint and a small set of failing prompts. The agent runs forward passes, inspects layer activations, compares failing trajectories against clean ones, and tests tiny, targeted tensor edits until the failure disappears on validation prompts.

<figure class="system-figure">
  <div class="figure-heading"><span>Figure 1</span><b>Gradient fine-tuning versus Weight-Space Programming</b></div>
  <div class="train-infer" role="img" aria-label="Comparison between gradient fine-tuning on the left and Weight-Space Programming on the right">
    <section>
      <small>GRADIENT FINE-TUNING (SFT / LORA)</small>
      <div>Curated dataset (1k to 100k examples)</div>
      <i aria-hidden="true">↓</i>
      <div>Forward pass + cross-entropy loss</div>
      <i aria-hidden="true">↓</i>
      <div>Backpropagation across all layers</div>
      <i aria-hidden="true">↓</i>
      <div class="accent">Millions of weights nudged; risk of drift</div>
    </section>
    <section>
      <small>WEIGHT-SPACE PROGRAMMING (WSP)</small>
      <div>Small diagnostic set (20 to 100 failure cases)</div>
      <i aria-hidden="true">↓</i>
      <div>Frontier LLM inspects activations in Python</div>
      <i aria-hidden="true">↓</i>
      <div>Isolates specific head, direction, or neuron</div>
      <i aria-hidden="true">↓</i>
      <div class="accent">Rank-1 or column edit on 1 to 4 tensors</div>
    </section>
  </div>
  <figcaption>WSP replaces gradient optimization with an interactive debugging loop. The target model's weights are modified in place, leaving its architecture and inference speed unchanged.</figcaption>
</figure>

The MIT CSAIL report demonstrated three distinct modes of this capability using GPT-6 Astra:

1. **Reading weights without running them:** Given raw weight matrices with no labels, metadata, or forward passes, the frontier model inferred what task and dataset the small network had been trained on.
2. **Writing small networks from scratch:** Without environment rollouts or training loops, the model wrote parameter values for small control policy networks (on classic environments like CartPole and Lunar Lander) that beat reinforcement learning baselines trained with PPO for millions of steps.
3. **Surgical editing of an existing LLM:** Given `Qwen3.5-0.8B` and a Python kernel, the model diagnosed repetitive reasoning loops that caused the small model to burn its token budget without finishing an answer. It modified **131,072 out of roughly 800 million parameters (0.016%)**, targeting 64 columns in specific projection matrices. Without a single gradient update, **MATH-500 accuracy jumped from 7.9% to 48.1%**, GSM8K rose sharply, and instruction-following on IFEval roughly tripled.

## Inside the edit: how a rank-one change fixes a model

To understand why editing 0.016% of a model can produce a 20-point jump on a benchmark, it helps to look at how a transformer builds its next-token prediction.

Think of the **residual stream** as a shared scratchpad vector that travels from layer 0 to the final layer. Every transformer block reads from that vector, computes two updates, and adds them back:

- The **attention sub-layer** gathers information from earlier tokens and writes its result back into the residual stream through an output projection matrix called `o_proj`.
- The **MLP (feed-forward) sub-layer** transforms each token's representation through `gate_proj` and `up_proj`, applies a nonlinearity, and writes the result back through `down_proj`.

When a small model fails on a medical multiple-choice question, the failure is often not a lack of medical knowledge. Frequently, the model already has the right clinical association in its middle layers, but a late-layer attention head or MLP neuron writes a strong competing direction into the residual stream, pushing the model to copy a prompt placeholder (like `<`), repeat a reasoning sentence in a loop, or ignore the requested `Answer: X` format.

A **rank-one projection edit** removes that specific failure direction without erasing the rest of what the matrix knows. If `u` is a unit vector pointing along the unwanted behavior in the output space of `o_proj`, the agent updates the weight matrix `W` with one line of linear algebra:

<div class="equation-card">
  <span>rank-one direction removal on an output projection</span>
  <strong>W' = W - (u u<sup>T</sup>) W</strong>
  <p><b>u</b> is the unit vector of the failure direction (such as a loop or prompt-copying vector). Subtracting <b>(u u<sup>T</sup>) W</b> removes only the component of <b>W</b> that writes along <b>u</b>, leaving every orthogonal direction untouched.</p>
</div>

Because `W'` has the exact same shape as `W`, nothing about the model changes at runtime. There are no extra adapter matrices, no hooks, and no prompt overhead.

OpenMed's `Qwen3.5-0.8B-WSP-Clinical-Direct` checkpoint is a clean illustration of how narrow these edits can be. Only four tensors in **layer 23** (the final transformer layer) were modified: one direction was removed from `o_proj`, and a single MLP neuron (`neuron 2059`) was adjusted across its matching rows in `gate_proj` and `up_proj` and its column in `down_proj`.

<figure class="system-figure">
  <div class="figure-heading"><span>Figure 2</span><b>Inside Layer 23 of OpenMed/Qwen3.5-0.8B-WSP-Clinical-Direct</b></div>
  <div class="layer-anatomy" role="img" aria-label="Residual stream passing through Layer 23 where o_proj has one direction removed and MLP neuron 2059 is adjusted before final logits">
    <div class="stream-node">
      <small>LAYERS 0 TO 22 (UNTOUCHED)</small>
      <strong>Residual stream arrives with clinical context</strong>
      <span>All earlier weights remain identical to Qwen3.5-0.8B</span>
    </div>
    <div class="pipeline-arrow" aria-hidden="true">↓</div>
    <div class="layer-split">
      <div class="edit-card">
        <small>ATTENTION · LAYER 23</small>
        <strong><code>o_proj</code> direction removal</strong>
        <p>Projects out one vector responsible for prompt-copying and loop drift while keeping all other attention outputs intact.</p>
      </div>
      <div class="edit-card accent-card">
        <small>MLP · LAYER 23 · NEURON 2059</small>
        <strong><code>gate_proj</code>, <code>up_proj</code>, <code>down_proj</code></strong>
        <p>Adjusts one neuron's input rows and output column so the final layer commits cleanly to the clinical answer option.</p>
      </div>
    </div>
    <div class="pipeline-arrow" aria-hidden="true">↓</div>
    <div class="stream-node output-node">
      <small>UNEMBEDDING LOGITS</small>
      <strong>Clean <code>Answer: X</code> output instead of loops or placeholders</strong>
      <span>MedQA-USMLE (1,273 questions): 24.43% strict / 32.52% standard -> 47.13%</span>
    </div>
  </div>
  <figcaption>Conceptual map of the Layer 23 edit documented on the OpenMed/Qwen3.5-0.8B-WSP-Clinical-Direct model card. Only four tensors in the final layer are modified.</figcaption>
</figure>

## Concrete examples: MIT CSAIL and OpenMed clinical models

Looking at the three published LLM checkpoints side by side makes a crucial pattern obvious: WSP produces its largest jumps when the base model already holds latent capability that is being masked by a localized decoding pathology.

<table class="evidence-table">
  <caption>Published Weight-Space Programming LLM edits and reported benchmark shifts</caption>
  <thead>
    <tr>
      <th>Checkpoint / study</th>
      <th>What was edited</th>
      <th>Benchmark result</th>
      <th>Primary failure fixed</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>MIT CSAIL</strong><br />Qwen3.5-0.8B</td>
      <td>131,072 weights (0.016%), 64 columns in projection layers</td>
      <td><strong>MATH-500: 7.9% to 48.1%</strong><br />GSM8K and IFEval also rose</td>
      <td>Repetitive reasoning loops exhausting the token limit</td>
    </tr>
    <tr>
      <td><strong>OpenMed</strong><br />Qwen3.5-0.8B-WSP-Clinical-Direct</td>
      <td>Layer 23 only: <code>o_proj</code> direction + MLP neuron 2059 (4 tensors)</td>
      <td><strong>MedQA-USMLE: 24.43% / 32.52% to 47.13%</strong> (1,273 test items)</td>
      <td>Formatting loops, raw <code>&lt;</code> placeholders, and hesitation</td>
    </tr>
    <tr>
      <td><strong>OpenMed</strong><br />Qwen3-0.6B-WSP-Clinical</td>
      <td>Select attention heads in <code>o_proj</code> across layers 20, 21, 23, and 24</td>
      <td><strong>MedQA-USMLE: 15.2% to 37.5%</strong> (+22.2 points)</td>
      <td>Placeholder copying and malformed multiple-choice answers</td>
    </tr>
  </tbody>
</table>

Notice the caveat OpenMed attaches to both clinical checkpoints: **these models are strictly for research into model editing, evaluation, and interpretability, not for clinical diagnosis or patient care.** A 47.13% score on MedQA-USMLE is a striking demonstration of zero-gradient debugging on an 800M-parameter model, but it is still nowhere near safe clinical accuracy.

## What it actually costs to run Weight-Space Programming

Many social posts describe WSP as "zero-cost training." That phrase blurs two completely different budgets. You pay **\$0 for backpropagation clusters**, which is true. You still pay for **the frontier LLM doing the debugging** and **the local machine running evaluation passes** during the search loop.

To estimate the real bill, split the economics into **editing cost** (one-time per patch) and **inference cost** (ongoing in production).

### 1. Editing cost: frontier tokens plus local evaluation

A practical WSP debugging session runs as an agentic loop: the frontier model inspects failing outputs, writes Python scripts to collect hidden states, computes candidate directions (for example via difference-in-means or SVD on failing vs. succeeding activations), applies a trial edit in memory, and scores the patched checkpoint on a diagnostic set of 50 to 200 prompts.

Using published December 2026 API list pricing for the GPT-6 family (`GPT-6 Sol` at \$2 / 1M input, \$0.20 cached input, \$10 / 1M output; `GPT-6 Astra` at \$10 / 1M input, \$1 cached input, \$50 / 1M output), here is what a realistic session costs:

- **Focused single-bug session (20 to 40 turns, ~400K input tokens with ~70% prompt caching, ~40K output tokens):**
  - With **GPT-6 Sol**: roughly **\$0.70 to \$1.50** in API tokens.
  - With **GPT-6 Astra**: roughly **\$3.50 to \$8.00** in API tokens.
- **Deep multi-hypothesis session (60 to 80 turns, ~1.5M input tokens with ~70% caching, ~150K output tokens):**
  - With **GPT-6 Sol**: roughly **\$2.50 to \$4.00** in API tokens.
  - With **GPT-6 Astra**: roughly **\$13 to \$25** in API tokens.
- **Local evaluation compute during the session:**
  - For a **0.6B to 4B model** (2 GB to 8 GB in BF16): runs on a single consumer GPU (RTX 4090 / 5090) or an Apple Silicon Mac (16 GB to 32 GB unified memory) for pennies of electricity, or **\$0.50 to \$2.00** for 1 to 2 hours on a rented cloud GPU.
  - For a **27B model** (~54 GB in BF16): needs an 80 GB A100/H100 cloud instance (~\$2.00 to \$3.50/hr) or a 64 GB to 128 GB Mac. A 2 to 4 hour debugging session adds **\$4 to \$15** in cloud GPU time.

### 2. Inference cost: zero extra runtime overhead

Once you save the edited safetensors file, WSP adds **zero latency, zero VRAM, and zero prompt tokens** at inference time. A 0.6B to 0.8B checkpoint runs locally on a laptop or edge device for free, or on lightweight serverless endpoints for roughly **\$0.01 to \$0.05 per 1M tokens**. By contrast, fixing a formatting bug with a 300-token few-shot system prompt taxes every single request forever.

<figure class="system-figure">
  <div class="figure-heading"><span>Figure 3</span><b>Estimated cost comparison: WSP session versus fine-tuning</b></div>
  <div class="cost-grid" role="img" aria-label="Four-column cost comparison across small WSP, large WSP, LoRA fine-tuning, and full SFT">
    <div class="cost-card highlight-cost">
      <small>WSP · 0.6B TO 4B MODEL</small>
      <strong>$1 to $10</strong>
      <span>API tokens + local GPU/Mac</span>
      <p>Fastest loop (15 to 90 min). Best for loops, formatting, refusal bugs, and routing errors.</p>
    </div>
    <div class="cost-card">
      <small>WSP · 27B MODEL</small>
      <strong>$10 to $40</strong>
      <span>Astra tokens + 80 GB GPU</span>
      <p>Same math, slower eval passes (~54 GB BF16). Needs full precision so edits are not masked by quantization.</p>
    </div>
    <div class="cost-card">
      <small>LORA / QLORA</small>
      <strong>$5 to $150+</strong>
      <span>Dataset prep + GPU run</span>
      <p>Compute is cheap for small datasets, but curating clean training data and avoiding drift takes days.</p>
    </div>
    <div class="cost-card">
      <small>FULL SFT / RL</small>
      <strong>$500 to $10k+</strong>
      <span>Multi-GPU cluster + evals</span>
      <p>Required when teaching brand-new domain facts, new languages, or multimodal perception.</p>
    </div>
  </div>
  <figcaption>Engineering estimates based on December 2026 GPT-6 list pricing and standard cloud GPU rates. Actual WSP cost depends heavily on how many candidate hypotheses the agent tests before finding a clean direction.</figcaption>
</figure>

## Can MedGemma be tuned with Weight-Space Programming?

The short answer is **yes for behavioral and formatting fixes in the language backbone, and no for teaching new medical knowledge or new imaging skills.**

To see why, look at how **MedGemma** (Google's open-weight clinical model family under HAI-DEF) is built. MedGemma sits on top of the **Gemma 3** architecture and ships in two main scales: **MedGemma 4B Multimodal** and **MedGemma 27B** (available in both text-only and multimodal variants).

Three architectural details determine how WSP behaves on MedGemma:

1. **Standard projection matrices in the language backbone:** Like Qwen, Gemma 3 uses standard decoder-only transformer blocks with `q_proj`, `k_proj`, `v_proj`, `o_proj`, and gated MLP matrices (`gate_proj`, `up_proj`, `down_proj`). Every rank-one `o_proj` edit and single-neuron MLP adjustment used by OpenMed applies directly to MedGemma's language layers with no custom math.
2. **Interleaved 5:1 local and global attention:** Gemma 3 alternates five local sliding-window attention layers with one global full-context layer to support 128K-token clinical histories efficiently. For a WSP agent, this adds one extra diagnostic step: if a bug only appears on long longitudinal EHR notes, the agent should inspect the **global attention layers** rather than assuming the issue lives only in the final layer.
3. **The 400M MedSigLIP vision encoder:** Multimodal MedGemma checkpoints attach a 400M-parameter MedSigLIP vision encoder (trained on chest X-rays, dermatology photos, ophthalmology scans, histopathology, and CT/MRI slices) that projects images into visual soft tokens. WSP is poorly suited for editing dense convolutional or patch-level visual representations inside MedSigLIP.

<figure class="system-figure">
  <div class="figure-heading"><span>Figure 4</span><b>MedGemma architecture map: where WSP works and where it does not</b></div>
  <div class="medgemma-map" role="img" aria-label="Three-zone diagram of MedGemma showing MedSigLIP vision encoder as poor WSP target, interleaved global attention as careful target, and late-layer o_proj and MLP as strong WSP target">
    <div class="zone-card zone-red">
      <small>POOR WSP TARGET · USE LORA OR RAG</small>
      <strong>400M MedSigLIP Vision Encoder + Missing Clinical Facts</strong>
      <p>Do not use WSP to teach a new imaging modality, a new drug dosing protocol, or rare pathology recognition. Dense visual features and missing facts require gradient updates or retrieval.</p>
    </div>
    <div class="zone-card zone-amber">
      <small>CAREFUL WSP TARGET · LONG-CONTEXT EHR</small>
      <strong>Interleaved 5:1 Local / Global Attention Layers</strong>
      <p>MedGemma mixes sliding-window layers with global layers. When debugging long-note recall or multi-visit contradictions, probe global layers separately from local layers.</p>
    </div>
    <div class="zone-card zone-green">
      <small>STRONG WSP TARGET · HIGHEST LEVERAGE</small>
      <strong>Late-Layer <code>o_proj</code> and Gated MLP (<code>down_proj</code>)</strong>
      <p>Ideal for fixing strict JSON/FHIR schema violations, over-hedging or refusal loops on benign clinical extraction, repetitive chain-of-thought stalls, and structured ICD/triage formatting.</p>
    </div>
  </div>
  <figcaption>MedGemma 4B (~8 GB in BF16) is a fast, practical target for local WSP experiments. MedGemma 27B (~54 GB in BF16) supports the exact same edits but requires an 80 GB GPU or high-memory Apple Silicon machine to probe cleanly in full precision.</figcaption>
</figure>

### Practical verdict on MedGemma 4B versus 27B

- **Start with MedGemma 4B** if you want to test WSP on clinical workflows. At ~8 GB in BF16, it fits comfortably on a single RTX 4090 or a 24 GB to 32 GB Mac. A frontier agent can run 100 clinical formatting or extraction checks in under a minute, isolate late-layer `o_proj` or `down_proj` directions, and validate whether structured output compliance improves without hurting medical Q&A accuracy.
- **Treat MedGemma 27B as a full-precision server job.** Avoid running WSP on 4-bit quantized weights: quantization rounding can swamp a delicate rank-one projection edit. Load 27B in BF16 on an 80 GB GPU (or 64 GB+ unified memory), apply and verify the edit in BF16, and quantize afterward only if you re-verify the quantized checkpoint on your held-out suite.
- **Keep clinical governance intact.** Even if WSP raises a structured-extraction or board-exam score on MedGemma, it does not turn a base model into a validated medical device. Clinical deployment still requires clinician review, calibration checks, and domain-specific safety testing.

## Other candidate models worth exploring

WSP works best on compact open-weight models where you can run fast BF16 forward passes and where known behavioral bottlenecks (loops, brittle formatting, over-verbosity, or premature stops) hide stronger underlying representations. Five model families stand out right now:

<table class="evidence-table">
  <caption>Open-weight candidate models for Weight-Space Programming experiments</caption>
  <thead>
    <tr>
      <th>Model family</th>
      <th>BF16 memory</th>
      <th>Why it is a strong WSP candidate</th>
      <th>First pathologies to test</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Qwen3 / Qwen3.5</strong><br />0.6B, 0.8B, 1.7B, 4B</td>
      <td>1.2 GB to 8 GB</td>
      <td>Already proven in MIT CSAIL and OpenMed; fast laptop iteration and clean activation separation.</td>
      <td>Thinking-token loops, strict multiple-choice formatting, tool-call syntax drops.</td>
    </tr>
    <tr>
      <td><strong>Gemma 3 &amp; MedGemma</strong><br />1B, 4B, 27B</td>
      <td>2 GB, 8 GB, 54 GB</td>
      <td>Tests whether WSP transfers cleanly across 5:1 interleaved local/global attention and domain-tuned weights.</td>
      <td>Over-hedging on benign extraction, JSON/FHIR schema drift, long-EHR repetition.</td>
    </tr>
    <tr>
      <td><strong>Llama 3.2</strong><br />1B, 3B</td>
      <td>2 GB to 6 GB</td>
      <td>Heavy edge and mobile deployment where zero-overhead weight fixes beat long system prompts.</td>
      <td>Premature EOS tokens, broken function-calling brackets, persona drift.</td>
    </tr>
    <tr>
      <td><strong>Phi-4-mini</strong><br />3.8B</td>
      <td>~7.6 GB</td>
      <td>Dense synthetic reasoning weights that often hold the right answer but over-explain or stall on strict graders.</td>
      <td>Answer-extraction formatting, verbose reasoning cutoffs on math and code.</td>
    </tr>
    <tr>
      <td><strong>BioMistral 7B / OpenBioLLM 8B</strong></td>
      <td>14 GB to 16 GB</td>
      <td>Older biomedical checkpoints that fit on a single 24 GB GPU; useful control group against MedGemma.</td>
      <td>Verbosity suppression, citation/option formatting, prompt-echo removal.</td>
    </tr>
  </tbody>
</table>

## Where WSP breaks down (and how to test safely)

Weight-Space Programming is easy to oversell because the headline numbers look dramatic. In practice, three failure modes show up quickly if you run it without discipline:

1. **Clearing a pipe does not add water.** If a model has never seen a rare disease, a proprietary API schema, or a new language, no rank-one edit in `o_proj` will invent that knowledge. WSP recovers *latent* capability that was already trained in and suppressed during decoding.
2. **Collateral damage in unrelated tasks.** A direction you remove from `o_proj` might drive prompt-copying loops on MedQA, while also carrying signal for open-ended summarization, multilingual text, or safety refusals. Never accept a WSP patch based only on the benchmark you are trying to raise.
3. **Silent test-set overfitting.** If the frontier model inspects the exact evaluation set while searching for directions, it can craft an edit that memorizes the quirks of those prompts rather than fixing the underlying mechanism.

<div class="recommendation-box">
  <h3>A clean 5-step protocol for your first local WSP run</h3>
  <ul>
    <li><strong>Split your prompts into three sets before you start:</strong> 30 to 50 failing diagnostic prompts (the agent sees these), 100 validation prompts (used to pick the winning edit), and a blind held-out test set (touched once at the end).</li>
    <li><strong>Add a 50-prompt regression guard:</strong> include general instruction-following, short summarization, and safety-refusal checks alongside your target task so collateral damage shows up immediately.</li>
    <li><strong>Work in BF16 or FP16, never 4-bit:</strong> load the base checkpoint cleanly in PyTorch or MLX so rank-one edits are not swallowed by quantization rounding.</li>
    <li><strong>Constrain the agent's edit surface:</strong> start by allowing edits only to late-layer <code>o_proj</code> and MLP <code>down_proj</code> tensors, and log the exact percentage of modified weights and Frobenius norm delta.</li>
    <li><strong>Compare against the boring baseline:</strong> measure the same held-out set against a 2-line prompt fix and a small LoRA run. Use WSP when it wins on accuracy, zero-overhead latency, or simplicity.</li>
  </ul>
</div>

## Sources

- Rikiya Takehi, Jayden Teoh, Alex Zhang, and Omar Khattab, *Sparks of Weight-Space Programming: LLMs can natively read & write neural network weights*, MIT CSAIL (November 2026).
- OpenMed announcement on X: [x.com/OpenMed_AI/status/2129267056289943932](https://x.com/OpenMed_AI/status/2129267056289943932).
- OpenMed model card: [OpenMed/Qwen3.5-0.8B-WSP-Clinical-Direct](https://huggingface.co/OpenMed/Qwen3.5-0.8B-WSP-Clinical-Direct) (Layer 23 `o_proj` + MLP neuron 2059 edit, MedQA-USMLE evaluation).
- OpenMed model card: [OpenMed/Qwen3-0.6B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3-0.6B-WSP-Clinical) (layers 20, 21, 23, and 24 `o_proj` head edits, MedQA-USMLE evaluation).
- Google Health AI Developer Foundations (HAI-DEF), *MedGemma Technical Report and Model Cards* (Gemma 3 4B/27B architecture and 400M MedSigLIP vision encoder).
- OpenAI API Pricing (December 2026 list rates for GPT-6 Sol and GPT-6 Astra used in the WSP session cost estimates).
