# Me and Little T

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

## Stats and the character screen

Click Cam or Thomas, either on their cards at the side or on the characters themselves, to open their character screen. It shows their sprite, a breakdown of every stat, and their gear: Cam's weapon, armour, key items and pack, and Thomas's powers and the key items that are just for him. Use the tabs or the arrow keys to switch between them, and `Esc` to close.

| Stat | What it does |
| --- | --- |
| Attack | Damage dealt. Cam's includes his weapon |
| Defence | Damage blocked. Cam's includes his armour |
| Speed | Who acts first in a fight |
| Luck | Each point adds 1% critical hit chance, on top of a 5% base. Crit weapons add 16% more |
| Special | Each point makes weapon abilities hit 6% harder: ricochets, second strikes, sweeps, lightning, burns, Black Sparks and so on. It also raises the freeze chance and drain healing. For Thomas, it powers up Toxic Fart and Zoomy Crash |

Luck and Special grow as Cam levels up. Lauren can offer a Lucky streak (more luck) or a Necklace attunement (more special), and Uncle Dev sometimes stocks a four-leaf clover or a comic book.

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

## Controls

Pick commands with the mouse or a tap, or with the number keys `1` to `6`. Press `Esc` to go back.

In story scenes, click or press `Enter` or `Space` to move on, and `Esc` to skip the scene.

## Credits

All the art is original, drawn in the browser with hand-written vector code. The source is in `src2d/`, and `src2d/build.py` shows how it goes into `index.html`. `src2d/stats.js` holds the Luck, Special and character screen code, and `src2d/build_stats.py` patches it into `index.html`. An earlier 3D version is kept in `archive/index-3d.html` and `src3d/`. See [CREDITS.md](CREDITS.md) for details.
