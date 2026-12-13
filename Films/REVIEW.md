# Capital Atlas film review

[EP00 · From Punch Cards to AI](ai/REVIEW.md) has its own production review. The checks below cover episodes 01–04.

Three English films introduce separate features through one question each. The Polish walkthrough stands on its own. I left out an earlier 2007 ranking comparison to make room for the question about China and the US. The films use original music and on-screen copy. There is no voiceover.

## Readability

- At 14.4 seconds the company headers were clipped during the camera move. I tightened the range of the pan, restored the full names and checked both languages again.
- The sales charts now progress more evenly and hold the final observation. A longer edit could pause at one intermediate year.
- The Polish walkthrough retains English labels from the app in a few places, including Warsaw. The Polish editorial text uses Warszawa.
- The detailed company panels are the hardest shots to read on phones. The larger caption carries the point. In a portrait cut I would fill the frame with a single selected row.
- HyperFrames reported zero errors for each project. I kept its top and right edge warnings for the full-frame globe artwork. I reviewed desktop frames, phone sheets and sampled frames from all four encoded files.

## Checks

The China–US record, rank and cutoff were checked against the local 2025 pairs. I recalculated the 15 industry observations, checked city and company ranks, counted linked headquarters and verified the sales endpoints against the Atlas snapshot. See [the production notes](SPEC.md) for definitions and external sources.

All four MP4s decoded through the last frame. Video is H.264 at 1920 × 1080 and 30 fps. Stereo AAC is 48 kHz. No black intervals were reported. The whole-frame freeze detector flagged quiet holds on the ink landscape and end titles. I checked the active grain region at nine seconds and confirmed frame-to-frame movement there. Sound was measured without a listening pass.

| Film | Frames | Duration | Integrated loudness | True peak |
| --- | ---: | ---: | ---: | ---: |
| 01 | 720 | 24 s | −17.0 LUFS | −4.4 dBTP |
| 02 | 660 | 22 s | −17.0 LUFS | −4.1 dBTP |
| 03 | 720 | 24 s | −16.8 LUFS | −2.2 dBTP |
| 04 | 660 | 22 s | −17.1 LUFS | −3.1 dBTP |

Run `sh scripts/films/verify.sh` from the Atlas root for decode logs and contact sheets in the review folder.
