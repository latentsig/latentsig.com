# Why we mapped every internal control surface of LTX-2.5 on a single MacBook

Text prompting is the wrong control interface for generative video. Modern open-weight video foundation models already capture water wakes, wet-asphalt reflections, cloth physics, and storm lighting, yet creators still spend hours rerolling random seeds because a text prompt cannot pin a vehicle to a specific curve, keep a person's face fixed while changing only the sky, or synchronize a thunderclap to frame 12.

Recent work in **Latent Space Programming** (CMU, 2026) and **Time-to-Move** proved that frozen video diffusion models can be steered programmatically at inference time without fine-tuning, LoRAs, or gradients. The catch was hardware: reference implementations targeted non-distilled backbones (MiniMax-H3) that needed an 80 GB NVIDIA H100 (68.6 GiB peak VRAM) and 3 to 6 minutes per shot.

We ran this study at **Latentsig AI** to answer two practical engineering questions:

1. Can training-free latent control run reliably and fast on a **single 64 GB Apple M4 Max** using a distilled 22B joint audio-video transformer (**Lightricks LTX-2.5 Q4_K_M**)?
2. Once we look past outer VAE latent blending (`z_t`), which of the **five internal intervention surfaces** inside a 48-block Audio-Video DiT actually hold up under controlled experiments, and which ones fail?

<div class="notes-callout">
  <div>
    <small>LATENTSIG RESEARCH NOTES № 01 · FULL TECHNICAL PAPER</small>
    <strong>Training-Free Latent Control in Distilled Audio-Video Flow-Matching Transformers</strong>
    <p>Read the complete illustrated research note in its full forest-green and parchment edition, including all 7 equations, 14 figures, 2560px contact sheets, 48-layer SVG maps, playable 48 kHz audio-video clips, and the compiled 9-page LaTeX PDF.</p>
  </div>
  <div class="notes-actions">
    <a class="notes-primary" href="/research-notes/ltx-latent-control/">Read Research Notes № 01 →</a>
    <a class="notes-secondary" href="/research-notes/ltx-latent-control/paper.pdf">Download 9-Page PDF</a>
    <a class="notes-secondary" href="https://github.com/latentsig/ltx-latent-control" target="_blank" rel="noreferrer">GitHub Repo ↗</a>
  </div>
</div>

## Why this work mattered right now

When teams adopt video generation for pre-visualization, regional VFX, product motion testing, or autonomous creative agents, two bottlenecks block production: **unpredictability** and **iteration latency**.

If every layout tweak requires uploading private plates to a cloud cluster and waiting five minutes for another blind reroll, directors abandon the tool and coding agents cannot run closed-loop verification. Bringing explicit trajectory, masking, timing, and audio-video hooks down to **10.8 to 31.8 seconds on a local laptop** at **17.28 to 17.65 GiB peak MPS** (returning to `0.03 GiB` idle) changes generative video from a slot machine into a deterministic software primitive.

## What broke first on a distilled 8-step model (Layer 1)

Porting outer Flow-Matching release maps from a 30-step datacenter model to LTX-2.5 Distilled immediately exposed four real failure modes that we had to diagnose and solve before touching inner transformer layers:

- **Distilled sigma collapse:** LTX-2.5's 8-step sigma ladder drops steeply (`0.909 -> 0.725 -> 0.422 -> 0.0`). Holding objects at MiniMax-H3 thresholds (`r = 0.88`) left only 9.1% layout signal and produced frozen objects. Recalibrating holds below `0.725` and adding exact prefix sigma trimming (`trim_held_prefix_sigmas`) cut denoising from 8 steps down to **2 to 3 active steps** without approximation.
- **Vacated-origin ghosting:** Moving an object away from frame 0 caused LTX-2.5 to duplicate a ghost copy at its starting spot. Holding both the moving footprint and its camera-warped vacated origin footprint (`r = 0.70` over a clean plate) eliminated origin ghosts.
- **32x32 boundary bleed:** Under causal `32x32x8` VAE compression, `max`-pooling a painted sky mask let a single sky pixel unlock an adjacent foreground block, erasing a subject's head. Switching to conservative `min`-pooling kept every locked foreground token strictly at `r = 0.0`.
- **Metal GGUF throughput:** Default PyTorch MPS execution hit `float64` RoPE crashes and ran at `65.9 s/step`. Patching RoPE to `float32`, running Gemma-4 INT8 in a self-terminating disk-cached sidecar, and enabling Unsloth's MPS GGUF dense cache accelerated denoising **12x** to `4.9–5.8 s/step`.

## The complete five-experiment Layer-2 map

Most video control papers stop at outer latent blending (`z_t`) or report only one cherry-picked hook. We systematically instrumented and ablated **all five internal DiT surfaces** under identical seed (`42`), resolution (`512x288 x 25f`), and memory budget (`17.28 GiB` MPS), including negative results:

<table class="evidence-table">
  <caption>Controlled Layer-2 experiments across all 48 blocks of LTX-2.5 (22B Distilled Q4_K_M, Apple M4 Max, Seed 42).</caption>
  <thead>
    <tr>
      <th>Experiment &amp; Surface</th>
      <th>Mechanism</th>
      <th>Measured Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Exp 01 · Layer-2A</strong><br/>Regional <code>block.attn2</code></td>
      <td>Connector-isolated multi-prompt <code>[E_0..E_2]</code> spatial routing</td>
      <td><strong>29x sky storm purity</strong> (<code>B-R: +0.38 -> +11.04</code>, <code>0.0</code> leakage). Semantic routing concentrates in <strong>Blocks 5–33</strong> and decays near zero in Blocks 38–47.</td>
    </tr>
    <tr>
      <td><strong>Exp 02 · Layer-2B</strong><br/>Self-Attn <code>block.attn1</code> K/V</td>
      <td>Orthogonal-RoPE global K/V and 1-to-1 trajectory correspondence</td>
      <td><strong>Negative result:</strong> all four hooks lost <strong>-0.36 to -1.90 dB</strong> Face PSNR due to 1-frame vs. 8-frame causal channel mismatch and <code>&lt;1</code> token/face compression.</td>
    </tr>
    <tr>
      <td><strong>Exp 03 · Layer-2C</strong><br/>Velocity <code>v_theta</code> &amp; <code>z_hat_0</code></td>
      <td>Gradient-free bridge-velocity pull plus Step-1 clean probe</td>
      <td><strong>+2.29 dB Face PSNR</strong> (<code>+0.088</code> Face NCC) at <strong>+0.00 GiB RAM</strong> and <code>+0.00 s</code> overhead at <code>gamma=0.35</code>. Step-1 <code>z_hat_0</code> ranks runs at <strong>5.1 s</strong>.</td>
    </tr>
    <tr>
      <td><strong>Exp 04 · Layer-2D</strong><br/>3D RoPE Phases</td>
      <td>Direct temporal scaling and spatial coordinate shift (zero pixel warp)</td>
      <td><strong>Split result:</strong> <code>0.25x</code> time scaling yields <strong>4.5x slower motion</strong> at 98% sharpness (<code>+0.00 s</code>); spatial panning exposes 8-frame causal seams at <code>f9</code>/<code>f17</code>.</td>
    </tr>
    <tr>
      <td><strong>Exp 05 · Layer-2E</strong><br/>Audio-Video <code>a2v</code>/<code>v2a</code></td>
      <td>Bidirectional cross-modal gain/masking + 48 kHz stereo vocoder</td>
      <td><strong>70x video-dominant asymmetry</strong> (Block 28 <code>v2a = 35.02</code> vs. Block 18 <code>a2v = 0.500</code>); <strong>+10.65 dB</strong> thunderclap step at exact <code>f13</code> (42 ms); <strong>9.4x</strong> sky-localized sound-to-lightning.</td>
    </tr>
  </tbody>
</table>

## Three takeaways for builders and researchers

<div class="recommendation-box">
  <h3>Design rules from 48 blocks of measurements</h3>
  <ul>
    <li><strong>Hook cross-attention and velocity, leave distilled self-attention alone:</strong> On an 8-step distilled video DiT, <code>block.attn2</code> gives clean regional semantics (29x purity) and <code>v_theta</code> velocity steering preserves identity (+2.29 dB PSNR), whereas <code>block.attn1</code> K/V injection fights the causal 1f/8f token geometry.</li>
    <li><strong>Use Step-1 <code>z_hat_0</code> probes for Layer-3 agents:</strong> Decoding the instantaneous clean estimate <code>z_t - sigma * v_theta</code> after Step 1 takes 5.1 seconds and already separates strong trajectories from degraded ones, letting vision-language critics prune weak seeds without paying for full renders.</li>
    <li><strong>Treat joint audio-video models as bidirectional foley engines:</strong> Scaling <code>video_to_audio_attn</code> acts as a continuous synchronization dial (+7.74 dB onset jump, +10.65 dB step at <code>f13</code>), while sky-masked <code>audio_to_video_attn</code> lets locked audio trigger localized visual events without editing the prompt.</li>
  </ul>
</div>

## Open code, proofs, and deterministic reproduction

Every number, 2560px contact sheet, 48-layer vector SVG, raw `results.json`, and 48 kHz stereo MP4 in this study is open-source under the Apache-2.0 license and verified by **36 pure-CPU invariant tests** plus five 0-GPU dry-runs (`bash scripts/reproduce_all.sh --cpu-only`).

- **Full Illustrated Research Notes (EB Garamond edition):** [Latentsig Research Notes № 01](/research-notes/ltx-latent-control/)
- **Compiled 9-Page LaTeX Paper:** [Download `paper.pdf`](/research-notes/ltx-latent-control/paper.pdf) ([LaTeX source](/research-notes/ltx-latent-control/paper.tex))
- **Open-Source Code & Reproduction Suite:** [github.com/latentsig/ltx-latent-control](https://github.com/latentsig/ltx-latent-control)

*Authored by **Bharat Shetty Barkur** ([bharat@latentsig.com](mailto:bharat@latentsig.com)), **Latentsig AI**.*
