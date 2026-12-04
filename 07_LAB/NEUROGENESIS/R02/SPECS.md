# NEUROGENESIS — R02 / النخبة الست: محكمة القواعد
Research only. No production list, runtime or art approval. Six bounded seeded models, three experimental parameter steps (not final difficulty levels). All rules below are design proposals.

| ID | Game | Player loop | Scoring proposal | Main risk |
|---|---|---|---|---|
| NG03 | متحف الذاكرة | Study a small arrangement, conceal, reveal one substituted object; select changed position. Later separate recall mode. | Correct location / trials, latency separately | Guessing by conspicuous replacement or trivial visual difference. Balance artwork similarity. |
| NG07 | الخريطة المقلوبة | Memorize distinct object positions, learn a rotation/reflection cue, place each object in transformed coordinates. | Correct identity-location pairs / total, full-round success | Ambiguous transform; use explicit center/orientation and avoid symmetric arrangements in advanced hidden-cue modes. |
| NG21 | سرب الفراشات | Mark targets, make all tokens visually identical, animate exchanges, select target set. | Correct selections out of fixed target count; false selections separate | Adjacent swap grid may be predictable; continuous motion/occlusion and speed fairness need visual testing. |
| NG22 | مختبر السببية | Observe baseline; intervene on two inputs, observe output, select actual rule among visible hypotheses. | Correct uniquely justified rule; interventions used, no reward for unsupported guess | Boolean logic may feel like a quiz; apparatus must make interventions meaningful. |
| NG23 | ثمن المعلومة | Hidden state; buy read-only clues with known costs, narrow possibilities, identify state. | Correct uniquely justified state and cost saved; compare strategy efficiency | Overlap with NG22; distinguish reading information from changing system. |
| NG25 | محطة الأولويات | Schedule tasks with duration, deadline, release time, value on one resource; choose tasks or wait. | Earned value vs exact optimum under same announced information; no bonus for clairvoyance | Transparent release schedule may resemble a puzzle; dynamic event mode needs separate fair baseline. |

## Model boundaries
- Model returns private oracle data (hidden state, correct answer) for research tests. Production renderer must receive only phase-appropriate observation, not expose answers via DOM or visual attributes. Local code is not a security boundary.
- Museum substitution only, not full scene recall. Map 90/180/270 degree rotation and reflection, three experimental parameter levels; distinct identity labels, no hidden transformation yet.
- Swarm uses adjacent grid swaps, not continuous trajectories. Need non-overlap, no teleport, fair motion timing, interruption handling and selection exactly K. Logical tests do not establish visual tracking quality.
- Causality deterministic Boolean candidate rules, no observational correlation or clinical effect claim. R02 uses 4 rules at level1, 5 later. Two/three fixed interventions establish identifiability; free player intervention selection and budget validation still needed.
- Information parity clues, costs and exact minimax worst-case cost over partitions. Need reject repeated purchases, overspend, unjustified guesses in future state machine.
- Priorities exhaustive single-resource schedule search with known release times, no preemption. Dynamic surprises, second resource, adaptive deadlines require later research. No performance comparison across incompatible modes.
- No UI, physical device, human play, art, timer, scoring persistence, host adapter or production imports. Model input levels 1–3 only in research tests. No claims of cognitive efficacy.

## Protocol
Each game: first untimed teaching round, 2 short blocks with different seeds, no forced streaks. Measure time to learn, errors, accuracy, replay intent and observed voluntary replay. 12–20 consenting participants exploratory pilot, not clinical trial. Compare NG22 vs NG23 and NG01 vs NG21 when prototypes exist. Use R01 30/25/20/15/10 weights only after actual play. A single participant or partial rating cannot close the court.

## Next
Build isolated playable interfaces after this logical gate. Preserve original art requirement and use draft placeholders only during internal research; final organic drawn assets later. Review gameplay and collect evidence before final roster or workshop distribution.