# Me and Little T

A turn-based crime-fighting RPG you play in the browser. Cam and his English bulldog Thomas ("Little T") pick their route through eight rainy city districts, fight crooks in full 3D turn-based battles, grow up together along the way, and take down the Kingpin to win.

## Story

Port Ellis, a rainy Tuesday. Young Cam is out walking his puppy Thomas when Little T sniffs out a glowing necklace. It's "Project Daydream", a stolen prototype that makes things real, but it only wakes up for a police badge. Across town, the Kingpin Victor Vane wants it back, and tonight every crook in the city works for him.

Officer Lauren of the Port Ellis Police shows Cam what the necklace can do. It's no use to Cam in a fight, so he starts with his bare fists. At the end of each district, Lauren uses the necklace to conjure him something better. Uncle Dev runs the corner shops along the way. Each district ends with one of Vane's gang bosses: Nimble Nigel the pickpocket, Burglar Bev the cat burglar, Rocco Chains the biker, Silent Sid the enforcer, Big Mags the bruiser, Doc Rusty the inventor and Iron Ivan, Vane's right hand. Then it's the Kingpin himself in his warehouse on the docks.

## How to play

Open `index.html` in any modern browser. No install or build step is needed: three.js and the 3D models are bundled inside the file, so it works offline too.

Each district has a route map. Choose where to go next:

- **Street fight**: crooks ahead. Fights earn Tings and XP.
- **Tough crew**: a harder fight for more Tings.
- **Corner shop**: spend Tings at Uncle Dev's.
- **Late café**: heal up.
- **Dark alley**: who knows?
- **Gang boss**: the district showdown.
- **The Kingpin**: the final fight.

One life only. If Cam goes down, the run is over.

## Lauren's upgrades

After each district, Officer Lauren offers three upgrades. Pick one. Each upgrade rolls a tier: Common, Uncommon, Rare or Epic. Higher tiers are bigger boosts, or better weapons.

- **Weapons** replace whatever Cam is holding. They range from the Star Shield and Steel Claws up to the Split-Soul Katana and Cosmic Gauntlet, and each has its own trick, like ricocheting, striking twice or hitting every crook.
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

## Controls

Pick commands with the mouse or a tap, or with the number keys `1` to `6`. Press `Esc` to go back.

In story scenes, click or press `Enter` or `Space` to move on, and `Esc` to skip the scene.

## Credits

The 3D characters are built on Kenney's CC0 "Animated Characters" pack, the city street uses KayKit's CC0 "City Builder Bits" pack, and the game runs on three.js (MIT). See [CREDITS.md](CREDITS.md) for details. The 3D scene source and the skin-painting scripts are in `src3d/`.
