# Sunday League Draft
![Status: alpha](https://img.shields.io/badge/status-alpha-185a3d)

Balance today's teams without always pairing the same people. [Open the match board](https://bhav1212.github.io/sunday-league-draft/).

![A real draft of ten invented players](docs/demo.png)
## Problem and features
Captains often repeat last week's lineups. Enter 4–20 nicknames, self-assigned skill ratings and keeper availability. An exhaustive partition search keeps team sizes and keeper counts within one, trading off mean skill gap against previous teammate pairings. Preview freely; only recording a match changes history. Download the team sheet or transfer local history as JSON.
## Quickstart
Use the live tool or `npm ci && npm run dev` with Node 22.18+. Paste one `nickname;skill;field` or `nickname;skill;keeper` per line. Draft teams, then record the match only after it happens.
## Configuration and limits
Choose skill-first, balanced or novelty-first weighting. One recorded match per date. Ratings are supplied by the group, not inferred from demographics or a model of performance. Local storage is not encrypted. Sharing a team sheet is deliberate; no roster is uploaded.
## Architecture
```mermaid
flowchart LR
  Roster --> Partitions --> Ranking --> Pitch
  History --> Ranking
  Pitch --> Sheet
```
## Roadmap
Multiple matches per day and optional positional groups.
## Contributing and license
[Contributing](CONTRIBUTING.md) · [MIT](LICENSE).
