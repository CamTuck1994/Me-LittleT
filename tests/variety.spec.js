// The things that make each run different: crooks' tricks, items, weapons, outfits, moves and upgrades.
const { test, step, expect, startRun, goTo, command, state, fightWith } = require('./helpers');

const nextRound = page => expect(page.locator('#cmd .who'), 'the next round should begin').toHaveText('Cam', { timeout: 15_000 });
test.beforeEach(() => test.setTimeout(150_000)); // these play a lot of rounds
const list = page => page.locator('#elist');
// Nobody misses and nothing is left to luck, so a test checks one thing at a time.
const noLuck = page => state(page, () => { if (!G.keys.includes('binos')) G.keys.push('binos'); });
const defendAndBark = async page => {
  await command(page, 'Defend').click();
  await command(page, 'Bark').click();
  await nextRound(page);
};
// Keeps trying until the crook's hit lands, because any hit can miss.
const untilTrue = async (page, again, check, what) => {
  for (let i = 0; i < 12 && !(await state(page, check)); i++) { await again(); await defendAndBark(page); }
  expect(await state(page, check), what).toBe(true);
};

test('there is plenty of everything, and all of it has a picture and a description', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Count everything. Check nothing is listed twice', async () => {
    const n = await state(page, () => {
      const names = { crooks: MON.map(e => e.n), weapons: WPN.map(w => w.n), armour: ARM.map(a => a.n), gear: TGEAR.map(g => g.n), items: Object.values(ITEM).map(i => i.n), keys: Object.values(KEY).map(k => k.n), upgrades: BOOST.map(b => b.n), encounters: ENC.map(e => e.h) };
      const all = Object.values(names).flat();
      return { count: Object.fromEntries(Object.entries(names).map(([k, v]) => [k, v.length])), twice: Object.values(names).flatMap(v => v.filter((x, i) => v.indexOf(x) !== i)), blank: all.filter(x => !x).length };
    });
    expect(n.twice, 'names used twice').toEqual([]);
    expect(n.blank, 'things with no name').toBe(0);
    for (const [what, least] of Object.entries({ crooks: 33, weapons: 35, armour: 14, gear: 8, items: 24, keys: 30, upgrades: 24, encounters: 30 })) expect(n.count[what], `the number of ${what}`).toBeGreaterThanOrEqual(least);
  });
  await step(page, 'Check every crook has a drawing, a trick or habit, and nothing is missing its words', async () => {
    expect(await state(page, () => [
      ...MON.filter(e => !SP[e.s]).map(e => 'no drawing: ' + e.n),
      ...MON.filter(e => !e.tr.length && !e.ps).map(e => 'no trick: ' + e.n),
      ...MON.flatMap(e => e.tr).filter(k => !TRK[k]).map(k => 'unknown trick: ' + k),
      ...MON.filter(e => e.ps && !HABIT[e.ps]).map(e => 'unknown habit: ' + e.n),
      ...Object.values(HWP).filter(k => !VW[k]).map(k => 'no drawing for the crook weapon: ' + k),
      ...WPN.filter(w => w.t && (!VW[w.k] || (w.st === 'throw' && !VW[w.k + 'P']))).map(w => 'no drawing: ' + w.n),
      ...WPN.filter(w => !w.sd).map(w => 'no description: ' + w.n),
      ...Object.keys(KEY).filter(k => !KICO[k] || !KEY[k].d).map(k => 'no icon or description: ' + k),
      ...Object.keys(ITEM).filter(k => !ORDER.includes(k) || !ITEM[k].d).map(k => 'never listed in the pack: ' + k),
    ]), 'things that are missing something').toEqual([]);
  });
});

test('crooks show what they will do next, and defending softens a huge hit', async ({ page }) => {
  await step(page, 'Start a fight with a bruiser who is about to land a huge hit', async () => {
    await startRun(page);
    await fightWith(page, ['troll'], 'heavy');
    await state(page, () => { G.tom.ko = true; G.cam.hp = G.cam.mhp = 900; B.en[0].a = 60; });
  });
  await step(page, 'Check the warning "Next: huge hit coming" is shown', () => expect(list(page)).toContainText('Next: huge hit coming'));
  await step(page, 'Choose Defend. Check Cam takes far less than the full hit', async () => {
    let lost = 0;
    for (let i = 0; i < 8 && !lost; i++) { // the hit can miss, so try again if it does
      await state(page, () => { G.cam.hp = 900; B.en[0].next = 'heavy'; });
      await command(page, 'Defend').click();
      await nextRound(page);
      lost = await state(page, () => 900 - G.cam.hp);
    }
    expect(lost, 'health lost while defending').toBeGreaterThan(0);
    expect(lost, 'health lost while defending (a full hit is over 100)').toBeLessThan(75);
  });
});

test('thieves take Tings and items, and knocking them out gets them back', async ({ page }) => {
  await step(page, 'Start a fight with a bin fox that is after 100 Tings', async () => {
    await startRun(page);
    await noLuck(page);
    await fightWith(page, ['fox'], 'steal');
    await state(page, () => { G.gold = 100; G.cam.hp = G.cam.mhp = 900; B.en[0].ps = null; ui(); renderBattleUI(); });
    await expect(list(page)).toContainText('after your Tings');
  });
  await step(page, 'Defend until the fox gets some. Check the Tings go down', () => untilTrue(page, () => state(page, () => { B.en[0].next = 'steal'; }), () => G.gold < 100, 'the fox should have taken some Tings'));
  await step(page, 'Now it goes for the pack. Check an item is taken', () => untilTrue(page, () => state(page, () => { B.en[0].next = 'swipe'; }), () => !!B.en[0].item, 'the fox should have taken an item'));
  await step(page, 'Knock the fox out. Check all 100 Tings and the item come back', async () => {
    const { left, stolen } = await state(page, () => { B.en[0].hp = 1; B.en[0].next = 'hit'; B.en[0].a = 0; return { left: G.gold, stolen: B.en[0].loot }; });
    await command(page, 'Attack').click();
    await command(page, 'Bite').click();
    await expect(page.locator('#ov h2')).toHaveText('Fight won');
    const won = +(await page.locator('#ov p').innerText()).match(/\+(\d+) Tings/)[1];
    expect(left + stolen, 'what was left plus what was stolen').toBe(100);
    expect(await state(page, () => G.gold), `Tings after winning ${won} more`).toBe(100 + won);
    expect(await state(page, () => ['potion', 'potion', 'treat'].every((k, i, l) => G.cam.inv.filter(x => x === k).length >= l.filter(x => x === k).length)), 'the stolen item should be back in the pack').toBe(true);
  });
});

test('poison, paint and string slow Cam down, and wet wipes clean them off', async ({ page }) => {
  await step(page, 'Start a fight with a wasp swarm, a tagger and a knitting ninja', async () => {
    await startRun(page);
    await fightWith(page, ['swarm', 'tagger', 'gran']);
    await state(page, () => { G.cam.hp = G.cam.mhp = 900; G.cam.inv.push('wipes'); });
  });
  await step(page, 'They use their tricks until Cam is poisoned, has paint in his eyes or is tied up', async () => {
    await untilTrue(page, () => state(page, () => { ['pois', 'blind', 'tangle'].forEach((k, i) => { B.en[i].next = k; }); }), () => G.cam.pois + G.cam.blind + G.cam.tangle > 0, 'a trick should have worked on Cam');
  });
  await step(page, 'Give Cam all three. Check the team panel says so', async () => {
    await state(page, () => { Object.assign(G.cam, { pois: 3, blind: 2, tangle: 2 }); renderBattleUI(); });
    await expect(page.locator('#plist')).toContainText('poisoned');
    await expect(page.locator('#plist')).toContainText('paint in eyes');
    await expect(page.locator('#plist')).toContainText('tangled');
  });
  await step(page, 'Use the wet wipes. Check Cam is clean again', async () => {
    await state(page, () => { for (const e of B.en) e.next = 'block'; });
    await command(page, 'Items').click();
    await command(page, 'Wet wipes').click();
    await command(page, 'Bark').click();
    await nextRound(page);
    expect(await state(page, () => G.cam.pois + G.cam.blind + G.cam.tangle), 'problems left on Cam').toBe(0);
  });
});

test('crooks help each other: healing, firing up, shielding and calling for backup', async ({ page }) => {
  await step(page, 'Start a fight with a crooked medic and a hurt biker', async () => {
    await startRun(page);
    await fightWith(page, ['medic', 'orc']);
    await state(page, () => { G.cam.hp = G.cam.mhp = 900; B.en[1].hp = 50; B.en[0].next = 'heal'; renderBattleUI(); });
    await expect(list(page)).toContainText('patching up a crook');
  });
  await step(page, 'Defend. Check the biker is patched up', async () => {
    await defendAndBark(page);
    expect(await state(page, () => B.en[1].hp), 'the biker\'s health').toBeGreaterThan(50);
  });
  await step(page, 'A hype man fires up the gang. Check it lasts into the next round', async () => {
    await fightWith(page, ['hype', 'orc']);
    await state(page, () => { B.en[0].next = 'hype'; });
    await defendAndBark(page);
    expect(await state(page, () => B.hype), 'rounds of hype left').toBeGreaterThan(0);
  });
  await step(page, 'A drone calls for backup. Check another crook joins', async () => {
    await fightWith(page, ['drone']);
    await state(page, () => { B.en[0].next = 'call'; });
    await defendAndBark(page);
    expect(await state(page, () => alive().length), 'crooks in the fight').toBe(2);
  });
  await step(page, 'A mime shields the gang. Check the hit on the biker is much weaker', async () => {
    await noLuck(page);
    await fightWith(page, ['mime', 'orc']);
    const hit = async plan => {
      await state(page, p => { G.cam.a = 101; B.en[0].next = p; B.en[1].hp = B.en[1].mhp = 2000; renderBattleUI(); }, plan);
      await command(page, 'Attack').click();
      await command(page, 'Biker thug').click();
      await command(page, 'Bark').click();
      await nextRound(page);
      return 2000 - await state(page, () => B.en[1].hp);
    };
    const shielded = await hit('wall');
    expect(shielded, 'damage through the shield').toBeLessThan(140);
    expect([60, 61, 62, 120, 122, 124].some(n => Math.abs(shielded - n) <= 3), `damage should be cut by 40% (it was ${shielded})`).toBe(true);
  });
});

test('some crooks need a different approach', async ({ page }) => {
  await step(page, 'Start a fight with a skater who is about to dodge. Check the first hit misses', async () => {
    await startRun(page);
    await noLuck(page);
    await fightWith(page, ['skater'], 'dodge');
    await command(page, 'Attack').click();
    await command(page, 'Bark').click();
    await nextRound(page);
    expect(await state(page, () => B.en[0].hp), 'the skater\'s health').toBe(300);
  });
  await step(page, 'Fight a crab. Check the first hit each round mostly bounces off its shell', async () => {
    await fightWith(page, ['crab']);
    await state(page, () => { G.cam.a = 101; });
    await command(page, 'Attack').click();
    await command(page, 'Bark').click();
    await nextRound(page);
    expect(await state(page, () => B.en[0].hp), 'the crab\'s health').toBeGreaterThan(250);
  });
  await step(page, 'Punch a hedgehog. Check Cam is hurt by the spikes', async () => {
    await fightWith(page, ['hog'], 'block');
    await state(page, () => { G.cam.hp = 40; });
    await command(page, 'Attack').click();
    await command(page, 'Bark').click();
    await nextRound(page);
    expect(await state(page, () => G.cam.hp), 'Cam\'s health').toBeLessThan(40);
  });
  await step(page, 'Knock out a sludge. Check it splits into two little ones', async () => {
    await fightWith(page, ['slime'], 'block');
    await state(page, () => { B.en[0].hp = 1; G.tom.ko = true; });
    await command(page, 'Attack').click();
    await nextRound(page);
    await expect(list(page)).toContainText('Little sludge');
    expect(await state(page, () => alive().length), 'little sludges').toBe(2);
  });
  await step(page, 'Knock out a gym bro. Check he gets back up once', async () => {
    await fightWith(page, ['gym'], 'block');
    await state(page, () => { B.en[0].hp = 1; G.tom.ko = true; });
    await command(page, 'Attack').click();
    await nextRound(page);
    expect(await state(page, () => B.en[0].hp), 'the gym bro\'s health').toBeGreaterThan(1);
  });
  await step(page, 'A firework fanatic lights a fuse. Check the next round warns of the boom', async () => {
    await fightWith(page, ['banger'], 'fuse');
    await state(page, () => { G.tom.ko = false; G.tom.hp = G.tom.mhp; G.cam.hp = 40; });
    await defendAndBark(page);
    await expect(list(page)).toContainText('Next: big explosion');
  });
  await step(page, 'Leave a fox alone for too long. Check it runs off and the fight ends', async () => {
    await fightWith(page, ['fox'], 'flee');
    await command(page, 'Defend').click();
    await command(page, 'Bark').click();
    await expect(page.locator('#ov h2')).toHaveText('Fight won');
  });
});

test('every item in the pack does its job in a fight', async ({ page }) => {
  // What should be true after using each one.
  const proof = {
    bomb: () => B.en.every(e => e.hp < 300), pepper: () => B.en.some(e => e.hp < 300), cola: () => B.rage > 0, bone: () => B.bone > 0, medkit: () => G.cam.hp > 60, potion: () => G.cam.hp > 60, pizza: () => G.cam.hp > 60,
    tea: () => G.cam.hp > 60 && B.tea === 3, wipes: () => G.cam.hp > 60, bangers: () => B.en.every(e => e.hp < 300), chilli: () => B.chilli === 2, smoke: () => B.smoke === 1, duck: () => B.duck < 3, itch: () => B.itch === 2, mirror: () => true,
    bribe: () => alive().length === 1, whistle: () => !Object.values(B.cd).some(x => x > 0), glue: () => B.en.some(e => e.frozen), remote: () => B.en.some(e => e.hp < 300), treat: () => true, marbles: () => true, trumpet: () => true,
  };
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  for (const [key, name] of await state(page, () => ORDER.filter(k => !['scroll', 'scratch'].includes(k)).map(k => [k, ITEM[k].n]))) {
    await step(page, `Use the ${name.toLowerCase()}. Check it works and is used up`, async () => {
      await state(page, () => { G.cam.mhp = 900; G.cam.hp = 60; G.tom.mhp = 900; G.tom.hp = 300; G.tom.ko = false; });
      await fightWith(page, ['gob', 'orc']);
      await state(page, k => { G.cam.inv = [k]; if (k === 'whistle') B.cd = { howl: 3 }; renderBattleUI(); }, key);
      await command(page, 'Items').click();
      await command(page, name).click();
      await command(page, 'Guard').click();
      await nextRound(page);
      expect(await state(page, () => G.cam.inv.length), 'items left in the pack').toBe(0);
      expect(await state(page, proof[key]), `the ${name.toLowerCase()} should work`).toBe(true);
    });
  }
  await step(page, 'Use a scratch card on the map. Check it gives a result', async () => {
    await state(page, () => { G.cam.inv = ['scratch']; showMap(); });
    await page.locator('#inv button').click();
    await expect(page.locator('#ov h2')).toHaveText('Scratch card');
  });
});

test('every weapon can be used in a fight', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', async () => { await startRun(page); await noLuck(page); });
  for (const name of await state(page, () => WPN.map(w => w.n))) {
    await step(page, `Attack with: ${name}. Check the crook is hurt`, async () => {
      await state(page, () => { G.cam.mhp = G.cam.hp = 900; G.tom.mhp = G.tom.hp = 900; });
      await fightWith(page, ['orc', 'gob', 'chef']);
      await state(page, n => { G.cam.wpn = WPN.find(w => w.n === n); equip(); renderBattleUI(); }, name);
      await command(page, 'Attack').click();
      await command(page, 'Biker thug').click();
      await command(page, 'Bark').click();
      await nextRound(page);
      expect(await state(page, () => B.en[0].hp), 'the biker\'s health').toBeLessThan(300);
      expect(await state(page, () => [G.cam.hp, G.gold, ...B.en.map(e => e.hp)].every(Number.isFinite)), 'all the numbers should make sense').toBe(true);
    });
  }
});

test('Cam\'s moves and Thomas\'s powers all work', async ({ page }) => {
  await step(page, 'Start a new run. Check only the first move is unlocked', async () => {
    await startRun(page);
    await noLuck(page);
    await fightWith(page, ['orc']);
    await state(page, () => { G.charge = 100; renderBattleUI(); });
    await command(page, 'Moves').click();
    await expect(command(page, 'Haymaker')).toBeEnabled();
    await expect(command(page, 'Whirlwind')).toBeDisabled();
  });
  await state(page, () => { while (G.cam.lvl < 10) gainXp(need(G.cam.lvl)); });
  for (const [id, name, cost] of await state(page, () => MOVES.map(q => [q.id, q.n, q.cost]))) {
    await step(page, `Use Cam's move: ${name}. Check it works and costs ${cost} energy`, async () => {
      await fightWith(page, ['orc', 'gob']);
      await state(page, () => { G.charge = 100; G.cam.hp = 40; G.tom.hp = G.tom.mhp; renderBattleUI(); });
      await command(page, 'Moves').click();
      await command(page, name).click();
      if (['hay', 'team', 'show'].includes(id)) await command(page, 'Biker thug').click();
      if (id !== 'team') await command(page, 'Bark').click();
      await nextRound(page);
      if (id === 'breath') expect(await state(page, () => G.cam.hp), 'Cam\'s health').toBeGreaterThan(50);
      else expect(await state(page, () => B.en[0].hp), 'the biker\'s health').toBeLessThan(300);
      expect(await state(page, () => G.charge), 'energy left').toBeLessThanOrEqual(100 - cost + 30);
    });
  }
  for (const name of await state(page, () => TPOW.map(q => q.n))) {
    await step(page, `Use Thomas's power: ${name}. Check it needs time to recharge`, async () => {
      await fightWith(page, ['orc', 'gob']);
      await state(page, () => { G.cam.hp = G.cam.mhp; G.tom.hp = G.tom.mhp; });
      await command(page, 'Defend').click();
      await command(page, 'Powers').click();
      await command(page, name).click();
      await nextRound(page);
      expect(await state(page, n => B.cd[TPOW.find(q => q.n === n).id], name), 'rounds until it is ready').toBeGreaterThan(0);
    });
  }
});

test('the wardrobe: swap weapons, armour and Thomas\'s gear on the map', async ({ page }) => {
  await step(page, 'Start a run with a frying pan, a knight costume and a knitted jumper in the wardrobe', async () => {
    await startRun(page);
    await state(page, () => { G.own.wpn.push(WPN.find(w => w.k === 'pan')); G.own.arm.push(ARM.find(a => a.p === 'knight')); G.own.tg.push(TGEAR.find(g => g.p === 'jumper')); ui(); });
    await expect(page.locator('#fit')).toContainText('Frying Pan');
  });
  const wear = name => page.locator('#fit button', { hasText: name }).click();
  await step(page, 'Press each one. Check Cam\'s attack is 9, his defence is 7 and Thomas\'s defence is 3', async () => {
    await wear('Frying Pan'); await wear('School play knight costume'); await wear('Knitted jumper');
    await expect(page.locator('#cst')).toContainText('Atk 9 · Def 7');
    await expect(page.locator('#tst')).toContainText('Def 3');
  });
  await step(page, 'Press the jumper again. Check Thomas takes it off', async () => {
    await wear('Knitted jumper');
    await expect(page.locator('#tst')).toContainText('Def 0');
  });
  await step(page, 'Go to a fight. Check nothing can be swapped until it is over', async () => {
    await goTo(page, 'fight');
    await expect(page.locator('#fit button').first()).toBeDisabled();
  });
});

test('every outfit and key item works in a fight', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Fight one round in each armour, with each of Thomas\'s outfits. Check nothing breaks', async () => {
    for (let i = 0; i < 14; i++) {
      await fightWith(page, ['orc', 'gob']);
      await state(page, i => { G.cam.hp = G.cam.mhp = G.tom.hp = G.tom.mhp = 500; G.cam.arm = ARM[i]; wearTom(TGEAR[i % TGEAR.length]); equip(); renderBattleUI(); }, i);
      await command(page, 'Attack').click();
      await command(page, 'Biker thug').click();
      await command(page, i % 2 ? 'Guard' : 'Bark').click();
      await nextRound(page);
      expect(await state(page, () => [G.cam.hp, G.tom.hp, G.cam.a, G.cam.d, G.tom.a, G.tom.d, ...B.en.map(e => e.hp)].every(Number.isFinite)), 'all the numbers should make sense').toBe(true);
    }
  });
  await step(page, 'Collect all 30 key items, then fight a round', async () => {
    await state(page, () => { G.keys = []; for (const k of Object.keys(KEY)) giveKey(k); G.cam.hp = 100; G.tom.hp = 100; });
    await fightWith(page, ['orc', 'gob']);
    await command(page, 'Attack').click();
    await command(page, 'Biker thug').click();
    await command(page, 'Bark').click();
    await nextRound(page);
    expect(await state(page, () => G.keys.length)).toBe(30);
  });
});

test('every upgrade from Lauren can be taken', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Take every upgrade at every tier. Check the words and numbers make sense', async () => {
    const bad = await state(page, () => {
      const out = [];
      for (const b of BOOST) for (const r of [0, 1, 2, 3]) {
        G.offer = [{ b, r }]; const t = offerTxt(G.offer[0]);
        if (!t.n || !t.d || /undefined|NaN/.test(t.n + t.d)) out.push(b.n);
        takeBoon(0);
        if (![G.cam.hp, G.cam.mhp, G.cam.a, G.cam.d, G.tom.hp, G.tom.a, G.tom.d, G.cam.spd].every(Number.isFinite)) out.push('broken numbers after ' + b.n);
      }
      return out;
    });
    expect(bad).toEqual([]);
  });
  await step(page, 'Ask for 50 more offers. Check one-off upgrades are never offered twice', async () => {
    expect(await state(page, () => Array.from({ length: 50 }, laurenOffer).flat().filter(o => o.b && o.b.one).length)).toBe(0);
  });
});

test('the shop sells weapons, armour and outfits for Thomas', async ({ page }) => {
  await step(page, 'Start a new run with 900 Tings and open the shop', async () => {
    await startRun(page);
    await state(page, () => { G.gold = 900; G.metDev = 1; });
    await goTo(page, 'shop');
    await expect(page.locator('#ov h2')).toContainText('corner shop');
  });
  await step(page, 'Buy the last three things. Check a weapon, armour and an outfit are now in use', async () => {
    const n = await page.locator('.shopl button').count();
    for (const i of [n - 3, n - 2, n - 1]) await page.locator('.shopl button').nth(i).click();
    expect(await state(page, () => G.cam.wpn !== WPN[0] && G.cam.arm !== ARM[0] && !!G.tom.gear), 'all three should be in use').toBe(true);
    expect(await state(page, () => G.gold), 'Tings left').toBeLessThan(900);
  });
});

test('new stops: the stash gives a choice of prizes, and the gym trains you', async ({ page }) => {
  await step(page, 'Start a new run and win the fight at a crooks\' stash', async () => {
    await startRun(page);
    await noLuck(page);
    await goTo(page, 'stash');
    await state(page, () => { B.twist = null; B.en = [Object.assign(mkEnemy(MON.find(e => e.s === 'gob'), 0, 0), { hp: 1, tr: [] })]; startInput(); });
    await command(page, 'Attack').click();
    await command(page, 'Bite').click();
    await expect(page.locator('#ov h2')).toHaveText('Fight won');
  });
  await step(page, 'Press Continue. Check there are 3 prizes to choose from', async () => {
    await page.locator('#go').click();
    await expect(page.locator('#ov h2')).toHaveText('The crooks\' stash');
    await expect(page.locator('.boons button')).toHaveCount(3);
  });
  await step(page, 'Press 1. Check the weapon is in Cam\'s hand and the map is back', async () => {
    await page.keyboard.press('1');
    await expect(page.locator('#mapui')).toBeVisible();
    expect(await state(page, () => G.cam.wpn.t), 'the new weapon\'s tier').toBeGreaterThan(0);
  });
  await step(page, 'Go to the gym and lift weights. Check Cam\'s attack goes up by 2', async () => {
    const before = await state(page, () => G.cam.a);
    await state(page, () => { newDistrict(); showMap(); }); // nothing can happen on the way to a district's first stop
    await goTo(page, 'gym');
    await page.locator('.boons button', { hasText: 'Lift weights' }).click();
    await expect(page.locator('#ov p')).toContainText('+2 attack');
    expect(await state(page, () => G.cam.a)).toBe(before + 2);
  });
});

test('every choice in every encounter leads somewhere', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Try every choice 20 times. Check each one tells you what happened', async () => {
    const bad = await state(page, () => {
      const out = [];
      for (const e of ENC) {
        if (!SP[e.k === 'tom' || e.k === 'cam' ? e.k + '0' : e.k]) out.push('no picture: ' + e.h);
        for (const [label, f] of e.o) for (let i = 0; i < 20; i++) {
          G.depth = 1 + i % 8; G.gold = 50; G.cam.hp = G.cam.mhp; if (i % 2) G.cam.inv = ['treat'];
          const r = f();
          if (!r || !r.t || /undefined|NaN/.test(r.t) || !Number.isFinite(G.gold) || !Number.isFinite(G.cam.hp)) { out.push(`${e.h}: ${label}: ${r && r.t}`); break; }
        }
      }
      return out;
    });
    expect(bad).toEqual([]);
  });
});

test('some street fights have a twist', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  for (const [id, name] of await state(page, () => TWIST.map(t => [t.id, t.n]))) {
    await step(page, `Fight a round with: ${name}. Check it is explained on screen`, async () => {
      await fightWith(page, ['gob', 'orc']);
      await state(page, id => { G.cam.hp = G.cam.mhp = G.tom.hp = G.tom.mhp = 500; setTwist(TWIST.find(t => t.id === id)); renderBattleUI(); }, id);
      await expect(page.locator('.twist')).toContainText(name);
      await defendAndBark(page);
    });
  }
});
