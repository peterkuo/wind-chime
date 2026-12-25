// Generate crisp anti-aliased Nambu Tekki wind chime + washi slip icons (zero dependencies).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function uint32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([uint32(data.length), input, uint32(crc32(input))]);
}

function blend(bg, fg, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [
    bg[0] * (1 - a) + fg[0] * a,
    bg[1] * (1 - a) + fg[1] * a,
    bg[2] * (1 - a) + fg[2] * a
  ];
}

function sampleColor(u, v) {
  // Warm plaster background (#f2efe7) with gentle daylight glow
  const glow = Math.max(0, 1 - Math.hypot(u - 0.72, v - 0.16) * 0.95);
  let col = [242 + glow * 8, 239 + glow * 7, 231 + glow * 6];

  const ironDark = [42, 47, 52];
  const ironMid = [66, 73, 79];
  const ironHighlight = [118, 127, 134];
  const cord = [108, 97, 84];
  const slipPaper = [251, 248, 240];
  const slipBorder = [176, 169, 154];

  // Top hanging cord
  if (Math.abs(u - 0.5) < 0.011 && v >= 0.0 && v <= 0.18) {
    col = cord;
  }

  // Top iron ring
  const ringDist = Math.abs(Math.hypot(u - 0.5, v - 0.17) - 0.036);
  if (ringDist < 0.012 && v <= 0.19) {
    col = [74, 68, 60];
  }

  // Middle linen thread (clapper to slip)
  if (Math.abs(u - 0.5) < 0.008 && v >= 0.44 && v <= 0.545) {
    col = cord;
  }

  // Washi tanzaku slip with subtle right-bottom ambient shadow
  const sx = Math.abs(u - 0.5);
  const inSlip = sx <= 0.105 && v >= 0.54 && v <= 0.89;
  if (inSlip) {
    const border = sx >= 0.095 || v <= 0.55 || v >= 0.88;
    col = border ? slipBorder : slipPaper;
    if (Math.hypot(u - 0.5, v - 0.585) < 0.018) col = [232, 227, 217];
    const ruleX = Math.abs(sx - 0.072) < 0.004 && v >= 0.625 && v <= 0.855;
    const ruleY = sx <= 0.072 && (Math.abs(v - 0.625) < 0.004 || Math.abs(v - 0.855) < 0.004);
    if (ruleX || ruleY) col = blend(col, ironMid, 0.18);
  } else if (u >= 0.41 && u <= 0.622 && v >= 0.556 && v <= 0.908) {
    col = blend(col, [40, 36, 30], 0.08);
  }

  // Cast-iron Nambu Tekki bell dome
  const bv = (v - 0.19) / 0.25; // 0 at crown, 1 at flared lip
  if (bv >= 0 && bv <= 1.0) {
    const halfWidth = 0.055 + 0.195 * Math.pow(Math.sin(bv * Math.PI * 0.5), 0.72);
    const bu = Math.abs(u - 0.5);
    if (bu <= halfWidth) {
      const shade = 0.5 + 0.5 * ((u - 0.5) / Math.max(halfWidth, 0.001));
      const t = Math.max(0, Math.min(1, shade));
      col = blend(ironMid, ironDark, Math.pow(t, 0.85));
      // Soft specular gleam on upper-left iron curve
      const spec = Math.exp(-Math.pow((u - 0.41) / 0.085, 2) - Math.pow((v - 0.30) / 0.08, 2));
      col = blend(col, ironHighlight, spec * 0.46);
      // Subtle cast rim band
      if (bv > 0.88) col = blend(col, [28, 31, 34], 0.55);
      // Tiny round arare cast-iron dimple accents
      const rowY = [0.27, 0.325, 0.375];
      for (const ry of rowY) {
        for (const dx of [-0.14, -0.07, 0, 0.07, 0.14]) {
          if (Math.hypot(u - (0.5 + dx), v - ry) < 0.0105 && Math.abs(dx) < halfWidth - 0.028) {
            col = blend(col, ironHighlight, 0.24);
          }
        }
      }
    }
  }

  // Bell hollow ellipse + brass clapper tongue
  if (Math.pow((u - 0.5) / 0.242, 2) + Math.pow((v - 0.445) / 0.036, 2) <= 1.0) {
    col = [22, 25, 28];
  }
  if (Math.hypot(u - 0.5, v - 0.468) < 0.025) {
    col = [122, 106, 86];
  }

  return col.map(c => Math.max(0, Math.min(255, Math.round(c))));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const ss = 2; // 2x2 supersampling for crisp edges
  for (let y = 0; y < n; y++) {
    const rowOffset = y * (n * 3 + 1);
    data[rowOffset] = 0;
    for (let x = 0; x < n; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const [sr, sg, sb] = sampleColor((x + (sx + 0.5) / ss) / n, (y + (sy + 0.5) / ss) / n);
          r += sr; g += sg; b += sb;
        }
      }
      const div = ss * ss;
      const off = rowOffset + 1 + x * 3;
      data[off] = Math.round(r / div);
      data[off + 1] = Math.round(g / div);
      data[off + 2] = Math.round(b / div);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([uint32(n), uint32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-180.png, app-192.png, app-512.png');
