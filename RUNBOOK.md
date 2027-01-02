# Before Steel: how one day is made

Channel: English videos on ancient engineering. Look: own WebGL2 3D scenes, navy #0B1A33 / sand #F2B84B / white, Anton headlines, Kokoro "am_michael" voice, original music made in Python. Nothing is taken from other people's films, photos or music.

## Fixed in every video (Metin's request, 1 Jan 2027)
- Same voice: Kokoro am_michael, same voice processing as ep01 (audio.py).
- Same picture quality and look as ep01: 3D engine, lighting, water, materials, colours, Anton headlines, caption style, full resolution. Put ep01 stills next to the new ones and compare; weaker than ep01 = fix it.
- Different every time: topic, script, scenes, opening. Never post the same video, a re-cut of an old one, or the same topic again. Check LOG.md and the channel's Metricool posts before starting. Do not reuse ep01 shots except as general helpers (sea, ship, figure). A companion Short tells one fact with its own opening and framing, not a cut of the long video.

## Rendering techniques in every video (Metin's request, 2 Jan 2027)
Every episode, Short or long, uses all seven. They are in the engine; demo/short.js shows them together.
1. **3D models**: real geometry for each object in the topic (add_/surf/join/terrain), not boxes alone.
2. **PBR**: materials by number in put(): 4 stone, 13 concrete, 2 wood, 6 cloth, 9 plaster, 12 water/glass, 14 metal (bronze, lead, gold; give the metal's colour), 15 skin, 5 glowing. Metal is always 14.
3. **Procedural texture** and 4. **normal map**: automatic for every material above (stone, wood grain, woven cloth layers made in code at start-up).
5. **Inverse kinematics**: load lib/rig.js after scenes.js. fig(p,ry,{hands:[L,R],feet:[L,R],lean,walk}) takes world points for the hands; elbows and knees are solved (ik2). People hold the tool, rope or jar they work with: no idle arms. Keep the hand target within about .55*s of the shoulder.
6. **Volumetric fog**: env field vol (day .045, dark .14 by default; .3 to .5 for light shafts indoors; above .5 washes the picture out).
7. **Bloom**: env field bloom (.55 by default, up to .9 with fire, lamps, bright water).
Speed: set window.RS=1.2 in index.html for Shorts, 1 for long videos (no more than about 1.5 s a frame). Start long renders early.

## Output
- Two videos every day, Shorts included: on long-video days 1 long + 1 Short; on all other days 2 Shorts on different topics (different structure, scenes and music too).
- Short: 1080x1920, 30 fps, 25 to 45 s. Hook in the first second, headline on top, 2-3 word captions, last line leads back into the first line (loop).
- Long video, only on days with one in CALENDAR.md: 1920x1080, 30 fps, 4 to 7 min.

## Steps
1. `bash lib/setup.sh` (voice model). Read CALENDAR.md, LOG.md. Never repeat a published topic.
2. Research: at least two independent, reliable sources for every number, date and claim. Say "may" where experts disagree. Write the sources down.
3. Script: short plain sentences. Each episode needs its own structure (mystery, race, experiment, myth check, a day on the site, "what if it failed"...). Do not reuse the "four suspects" form or any structure of the last five in LOG.md.
4. `epNN_x/script.json` and `ph.txt` (Kokoro phonemes; A=eɪ I=aɪ W=aʊ O=oʊ Y=ɔɪ ʤ ʧ ɾ, stress ˈ ˌ before the stressed vowel; one token per word, same word count as the text). lib/lexicon.json has checked words; write the rest in the same style. Then `python3 lib/vo.py epNN_x 1.03`.
5. Scenes: NEW geometry and camera for the topic. Examples: ep01_long/scenes.js (helpers, world building, shots), ep02_short and ep03_short (new scenes, rig, lib/short_play.js for headline and captions, lib/short_audio.py for sound). Engine: lib/engine.js (wide), lib/engine_v.js (tall).
6. `PAGE=ep/index.html node lib/still.mjs ep/st`, tile the stills, LOOK at them: subject visible, text readable and not overlapping, nothing floating or broken. Fix before rendering.
7. Two render workers: `PAGE=.. node lib/render.mjs ep/sc 0 & PAGE=.. node lib/render.mjs ep/sc 1 & wait` (about 0.4 s a frame each). Sound: adapt ep01_short/audio.py or ep01_long/audio.py to ep/tl.json (new chord order and tempo). `bash lib/join.sh ep out.mp4` (long video: add 2300 as the third argument, file must stay under 95 MB).
8. Long video: a 1280x720 JPG thumbnail, one object, two to three words, readable at 160 px wide.

## Gate: do not publish if any is true
- a claim has fewer than two sources, or stills were not looked at
- decode errors, black gaps, loudness off -14 LUFS by more than 1, wrong size or length
- the episode looks or reads like one of the last five
Nothing good enough today? Publish nothing, log it, and say so. A missed day costs less than a bad video.

## Publish
Commit the episode's source (not the video) to the `studio` branch. Put the finished files on a fresh orphan branch `media` (force-push that branch only, it always holds just today's files). Metricool copies them from raw.githubusercontent.com.
- Short 1: 16:00 America/New_York. Short 2: 12:00 America/New_York. Long: Tue and Fri 14:00, Sun 10:00 America/New_York.
- Title: under 70 characters before the hashtags, curious but true. Long: one hashtag at the end. Short: `#shorts` plus two topic hashtags.
- Description: two-line hook, chapters for long videos (first 0:00, each at least 10 s), a question for the comments, sources, the line "3D visuals are artistic reconstructions. Narration uses a synthetic voice.", then 3-4 hashtags.
- privacy public, category EDUCATION, madeForKids false, isAiGeneratedContent true.
Then add a row to LOG.md and push.

## Every Sunday
Read the last 7 days of YouTube numbers in Metricool. Write in LOG.md what worked (topic, hook, length, hour), and move calendar topics or hours accordingly.
