# Ankardo

The home of [ankardo.com](https://ankardo.com), a free game site for kids, and of the workflow I use to keep making games for it.

*[日本語の README](README.md)*

As a child, I received a great deal of love and many dreams from grown-ups through games. I also want to give children many things through games. I develop games with the goal of bringing children love and dreams, and of being games that parents can feel comfortable letting their kids play on their own.

▶ [Play at ankardo.com](https://ankardo.com) (in a browser on a phone, tablet, or PC; the site and most of the games are in Japanese)

<p>
  <img src="site/public/screenshots/big-fish-journey/01.png" height="240" alt="Big Fish Journey">
  <img src="site/public/screenshots/become-big-fish/01.png" height="240" alt="Become a Big Fish">
  <img src="site/public/screenshots/chibi-dragon/01.png" height="240" alt="Little Dragon Climbs the Sky">
  <img src="site/public/screenshots/character-tactics/01.png" height="240" alt="Roland and the Knights of the Oath">
</p>

## Games

| Game | Description | Ages | Repository |
|---|---|---|---|
| [オオモノ釣りの旅](https://ankardo.com/games/big-fish-journey/) (Big Fish Journey) | A fishing adventure: travel rivers and seas, catch fish and land the big ones | 5–10 | [big-fish-journey](https://github.com/akabee0161/big-fish-journey) |
| [めざせ オオモノ](https://ankardo.com/games/become-big-fish/) (Become a Big Fish) | A 3D swimming game: eat, grow, hide from bigger fish, and turn into something legendary | 4–8 | [become-big-fish](https://github.com/akabee0161/become-big-fish) |
| [ちびドラゴンの そらのぼり](https://ankardo.com/games/chibi-dragon/) (Little Dragon Climbs the Sky) | A vertical shooter: grow by eating fruit, rescue flying friends, and climb into the sky | 5–8 | [chibi-dragon](https://github.com/akabee0161/chibi-dragon) |
| [ロランと 誓いの 騎士団](https://ankardo.com/games/character-tactics/) (Roland and the Knights of the Oath) | A real-time strategy game: lead Prince Roland and his friends through a story and storm the enemy base | 6–10 | [character-tactics](https://github.com/akabee0161/character-tactics) |
| [しょうぎ どうじょう](https://ankardo.com/games/shogi-vs-cpu/) (Shogi Dojo) | Shogi (Japanese chess) against the computer, with selectable difficulty | 8+ | [shogi-vs-cpu](https://github.com/akabee0161/shogi-vs-cpu) |
| [Dragon Shooter](https://ankardo.com/games/dragon-shooter/) | A shooter where you take down dragons | 8+ | [dragon-shooter](https://github.com/akabee0161/dragon-shooter) |
| [Sea Defence](https://ankardo.com/games/sea-defence/) | A tower defence game: swim as a swordfish and hatch sea-creature allies to protect the eggs from sharks | 5–8 | [sea-defence](https://github.com/akabee0161/sea-defence) |
| [Space Runner](https://ankardo.com/games/rungame-sample/) | An endless runner set in space | 5–8 | [rungame-sample](https://github.com/akabee0161/rungame-sample) |

### Educational games for toddlers and preschoolers

| Game | Description | Ages | Repository |
|---|---|---|---|
| [なまえタッチ](https://ankardo.com/games/name-touch/) (Name Touch) | Touch a picture to hear its name | 2+ | [name-touch](https://github.com/akabee0161/name-touch) |
| [どれかな？](https://ankardo.com/games/which-one-of-two/) (Which One?) | Pick the picture the voice asks for | 2+ | [which-one-of-two](https://github.com/akabee0161/which-one-of-two) |
| [どれかな？（4つ）](https://ankardo.com/games/which-one-of-four/) (Which One? – 4 choices) | Pick the picture the voice asks for, from more choices | 3+ | [which-one-of-four](https://github.com/akabee0161/which-one-of-four) |
| [なきごえあて](https://ankardo.com/games/animal-voice-quiz/) (Animal Sounds) | Listen to a sound and pick the animal that made it | 3+ | [animal-voice-quiz](https://github.com/akabee0161/animal-voice-quiz) |
| [なかまさがし](https://ankardo.com/games/nakama-match/) (Find the Same Kind) | Pick the picture that belongs to the same group as the example | 3+ | [nakama-match](https://github.com/akabee0161/nakama-match) |
| [もじとえ](https://ankardo.com/games/word-picture-match/) (Words and Pictures) | Match pictures with their names in hiragana | 4+ | [word-picture-match](https://github.com/akabee0161/word-picture-match) |
| [いないいないばあ](https://ankardo.com/games/peekaboo/) (Peekaboo) | Touch a half-hidden picture and it pops out | 2+ | [peekaboo](https://github.com/akabee0161/peekaboo) |
| [もじなぞり](https://ankardo.com/games/moji-trace/) (Letter Tracing) | Trace hiragana with a finger in the correct stroke order | 4+ | [moji-trace](https://github.com/akabee0161/moji-trace) |
| [うごくおえかき・ぬりえ](https://ankardo.com/games/draw-and-move/) (Moving Drawings and Coloring) | Draw or color a picture and watch it come to life | 2+ | [draw-and-move](https://github.com/akabee0161/draw-and-move) |

## How it's built

Each game lives in its own repository and is published independently at `ankardo.com/play/<repository-name>/`. Instead of starting from scratch every time, I turned whatever every game needs into tools and written procedures, so that new games can be made quickly and at a consistent quality. The steps are written up in [`new-game/SKILL.md`](.claude/skills/new-game/SKILL.md), a procedure that Claude Code follows (in Japanese).

```mermaid
flowchart LR
  A["Hosting setup"] --> B["Game development"] & C["Asset production"]
  B & C --> D["Preview playtest"] --> E["Production release"] --> F["Catalog listing"]
```

| Step | How | Where |
|---|---|---|
| Hosting setup | Create the game repository and set it up to be served at `ankardo.com/play/<repository-name>/`. Where there is a template, start by copying it | [`templates/`](templates) |
| Game development | I decide what to make and how it is designed, and Claude Code does most of the implementation | Each game repository |
| Asset production | The pixel art and illustration tools are copied into the game repository and adapted to that game. Reusable assets are copied from here into each game | [pixel-asset-forge](https://github.com/akabee0161/pixel-asset-forge), [illust-asset-forge](https://github.com/akabee0161/illust-asset-forge), [`shared-assets/`](shared-assets) |
| Preview playtest | Play the preview built by merging to `develop` (only signed-in users can open it) | [`preview.yml`](.claude/skills/new-game/preview.yml) |
| Production release | Merging to `main` releases it | `deploy.yml` in each game |
| Catalog listing | Register the title, description, and screenshots on the site | [`site/content/games/`](site/content/games) |

## Development

You need Node.js 22 or later. The site is a static export of a Next.js app, served by Cloudflare Workers.

```bash
cd site
npm install
npm run dev     # development server
npm test        # tests
npm run build   # static export (out/)
```

| Path | Contents |
|---|---|
| `site/` | The catalog site. Adding `site/content/games/<slug>.json` lists a game |
| `infra/` | Cloudflare zone, DNS, and SSL settings (Terraform) |
| `shared-assets/`, `illust-asset-forge/` | Assets shared by the educational games, and a copy of the tool that draws them |
| `templates/`, `scripts/` | The game template, and scripts that copy tools, assets, and the template into a game |

Merging to `main` makes GitHub Actions deploy only what changed. Changes to `infra/` need an approval first.

## Documentation (in Japanese)

- [`docs/development.md`](docs/development.md): repository structure, naming, URL layout, site and infrastructure development, deployment
- [`docs/shared-assets.md`](docs/shared-assets.md): what the shared assets are, how they are made, and how they are copied
- [`docs/superpowers/`](docs/superpowers): design docs and plans, kept as records of the time they were written

## License and credits

- Voices: VOICEVOX:ずんだもん (Zundamon)
- Sources and terms of the shared assets: [`shared-assets/chiiku/CREDITS.md`](shared-assets/chiiku/CREDITS.md) (in Japanese)
