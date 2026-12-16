# Me and Little T

[![Tests](https://github.com/CamTuck1994/Me-LittleT/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/CamTuck1994/Me-LittleT/actions/workflows/tests.yml?query=branch%3Amain)

A turn-based crime-fighting RPG you play in the browser. Cam and his English bulldog Thomas ("Little T") pick their route through eight rainy city districts, fight crooks in turn-based battles, grow up together along the way, and take down the Kingpin to win.

## Story

Port Ellis, a rainy Tuesday. Young Cam is out walking his puppy Thomas when Little T sniffs out a glowing necklace. It's "Project Daydream", a stolen prototype that makes things real, but it only wakes up for a police badge. Across town, the Kingpin Victor Vane wants it back, and tonight every crook in the city works for him.

Officer Lauren of the Port Ellis Police shows Cam what the necklace can do. It's no use to Cam in a fight, so he starts with his bare fists. At the end of each district, Lauren uses the necklace to conjure him something better. Uncle Dev runs the corner shops along the way. Each district ends with one of Vane's gang bosses: Nimble Nigel the pickpocket, Burglar Bev the cat burglar, Rocco Chains the biker, Silent Sid the enforcer, Big Mags the bruiser, Doc Rusty the inventor and Iron Ivan, Vane's right hand. Then it's the Kingpin himself in his warehouse on the docks.

## How to play

Open `index.html` in any modern browser. No install or build step is needed.

Each district has a route map. Choose where to go next:

- **Street fight**: crooks ahead. Fights earn Tings and XP.
- **Tough crew**: a harder fight for more Tings.
- **Corner shop**: spend Tings at Uncle Dev's.
- **Late café**: heal up.
- **Dark alley**: who knows?
- **Rival**: an optional, tougher fight. Each district has one, and beating them always drops a key item.
- **Gang boss**: the district showdown.
- **The Kingpin**: the final fight.

One life only. If Cam goes down, the run is over.

## On the way

Each of the eight districts has its own look, from the docks and the park to the market and the subway.

Between stops you'll sometimes run into a random encounter: a short scene with two choices, each with its own risk or reward. You can also find key items, which are unique finds with a lasting perk for the rest of the run. You get at most one of each, such as the Lucky tennis ball (Thomas sometimes bites twice), the Hi-vis jacket (more defence and health) or Lauren's spare radio (she softens up every district boss).

## Lauren's upgrades

After each district, Officer Lauren offers three upgrades. Pick one. Each upgrade rolls a tier: Common, Uncommon, Rare or Epic. Higher tiers are bigger boosts, or better weapons.

- **Weapons** replace whatever Cam is holding. There are lots to find, from the Star Shield and Steel Claws up to the Split-Soul Katana and Cosmic Gauntlet, and each has its own trick, like ricocheting, striking twice or hitting every crook.
- **Boosts** permanently raise attack, defence or health for both Cam and Thomas.

## Battle commands

**Cam**

| Command | What it does |
| --- | --- |
| Attack | Hit a crook with his current weapon (bare fists to start) |
| Items | Use something from the pack |
| Defend | Take half damage this round |

**Thomas**

| Command | What it does |
| --- | --- |
| Bite | Bite one crook |
| Bark | Crooks hit softer for 2 rounds |
| Guard | Take the hits meant for Cam |
| Powers | Special moves that unlock as Cam levels up |

## Thomas's powers

| Power | Unlocks | Effect |
| --- | --- | --- |
| Howl | Level 2 | Cam and Thomas hit 30% harder and take less damage for 3 rounds |
| Toxic Fart | Level 3 | Poisons every crook for 3 rounds |
| Zoomy Crash | Level 5 | Hits every crook hard |
| Beast Mode | Level 7 | Ultimate. Thomas bulks up and attacks on his own with huge stats for 3 rounds. Once per fight |

Powers need a few rounds to recharge after use.

## Deck-builder mode

Pick **Deck-builder mode** on the title screen to play a run where every action is a card. The map, shops, Lauren and the story are the same, but battles change:

- Each turn Cam and Thomas draw 5 cards from a shared deck and get 3 energy. Play cards in any order, then press **End turn**.
- Crooks show who they are about to hit and roughly how hard, so you can block or guard in time.
- Block soaks up damage and wears off at the start of your next turn.
- Strike cards use whatever weapon Lauren has given Cam, special effect included.
- When Thomas learns a power, it joins the deck as a card. If Thomas is knocked out, his cards can't be played until he is revived.
- Pack items are free to use, like potions.
- After every won fight, add one of three cards to the deck, or skip.

- Deck mode is harder than classic: crooks have more health and hit a little harder, there is no free heal after fights (cafés, items and relics still heal), and levelling up raises max health without a full heal.
- **Relics** last for the whole run. You start with Gran's Flask (a small heal after each fight). Elite and rival fights drop a relic, and each district showdown lets you pick one of three rare relics, such as the Energy Can (+1 energy every turn).

The starting deck is 4 Strike, 4 Defend, 2 Bite, 1 Guard and 1 Bark. Keys: `1` to `9` play a card, `E` ends the turn, `I` opens the pack.

## Controls

Pick commands with the mouse or a tap, or with the number keys `1` to `6`. Press `Esc` to go back.

In story scenes, click or press `Enter` or `Space` to move on, and `Esc` to skip the scene.

## Automated tests

Playwright tests in `tests/` run at desktop and phone sizes on every push to `main` and every pull request (`.github/workflows/tests.yml`). They cover loading, the story, the route map, battles, items, Thomas's powers, the shop, district bosses, winning and losing.

```
npm install
npx playwright install chromium
npm test
```

**Reading the results:** sign in to GitHub, click the Tests badge at the top of this page, then the newest run. The short report is on that page. **Open the report with pictures** shows every test step by step, with a picture of each step for desktop and phone, whether it passed or failed. It is kept for 30 days. To make one on your own computer, run `npm test`, then `npm run report`, and open `test-report.html`.

**Visual defects:** every step also checks that no text is cut off, overlapping or off the screen. If a run on `main` fails, each failed test is raised as an issue with its steps, what was expected and what happened. A test that already has an open issue is not raised twice.

**Adding a test:** write each step as `step(page, 'what you do and what should happen', ...)`. The words and picture appear in the report automatically.

`npm run watch` opens a window where you can run tests and see each step. The tests use fixed random numbers and fast animations, so a fight plays out the same way each time. They don't change the game file.

## Credits

All the art is original, drawn in the browser with hand-written vector code. The source is in `src2d/`, and `src2d/build.py` shows how it goes into `index.html`. An earlier 3D version is kept in `archive/index-3d.html` and `src3d/`. See [CREDITS.md](CREDITS.md) for details.
