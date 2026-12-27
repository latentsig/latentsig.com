On clean Kannada clip [`KN06`](/insights/english-kannada-stt-benchmark/clips/#clean-KN06), a model returned the wrong ticket number (`4809` instead of `4829`) and still won the Word Error Rate scoreboard (`36.4%` vs `45.5%`).

On clip [`KN15`](/insights/english-kannada-stt-benchmark/clips/#noisy-KN15), all five providers transcribed a word properly until a number formatter spotted a substring inside it (`ಲಕ್ಷ`, meaning one lakh) and mangled `ವಿಲಕ್ಷಣವಾದ` into `ವಿ100000ಣವಾದ`. Because standard test scripts run the exact same broken formatter on both the answer key and the model output, the test graded it `100%` right.

And when we timed the full [`KN15`](/insights/english-kannada-stt-benchmark/clips/#noisy-KN15) batch run on Sarvam Saaras v4, total processing took `8.86` seconds. Speech recognition took `1.06` seconds, or `12%` of the clock. Language detection and LLM cleanup burned the other `88%`.

<blockquote class="central-quote">
  <span class="cq-eyebrow">The core insight</span>
  <p>Word Error Rate is a vanity metric. A voice agent has two jobs: get the critical fact right, and answer before the human hangs up.</p>
  <footer>Every useful evaluation measures those two outcomes directly. Every bad one hides failure behind an average.</footer>
</blockquote>

Most voice-agent eval playbooks were written for monolingual English. Teams buy speech-to-text from an English leaderboard, average a hundred clips, and ship into another language expecting the same rules to hold.

That is why English sits right next to Kannada in this guide. English is the control baseline: comparing it side by side with Kannada shows exactly which habits work in English and silently break once callers switch scripts, attach suffixes to digits, or trigger language routing.

<figure class="voice-figure" aria-label="Four ways multilingual voice evaluation breaks compared to monolingual English">
  <div class="vf-top">
    <span class="vf-kicker">Why English is in this guide / Control baseline vs. multilingual reality</span>
    <span class="vf-meta">English vs. Kannada</span>
  </div>
  <div class="vf-matrix">
    <div class="vf-m-row vf-m-head">
      <div>What you test</div>
      <div>English baseline</div>
      <div>Multilingual (Kannada) reality</div>
    </div>
    <div class="vf-m-row">
      <div class="vf-m-dim">Number formatting &amp; spaces</div>
      <div data-col="English baseline">Spaces separate words cleanly. On <a class="clip-link" href="/insights/english-kannada-stt-benchmark/clips/#clean-EN01"><code>EN01</code></a>, turning "nine four two seven" into <code>9427</code> drops WER from 25% to 0%.</div>
      <div data-col="Multilingual (Kannada)">Callers mix English digits into inflected words (<code>4829</code><span lang="kn">ನ</span> on <a class="clip-link" href="/insights/english-kannada-stt-benchmark/clips/#clean-KN06"><code>KN06</code></a>), and naive substring rules turn valid words into digits (<span lang="kn">ವಿ</span><code>100000</code><span lang="kn">ಣವಾದ</span> on <a class="clip-link" href="/insights/english-kannada-stt-benchmark/clips/#noisy-KN15"><code>KN15</code></a>).</div>
    </div>
    <div class="vf-m-row">
      <div class="vf-m-dim">Script &amp; character units</div>
      <div data-col="English baseline">Single Latin script; a typo usually stays inside one clear word boundary.</div>
      <div data-col="Multilingual (Kannada)">One vowel-sign or suffix edit flips a whole Kannada word, making grapheme CER mandatory. Undocumented models can silently emit Latin or Telugu script.</div>
    </div>
    <div class="vf-m-row">
      <div class="vf-m-dim">Pipeline latency</div>
      <div data-col="English baseline">Monolingual English stacks skip language detection and rarely need post-STT script repair.</div>
      <div data-col="Multilingual (Kannada)">Language ID (37%) and LLM cleanup (51%) burned 88% of our 8.86-second <a class="clip-link" href="/insights/english-kannada-stt-benchmark/clips/#noisy-KN15"><code>KN15</code></a> batch trace around a 1.06-second STT call.</div>
    </div>
    <div class="vf-m-row">
      <div class="vf-m-dim">Model rankings</div>
      <div data-col="English baseline">MAI-Transcribe 2.5 leads noisy English (1.23% WER), and Nemotron looks passable at 15.31% WER.</div>
      <div data-col="Multilingual (Kannada)">Rankings flip: ElevenLabs leads noisy Kannada (8.92% WER, 2.76% CER), Nemotron has no official Kannada support, and Gemini 3.8 Flash doubles its WER (36.12%).</div>
    </div>
  </div>
  <figcaption>Keep English in your eval suite as a reference lane. Without it, you cannot separate general noise problems from multilingual script, formatting, and routing bugs.</figcaption>
</figure>

Here are the four blunt rules we use to evaluate multilingual voice agents from first principles.

## 1. Grade the fact that breaks the call

If a caller asks for ticket `4829` and your agent reads back `4809`, the call failed. Polite phrasing, clean punctuation, and a low average error rate are worth zero.

Look at what happened on clean Kannada clip [`KN06`](/insights/english-kannada-stt-benchmark/clips/#clean-KN06), where the caller spoke the English digits "four eight two nine" inside a Kannada sentence:

<figure class="voice-figure" aria-label="Comparison on clean Kannada clip KN06 showing ElevenLabs returning 4809 with lower WER while Gemini returned 4829 with higher WER">
  <div class="vf-top">
    <span class="vf-kicker">Clip KN06 / Wrong ticket, better score</span>
    <span class="vf-meta">Spoken: "four eight two nine" · <a href="/insights/english-kannada-stt-benchmark/clips/#clean-KN06">View all 6 models on KN06 ↗</a></span>
  </div>
  <div class="vf-compare">
    <div class="vf-card vf-bad">
      <span class="vf-model">ElevenLabs Scribe v3</span>
      <div class="vf-token"><code>4809</code></div>
      <div class="vf-stat">36.4% raw WER <span class="vf-pill bad">Wrong ticket</span></div>
      <p>Put a neat space before the Kannada particle. Better WER, wrong database lookup.</p>
    </div>
    <div class="vf-card vf-good">
      <span class="vf-model">Gemini 3.8 Flash</span>
      <div class="vf-token"><code>4829</code><span lang="kn">ನ</span></div>
      <div class="vf-stat">45.5% raw WER <span class="vf-pill good">Right ticket</span></div>
      <p>Glued a Kannada suffix directly onto the digits. Worse WER, exact ticket number.</p>
    </div>
  </div>
  <figcaption>A scoreboard sorted by WER puts the broken ticket on top. Score critical fields directly.</figcaption>
</figure>

English makes number formatting look safe. On clean English clip [`EN01`](/insights/english-kannada-stt-benchmark/clips/#clean-EN01), the caller said "nine four two seven." Four models wrote `9427`. Raw WER dinged them `25%` even though every digit was right; after number formatting (ITN), WER dropped to `0%`. In English, whitespace separates words cleanly, so that rule helps.

Run the same instinct on Kannada and it breaks silently. Look at [`KN15`](/insights/english-kannada-stt-benchmark/clips/#noisy-KN15), where good raw recognition got butchered downstream and symmetric cleanup turned a production bug into a green checkmark:

<figure class="voice-figure" aria-label="Kannada number formatting bug in clip KN15 turning the valid word into corrupted digits">
  <div class="vf-top">
    <span class="vf-kicker">Clip KN15 / Silent formatter corruption</span>
    <span class="vf-meta">All 5 providers affected · <a href="/insights/english-kannada-stt-benchmark/clips/#noisy-KN15">View all 8 models on KN15 ↗</a></span>
  </div>
  <div class="vf-compare">
    <div class="vf-card vf-good">
      <span class="vf-model">Raw recognition</span>
      <div class="vf-token"><span lang="kn">ವಿಲಕ್ಷಣವಾದ</span></div>
      <div class="vf-stat">Intact word <span class="vf-pill good">Save this copy</span></div>
      <p>The speech recognizer heard the word properly. The substring <span lang="kn">ಲಕ್ಷ</span> belongs to the word, not a number.</p>
    </div>
    <div class="vf-card vf-bad">
      <span class="vf-model">After number formatting (ITN)</span>
      <div class="vf-token"><span lang="kn">ವಿ</span><code>100000</code><span lang="kn">ಣವಾದ</span></div>
      <div class="vf-stat">Fake 100% match <span class="vf-pill bad">Broken output</span></div>
      <p>The rule replaced <span lang="kn">ಲಕ್ಷ</span> with <code>100000</code> mid-word. Running the same script on the reference erased the error.</p>
    </div>
  </div>
  <figcaption>Published work on <a href="https://arxiv.org/abs/2409.02449">Indic speech recognition scoring</a> warns how normalization choices reshape headline scores. Freeze formatting rules before touching your holdout.</figcaption>
</figure>

Keep three versions of every transcript: **raw** output, **ITN-formatted** text, and **LLM-cleaned** text. If an LLM edits a transcript afterward, test it in isolation with zero access to the reference answer and log every new mistake it introduces on IDs, dates, and amounts.

Score the whole chain that touches the customer's outcome:

- **Language and script routing:** check span-level switches (English digits inside Kannada speech), not a single call-level label. Decide up front which product names or codes stay in Latin script.
- **Critical-field exact match:** correct IDs, ticket numbers, and amounts divided by all labeled fields, preserving leading zeros.
- **State and tool calls:** if the caller interrupts `4809` with "No, `4829`," verify the agent drops the first lookup, sends `4829` to the API, and reads back the right record. Saying "Got it, checking `4829`" while passing `4809` to the tool is a state bug.

<div class="voice-decoder" aria-label="Plain-English guide to voice evaluation metrics">
  <div class="decoder-head">
    <span>Six terms, plain English</span>
    <small>No jargon tax</small>
  </div>
  <div class="decoder-grid">
    <div class="decoder-item">
      <strong>WER (Word Error Rate)</strong>
      <p>Swapped, missed, or extra words divided by total reference words. Lower is better. Can exceed 100% if a model hallucinates.</p>
    </div>
    <div class="decoder-item">
      <strong>CER (Character Error Rate)</strong>
      <p>Same math by character or script symbol instead of whole words. Useful for Kannada, where one suffix typo flips an entire word.</p>
    </div>
    <div class="decoder-item">
      <strong>ITN (Number Formatting)</strong>
      <p>Turns spoken words like "nine four two seven" into digits like <code>9427</code>. Helpful when disciplined, destructive when applied blindly.</p>
    </div>
    <div class="decoder-item">
      <strong>p50 / p95 Latency</strong>
      <p><code>p50</code> is the typical wait (half of turns are faster). <code>p95</code> is the slow tail (worst 1 in 20 turns). Callers hang up on the tail.</p>
    </div>
    <div class="decoder-item">
      <strong>Barge-in</strong>
      <p>When a caller talks over the agent to fix a mistake. The agent has to stop speaking fast and keep the caller's new value.</p>
    </div>
    <div class="decoder-item">
      <strong>Locked Holdout</strong>
      <p>Consented real calls quarantined from prompting and tuning. If you optimize against it every week, the score stops telling the truth.</p>
    </div>
  </div>
</div>

## 2. Kill latency where it actually lives

Humans do not experience your STT vendor's benchmark slide. They experience total dead air between finishing a sentence and hearing a useful answer. On a monolingual English stack, you rarely pay for language routing or script repair. Multilingual stacks add both wrappers around STT, and those wrappers quickly dominate the clock.

When we decomposed our offline batch row for clip [`KN15`](/insights/english-kannada-stt-benchmark/clips/#noisy-KN15) on Sarvam Saaras v4, the bottleneck was sitting nowhere near the acoustic model:

<figure class="editorial-visual" aria-label="Abstract luminous pipeline showing three chambers where the final amber chamber creates the latency bottleneck">
  <img src="/images/research/voice-evals/voice-pipeline-bottleneck.jpg" alt="Three sequential luminous chambers representing Language ID in cyan, fast STT in mint, and a wide amber LLM cleanup bottleneck" width="1600" height="900" loading="lazy" />
  <figcaption>The real physics of voice latency: acoustic recognition is often the narrow slice in the middle, while routing and cleanup dominate the clock.</figcaption>
</figure>

<figure class="voice-figure" aria-label="Staged batch latency breakdown for clip KN15 on Sarvam totaling 8860 milliseconds">
  <div class="vf-top">
    <span class="vf-kicker">Clip KN15 / Where the 8.86 seconds went</span>
    <span class="vf-meta">Sarvam Saaras v4 / Offline batch sequence</span>
  </div>
  <div class="vf-bar-wrap">
    <div class="vf-stack" role="img" aria-label="Stacked bar: Language ID 3273 ms (37%), STT 1058 ms (12%), Cleanup 4529 ms (51%)">
      <div class="vf-seg vf-lid" style="width:36.9%"><span>3.27s</span></div>
      <div class="vf-seg vf-stt" style="width:11.9%"><span>1.06s</span></div>
      <div class="vf-seg vf-cln" style="width:51.1%"><span>4.53s</span></div>
    </div>
    <div class="vf-legend">
      <div><span class="vf-dot vf-lid"></span><strong>Language ID</strong> · 3,273 ms (37%)</div>
      <div><span class="vf-dot vf-stt"></span><strong>STT</strong> · 1,058 ms (12%)</div>
      <div><span class="vf-dot vf-cln"></span><strong>LLM cleanup</strong> · 4,529 ms (51%)</div>
    </div>
  </div>
  <figcaption>Total offline batch time: <strong>8,860 ms</strong>. Speech recognition was 12% of the wait. This trace reflects offline processing order, not live phone silence, tool calls, or TTS playback.</figcaption>
</figure>

Swapping STT vendors cannot save `7.8` seconds spent inside language detection and LLM cleanup. First-principles fix: detect language once per call (or with fast local checks), and rip heavy LLM cleanup off the live speaking path.

Stamp every stage on every live turn (`p50`, `p95`, and timeout count), then test the four interruption numbers separately, following benchmarks like [Full-Duplex-Bench](https://arxiv.org/abs/2503.04721):

- **Interruption catch rate:** how often the agent stops when the caller cuts in.
- **Stop delay:** how long audio keeps playing after the caller starts correcting.
- **False cut-ins:** how often the agent talks over a brief thinking pause.
- **False yields:** how often a polite "mm-hmm" derails the agent.

Finally, listen to the generated audio blind. Have native speakers hear the reply without reading the text and write down the ticket number and status. Grouping digits as `48-29` instead of "four thousand eight hundred twenty-nine" beats any prompt tweak.

## 3. Read noisy accuracy next to uptime

Missing or failed API calls never show up in an error-rate average. Always publish `recorded / planned` right beside `WER / CER`, and state your Unicode cleanup rules (we use NFC) and whether characters mean code points or full Kannada grapheme clusters.

We put noisy English right beside noisy Kannada in the table below so you can see how badly English rankings mislead multilingual buyers:

| Model | English WER / CER | English recorded / planned | Kannada WER / CER | Kannada recorded / planned |
| --- | --- | --- | --- | --- |
| ElevenLabs Scribe v3 | 4.95 / 3.51 | 20 / 20 | 8.92 / 2.76 | 20 / 20 |
| Sarvam Saaras v4 | 7.41 / 4.64 | 20 / 20 | 12.40 / 3.87 | 20 / 20 |
| MAI-Transcribe 2.5 | 1.23 / 1.15 | 20 / 20 | 10.54 / 3.85 | 20 / 20 |
| Gemini Transcribe 1 (AI Studio) | 17.63 / 14.71 | 20 / 20 | 14.96 / 3.53 | 20 / 20 |
| Gemini Transcribe Live 1 (Streaming) | 18.43 / 14.78 | 20 / 20 | 14.62 / 3.54 | 20 / 20 |
| Gemini 3.5 Transcribe (OpenRouter) | 15.55 / 9.56 | 20 / 20 | 14.51 / 4.46 | 20 / 20 |
| Gemini 3.8 Flash (OpenRouter) | 18.27 / 15.22 | 20 / 20 | 36.12 / 34.94 | 18 / 20 |
| Nemotron 3.5 Transcribe | 15.31 / 10.52 | 20 / 20 | 31.84 / 12.36 (diagnostic only) | 20 / 20 |

Reading the two languages side by side exposes three gaps an English-only test hides. First, the leader changes: MAI-Transcribe 2.5 wins noisy English (`1.23%` WER), while ElevenLabs wins noisy Kannada (`8.92%` WER, `2.76%` CER). Second, English reliability does not guarantee language support: Nemotron 3.5 Transcribe scores `15.31%` WER on noisy English, yet NVIDIA's published language table does not list Kannada, so we keep its Kannada row as diagnostic context only. Third, model architecture matters far more outside English: general Gemini 3.8 Flash doubles its WER from English (`18.27%`) to Kannada (`36.12%`, `18/20`), while dedicated Gemini Transcribe 1 (`14.96%` WER, `3.53%` CER, `20/20`) cuts Kannada character error nearly 10x and actually posts lower CER on noisy Kannada than on noisy English (`14.71%`).

State whether your headline uses **corpus WER** (errors divided by all words, weighting long clips heavily), **macro WER** (equal weight per clip), or **clipped word accuracy** (flooring each clip at `0%` so one hallucination does not turn the average negative). They measure different things. Never assume accuracy equals `100 - macro WER`.

<div class="voice-crosslink">
  <div>
    <span class="vc-eyebrow">Full 8-model benchmark</span>
    <strong>Want every score, latency point, and transcript diff?</strong>
    <p>Open our interactive companion benchmark for the clickable Pareto chart, cost breakdown, and 14 clip-by-clip diffs across all eight models (including all four Gemini models).</p>
  </div>
  <a href="/insights/english-kannada-stt-benchmark/">Open the benchmark <span aria-hidden="true">→</span></a>
</div>

## 4. Price the solved call and lock the holdout

Price per minute of audio is a distraction. The real unit economic is **cost per solved call**: add STT, language routing, cleanup, LLM reasoning, tool calls, TTS, telephony, retries, and human handoffs across every attempted call, then divide by the calls that actually solved the caller's task. Charge shared steps once, and date your pricing sheet. (Our offline runs only report batch recognition and cleanup spend, not live end-to-end call cost.)

Now protect your measurement from your own team. Public sets like [Vistaar's 59 benchmarks across Indian languages](https://arxiv.org/abs/2305.15386) give useful breadth, but they do not carry your ticket formats, caller habits, or background traffic. Build a private, consented set from real tasks covering code-mixing, critical numbers, hesitation, and self-corrections.

Split it cleanly by speaker, template, and session into a **dev set** for debugging and a **locked holdout** for release decisions. As [work on adaptive holdout reuse](https://arxiv.org/abs/1506.02629) proves, picking winners repeatedly on the same test set destroys its signal.

Gate every release on paired side-by-side comparisons over the exact same holdout calls: solved-call rate, critical-field accuracy, uptime, interruption timing, `p95` latency, and cost per solved call. Group confidence intervals by independent call or speaker (five models on [`KN15`](/insights/english-kannada-stt-benchmark/clips/#noisy-KN15) is still one clip, not five callers). Ship only when the trace shows `4829` in memory and the tool request, a native listener hears it cleanly, and the clock stays inside budget.

<div class="truth-note">
  <strong>What this benchmark covers, and where it stops</strong>
  <ul>
    <li><strong>Scope:</strong> 100 clips and 680 planned slots across eight models on noisy audio (318/320 recorded) and six models on clean audio (360/360 recorded), totaling 678 evaluations (including all four Gemini models: Transcribe 1, Transcribe Live 1, 3.5 Transcribe, and 3.8 Flash).</li>
    <li><strong>Different sentences:</strong> clean and noisy splits hold different sentences. Noisy English uses synthetic Flite speech, while noisy Kannada uses real human recordings. Do not subtract clean from noisy to claim a noise penalty.</li>
    <li><strong>Synthetic clean Kannada:</strong> clips <code>KN11</code> to <code>KN30</code> use eSpeak speech not yet reviewed by a native speaker. Read them as diagnostics, not caller quality.</li>
    <li><strong>Offline only:</strong> these numbers measure batch transcription accuracy and request timing, not live microphone turn-taking, barge-ins, or full call resolution.</li>
  </ul>
</div>
