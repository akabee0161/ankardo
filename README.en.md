# Ankardo

[日本語](README.md)

This is the main repository of [ankardo.com](https://ankardo.com), a game site for children. It holds the site itself (the game catalog), the Cloudflare configuration, and assets shared by several games.

Each game is developed in its own repository and published at `ankardo.com/play/<repository-name>/`. The site and most of the games are in Japanese.

## Games

| Game | Description | Ages | Repository |
|---|---|---|---|
| [オオモノ釣りの旅](https://ankardo.com/games/big-fish-journey/) (Big Fish Journey) | A fishing adventure: travel rivers and seas, catch 91 kinds of fish and land the big ones | 5–8 | [big-fish-journey](https://github.com/akabee0161/big-fish-journey) |
| [めざせ オオモノ](https://ankardo.com/games/become-big-fish/) (Become a Big Fish) | A 3D swimming game: eat, grow, hide from bigger fish, and turn into something legendary | 4–8 | [become-big-fish](https://github.com/akabee0161/become-big-fish) |
| [ちびドラゴンの そらのぼり](https://ankardo.com/games/chibi-dragon/) (Little Dragon Climbs the Sky) | A vertical shooter: grow by eating fruit, rescue flying friends, and climb through five stages | 5–8 | [chibi-dragon](https://github.com/akabee0161/chibi-dragon) |
| [ロランと 誓いの 騎士団](https://ankardo.com/games/character-tactics/) (Roland and the Knights of the Oath) | A real-time strategy game: lead Prince Roland and his friends through a story and storm the enemy base | 6–10 | [character-tactics](https://github.com/akabee0161/character-tactics) |
| [しょうぎ どうじょう](https://ankardo.com/games/shogi-vs-cpu/) (Shogi Dojo) | Shogi (Japanese chess) against the computer, with three difficulty levels | 8+ | [shogi-vs-cpu](https://github.com/akabee0161/shogi-vs-cpu) |
| [Dragon Shooter](https://ankardo.com/games/dragon-shooter/) | A shooter where you take down dragons across five stages, each ending with a boss | 8+ | [dragon-shooter](https://github.com/akabee0161/dragon-shooter) |
| [Sea Defence](https://ankardo.com/games/sea-defence/) | A tower defence game: place octopuses and coral to protect the eggs from sharks | 5–8 | [sea-defence](https://github.com/akabee0161/sea-defence) |
| [Space Runner](https://ankardo.com/games/rungame-sample/) | An endless runner set in space | 5–8 | [rungame-sample](https://github.com/akabee0161/rungame-sample) |

### Educational games for toddlers and preschoolers

| Game | Description | Ages | Repository |
|---|---|---|---|
| [なまえタッチ](https://ankardo.com/games/name-touch/) (Name Touch) | Touch a picture to hear its name | 2+ | [name-touch](https://github.com/akabee0161/name-touch) |
| [どれかな？](https://ankardo.com/games/which-one-of-two/) (Which One?) | Pick the picture the voice asks for, out of two | 2+ | [which-one-of-two](https://github.com/akabee0161/which-one-of-two) |
| [どれかな？（4つ）](https://ankardo.com/games/which-one-of-four/) (Which One? – 4 choices) | Pick the picture the voice asks for, out of four | 3+ | [which-one-of-four](https://github.com/akabee0161/which-one-of-four) |
| [なきごえあて](https://ankardo.com/games/animal-voice-quiz/) (Animal Sounds) | Listen to a sound and pick the animal that made it | 3+ | [animal-voice-quiz](https://github.com/akabee0161/animal-voice-quiz) |
| [なかまさがし](https://ankardo.com/games/nakama-match/) (Find the Same Kind) | Pick the picture that belongs to the same group as the example | 3+ | [nakama-match](https://github.com/akabee0161/nakama-match) |
| [もじとえ](https://ankardo.com/games/word-picture-match/) (Words and Pictures) | Match pictures with their names in hiragana | 4+ | [word-picture-match](https://github.com/akabee0161/word-picture-match) |
| [いないいないばあ](https://ankardo.com/games/peekaboo/) (Peekaboo) | Touch a half-hidden picture and it pops out | 2+ | [peekaboo](https://github.com/akabee0161/peekaboo) |
| [もじなぞり](https://ankardo.com/games/moji-trace/) (Letter Tracing) | Trace hiragana with a finger in the correct stroke order | 4+ | [moji-trace](https://github.com/akabee0161/moji-trace) |
| [うごくおえかき・ぬりえ](https://ankardo.com/games/draw-and-move/) (Moving Drawings and Coloring) | Draw or color a picture and watch it come to life | 2+ | [draw-and-move](https://github.com/akabee0161/draw-and-move) |

## Tools for making the games

| Repository | Description |
|---|---|
| [pixel-asset-forge](https://github.com/akabee0161/pixel-asset-forge) | Generates pixel art from text grids (one character = one pixel) |
| [illust-asset-forge](https://github.com/akabee0161/illust-asset-forge) | Generates character and object illustrations with an image generation model |
| [mml-fm-audio](https://github.com/akabee0161/mml-fm-audio) | A browser FM synthesizer and MML music playback library |

Technical documentation (repository structure, development, deployment) is available in Japanese in [README.md](README.md).
