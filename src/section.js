// Dimensioned cross-section drawn as SVG (metres -> pixels)
const FILL = { ped: '#e9dcc0', park: '#b7b0a4', car: '#55595d', green: '#3f8f4e', nopark: '#9aa5b1' };
const NAME = { ped: 'Sidewalk', park: 'Parking', car: 'Carriageway', green: 'Sponge strip', nopark: 'No parking' };

export function sectionSVG(sec, title, mode) {
  const k = 52, x0 = 90, base = 200;
  const total = sec.reduce((a, l) => a + l.width, 0);
  const Wpx = total * k;
  let x = x0;
  let g = '';
  // facades
  g += `<rect x="${x0 - 46}" y="40" width="46" height="${base - 40}" fill="#e6d3b0" stroke="#10231c" stroke-width="1.2"/>`;
  g += `<rect x="${x0 + Wpx}" y="40" width="46" height="${base - 40}" fill="#e6d3b0" stroke="#10231c" stroke-width="1.2"/>`;
  for (let i = 0; i < 4; i++) {
    g += `<rect x="${x0 - 34}" y="${52 + i * 36}" width="20" height="24" fill="#4b5966"/>`;
    g += `<rect x="${x0 + Wpx + 14}" y="${52 + i * 36}" width="20" height="24" fill="#4b5966"/>`;
  }
  for (const l of sec) {
    const w = l.width * k;
    const h = l.use === 'ped' ? 7 : 0;
    g += `<rect x="${x}" y="${base - h}" width="${w}" height="${16 + h}" fill="${FILL[l.use]}" stroke="#10231c" stroke-width="0.8"/>`;
    // glyphs
    const cx = x + w / 2;
    if (l.use === 'park') g += car(cx, base);
    if (l.use === 'car') { g += car(cx - w / 4, base, '#2a6fdb'); g += bike(cx + w / 4 + 6, base); }
    if (l.use === 'ped') g += person(cx, base - h);
    if (l.use === 'green') {
      if (mode === 'pilot') g += `<rect x="${cx - 26}" y="${base - 22}" width="52" height="22" fill="#a0703f"/><ellipse cx="${cx}" cy="${base - 28}" rx="30" ry="10" fill="#5d8f3e"/>`;
      else g += tree(cx, base) + `<rect x="${x - 4}" y="${base + 16}" width="${w + 62}" height="52" fill="#6fb3ff" opacity="0.35"/><text x="${cx + 26}" y="${base + 48}" class="s-small">sponge soil ≥ 12 m³</text>`;
    }
    // dimension
    g += `<line x1="${x}" y1="${base + 84}" x2="${x + w}" y2="${base + 84}" stroke="#10231c" stroke-width="1"/>`;
    g += `<line x1="${x}" y1="${base + 78}" x2="${x}" y2="${base + 90}" stroke="#10231c"/>`;
    g += `<text x="${cx}" y="${base + 102}" text-anchor="middle" class="s-dim">${l.width.toFixed(2)}</text>`;
    g += `<text x="${cx}" y="${base + 118}" text-anchor="middle" class="s-small">${mode === 'pilot' && l.use === 'green' ? 'Planters, benches' : NAME[l.use]}</text>`;
    x += w;
  }
  g += `<line x1="${x}" y1="${base + 78}" x2="${x}" y2="${base + 90}" stroke="#10231c"/>`;
  g += `<text x="${x0 + Wpx / 2}" y="${base + 140}" text-anchor="middle" class="s-dim">${total.toFixed(2)} m facade to facade</text>`;
  return `<figure class="section-fig"><figcaption>${title}</figcaption>
  <svg viewBox="0 0 ${Wpx + 180} ${base + 150}" role="img" aria-label="${title}">
  <style>.s-dim{font:500 13px 'IBM Plex Mono',monospace;fill:#10231c}.s-small{font:11px Archivo,sans-serif;fill:#10231c}</style>${g}</svg></figure>`;
}

function car(cx, y, c = '#7d858c') {
  return `<rect x="${cx - 22}" y="${y - 20}" width="44" height="14" rx="4" fill="${c}"/><rect x="${cx - 14}" y="${y - 32}" width="28" height="13" rx="4" fill="${c}"/><circle cx="${cx - 13}" cy="${y - 5}" r="5" fill="#222"/><circle cx="${cx + 13}" cy="${y - 5}" r="5" fill="#222"/>`;
}
function bike(cx, y) {
  return `<g stroke="#ff6b35" stroke-width="3" fill="none"><circle cx="${cx - 12}" cy="${y - 11}" r="10"/><circle cx="${cx + 12}" cy="${y - 11}" r="10"/><path d="M${cx - 12} ${y - 11} L${cx - 2} ${y - 28} L${cx + 12} ${y - 11} M${cx - 2} ${y - 28} L${cx - 4} ${y - 50}"/></g><circle cx="${cx - 4}" cy="${y - 60}" r="7" fill="#ff6b35"/>`;
}
function person(cx, y) {
  return `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y - 62}" stroke="#10231c" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="${y - 74}" r="8" fill="#10231c"/>`;
}
function tree(cx, y) {
  return `<rect x="${cx - 3}" y="${y - 80}" width="6" height="80" fill="#5a4636"/><ellipse cx="${cx}" cy="${y - 108}" rx="42" ry="46" fill="#3f8f4e" opacity="0.9"/>`;
}
