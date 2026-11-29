// charts.js — small SVG charts drawn by hand, no library: a donut for spending by
// category, horizontal bars for plan-vs-actual, and grouped bars for the six-month trend.

/** Donut chart: parts are {label, value, color}. Returns an SVG string. */
export function donutSVG(parts, size = 220) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const slices = parts
    .filter((p) => p.value > 0)
    .map((p) => {
      const frac = p.value / total;
      const dash = `${(frac * circumference).toFixed(1)} ${(circumference - frac * circumference).toFixed(1)}`;
      const slice = `<circle cx="110" cy="110" r="${radius}" fill="none" stroke="${p.color}" stroke-width="34" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += frac * circumference;
      return slice;
    })
    .join('');
  return `<svg viewBox="0 0 220 220" width="${size}" height="${size}" role="img" aria-label="Spending by category">
    <circle cx="110" cy="110" r="${radius}" fill="none" stroke="#eee7db" stroke-width="34" />
    ${slices}
    <text x="110" y="104" text-anchor="middle" class="donut-total">$${Math.round(total).toLocaleString('en-US')}</text>
    <text x="110" y="126" text-anchor="middle" class="donut-label">spent in Nov</text>
  </svg>`;
}

/** Horizontal bars: rows are {label, value, max, color}. Returns an SVG string. */
export function barsSVG(rows, width = 520) {
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const labelW = 110;
  const barW = width - labelW - 70;
  const body = rows
    .map((r, i) => {
      const y = 8 + i * rowH;
      const w = Math.max(2, (r.value / r.max) * barW);
      return `<text x="0" y="${y + 15}" class="bar-label">${escapeXml(r.label)}</text>
      <rect x="${labelW}" y="${y}" width="${barW}" height="18" rx="9" fill="#eee7db" />
      <rect x="${labelW}" y="${y}" width="${w.toFixed(1)}" height="18" rx="9" fill="${r.color}" />
      <text x="${labelW + barW + 8}" y="${y + 15}" class="bar-value">$${Math.round(r.value).toLocaleString('en-US')}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly trend">${body}</svg>`;
}

/** Grouped bars: months are {label, income, spent}. Income in green, spent in terracotta. */
export function trendSVG(months, width = 560) {
  const height = 240;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.1;
  const padL = 44;
  const padB = 28;
  const plotW = width - padL - 8;
  const plotH = height - padB - 12;
  const groupW = plotW / months.length;
  const barW = Math.min(26, groupW / 3);
  let body = '';
  for (let g = 0; g <= 4; g++) {
    const v = (max / 4) * g;
    const y = 12 + plotH - (v / max) * plotH;
    body += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 8}" y2="${y.toFixed(1)}" stroke="#e5dccb" />
    <text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="bar-label">$${Math.round(v / 1000)}k</text>`;
  }
  months.forEach((m, i) => {
    const cx = padL + groupW * i + groupW / 2;
    const ih = (m.income / max) * plotH;
    const sh = (m.spent / max) * plotH;
    body += `<rect x="${(cx - barW - 3).toFixed(1)}" y="${(12 + plotH - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="3" fill="#3f7d4e" />
    <rect x="${(cx + 3).toFixed(1)}" y="${(12 + plotH - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="3" fill="#b4552d" />
    <text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${m.label}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Income versus spending, last six months">${body}</svg>
  <p class="legend"><span class="swatch" style="background:#3f7d4e"></span> Income &nbsp; <span class="swatch" style="background:#b4552d"></span> Spent</p>`;
}

export function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
