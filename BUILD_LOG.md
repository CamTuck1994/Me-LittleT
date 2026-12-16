# Build log

A dated history of how *Me and Little T* was built. The game was designed by Cam Tuck and built with Claude (Claude Code) as an AI-assisted development project: Cam set the direction, reviewed each version and made the calls on what to keep, change or throw away, and Claude wrote the code and art.

Dates come from the commit history on `main` and from the pull requests. Times are UTC.

## The idea

A rogue-like, turn-based crime-fighting RPG starring Cam (6ft1, half Filipino and half Canadian, a short full beard, glasses and black mid-length hair pushed back) and his English bulldog Thomas, "Little T" (black coat with lighter brown tones).

## Timeline

### 11 December 2026: first playable game
- **First version** (`95338b5`). A browser game in a single `index.html`, with a README.
- **City crime setting** (`07234a9`). Moved to the rainy city of Port Ellis, with painted art.
- **JRPG-style battles** (`19eb525`). Turn-based battles, plus route maps to choose a path through each district.
- **Look and feel** (`f8bdb76`, `0c910bb`). Party on the left, bigger and more detailed sprites, brighter scenes and more animation.
- **Cam's beard** (`6a09984`, `8c9b338`). A visible beard that grows as Cam ages, and attack animations that match the weapon.
- **Story and dialogue** (`ea3b056`). Officer Lauren, Project Daydream, the Kingpin Victor Vane and his gang bosses.
- **Animation** (`d0d0065`, `da2857f`). Walk cycles, hit recoil, smoother attacks and characters rebuilt on a skeletal rig.
- **Progression** (`d9c76af`). Cam starts with bare fists, Lauren offers tiered upgrades (Common to Epic), and Thomas gets his own powers.

### 12 December 2026: the 3D version
- **Full 3D battles** (`c025878`). Battles moved to three.js, with credited CC0 assets and the 3D source in `src3d/`.
- **Hats** (`e6276e6`, `bc62133`). Character hats cleaned up, then rebuilt as rounded hats.

### 13 December 2026: from 3D to clean 2D
- **Visual pass** (`2448a2f`, `6bc76a3`, `6175006`). A visual improvement pass and corrected credits for the KayKit city pack.
- **New hero models** (`b7debda`). Hand-built 3D models of Cam and Thomas.
- **Decision: drop 3D.** The 3D models still looked cheap and amateur, so the game pivoted to a flat 2D sprite style in the spirit of classic SNES-era RPGs.
- **2D rebuild** (`83c2187`). Clean outlined vector sprites, redesigned weapons with glow effects on the magic ones, new illustrated backgrounds, and the 3D engine removed. The 3D build is kept in `archive/`.
- **Gameplay expansion** (`bbe2b3c`). Eight districts plus a warehouse finale against the Kingpin, 15 random encounters with branching choices, and 11 unique key items.
- **Content expansion** (`a125d8b`). Eight rival district bosses, 9 new crooks, 9 new weapons (with fire and freeze effects), 5 new items, 6 upgrades and 7 more key items.

### 13 to 14 December 2026: stats and visible gear
- **[PR #1](https://github.com/CamTuck1994/Me-LittleT/pull/1): Luck and Special stats and a character screen.** Luck raises the crit chance and Special powers up weapon abilities and Thomas's moves. A new character screen shows each hero's sprite, a stat breakdown and their equipment. *Open, in review.*
- **[PR #2](https://github.com/CamTuck1994/Me-LittleT/pull/2): equipped gear shows on the characters.** Armour and wearable key items now appear on Cam and Thomas in battle, in portraits and on the character screen. *Open, in review.*

### 14 December 2026: this log
- **Build log added.** This file, kept up to date as new work lands.

## Keeping this log up to date

Add an entry for every pull request or notable change, under its date, with a one-line summary and a link. When a pull request merges, change its status here.
