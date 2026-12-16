/* Anatomical muscle map. Paths are drawn for the viewer's left half (x < 100) of a 200×440 figure and mirrored. */
window.ANAT = (() => {
  const SIL = 'M100 8 C86 8 78 20 78 36 C78 50 84 60 90 64 L90 70 C80 74 66 78 56 80 C42 84 34 98 34 116 C32 136 32 156 34 172 C30 196 28 220 30 244 C30 254 34 262 40 262 C46 262 48 254 46 244 C50 222 54 200 56 178 C58 160 60 146 62 136 C62 160 64 190 68 210 C62 240 60 280 64 320 C66 340 64 360 66 386 C68 404 70 416 70 424 C66 430 68 436 80 436 C88 436 90 432 88 424 C88 410 90 390 90 370 C92 350 92 336 92 324 C96 300 98 270 100 240 Z';
  const FOREARM = 'M40 180 C34 196 32 216 34 238 C38 240 42 240 44 238 C48 218 54 198 58 180 C52 177 46 177 40 180 Z';
  const SIDE = 'M60 80 C46 80 36 92 36 110 C38 118 44 122 48 120 C48 104 54 92 64 84 Z';
  const FRONT = [
    ['traps', 'upper', 'M91 66 C84 72 72 76 62 79 C72 82 84 84 94 82 C95 76 95 70 94 66 Z'],
    ['shoulders', 'side', SIDE],
    ['shoulders', 'front', 'M66 84 C56 92 50 106 50 120 C54 122 58 120 62 116 C64 104 70 94 78 88 Z'],
    ['chest', 'upper', 'M98 84 C90 82 80 84 72 90 C70 94 70 98 72 100 C80 98 90 98 98 100 Z'],
    ['chest', 'mid', 'M98 102 C88 100 78 100 70 104 C64 112 64 120 66 126 C76 124 88 122 98 122 Z'],
    ['chest', 'lower', 'M98 124 C88 124 76 126 66 129 C70 136 78 140 88 140 C92 140 96 138 98 136 Z'],
    ['biceps', 'long', 'M46 124 C40 136 38 152 42 166 C46 168 48 166 50 160 C50 146 50 134 50 124 Z'],
    ['biceps', 'short', 'M52 124 C52 138 52 152 52 164 C56 166 60 160 62 150 C62 140 60 130 56 122 Z'],
    ['biceps', 'brach', 'M42 169 C43 173 46 176 50 176 C54 176 58 172 60 166 C56 169 50 171 42 169 Z'],
    ['forearms', 'flex', FOREARM],
    ['abs', 'obl', 'M66 132 C64 150 66 172 72 196 C76 200 80 200 82 198 C80 178 80 158 82 142 C76 140 70 136 66 132 Z'],
    ['abs', 'upper', 'M85 145 Q85 143 87 143 L98 143 L98 160 L87 160 Q85 160 85 158 Z'],
    ['abs', 'upper', 'M85 165 Q85 163 87 163 L98 163 L98 179 L87 179 Q85 179 85 177 Z'],
    ['abs', 'upper', 'M85 184 Q85 182 87 182 L98 182 L98 198 L87 198 Q85 198 85 196 Z'],
    ['abs', 'lower', 'M85 202 L98 202 L98 236 C94 236 90 232 86 224 Z'],
    ['legs', 'quads', 'M68 214 C60 240 60 276 66 312 C70 318 74 316 76 310 C74 280 76 246 82 222 Z'],
    ['legs', 'quads', 'M84 224 C78 254 78 288 82 318 C86 322 92 322 94 316 C96 288 96 254 92 230 Z'],
    ['legs', 'quads', 'M92 288 C86 298 86 314 90 324 C94 324 96 316 96 300 Z'],
    ['legs', 'quads', 'M94 232 C92 250 92 268 94 284 C97 270 99 252 100 240 Z'],
    ['legs', 'calves', 'M70 336 C66 356 68 378 72 398 C76 398 78 394 78 388 C78 368 78 352 80 338 Z'],
    ['legs', 'calves', 'M82 338 C80 356 82 374 86 386 C90 378 92 360 90 342 Z']
  ];
  const BACK = [
    ['traps', 'upper', 'M92 62 C88 70 74 76 60 80 C72 84 86 88 98 92 L98 64 Z'],
    ['traps', 'mid', 'M98 94 C88 94 80 96 74 99 C82 110 90 122 98 142 Z'],
    ['shoulders', 'side', SIDE],
    ['shoulders', 'rear', 'M64 85 C56 93 50 105 50 118 C56 116 62 110 68 104 C72 97 74 91 73 88 Z'],
    ['back', 'thick', 'M74 102 C70 107 68 112 68 118 C76 122 86 128 96 138 C90 124 82 112 74 102 Z'],
    ['back', 'width', 'M66 122 C64 142 66 162 74 182 C82 192 90 198 98 202 L98 146 C88 136 78 128 66 122 Z'],
    ['back', 'lower', 'M88 198 C88 208 88 220 90 230 L98 232 L98 205 Z'],
    ['triceps', 'lat', 'M46 122 C40 136 38 152 42 168 C46 170 50 168 50 162 C50 148 50 134 50 124 Z'],
    ['triceps', 'long', 'M52 122 C52 138 52 152 54 166 C58 166 62 158 62 146 C62 136 60 128 56 120 Z'],
    ['forearms', 'grip', FOREARM],
    ['legs', 'glutes', 'M98 236 C86 232 74 236 70 250 C68 264 74 277 88 281 C94 281 98 279 100 277 L100 238 Z'],
    ['legs', 'hams', 'M70 284 C66 302 68 320 74 336 C78 336 82 332 82 326 C80 312 80 296 82 286 Z'],
    ['legs', 'hams', 'M84 286 C82 302 84 318 88 332 C92 330 94 316 94 300 C94 292 92 288 88 284 Z'],
    ['legs', 'calves', 'M70 342 C64 356 66 372 72 386 C76 386 80 380 80 372 C80 360 78 350 76 342 Z'],
    ['legs', 'calves', 'M80 342 C80 356 82 372 88 386 C92 382 94 368 92 354 C90 347 86 342 80 342 Z']
  ];
  // which side shows a zone best, and a crop box for thumbnails
  const SIDEOF = { chest: 'f', abs: 'f', biceps: 'f', back: 'b', triceps: 'b', traps: 'b' };
  const zoneSide = (g, z) => g === 'shoulders' ? (z === 'rear' ? 'b' : 'f') : g === 'legs' ? (z === 'quads' ? 'f' : 'b') : g === 'forearms' ? (z === 'grip' ? 'b' : 'f') : (SIDEOF[g] || 'f');
  const CROP = { chest: '28 56 144 104', abs: '52 120 96 130', biceps: '18 90 100 100', back: '34 56 132 184', triceps: '18 90 100 100', traps: '40 50 120 100',
    shoulders: '18 62 164 80', forearms: '16 160 80 100', 'legs.quads': '52 204 96 130', 'legs.glutes': '52 222 96 72', 'legs.hams': '52 230 96 120', 'legs.calves': '52 320 96 90', legs: '52 204 96 200' };
  const DEFS = '<defs><linearGradient id="anM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--mus1)"/><stop offset="1" stop-color="var(--mus2)"/></linearGradient><linearGradient id="anL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--lit1)"/><stop offset="1" stop-color="var(--lit2)"/></linearGradient><linearGradient id="anS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--soft1)"/><stop offset="1" stop-color="var(--soft2)"/></linearGradient></defs>';
  function half(list, o) {
    return list.map(([g, z, d]) => {
      const lit = o.zone ? (o.zone.g === g && o.zone.z === z) : o.lit.includes(g);
      const soft = !lit && o.zone && o.zone.g === g;
      const cls = 'mu' + (lit ? ' lit' : soft ? ' soft' : '') + (o.click ? ' click' : '');
      const act = o.click ? ` data-act="mapg" data-v="${g}"` : '';
      return `<path class="${cls}" data-g="${g}"${act} d="${d}"/>`;
    }).join('');
  }
  function figure(side, o, dx) {
    const list = side === 'f' ? FRONT : BACK;
    const h = half(list, o);
    const head = side === 'f' ? '' : '<path class="sk2" d="M86 26 C88 14 112 14 114 26"/>';
    return `<g transform="translate(${dx},0)"><path class="sil" d="${SIL}"/><path class="sil" transform="translate(200,0) scale(-1,1)" d="${SIL}"/>${head}${h}<g transform="translate(200,0) scale(-1,1)">${h}</g></g>`;
  }
  function map(o = {}) {
    o = { lit: [], zone: null, click: false, labels: null, ...o };
    const lb = o.labels || ['', ''];
    return `<svg class="anat" viewBox="0 0 420 456" role="img" aria-label="${o.aria || ''}">${DEFS}${figure('f', o, 0)}${figure('b', o, 220)}<text x="100" y="452" text-anchor="middle">${lb[0]}</text><text x="320" y="452" text-anchor="middle">${lb[1]}</text></svg>`;
  }
  function thumb(g, z) {
    const side = zoneSide(g, z);
    const box = CROP[g + '.' + z] || CROP[g] || '0 0 200 440';
    return `<svg class="anat th" viewBox="${box}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}${figure(side, { lit: z ? [] : [g], zone: z ? { g, z } : null }, 0)}</svg>`;
  }
  return { map, thumb };
})();
