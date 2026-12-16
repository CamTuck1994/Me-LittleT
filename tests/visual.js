// Finds things a person would spot by looking: text that is cut off, overlapping or off the screen.
// Give it a page. It returns a list of problems in plain English, and an empty list when all is well.
module.exports = page => page.evaluate(() => {
  const problems = new Set(), texts = [];
  const seen = el => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const words = t => `"${t.trim().replace(/\s+/g, ' ').slice(0, 50)}"`;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode, el = node.parentElement;
    if (!node.data.trim() || !el.checkVisibility() || !seen(el) || el.closest('script,style')) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const size = parseFloat(getComputedStyle(el).fontSize), mid = (r.top + r.bottom) / 2;
      // The part of the line the letters fill, without the empty space above and below.
      const ink = { left: r.left, right: r.right, top: mid - size * 0.36, bottom: mid + size * 0.36 };
      let scrolls = false, hidden = false;
      for (let box = el; box && box !== document.body; box = box.parentElement) {
        const s = getComputedStyle(box), b = box.getBoundingClientRect();
        if (/auto|scroll/.test(s.overflowX + s.overflowY)) { scrolls = true; if (ink.bottom < b.top || ink.top > b.bottom || ink.right < b.left || ink.left > b.right) hidden = true; break; }
        if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
        if (s.textOverflow === 'ellipsis' && ink.top >= b.top - 1 && ink.bottom <= b.bottom + 1) continue; // shortened with "…" on purpose
        if (ink.top < b.top - 1 || ink.bottom > b.bottom + 1 || ink.left < b.left - 1 || ink.right > b.right + 1) problems.add(`${words(node.data)} is cut off`);
      }
      if (hidden) continue;
      const box = el.closest('button,.card,[class*=card]');
      if (box) { const b = box.getBoundingClientRect(); if (ink.left < b.left - 1 || ink.right > b.right + 1 || ink.top < b.top - 1 || ink.bottom > b.bottom + 1) problems.add(`${words(node.data)} spills out of its box`); }
      if (!scrolls && (ink.left < -1 || ink.right > innerWidth + 1)) problems.add(`${words(node.data)} runs off the side of the screen`);
      texts.push({ el, node, ink });
    }
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.node === b.node) continue;
    const w = Math.min(a.ink.right, b.ink.right) - Math.max(a.ink.left, b.ink.left), h = Math.min(a.ink.bottom, b.ink.bottom) - Math.max(a.ink.top, b.ink.top);
    // Two separate items on one line with no gap, such as a name running straight into its description.
    const row = a.el.parentElement;
    if (row === b.el.parentElement && h > 2 && w <= 2 && w > -3 && /flex|grid/.test(getComputedStyle(row).display)) problems.add(`${words(a.node.data)} runs into ${words(b.node.data)}`);
    if (w <= 2 || h <= 2) continue;
    // Only count it when both are really on show: a pop-up covering the page is not an overlap.
    const x = Math.max(a.ink.left, b.ink.left) + w / 2, y = Math.max(a.ink.top, b.ink.top) + h / 2;
    const top = document.elementFromPoint(x, y);
    if (top && x >= 0 && y >= 0) { const layer = e => e.closest('.ov,.mapui,.dlg,dialog,[role=dialog]'); if (layer(a.el) !== layer(b.el)) continue; }
    problems.add(`${words(a.node.data)} overlaps ${words(b.node.data)}`);
  }
  return [...problems];
});
