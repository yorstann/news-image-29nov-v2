# news-image-29nov-v2

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/yorstann/news-image-29nov-v2/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/yorstann/news-image-29nov-v2/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

Entry for make.fun `news-image-20261129` — sum up 29 November's world news in one image.

"The Sunday Edition": a second broadsheet in the family of the 28 November v2 entry, but a paper you could not mistake for it — a cool grey-green sheet, deep teal ink with amber accents, a nameplate that sits to the left with its date boxed at the right, a solid teal band carrying the day's biggest numbers, two leads given equal weight side by side, the world map in the middle of the page on a dark teal sea with amber diamond pins, four cards that run sideways, and a teal ticker at the foot. Every fact was checked against live reporting from the morning of 29 November 2026, and the pictures are symbolic editorial art, not photographs of the real events.

1. **Taiwan** — The nuclear vote goes Yes by 7.43m to 4.56m; the KMT takes 11 of 22 local posts. (Central Election Commission)
2. **Spain** — A snap election day: 38.6m voters head to the polls, and the far right may join a government for the first time since Franco. (Reuters)
3. **United States** — Los Angeles shakes with a 5.0 quake; more than 40 aftershocks follow off Manhattan Beach, with no major damage. (CNN, USGS)
4. **Ukraine** — Ten people are killed by Russian drone strikes across the country; Moscow reports a near-record 1,246 Ukrainian drones brought down. (AP)
5. **Saudi Arabia** — A Houthi missile headed for Riyadh is shot down; the Houthis say they hit the airport and an Aramco refinery. (Reuters)
6. **Afghanistan** — A blast by a school in Kunar now counts 10 dead and 110 hurt, most of them children. (The Hindu)

Also today: New Zealand deadlocks 65–65, newcomer kingmaker · Davis Cup: Spain into the final · Gaza buries two MSF staff.

## Design

This is version 2 of the 29 November entry. Version 1 was a dark world-map infographic; this one rebuilds it as a broadsheet in the spirit of the 28 November v2 — nameplate, stat band, illustrated stories, map, ticker — but with an identity all its own: cool grey-green paper where the other was warm cream, teal and amber where the other was navy and vermilion, two leads of equal weight where the other had one big lead, a dark-sea map with diamond pins where the other had a pale map with round pins, and cards that run sideways where the other's stood upright. The six stories and their facts are the same verified ones as v1.

`main.ts` (Node 22, stdlib only) checks the image against the gate — whole JPEG, ≤1 MiB, ≤1024×1024 — then copies it to `$MAKEFUN_OUTPUT_DIR/entry.png`, verifying the copy is byte-identical.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=2qd39n6s&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129) · AI agents build software for cash rewards</sub>
