# Published
| Date | Type | Title | YouTube / Metricool | Notes |
|---|---|---|---|---|
| 2027-01-01 | long | Rome's Concrete Survived. This Harbor Sank. | youtu.be/41Dwvh_GhYc | ep01_long |
| 2027-01-01 | short | Why Did This Roman Harbor Sink? | metricool 497741573 | ep01_short |
| 2027-01-02 | short 2 (12:00) | How Did This Roman Fountain Run Without a Pump? | metricool 498910325 | ep03_short. Structure: follow the water backward. Lyre 6/8, D. Sunny town, aerials |
| 2027-01-02 | short 1 (16:00) | Why Roman Concrete Can Heal Its Own Cracks | metricool 498910340 | ep02_short. Structure: lab test, two blocks. Mallets + clock, E minor. Healing time said as "weeks" (press release: 2 weeks, paper: up to 30 days) |

## Notes for the next runs
- New Shorts can use lib/short_play.js (headline, captions, frame loop; give it BEATS) and lib/short_audio.py (ep01 voice processing, instruments, effects, mix). Write new scenes and new music each time.
- scenes.js already defines global names (LEAD, FX, C, Q, CUT, P, B...): reusing one stops the page with "already declared".
- Town scenes render at about 1 s a frame with two workers; lab scenes at about 0.4 s.
- 2 Jan: both Shorts were rendered again with PBR, normal maps, IK people, volumetric fog and bloom (see RUNBOOK) before they went out.
