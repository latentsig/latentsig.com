# Predicting a collision from nine frames with LTX 2.5

By [Bharat Shetty Barkur](mailto:bharat@latentsig.com)

We showed LTX a red ball approaching a stationary blue ball and withheld the next 16 frames. We wanted to see whether a faster approach would send the blue ball farther. All eight continuations added extra balls, so we lost track of the original blue ball before we could measure the transfer. When we supplied the complete motion to the video autoencoder separately, it preserved both balls and both collision times.

## From drawing a stop to predicting a hit

[This post on X](https://x.com/xiynfi1520580/status/2139216601249374623) about Code as Causality prompted our experiment. If a program draws a car braking, a model can follow those pixels. What happens when the program stops before the collision?

In our [braking experiment](https://github.com/latentsig/latent-code-video/blob/main/RESULTS.md), a program drew where a car should stop and the renderer kept it close to that position. One highway run ended 9.50 pixels from the target. On the water, a similar score hid a second boat. For this collision test, we drew only the approach and counted a displacement only when we could follow the same blue ball.

The [Code as Causality project](https://code-as-causality.github.io/) uses a program to control motion. Here the program ends before contact. We used the frozen, distilled LTX 2.5 22B model with Q4_K_M weights on Apple Silicon to test our local sampler.

## Two speeds with the same final view

We drew two balls of radius 24 pixels on a 512 by 288 pixel tabletop. Red moved right. Blue stayed at rest. Frames 0 through 8 show the approach at 24 frames per second. In the slow clip, red starts 32 pixels closer to blue than it does in the fast clip. The last observed images match byte for byte, so a still image cannot tell the speeds apart.

For a hit, the balls finish the approach with eight pixels between their edges. For a miss, we raise the red ball's path by 72 pixels, leaving 24 pixels of clearance as it passes. The miss tests whether blue moves simply because something nearby is moving.

| Approach | Red speed | Ideal contact | Blue shift by frame 24 |
| --- | ---: | ---: | ---: |
| Slow hit | 4 px per frame | Frame 10 | 56 px |
| Fast hit | 8 px per frame | Frame 9 | 120 px |
| Slow miss | 4 px per frame | None | 0 px |
| Fast miss | 8 px per frame | None | 0 px |

The reference assumes equal masses, a head-on elastic impact and no friction. Red stops at contact and blue takes its speed. In the fast case blue has 15 intervals left to travel at eight pixels per interval. In the slow case it has 14 intervals at four pixels each. That gives a difference of 64 pixels. The faster ball also arrives one frame earlier, so the comparison includes a timing difference.

We ran all four approaches with the same two random seeds, 42 and 43. Each seed fixes the starting noise across its four cases. We used one prompt throughout.

> Overhead view of glossy red and blue spheres on a matte grey-green tabletop, soft studio lighting.

## The first frame LTX had to predict

Watch the fast hit at frames 8 and 9. At frame 8 the balls are still apart. At frame 9 the reference balls touch. In the predictions, extra spheres begin to appear around them. By frame 24, each seed has produced a different arrangement of balls.

![Fast approach at frames 8, 9 and 24 for two random seeds and the reconstruction control](figures/boundary.png)

*Figure 1. The top two rows show raw model output. The bottom row shows what the video autoencoder recovered when we gave it the entire ideal trajectory. Only the top rows had to predict the future.*

The tracker identified one region of each color in all 72 observed frames across the eight clips. Red's measured approach speed was 3.97 to 4.00 pixels per frame on slow runs and 7.94 to 8.00 on fast runs.

Seven of eight continuations already had multiple regions of the same color at frame 9. Across frames 9 through 24 the tracker flagged **127 of 128 generated frames**. A fragmented ball can create two regions. The [frame viewer](https://latentsig.com/research-notes/latent-code-video/viewer/) also shows distinct extra spheres in every run.

## A misleading result at seed 42

We measured the blue ball's horizontal displacement from frame 8 to frame 24. For each seed, we took the fast hit minus the slow hit and then subtracted the same difference for the misses. That second subtraction discounts motion the model also produces when the balls pass each other.

| Seed | Slow hit | Fast hit | Slow miss | Fast miss | Adjusted difference |
| --- | ---: | ---: | ---: | ---: | ---: |
| 42 | -66.28 | 6.60 | 3.37 | 3.96 | 72.28 |
| 43 | -8.44 | -11.41 | -14.14 | -10.92 | -6.19 |
| Ideal | 56 | 120 | 0 | 0 | 64 |

All values are pixels. We calculated differences before rounding. The tracker chose the largest blue region in each frame, even when it found several. **None of the eight measurements reliably follows the original blue ball.**

Seed 42 appears to clear our 24-pixel threshold. Look at the slow hit. The largest blue region ended up 66.28 pixels to the left. Subtracting that negative value made a fast hit of just 6.60 pixels look like a strong response to speed.

The [protocol](https://github.com/latentsig/latent-code-video/blob/main/COLLISION_PLAN.md) required all four clips to pass at both seeds. We checked the object count, incoming speed, contact and slowdown, and whether blue stayed within 12 pixels of its start on a miss. Neither seed passed. The [measurement table](https://github.com/latentsig/latent-code-video/blob/main/evidence/impact/scores/per_case.csv) preserves the failed readings for inspection.

## What we withheld and what we reconstructed

### The unseen frames

The video encoder compresses each clip into four groups. Frame 0 stands alone. The other groups cover frames 1 through 8, 9 through 16 and 17 through 24. We filled the unseen frames with flat gray. After each of eight denoising steps, we restored the 288 latent tokens for the observed groups at the current noise level. The remaining 288 tokens evolved freely from noise. No future path, moving mask or collision instruction went into the prediction.

We repeated the fast hit at seed 42 with white filler. Changing the filler altered 36,816 of 36,864 values in the unused part of the encoding. Every value in the observed part stayed the same. The two outputs matched byte for byte across all 25 frames. This [check](https://github.com/latentsig/latent-code-video/blob/main/evidence/impact/manifest.json) covers one case and one seed.

### The complete trajectory

In a separate run we drew every frame of the ideal motion. We passed those clips through the video autoencoder, which compresses and reconstructs the images, and skipped the denoiser. The tracker found both balls throughout all four clips. It detected contact at frames 10 and 9. Blue moved 56.03 pixels in the slow hit and 120.11 in the fast hit. On both misses it stayed within 0.12 pixels of its starting center.

The [reconstructions](https://github.com/latentsig/latent-code-video/blob/main/evidence/impact/vae_scores/per_case.csv) show that this codec can represent the intended motion. They leave open whether the extra spheres arose from the prompt, the model or the way we supplied the approach.

## The layout changed most with the random seed

![Final frames for the two speeds and two paths, with one row per seed](figures/layouts.png)

*Figure 2. Read across a row to change the approach while keeping the starting noise fixed. Read down a column to change only the seed. Seed 42 spreads the balls across the table. Seed 43 groups them near the center.*

After seeing this pattern, we measured how much of the colored area two videos shared in frames 16 through 24. We counted locations colored red or blue in both videos and divided by the number colored in either. We matched the frame index and ignored the background.

| What changed | Pairs | Mean overlap |
| --- | ---: | ---: |
| Speed alone | 4 | 66.1% |
| Hit versus miss alone | 4 | 64.5% |
| Speed and lane together | 4 | 60.4% |
| Seed alone | 4 | 8.5% |
| Seed and approach | 12 | 9.4% |

These [28 comparisons](https://github.com/latentsig/latent-code-video/blob/main/evidence/impact/overlap.csv) reuse eight clips. We chose this measure after looking at the results. It describes where the clusters appeared in this batch. It cannot establish how much the model relied on the approach in general.

## What to test next and how to reproduce this run

The sampler starts the whole clip at pure noise. The first denoising update sees the text prompt and noise. Only after that update does the sampler restore the observed approach. Seven updates remain. One possibility is that the first update has already placed the extra balls.

We would first try an easier scene in which the balls never meet. Compare the original prompt with one that specifies exactly one red ball and one blue ball. For each prompt, compare the current schedule with one that supplies the approach before the first update. Keep the future free and use fresh seeds. If both balls survive, repeat the collision test and vary the gap independently of speed.

### Replay the evidence

The [reproduction guide](https://github.com/latentsig/latent-code-video/blob/main/COLLISION_REPRODUCE.md) lists the software versions, frozen engine, model revisions and commands for a new Metal run. The [project repository](https://github.com/latentsig/latent-code-video) contains the code and saved evidence. The CPU check below uses the saved arrays. Run it from the repository root with NumPy and OpenCV installed.

```sh
python -m lcv.impact_bundle --verify evidence/impact
python -m lcv.impact_score evidence/impact/predictions.npz --out runs/rescore
diff -ru evidence/impact/scores runs/rescore
```

The archived predictions include eight scored clips and one filler check. The four reconstruction controls are separate. Rescoring the extracted archive reproduced the saved measurements exactly. See the [per-frame detections](https://github.com/latentsig/latent-code-video/blob/main/evidence/impact/scores/per_frame.csv) to audit a particular frame.

### Related work

[Kang and colleagues](https://arxiv.org/html/2411.02385) studied how video models predict physical motion from initial frames. [Fu and colleagues](https://arxiv.org/html/2611.39271) studied how temporal compression can affect collision timing and rebound speed. Their experiments used different models. Our finding is limited to this LTX 2.5 sampler, one tabletop layout family and two seeds.
