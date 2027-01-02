# Training-Free Latent Control in Distilled Audio-Video Flow-Matching Transformers

*Flow-Matching Release Maps, Regional Cross-Attention, Velocity Steering, 3D RoPE Phase Manipulation, and Bidirectional Audio-Video Hooks on a Single 64 GB Apple M4 Max*

**Latentsig Research Notes · Technical Report № 01 · January 2027**  
**Author:** Bharat Shetty Barkur (`bharat@latentsig.com`) · **Latentsig AI**  
**Repository:** `github.com/latentsig/ltx-latent-control` · **Interactive Web Edition:** [`docs/index.html`](index.html) · **PDF:** [`docs/paper.pdf`](paper.pdf)

---

## Abstract

Text prompts provide weak control over spatial trajectories, camera framing, event timing, and localized edits in video foundation models. Training-free methods such as **Latent Space Programming** (Jaiswal et al., 2026) and **agentic-video-control-cookbook** (Zhang, 2026) steer frozen diffusion models at inference time without fine-tuning, LoRAs, or gradients, but prior implementations target non-distilled backbones (MiniMax-H3) requiring an 80 GB NVIDIA H100 (68.6 GiB peak VRAM, 3–6 minutes per clip).

This report documents how we ported, recalibrated, and mapped training-free latent control on **Lightricks LTX-2.5 (22B Distilled Q4_K_M)** running locally on a single **Apple M4 Max (64 GB unified memory)** via Metal (MPS). First, we resolve four LTX-2.5 failure modes at the outer VAE latent boundary (distilled sigma collapse, vacated-origin ghosting, 32×32 masked boundary bleed, and sub-token facial distortion) while accelerating Metal denoising 12× (from `65.9 s/step` to `4.9–5.8 s/step`) at `17.28–17.65 GiB` peak MPS (`0.03 GiB` idle). Second, we run controlled experiments across all five internal intervention surfaces of LTX-2.5's 48-block Joint Audio-Video DiT: regional cross-attention (`block.attn2`, 29× sky storm purity with `0.0` leakage), self-attention `K/V` locks (`block.attn1`, negative finding of `-0.36` to `-1.90 dB` Face PSNR), velocity-field steering (`v_θ`, `+2.29 dB` Face PSNR at `+0.00 GiB` extra RAM plus 5-second Step-1 `ẑ_0` probes), 3D RoPE phase manipulation (`4.5×` slower motion at 98% sharpness vs. spatial chunk seams), and bidirectional audio-video cross-attention (`a2v`/`v2a`, revealing a 70× video-dominant coupling asymmetry peaking at Block 28 = `35.02`, a `+10.65 dB` frame-locked thunderclap step at `f13`, and `9.4×` sky-localized sound-driven lightning).

---

## I. Research Context and Problem Statement

Open-weight video foundation models capture fluid motion, surface reflections, cloth dynamics, and lighting, yet text prompting acts as a coarse control channel. Three training-free inference mechanisms provide an explicit alternative:

1. **SDEdit:** Encode a rough visual draft into latent space, add partial noise to timestep $\sigma$, and let the frozen denoiser synthesize fine detail.
2. **Blended Latent Diffusion:** At each denoising step, overwrite latent tokens outside a target edit mask with the noised latent of the original footage.
3. **Time-to-Move (TTM):** Assign spatially varying release schedules across a cut-and-drag draft, holding moving objects tighter while releasing backgrounds earlier.

`haoz19/agentic-video-control-cookbook` unifies these three mechanisms into a per-token **release level** $r \in [0, 1]$ on MiniMax-H3. Moving this approach to LTX-2.5 Distilled on an Apple Silicon workstation exposes four concrete engineering and scientific issues:

- **Distilled schedule mismatch:** LTX-2.5 Distilled uses an 8-step Flow-Matching sigma ladder rather than a 30-step shifted schedule; MiniMax-H3 thresholds (`0.88–0.965`) fail to move objects.
- **32×32×8 causal VAE geometry:** Every spatial latent token covers $32 \times 32$ pixels, causing boundary bleed under naive `max`-pooling and sub-token budgets for human faces at `512×288`.
- **Ghosting and identity collapse:** Moving an object away from its frame-0 location creates duplicate ghost copies at the origin, while releasing a human subject at $\sigma = 0.725$ distorts facial features and costume details.
- **Apple Silicon memory and GGUF dequantization:** Default PyTorch MPS execution fails on `float64` RoPE buffers and runs at `65.9 s/step` due to repeated on-the-fly Q4_K_M dequantization.

---

## II. Method: Per-Token Flow-Matching Release Maps (Layer 1)

LTX-2.5 uses a rectified Flow-Matching scheduler (`FlowMatchEulerDiscreteScheduler`) with an 8-step distilled Stage-1 noise ladder:

$$\Sigma_{\text{LTX-2.5}} = (1.0,\; 0.99375,\; 0.9875,\; 0.98125,\; 0.975,\; 0.909375,\; 0.725,\; 0.421875) \rightarrow 0.0$$

Given a programmatic draft video $V_{\text{draft}} \in \mathbb{R}^{F \times H \times W \times 3}$ (with $F = 8k + 1$, $H, W \equiv 0 \pmod{32}$) and a per-pixel release map $R_{\text{px}} \in [0, 1]^{F \times H \times W}$:

1. **Causal VAE Encoding and Normalization:** Encode $V_{\text{draft}}$ through `AutoencoderKLLTX2Video`, normalize by `(latents_mean, latents_std)`, and pack into sequence tokens $z_{\text{draft}} \in \mathbb{R}^{1 \times S \times 128}$, where $S = T_{\text{lat}} \cdot (H/32) \cdot (W/32)$ and $T_{\text{lat}} = (F - 1)/8 + 1$ (`512×288×25f` compresses to **576 video tokens**).
2. **Conservative Causal Pooling:** Group pixel frame $0$ into latent frame $0$, and frames $[8(k-1)+1 \dots 8k]$ into latent frame $k$, downsampling each $32 \times 32$ spatial cell with `min`-pooling to obtain $r \in [0, 1]^{1 \times S \times 1}$.
3. **Denoising Hold Projection (`callback_on_step_end`):** After each Euler step ending at noise level $\sigma_{\text{next}}$:

$$z_t \leftarrow \begin{cases} (1 - \sigma_{\text{next}})\,z_{\text{draft}} + \sigma_{\text{next}}\,\varepsilon & \text{if } \sigma_{\text{next}} > r + 10^{-6} \\ z_t & \text{otherwise} \end{cases}$$

At the final step ($\sigma_{\text{next}} = 0$), tokens with $r \le 0$ are locked directly to $z_{\text{draft}}$.

---

## III. Layer-1 Engineering Solutions

### 1. Calibrated Release Thresholds and Exact Prefix Sigma Trimming
At $\sigma = 0.9094$, the noised draft carries only $9.1\%$ signal ($1 - \sigma$). On LTX-2.5's 8-step ladder, holding an object to $r = 0.88$ left too little layout signal and produced static subjects. Lowering object holds below $0.725$ ($27.5\%$ signal) locks trajectories while retaining 2–3 refinement steps. Whenever every token satisfies $r < \sigma_{\text{next}}$, running the 22B DiT is redundant because `hold()` overwrites 100% of its output. Trimming those leading sigmas in `trim_held_prefix_sigmas()` initializes directly at $(1 - \sigma_{\text{start}})z_{\text{draft}} + \sigma_{\text{start}}\varepsilon$, cutting pure Cut-and-Drag from **8 steps to 3 steps** and Storm-to-Flight chaining to **2 steps** without approximation.

### 2. Vacated-Origin Holding
When an object leaves its frame-0 location, releasing the vacated background early causes LTX-2.5 to duplicate the object at its starting position. Holding both the moving subject's footprint and its camera-warped vacated origin footprint (filled from a clean plate at $r = 0.70$) eliminates ghost duplicates.

### 3. Concentric Core and Halo Identity Lock (`r_core = 0.35`, `r_halo = 0.72`)
Releasing a moving human subject at $r = 0.65$ injects $72.5\%$ noise at $\sigma = 0.725$, distorting faces and costume emblems, especially at `512×288` where a 26 px head occupies less than one $32 \times 32$ token. Splitting the subject mask into two concentric zones, holding the inner core through $\sigma = 0.422$ ($r_{\text{core}} = 0.35$, leaving one final harmonization step) while giving the dilated outer halo $r_{\text{halo}} = 0.72$, preserves facial features, hair, emblem, and boots while integrating rim lighting and cape motion.

### 4. Conservative `min`-Pooling and Lossless Step-2 Restore
In masked sky editing, `max`-pooling across $32 \times 32$ blocks allows any boundary block containing 31 foreground pixels and 1 sky pixel to release, partially erasing the subject's head and arms. Switching to `min`-pooling keeps every token intersecting a locked foreground at $r = 0.0$. For chained Step-2 video edits, a soft-feathered inward-eroded pixel restore removes VAE re-encoding softness on the moving subject.

### 5. Bidirectional Composable Workflows and Animated Video Plates
One 3D release-map primitive supports three workflows:
- **Single-Pass Joint Control:** Moving subject ($r = 0.35$), outer halo ($0.72$), vacated origin ($0.70$), and painted sky/portal FX ($0.985$) in one 6-step pass (~31 s).
- **Drag to Masked:** Saves per-frame `object_masks.npz` from Step 1 and subtracts the moving subject from painted edits on every frame $f_0 \dots f_{24}$.
- **Masked to Drag:** Uses an edited 25-frame storm video as the animated background plate (`background_frames_rgb`), blending `empty_plate` on unmodified sand rows with per-frame `cv2.inpaint` on edited sky rows in **2 active steps (10.8 s denoise)**.

### 6. Apple Silicon MPS Acceleration (12× Speedup)
Three systems fixes keep execution fast and swap-free on a 64 GB Apple M4 Max:
1. **Sequential stage offloading:** Gemma-4 INT8 runs in an isolated sidecar subprocess (1.2 GiB RSS), caches prompt embeddings to `.cache/prompts/`, and exits before the 13 GB GGUF DiT loads.
2. **Metal `float32` RoPE patching:** Disables `double_precision` on LTX-2.5 RoPE buffers for MPS compatibility.
3. **Unsloth MPS GGUF dense cache (`diffusion_gguf_dense_cache`):** Caches dequantized linears in unified RAM while keeping a 25% free-memory reserve, cutting step time from `65.9 s/step` to `4.9–5.8 s/step` at `17.28–17.65 GiB` peak MPS (`0.03 GiB` idle).

---

## IV. Empirical Results on Apple M4 Max (64 GB)

All runs executed locally on `ltx-2.5-22b-distilled-Q4_K_M.gguf` + Gemma-4 INT8 (`25 frames @ 24 fps = 1.04 s`), with fixed `SEED = 42`. First-time prompt encoding takes `12.5–16.9 s` once and hits disk cache at `0.0 s` thereafter.

### Layer-1 Benchmarks

| Experiment | Resolution | Active Steps | Denoise Time | Peak MPS | Outcome |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Synthetic Boat Steering (Right vs. Left) | `512×320` | 3 / 8 | `39.1–51.2 s` | `17.28 GiB` | Single boat tracks opposite curves, zero ghosting |
| Real-Photo Coastal Coupe (Highway vs. Turnout) | `512×288` | 3 / 8 | `15.7–16.4 s` | `17.28 GiB` | Clean asphalt reveal and wet reflections |
| Indian Hero Sky Takeoff + Camera Tilt | `512×288` | 3 / 8 | `16.0 s` | `17.65 GiB` | Arms-skyward beach launch with kicked-up sand |
| Masked Region Edit (Hero Sky to Lightning Storm) | `512×288` | 6 / 8 | `31.4 s` | `17.65 GiB` | Locked hero and beach; animated lightning sky |
| Single-Pass Face-Locked Takeoff + Storm | `512×288` | 6 / 8 | `31.2 s` | `17.65 GiB` | Sharp face, emblem, and boots launching between bolts |
| Bidirectional Chain (Storm Video to Hero Launch) | `512×288` | 2 / 8 | **`10.8 s`** | `17.65 GiB` | Hero launches inside live edited storm video |

### Experiment 01: Layer-2A Regional Cross-Attention (`block.attn2`)

LTX-2.5's `LTX2TextConnectors` runs an 8-layer bidirectional 1D transformer with 128 learnable registers over 1,024 tokens before the DiT, so masking token spans within a single prompt leaks concepts across regions. In `ltx_control/regional_attn.py`, we encode each regional prompt independently through Gemma-4 and `pipe.connectors`, concatenate `[E_0, E_1, ..., E_{K-1}]` so every block's trained AdaLN (`scale_text_kv`, `shift_text_kv`) modulates all regions identically, and route each video token `i` inside `block.attn2`:

```text
Attn2_regional(Q_i) = sum_{k=0}^{K-1} w_k(i) * SDPA(Q_i, K(E_k^mod), V(E_k^mod)),  sum_k w_k(i) = 1
```

Controlled A/B on `512×288 × 25f` Indian Superhero Lightning Takeoff (identical seed `42`, draft, camera tilt, and concentric release map; full data in `experiments/exp01_regional_cross_attn/results.json`):

| Metric (Frames 1–24) | Run A (Outer Only) | Run B (+ Inner `attn2` Regional) | Δ (B − A) |
| :--- | :---: | :---: | :---: |
| Sky Storm Purity (`B − R` mean) | `+0.38` | **`+11.04`** | **`+10.66` (29×)** |
| Sky Frame-1 Storm Lock (`f01 B − R`) | `-3.44` | **`+15.55`** | **`+18.99`** |
| Sky Contrast (`std`) / Shift vs. Sunset (`L1`) | `30.42 / 55.59` | **`31.51 / 60.85`** | `+1.10 / +5.26` |
| Beach Fidelity (`L1`, lower better) | `23.00` | **`22.72`** | `-0.28` |
| Hero PSNR / Face Warmth Shift (`R − B`) | `19.44 dB / -4.80` | `19.40 dB / -4.53` | `-0.05 dB / +0.27` |
| Denoise Time (6 steps) / Peak MPS RAM | `35.0 s / 17.28 GiB` | `50.7 s / 17.28 GiB` | `+15.7 s / +0.00 GiB` |

**48-Layer Profile:** Profiling `||out_regional - out_base|| / ||out_base||` across all 48 blocks (`experiments/exp01_regional_cross_attn/layer_attn_profile.svg`) shows semantic text routing concentrates in **blocks 5–33** (peaks at Block 5 `sky_storm = 2.35`, Block 11 `hero_warm = 2.94`, Block 20 `hero_warm = 2.23`, Block 28 `sky_storm = 2.08`), then falls to `0.01–0.29` in **blocks 38–47**.

### Experiment 02: Layer-2B Self-Attention `K/V` Lock (`block.attn1`), Negative Result

To test whether `block.attn1` self-attention `K/V` injection preserves a moving human face at high noise (`r_obj = 0.65`, 3 active steps, Seed `42`) without Layer-1 concentric core holding (`r_core = 0.35`), we ran 5 controlled configurations in `ltx_control/kv_identity.py`: orthogonal-RoPE zero-displacement global frame-0 K/V blending (`Run B α=0.45`, `Run C α=0.70`) and 1-to-1 trajectory-correspondence logit boosting with matched `V` (`Run D +3.5`, `Run E +2.5, α=0.15`):

| Run (`r_obj = 0.65`, Seed 42, 3 Steps) | Denoise | Face PSNR | Face NCC | Hero PSNR | Bg L1 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Run A · Outer Control Only** | **16.0 s** | **16.58 dB** | **0.7774** | **16.61 dB** | 22.01 |
| Run B · Global Pre-RoPE K/V (`α=0.45`, blks 12–39) | 19.1 s | 16.22 dB | 0.7470 | 15.98 dB | 22.27 |
| Run C · Global Pre-RoPE K/V (`α=0.70`, blks 8–41) | 23.1 s | 14.68 dB | 0.6318 | 15.25 dB | 21.85 |
| Run D · Trajectory-Corresp Logit Boost (`+3.5`, blks 12–39) | 20.2 s | 14.96 dB | 0.6770 | 15.32 dB | 22.09 |
| Run E · Corresp Boost (`+2.5`) + Matched `V` (`α=0.15`) | 21.6 s | 15.61 dB | 0.7094 | 15.70 dB | 22.48 |

**Diagnosis:** All four `block.attn1` hooks lost `0.36–1.90 dB` Face PSNR due to (1) causal 1-frame vs. 8-frame latent channel mismatch (`t=0` static frame vs. `t≥1` 8-frame motion chunks causing lag), (2) the `32×32` spatial bottleneck (a 26 px face spans `<1` spatial token), and (3) 8-step distilled `attn1` sensitivity. On distilled LTX-2.5, `block.attn1` should remain unperturbed.

### Experiment 03: Layer-2C Velocity-Field Steering (`v_θ`) and Mid-Step `ẑ_0` Probe

Intervening directly on LTX-2.5's predicted Flow-Matching velocity field `v_θ(z_t, σ)` in `ltx_control/velocity_steer.py` (`v_steered = (1 − γ_i) v_θ + γ_i (z_t − z_draft) / σ` on moving tokens `t ≥ 1`, paired with `ẑ_0 = z_t − σ v_θ` probing) solves the exact `r_obj = 0.65` stress test where `block.attn1` failed, at `+0.00 GiB` extra RAM and `+0.00 s` overhead at `γ = 0.35`:

| Run (`r_obj = 0.65`, Seed 42, 3 Steps) | Denoise | Face PSNR | Face NCC | Hero PSNR | Bg L1 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Run A · Unsteered Outer Only (`γ = 0.00`) | `16.35 s` | `16.58 dB` | `0.7774` | `16.61 dB` | `22.01` |
| **Run B · Soft Velocity Steer (`γ = 0.35`)** | **`16.35 s` (`+0.0 s`)** | **`18.00 dB` (`+1.42`)** | **`0.8376` (`+0.060`)** | **`17.90 dB` (`+1.29`)** | **`21.82`** |
| **Run C · Firm Velocity Steer (`γ = 0.55`)** | `18.20 s` (`+1.85 s`) | **`18.87 dB` (`+2.29`)** | **`0.8656` (`+0.088`)** | **`18.73 dB` (`+2.12`)** | **`21.71`** |

Decoding `ẑ_0(σ)` after Step 1 (`σ = 0.909`, `5.1 s` into denoising) resolves trajectory layout and ranks Run B ahead of Run A (`Face NCC 0.255 vs. 0.170`, latent drift `0.815 vs. 0.963`), supporting 5-second early-exit critics for Layer-3 agents.

### Experiment 04: Layer-2D 3D RoPE Phase Manipulation (`LTX2AudioVideoRotaryPosEmbed`)

Hooking `pipe.transformer.rope` (`ltx_control/rope_control.py`, `+0.00 s`, `+0.00 GiB`) transforms continuous `(t_sec, y_px, x_px)` coordinates directly in pure I2V mode (zero pixel-warped draft, Seed `42`, 4 active steps from `σ = 0.975`):

| Run (Pure I2V, Zero Pixel Warp) | Optical Flow Speed | Signed Horiz. Pan | `f0 → f24` L1 | Sharpness (Lap. Var) |
| :--- | :---: | :---: | :---: | :---: |
| A. Baseline 3D RoPE (`1.0×`, `pan=0`) | `1.936 px/f` | `+0.080 px/f` | `47.31` | `208.3` |
| **B. RoPE Slow-Mo (`0.25×`)** | **`0.429 px/f` (`4.5×` slower)** | `-0.072 px/f` | `45.38` | **`203.3` (98%)** |
| C. RoPE Fast-Forward (`3.0×`) | **`2.127 px/f`** | `-0.199 px/f` | `51.16` | `160.3` |
| D. RoPE Pure Latent Pan (`+128 px`) | `1.395 px/f` | **`-0.354 px/f` (pan right)** | `53.10` | `125.3` (fragile) |

Temporal RoPE compression (`0.25×`) produces `4.5×` slower motion at 98% sharpness with zero compute cost. Fast-forward (`3.0×`) and spatial panning (`+128 px`) steer speed and direction but expose 8-frame causal chunk boundaries at `f9` and `f17` along with blur.

### Experiment 05: Layer-2E Bidirectional Audio-Video Cross-Attention (`a2v` / `v2a`)

Hooking all 48 `audio_to_video_attn` (`a2v`) and `video_to_audio_attn` (`v2a`) modules in `ltx_control/av_coupling.py` with full 48 kHz stereo decoding (`AutoencoderKLLTX2Audio` + `LTX2VocoderWithBWE`):

| Run (48 kHz Stereo Audio, Seed 42) | Pre-Flash RMS | Flash-Window RMS | Onset Jump | Outcome |
| :--- | :---: | :---: | :---: | :--- |
| A. Blind Audio (`v2a = 0.0`) | `-7.48 dB` | `-9.20 dB` | `-1.71 dB` | Peak at `f01` (`0.06 s`, unsynced) |
| B. Native LTX-2.5 (`v2a = 1.0`) | `-10.16 dB` | `-9.64 dB` | **`+0.53 dB`** | Peak at `f15` (`0.65 s`, synced) |
| **C. Amplified `v2a = 2.5`** | **`-17.75 dB`** | **`-10.01 dB`** | **`+7.74 dB` (`+9.45` vs A)** | **`+10.65 dB` step at `f13` (42 ms)** |
| D vs. E · Locked Audio (`a2v = 0` vs `2.5` on sky) | Sky L1 = **`5.036`** | Non-sky L1 = `0.537` | `f12` Luma `+4.41` | **Triggers `f12` sky bolt (`9.4×` localized)** |

**48-Layer Profile:** LTX-2.5 exhibits a **70× video-dominant cross-modal asymmetry**: `v2a` peaks at **`35.02` at Block 28** (`19.44` at Block 35, `17.20` at Block 29), while `a2v` peaks at **`0.500` at Block 18** (`0.413` at Block 16, `0.30–0.34` at Blocks 43–45).

---

## V. Open Engineering Directions

1. **Stage-2 2× Latent Upsampler (`1024×576`):** Experiment 02 showed that a 26 px head occupies `<1` spatial token at `512×288`. Passing Layer-2C velocity-steered Stage-1 latents into LTX-2.5's cached `latent_upsampler` with a 3-step Stage-2 refinement (`0.85 → 0.725 → 0.422 → 0.0`) quadruples facial token area while keeping 10–16 s Stage-1 drafting.
2. **Selective-Layer Fast Routing (Blocks 4–33):** Because Experiment 01 localized `attn2` sensitivity to Blocks 5–33 and Experiment 05 localized `v2a` coupling to Blocks 24–36, restricting hooks to active layers cuts runtime overhead by ~40%.
3. **Multi-Shot Temporal Continuations:** Locking trailing latent frames of Shot A at `r = 0.0` as the leading anchor frames of Shot B enables multi-second sequences without identity drift.
4. **Layer-3 Closed-Loop Agents:** Combining 400 ms CPU drafts, 5.1-second Step-1 `ẑ_0` probes, and deterministic Layer-2A/2C/2D/2E controls lets a vision-language critic prune bad seeds early and co-direct video and 48 kHz audio locally.

---

## VI. Practical Production Uses

- **Director Pre-Visualization:** Turn a single location-scout photo into blocked camera pan/zoom/tilt and actor or vehicle motion tests in 15 seconds on a laptop before committing crew or gear.
- **Offline Indie and Regional VFX:** Prototype wire-free launches, storm skies, portals, and synced sound cues on private plates locally with zero cloud uploads or per-render fees.
- **Commercial and Product Variants:** Generate multiple driving curves, camera angles, and lighting moods from one still photograph under the same seed for side-by-side review.
- **Programmatic Agent Pipelines:** Deterministic seeds, JSON-configurable trajectories, and 36 automated invariant tests allow coding agents to produce repeatable motion assets on demand.

---

## VII. References

1. Jaiswal, S., Bagchi, A., Hebert, M., & Pathak, D. (2026). *Latent Space Programming*. Carnegie Mellon University. `https://latent-space-programming.github.io/`
2. Zhang, H. (2026). *Agentic Video Control Cookbook*. `https://github.com/haoz19/agentic-video-control-cookbook`
3. Meng, C. et al. (2022). *SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations*. ICLR.
4. Avrahami, O., Fried, O., & Lischinski, D. (2023). *Blended Latent Diffusion*. ACM TOG (SIGGRAPH).
5. *Time-to-Move: Training-Free Motion Controlled Video Generation via Dual-Clock Denoising*. `https://time-to-move.github.io/`
6. Lightricks (2026). *LTX-2.5 Joint Audio-Video Foundation Model*.
7. Unsloth AI (2026). *LTX-2.5 Dynamic GGUF Quantization & Apple Silicon MPS Dense Cache*.

---

**Attribution:** Bharat Shetty Barkur (`bharat@latentsig.com`), **Latentsig AI**. Open-source code, tests, and reproducible datasets: `https://github.com/latentsig/ltx-latent-control`.
