[This post on X](https://x.com/xiynfi1520580/status/2139216601249374623) got us wondering how much of a convincing video edit comes from the program that draws it. In [Code as Causality](https://code-as-causality.github.io/), a coding agent edits pixels in Python and a video model renders the result. If the program draws a car slowing down, seeing the car stop tells us the renderer followed the edit. How could we tell whether it could predict what happens next?

We decided to stop drawing just before two balls touched. We would vary how fast the red ball approached and leave every frame of the blue ball's response to the model.

## What the boat exposed

We began with clips from [our first LTX study](/insights/ltx-latent-control/). We wrote a small program to brake a moving subject over eight frame intervals. The original prompt still called for motion. We ran 21 renders across five clips, including extra runs on the highway shot.

One of the best numbers came from a boat. In the [right-hand boat run](https://github.com/latentsig/latent-code-video/blob/main/RESULTS.md), the tracker placed it just **1.46 pixels** from the intended endpoint. The video showed another boat near the starting point. The tracker had found a good match and ignored the extra object.

That changed our rule for the collision. Before we compared distances, we had to be able to follow the same red ball and the same blue ball through the clip. We [wrote down the rule](https://github.com/latentsig/latent-code-video/blob/main/COLLISION_PLAN.md) before rendering.

## Two speeds, one last frame

We drew nine frames from above. Red moved either four or eight pixels per frame. Blue stayed still. We started the faster ball farther back so that the last image was identical at both speeds. In the head-on clips, eight pixels of empty table still separated the balls.

We also moved red's path up by 72 pixels so it would miss blue. If blue moved just because something passed nearby, the misses would reveal it. We ran all four cases with each of two random seeds, using the same starting noise across cases within a seed.

| Approach | Expected contact | Expected blue travel |
| --- | --- | ---: |
| Slow hit | Frame 10 | 56 pixels |
| Fast hit | Frame 9 | 120 pixels |
| Slow miss | None | 0 pixels |
| Fast miss | None | 0 pixels |

Those distances assume equal masses, an elastic collision and no friction. We used them for scoring. The model received the approach and a prompt describing the balls, tabletop and light. It had to generate the remaining 16 frames. The faster ball would arrive one frame earlier, so this design changes contact time along with speed.

## Why the score looked right

[Step from frame 8 to frame 9](/research-notes/latent-code-video/#ch-3). In seven of the eight clips, the tracker already found more than one region of the same color in the first predicted frame. It flagged **127 of 128 generated frames** overall. A single ball can fragment into two regions, so we looked at the images. All eight clips showed extra balls.

![Final frames for all eight forecasts. The top row shows widely scattered balls and the bottom row shows a tight cluster across hits and misses.](/research-notes/latent-code-video/figures/layouts.png)

Read across a row to change the approach. Read down a column to change only the seed. The cluster changes more between rows than it does between hits and misses in the same row.

The [numbers for seed 42](https://github.com/latentsig/latent-code-video/blob/main/evidence/impact/scores/per_case.csv) show why we checked identity. We compared how much farther blue went after a fast hit than after a slow hit, then subtracted the same difference on the misses. The ideal difference was 64 pixels. The tracker reported 72.28.

In the slow hit, the largest blue region ended up **66.28 pixels to the left** of where blue started. In the fast hit it moved just 6.60 pixels to the right. Subtracting a large negative number made the result look good. We couldn't establish which blue ball was the original, so neither seed gave us a usable measurement of momentum transfer.

## What the controls tell us

Could compression alone have produced those extra balls? We drew the complete paths for all four cases and ran them through the part of LTX that compresses and reconstructs video. It kept both balls in every frame. Blue moved 56.03 and 120.11 pixels on the hits and stayed within 0.12 pixels of its start on the misses.

We also checked whether the blank frames used to fill the input after frame 8 affected the forecast. We repeated the fast hit at seed 42 with white frames in place of gray. All 25 output frames matched byte for byte.

One detail of our sampler deserves a separate test. Its first update sees the prompt and noise. Only then does it receive the observed approach, with seven updates left. We want to supply the approach before the first update and see whether the model can keep two balls in view even when they never meet.

## Replay the experiment

[Compare every hit and miss](/research-notes/latent-code-video/viewer/) or [read Research Notes № 02](/research-notes/latent-code-video/). The [four-page PDF](/research-notes/latent-code-video/paper.pdf) includes the reference motion and the control results.

The [reproduction guide](https://github.com/latentsig/latent-code-video/blob/main/COLLISION_REPRODUCE.md) starts with a CPU replay of the saved frames. You can rerun the tracker with NumPy and OpenCV. Generating new frames is a separate step. We used a distilled, quantized LTX 2.5 22B model on Apple Silicon. These eight clips tell us where our particular setup failed. They leave the original question open.
