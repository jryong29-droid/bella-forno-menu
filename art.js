/* art.js — ภาพอาหารแบบ SVG วาดด้วยโค้ด (ไล่เฉดสี + เท็กซ์เจอร์) ไม่ต้องพึ่งไฟล์รูป */
const Art = (() => {
  let counter = 0;

  function prng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f = (v) => Math.round(v * 10) / 10;
  const between = (rand, a, b) => a + rand() * (b - a);
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

  // กระจายจุดแบบไม่ทับกันมาก (Poisson-like)
  function scatter(rand, count, R, minD) {
    const pts = [];
    let fails = 0, md = minD, guard = 0;
    while (pts.length < count && guard++ < 8000) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * R;
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (pts.every(p => Math.hypot(p.x - x, p.y - y) >= md)) {
        pts.push({ x: f(x), y: f(y), a: f(rand() * 360) });
        fails = 0;
      } else if (++fails > 40) { md *= 0.93; fails = 0; }
    }
    return pts;
  }
  const at = (p, inner, s) =>
    `<g transform="translate(${p.x} ${p.y}) rotate(${p.a})${s ? ` scale(${s})` : ''}">${inner}</g>`;
  const atFixed = (p, inner) => `<g transform="translate(${p.x} ${p.y})">${inner}</g>`;

  function common(id, seed) {
    return `
<radialGradient id="${id}gloss" cx="35%" cy="28%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="${id}wob" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="${id}crisp" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="${seed + 5}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="${id}grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${seed + 3}" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .40  0 0 0 0 .22  0 0 0 0 .05  1.5 0 0 0 -.6" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in"/></filter>
<filter id="${id}drop" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx=".6" dy="1.4" stdDeviation="1" flood-color="#2a0f00" flood-opacity=".5"/></filter>
<filter id="${id}blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="${id}soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>`;
  }

  const svgOpen = (label) =>
    `<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">`;

  /* ---------------------------------------------------------------- PIZZA */
  const TOP = {
    pepperoni(rand, id) {
      const pts = scatter(rand, 15, 62, 21);
      const pep = pts.map(p => {
        let spots = '';
        for (let i = 0; i < 6; i++) {
          const a = rand() * 6.28, d = rand() * 6.5;
          spots += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, .7, 1.7))}" fill="#6a140a" opacity=".55"/>`;
        }
        return atFixed(p,
          `<circle r="10.6" fill="url(#${id}pep)" stroke="#7a1a0f" stroke-width=".9"/>
           <circle r="9.2" fill="none" stroke="#f08a70" stroke-opacity=".45" stroke-width=".7"/>${spots}
           <ellipse cx="-3.2" cy="-4.4" rx="3.8" ry="1.7" fill="#fff" opacity=".3" transform="rotate(-28)"/>`);
      }).join('');
      const basil = scatter(rand, 6, 58, 26).map(p => at(p,
        `<path d="M0,-8.5 C7.5,-6 8.5,4 0,9.5 C-8.5,4 -7.5,-6 0,-8.5Z" fill="#2f7d32" stroke="#1d5a22" stroke-width=".7"/>
         <path d="M0,-8.5 C7.5,-6 8.5,4 0,9.5 L0,-8.5Z" fill="#43a043" opacity=".7"/>
         <path d="M0,-7.5 L0,8.5" stroke="#9fd68f" stroke-width=".8"/>`)).join('');
      let flakes = '';
      for (let i = 0; i < 30; i++) {
        const a = rand() * 6.28, d = Math.sqrt(rand()) * 70;
        flakes += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, .6, 1.3))}" fill="#c4210f" opacity=".85"/>`;
      }
      return `<g filter="url(#${id}drop)">${pep}${basil}</g>${flakes}`;
    },

    hawaiian(rand, id) {
      const pool = scatter(rand, 34, 66, 15);
      const ham = pool.slice(0, 12).map(p => at(p,
        `<rect x="-8.5" y="-6" width="17" height="12" rx="3" fill="url(#${id}ham)" stroke="#c46e6a" stroke-width=".7"/>
         <path d="M-6,-2.5 Q0,-5 6,-2" stroke="#fff" stroke-opacity=".45" stroke-width="1" fill="none"/>`)).join('');
      const pine = pool.slice(12, 28).map(p => {
        let pts = '';
        for (let k = 0; k < 6; k++) {
          const ang = (k * 60 + rand() * 22) * Math.PI / 180, r = 6.4 + rand() * 2.8;
          pts += `${f(Math.cos(ang) * r)},${f(Math.sin(ang) * r)} `;
        }
        return at(p,
          `<polygon points="${pts}" fill="url(#${id}pine)" stroke="#d9a51c" stroke-width=".7" stroke-linejoin="round"/>
           <path d="M-3.5,-1 L3,-3" stroke="#fffbc4" stroke-width="1" stroke-linecap="round" opacity=".8"/>`);
      }).join('');
      const peppers = pool.slice(28).map(p => at(p,
        `<path d="M-7,2 Q0,-6 7,2" fill="none" stroke="#3f8a2c" stroke-width="3.2" stroke-linecap="round"/>
         <path d="M-5,0 Q0,-4.5 5,0" fill="none" stroke="#8fd070" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`)).join('');
      return `<g filter="url(#${id}drop)">${ham}${pine}${peppers}</g>`;
    },

    seafood(rand, id) {
      const shrimpPts = scatter(rand, 7, 56, 33);
      const pool = [...new Array(7).fill(null), ...scatter(rand, 31, 66, 16)];
      const shrimp = shrimpPts.map(p => at(p,
        `<g>
          <path d="M-11,7 C-15,-6 -4,-13 6,-10 C13,-8 15,0 11,8" fill="none" stroke="#c4552a" stroke-width="10" stroke-linecap="round"/>
          <path d="M-11,7 C-15,-6 -4,-13 6,-10 C13,-8 15,0 11,8" fill="none" stroke="#f08c5c" stroke-width="8.2" stroke-linecap="round"/>
          <path d="M-11,7 C-15,-6 -4,-13 6,-10 C13,-8 15,0 11,8" fill="none" stroke="#c8501f" stroke-width="8.2" stroke-dasharray=".9 3.2"/>
          <path d="M-10,4 C-12,-6 -3,-11 5,-9" fill="none" stroke="#ffd2b0" stroke-width="2" stroke-linecap="round" opacity=".85"/>
          <path d="M11,8 l6,2.5 l-1,-7 l-6,1.5z" fill="#f5a67b" stroke="#c4552a" stroke-width=".6"/>
         </g>`, 1)).join('');
      const squid = pool.slice(7, 17).map(p => atFixed(p,
        `<circle r="5.6" fill="none" stroke="#f7ecd6" stroke-width="3.8"/>
         <circle r="5.6" fill="none" stroke="#cdb98f" stroke-width=".6" opacity=".8"/>
         <circle r="7.4" fill="none" stroke="#fff" stroke-width=".7" opacity=".5" stroke-dasharray="3 9"/>`)).join('');
      const crab = pool.slice(17, 22).map(p => at(p,
        `<rect x="-9.5" y="-3.2" width="19" height="6.4" rx="2" fill="#fbeee1" stroke="#d7b9a3" stroke-width=".5"/>
         <rect x="-9.5" y="-3.2" width="19" height="2.6" rx="1.3" fill="#e04a35"/>`)).join('');
      const strips = pool.slice(22, 32).map((p, i) => at(p,
        `<path d="M-7,2 Q0,-6 7,2" fill="none" stroke="${i % 3 === 0 ? '#e9a923' : '#4f9f38'}" stroke-width="3" stroke-linecap="round"/>
         <path d="M-5,0 Q0,-4.5 5,0" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".45"/>`)).join('');
      const onion = pool.slice(32).map(p => at(p,
        `<path d="M-6,2 Q0,-5 6,2" fill="none" stroke="#c76ba0" stroke-width="1.8" stroke-linecap="round"/>`)).join('');
      let parsley = '';
      for (let i = 0; i < 26; i++) {
        const a = rand() * 6.28, d = Math.sqrt(rand()) * 70;
        parsley += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, .8, 1.6))}" fill="#2f8a35"/>`;
      }
      return `<g filter="url(#${id}drop)">${onion}${strips}${crab}${squid}${shrimp}</g>${parsley}`;
    },

    hamcheese(rand, id) {
      const pool = scatter(rand, 26, 66, 17);
      const cheese = pool.slice(0, 9).map(p => atFixed(p,
        `<ellipse rx="${f(between(rand, 5, 8))}" ry="${f(between(rand, 4, 6.5))}" fill="#fffbe2" opacity=".9" filter="url(#${id}soft)"/>`)).join('');
      const ham = pool.slice(9, 18).map(p => at(p,
        `<path d="M-13,-3 C-13,-11 13,-11 13,-3 C14,7 -12,9 -13,-3Z" fill="url(#${id}ham)" stroke="#c46e6a" stroke-width=".8"/>
         <path d="M-9,2 Q0,-6 9,1" fill="none" stroke="#c46e6a" stroke-width=".9" opacity=".8"/>
         <path d="M-8,-5 Q0,-8 8,-5" fill="none" stroke="#fff" stroke-width="1.2" opacity=".4" stroke-linecap="round"/>`)).join('');
      const olives = pool.slice(18).map(p => atFixed(p,
        `<circle r="5.2" fill="#2b2623" stroke="#111" stroke-width=".6"/>
         <circle r="2" fill="#e9c15a"/>
         <path d="M-3.6,-2.2 A4.4,4.4 0 0 1 0.5,-4.3" fill="none" stroke="#fff" stroke-width=".9" opacity=".5" stroke-linecap="round"/>`)).join('');
      let oregano = '';
      for (let i = 0; i < 34; i++) {
        const a = rand() * 6.28, d = Math.sqrt(rand()) * 70;
        oregano += `<rect x="${f(Math.cos(a) * d)}" y="${f(Math.sin(a) * d)}" width="${f(between(rand, 1.8, 3))}" height="1" fill="#4b7d2a" transform="rotate(${f(rand() * 180)} ${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)})"/>`;
      }
      return `${cheese}<g filter="url(#${id}drop)">${ham}${olives}</g>${oregano}`;
    }
  };

  function pizza(kind, labelTh) {
    const id = 'a' + (++counter) + '_';
    const seed = (hash(kind) % 40) + 2;
    const rand = prng(hash(kind) * 13 + 5);

    // รอยไหม้/ฟองอากาศที่ขอบแป้ง
    let crust = '';
    for (let i = 0; i < 52; i++) {
      const ang = rand() * Math.PI * 2, r = 80 + rand() * 10;
      crust += `<ellipse cx="${f(Math.cos(ang) * r)}" cy="${f(Math.sin(ang) * r)}" rx="${f(between(rand, 2, 5.5))}" ry="${f(between(rand, 1.4, 3.2))}" transform="rotate(${f(ang * 180 / Math.PI)} ${f(Math.cos(ang) * r)} ${f(Math.sin(ang) * r)})" fill="#7a3a0e" opacity="${f(between(rand, .22, .55))}"/>`;
    }
    for (let i = 0; i < 20; i++) {
      const ang = rand() * Math.PI * 2, r = 81 + rand() * 9;
      crust += `<ellipse cx="${f(Math.cos(ang) * r)}" cy="${f(Math.sin(ang) * r)}" rx="${f(between(rand, 1.5, 3.5))}" ry="${f(between(rand, 1, 2))}" fill="#fff3d2" opacity="${f(between(rand, .25, .5))}"/>`;
    }
    // ชีสละลาย
    let melt = '';
    for (let i = 0; i < 16; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 64, r = between(rand, 5, 13);
      melt += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(r)}" fill="#fff4bc" opacity="${f(between(rand, .3, .55))}"/>`;
    }
    for (let i = 0; i < 12; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 66, r = between(rand, 3, 8);
      melt += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(r)}" fill="#d28a2a" opacity="${f(between(rand, .22, .4))}"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const a = rand() * 6.28, d = 62 + rand() * 12;
      melt += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, 3, 6))}" fill="#c93a24" opacity=".5"/>`;
    }
    let cuts = '';
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 + 22.5) * Math.PI / 180;
      cuts += `<line x1="0" y1="0" x2="${f(Math.cos(a) * 91)}" y2="${f(Math.sin(a) * 91)}" stroke="#4a2509" stroke-opacity=".5" stroke-width="1.3"/>
               <line x1=".9" y1=".9" x2="${f(Math.cos(a) * 91 + .9)}" y2="${f(Math.sin(a) * 91 + .9)}" stroke="#fff2c0" stroke-opacity=".28" stroke-width=".8"/>`;
    }
    const toppings = TOP[kind](prng(hash(kind) * 7 + 3), id);

    return `${svgOpen(labelTh)}
<defs>${common(id, seed)}
<radialGradient id="${id}crust" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#f6cf86"/><stop offset=".7" stop-color="#e2a24c"/><stop offset="1" stop-color="#b86a22"/></radialGradient>
<radialGradient id="${id}cheese" cx="45%" cy="42%" r="62%"><stop offset="0" stop-color="#fdeaa0"/><stop offset=".65" stop-color="#f5cf63"/><stop offset="1" stop-color="#e5a93a"/></radialGradient>
<radialGradient id="${id}board" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#a4713f"/><stop offset="1" stop-color="#5c3a1d"/></radialGradient>
<radialGradient id="${id}pep" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="#e0583f"/><stop offset=".6" stop-color="#bd3322"/><stop offset="1" stop-color="#8f1f13"/></radialGradient>
<linearGradient id="${id}ham" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9c4bb"/><stop offset="1" stop-color="#dd817d"/></linearGradient>
<linearGradient id="${id}pine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffeb82"/><stop offset="1" stop-color="#f0bd2a"/></linearGradient>
</defs>
<ellipse cx="113" cy="118" rx="102" ry="100" fill="#000" opacity=".35" filter="url(#${id}blur)"/>
<circle cx="110" cy="110" r="106" fill="url(#${id}board)"/>
<circle cx="110" cy="110" r="106" fill="#000" filter="url(#${id}grain)" opacity=".45"/>
<circle cx="110" cy="110" r="105" fill="none" stroke="#3a210f" stroke-opacity=".55" stroke-width="1.6"/>
<g transform="translate(110 110)">
  <circle r="93" cy="3" fill="#000" opacity=".45" filter="url(#${id}blur)"/>
  <circle r="92" fill="url(#${id}crust)" filter="url(#${id}wob)"/>
  ${crust}
  <circle r="79" fill="#b52e22" filter="url(#${id}wob)"/>
  <circle r="76" fill="url(#${id}cheese)" filter="url(#${id}wob)"/>
  <g filter="url(#${id}soft)">${melt}</g>
  ${toppings}
  <circle r="92" fill="#000" filter="url(#${id}grain)" opacity=".5"/>
  ${cuts}
  <circle r="92" fill="url(#${id}gloss)"/>
</g></svg>`;
  }

  /* ------------------------------------------------------- SPINACH BAKE */
  function spinach() {
    const id = 'a' + (++counter) + '_';
    const rand = prng(4242);
    let leaves = '';
    const clusters = scatter(rand, 10, 58, 20);
    clusters.forEach(c => {
      for (let i = 0; i < 9; i++) {
        const lx = c.x + between(rand, -9, 9), ly = c.y + between(rand, -9, 9), a = rand() * 360;
        const col = ['#2c6a28', '#3a8734', '#245c24', '#4a9a3d'][Math.floor(rand() * 4)];
        leaves += `<g transform="translate(${f(lx)} ${f(ly)}) rotate(${f(a)})"><ellipse rx="10.5" ry="5.6" fill="${col}" stroke="#1c4a1d" stroke-width=".5"/><path d="M-9,0 L9,0" stroke="#8cc87a" stroke-width=".7" opacity=".8"/></g>`;
      }
    });
    let blobs = '';
    scatter(rand, 15, 60, 24).forEach(p => {
      blobs += `<circle cx="${p.x}" cy="${p.y}" r="${f(between(rand, 8, 15))}" fill="url(#${id}ch)"/>`;
    });
    let toasted = '';
    for (let i = 0; i < 16; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 62;
      toasted += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, 4, 10))}" fill="#b36a1c" opacity="${f(between(rand, .5, .8))}"/>`;
    }
    for (let i = 0; i < 14; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 64;
      toasted += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, 1.6, 4))}" fill="#8a4a14" opacity=".5"/>`;
    }
    let lights = '';
    for (let i = 0; i < 14; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 62;
      lights += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, 4, 9))}" fill="#fff0b0" opacity="${f(between(rand, .12, .28))}"/>`;
    }
    let bubbles = '';
    for (let i = 0; i < 10; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 58, r = between(rand, 3, 6.5);
      bubbles += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(r)}" fill="#f4d37a" stroke="#fff3c4" stroke-width=".9" opacity=".85"/>
                  <circle cx="${f(Math.cos(a) * d - r * .3)}" cy="${f(Math.sin(a) * d - r * .35)}" r="${f(r * .3)}" fill="#fff" opacity=".6"/>`;
    }
    let herbs = '';
    for (let i = 0; i < 34; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 66;
      herbs += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(between(rand, .6, 1.4))}" fill="${i % 2 ? '#c4361a' : '#2f7d2f'}" opacity=".85"/>`;
    }
    return `${svgOpen('ผักโขมอบชีส')}
<defs>${common(id, 9)}
<radialGradient id="${id}plate" cx="40%" cy="32%" r="80%"><stop offset="0" stop-color="#4a413c"/><stop offset="1" stop-color="#1e1815"/></radialGradient>
<radialGradient id="${id}dish" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8cfbf"/></radialGradient>
<radialGradient id="${id}ch" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fbe08a"/><stop offset="1" stop-color="#eab94a"/></radialGradient>
<clipPath id="${id}clip"><circle r="71"/></clipPath>
</defs>
<ellipse cx="113" cy="118" rx="102" ry="100" fill="#000" opacity=".35" filter="url(#${id}blur)"/>
<circle cx="110" cy="110" r="106" fill="url(#${id}plate)"/>
<circle cx="110" cy="110" r="104" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/>
<rect x="4" y="94" width="30" height="32" rx="14" fill="url(#${id}dish)" stroke="#b9ae9a" stroke-width="1"/>
<rect x="186" y="94" width="30" height="32" rx="14" fill="url(#${id}dish)" stroke="#b9ae9a" stroke-width="1"/>
<circle cx="110" cy="110" r="88" fill="#000" opacity=".4" filter="url(#${id}blur)" transform="translate(2 5)"/>
<circle cx="110" cy="110" r="86" fill="url(#${id}dish)" stroke="#b9ae9a" stroke-width="1.2"/>
<circle cx="110" cy="110" r="77" fill="#e8e0cf" stroke="#c9bfab" stroke-width="1"/>
<g transform="translate(110 110)">
  <circle r="72" fill="#d8b866"/>
  <g clip-path="url(#${id}clip)">
    ${leaves}
    <g filter="url(#${id}wob)">${blobs}</g>
    <g filter="url(#${id}soft)">${lights}${toasted}</g>
    ${bubbles}
    <g filter="url(#${id}drop)">${herbs}</g>
    <circle r="72" fill="#000" filter="url(#${id}grain)" opacity=".5"/>
    <circle r="68" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="8" filter="url(#${id}soft)"/>
  </g>
  <circle r="72" fill="url(#${id}gloss)"/>
</g></svg>`;
  }

  /* ----------------------------------------------------- FRIED CHICKEN */
  function chicken() {
    const id = 'a' + (++counter) + '_';
    const rand = prng(777);

    function piece(x, y, rot, type) {
      const body = type === 'drum'
        ? 'M-24,0 C-24,-15 -2,-19 12,-12 C20,-8 24,-4 25,-3 L25,3 C24,5 20,9 12,13 C-2,19 -24,15 -24,0Z'
        : 'M-27,-2 C-28,-18 0,-23 17,-14 C31,-7 31,12 14,18 C-2,24 -27,14 -27,-2Z';
      let bumps = '';
      for (let i = 0; i < 34; i++) {
        const a = rand() * 6.28, d = Math.sqrt(rand());
        const bx = Math.cos(a) * d * (type === 'drum' ? 20 : 23), by = Math.sin(a) * d * (type === 'drum' ? 11 : 14);
        bumps += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(between(rand, 1.4, 3.8))}" fill="${i % 3 ? '#f7c874' : '#9c5412'}" opacity="${f(between(rand, .3, .55))}"/>`;
      }
      const bone = type === 'drum'
        ? `<rect x="22" y="-3.6" width="17" height="7.2" fill="#f1e6cf" stroke="#cdbc98" stroke-width=".7"/>
           <circle cx="40" cy="-4.2" r="5" fill="#f1e6cf" stroke="#cdbc98" stroke-width=".7"/>
           <circle cx="40" cy="4.2" r="5" fill="#f1e6cf" stroke="#cdbc98" stroke-width=".7"/>
           <path d="M26,-2 L38,-2" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>` : '';
      return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1.14)" filter="url(#${id}drop)">
        ${bone}
        <path d="${body}" fill="url(#${id}meat)" stroke="#7a3f0c" stroke-width="1" filter="url(#${id}crisp)"/>
        <g clip-path="url(#${id}${type})">${bumps}
          <ellipse cx="-4" cy="-7" rx="${type === 'drum' ? 12 : 15}" ry="3" fill="#fff0c0" opacity=".32" transform="rotate(-8)"/></g>
      </g>`;
    }

    let leaves = '';
    for (let i = 0; i < 3; i++) {
      const bx = 150 + i * 6, by = 40 + i * 5;
      for (let k = 0; k < 6; k++) {
        const a = rand() * 360;
        leaves += `<ellipse cx="${f(bx + between(rand, -8, 8))}" cy="${f(by + between(rand, -8, 8))}" rx="5.5" ry="3.2" fill="${k % 2 ? '#3d8a36' : '#2d6f2a'}" transform="rotate(${f(a)} ${bx} ${by})"/>`;
      }
    }
    let weave = '';
    for (let i = 0; i < 40; i++) {
      const a = i * 9 * Math.PI / 180;
      weave += `<rect x="${f(110 + Math.cos(a) * 98 - 2.5)}" y="${f(110 + Math.sin(a) * 98 - 5)}" width="5" height="10" rx="1.5" fill="${i % 2 ? '#a8733f' : '#8a5a2c'}" transform="rotate(${i * 9 + 90} ${f(110 + Math.cos(a) * 98)} ${f(110 + Math.sin(a) * 98)})"/>`;
    }
    let chili = '';
    for (let i = 0; i < 14; i++) {
      const a = rand() * 6.28, d = Math.sqrt(rand()) * 12;
      chili += `<circle cx="${f(176 + Math.cos(a) * d)}" cy="${f(172 + Math.sin(a) * d)}" r="${f(between(rand, .5, 1.1))}" fill="#7a1308" opacity=".7"/>`;
    }

    return `${svgOpen('ไก่ทอดกรอบ')}
<defs>${common(id, 14)}
<radialGradient id="${id}meat" cx="42%" cy="35%" r="75%"><stop offset="0" stop-color="#f6bd66"/><stop offset=".55" stop-color="#d98a2b"/><stop offset="1" stop-color="#9a5314"/></radialGradient>
<radialGradient id="${id}sauce" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ff6a45"/><stop offset=".6" stop-color="#d82f1a"/><stop offset="1" stop-color="#9c1708"/></radialGradient>
<radialGradient id="${id}liner" cx="50%" cy="45%" r="55%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient>
<pattern id="${id}gp" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fffaf0"/><rect width="10" height="20" fill="#d8392b" opacity=".3"/><rect width="20" height="10" fill="#d8392b" opacity=".3"/></pattern>
<clipPath id="${id}drum"><path d="M-24,0 C-24,-15 -2,-19 12,-12 C20,-8 24,-4 25,-3 L25,3 C24,5 20,9 12,13 C-2,19 -24,15 -24,0Z"/></clipPath>
<clipPath id="${id}thigh"><path d="M-27,-2 C-28,-18 0,-23 17,-14 C31,-7 31,12 14,18 C-2,24 -27,14 -27,-2Z"/></clipPath>
</defs>
<ellipse cx="113" cy="118" rx="102" ry="100" fill="#000" opacity=".4" filter="url(#${id}blur)"/>
<circle cx="110" cy="110" r="104" fill="#6a3f1f"/>
${weave}
<circle cx="110" cy="110" r="94" fill="#5a3418"/>
<circle cx="110" cy="110" r="91" fill="url(#${id}gp)"/>
<circle cx="110" cy="110" r="91" fill="url(#${id}liner)"/>
${piece(84, 86, -30, 'thigh')}
${piece(82, 140, 205, 'drum')}
${piece(138, 134, 150, 'thigh')}
${piece(138, 80, 18, 'drum')}
${piece(108, 112, 95, 'drum')}
<g filter="url(#${id}drop)">${leaves}</g>
<g transform="translate(44 168) rotate(-32)" filter="url(#${id}drop)">
  <path d="M-17,0 A17,17 0 0 1 17,0 Z" fill="#f4d43c" stroke="#d8b21e" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M-13.5,-0.5 A13.5,13.5 0 0 1 13.5,-0.5 Z" fill="#fbe97e"/>
  <path d="M0,-0.5 L0,-13 M-6.5,-0.5 L-9,-11.5 M6.5,-0.5 L9,-11.5" stroke="#fff8c9" stroke-width="1" opacity=".8"/>
</g>
<g filter="url(#${id}drop)">
  <circle cx="176" cy="172" r="22" fill="#f6f2ea" stroke="#cfc6b3" stroke-width="1.2"/>
  <circle cx="176" cy="172" r="16.5" fill="url(#${id}sauce)"/>
  <ellipse cx="170" cy="166" rx="6" ry="3" fill="#fff" opacity=".45" transform="rotate(-30 170 166)"/>
  ${chili}
</g>
<circle cx="110" cy="110" r="104" fill="url(#${id}gloss)" opacity=".5"/>
</svg>`;
  }

  /* ----------------------------------------------------------------- COLA */
  function cola() {
    const id = 'a' + (++counter) + '_';
    const rand = prng(2024);
    const glass = 'M64,36 L156,36 L146,196 Q146,204 138,204 L82,204 Q74,204 74,196 Z';
    const liquid = 'M67.5,60 L152.5,60 L144.5,190 Q144,195 139,195 L81,195 Q76,195 75.5,190 Z';

    const cubes = [[88, 80, -14, 25], [127, 74, 14, 24], [104, 114, -6, 26], [132, 142, 22, 24], [88, 156, 10, 25], [112, 178, -12, 20]]
      .map(([x, y, r, s]) => `<g transform="translate(${x} ${y}) rotate(${r})">
        <rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="5" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-opacity=".7" stroke-width="1.3"/>
        <rect x="${-s / 2 + 4}" y="${-s / 2 + 4}" width="${s - 8}" height="${s - 8}" rx="3" fill="none" stroke="#fff" stroke-opacity=".3"/>
        <path d="M${-s / 2 + 3},${-s / 2 + 8} L${-s / 2 + 8},${-s / 2 + 3}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></g>`).join('');
    let bubbles = '';
    for (let i = 0; i < 46; i++) {
      const y = between(rand, 66, 190), half = 41 - (y - 60) * .05;
      bubbles += `<circle cx="${f(110 + between(rand, -half, half))}" cy="${f(y)}" r="${f(between(rand, .8, 2.5))}" fill="none" stroke="#ffd9b0" stroke-width=".7" opacity="${f(between(rand, .3, .7))}"/>`;
    }
    let foam = '';
    for (let i = 0; i < 26; i++) {
      foam += `<circle cx="${f(between(rand, 69, 151))}" cy="${f(between(rand, 54, 64))}" r="${f(between(rand, 2.2, 5.2))}" fill="#f2e2c6" stroke="#c9a97c" stroke-width=".6"/>`;
    }
    let drops = '';
    for (let i = 0; i < 26; i++) {
      const y = between(rand, 70, 192), x = i % 2 ? 66 + (y - 36) * .0625 + between(rand, 2, 10) : 154 - (y - 36) * .0625 - between(rand, 2, 10);
      const ry = between(rand, 1.4, 3.2);
      drops += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(ry * .65)}" ry="${f(ry)}" fill="#fff" opacity="${f(between(rand, .25, .55))}"/>
                <circle cx="${f(x - .4)}" cy="${f(y - ry * .4)}" r=".5" fill="#fff" opacity=".9"/>`;
    }
    return `${svgOpen('น้ำโคล่าใส่น้ำแข็ง')}
<defs>${common(id, 21)}
<linearGradient id="${id}liq" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a0d05"/><stop offset=".22" stop-color="#4d1c0b"/><stop offset=".55" stop-color="#63270f"/><stop offset=".85" stop-color="#34120a"/><stop offset="1" stop-color="#200904"/></linearGradient>
<linearGradient id="${id}liqv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5612a" stop-opacity=".5"/><stop offset=".35" stop-color="#b5612a" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<linearGradient id="${id}hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="${id}gl"><path d="${glass}"/></clipPath>
<clipPath id="${id}lq"><path d="${liquid}"/></clipPath>
</defs>
<ellipse cx="110" cy="206" rx="54" ry="8" fill="#000" opacity=".45" filter="url(#${id}blur)"/>
<path d="${glass}" fill="#fff" fill-opacity=".07"/>
<g>
  <line x1="116" y1="152" x2="143" y2="2" stroke="#fff" stroke-width="7.5"/>
  <line x1="116" y1="152" x2="143" y2="2" stroke="#d9362a" stroke-width="7.5" stroke-dasharray="7 7"/>
</g>
<line x1="143" y1="2" x2="146" y2="-14" stroke="#fff" stroke-width="7.5" opacity="0"/>
<path d="${liquid}" fill="url(#${id}liq)" opacity=".94"/>
<path d="${liquid}" fill="url(#${id}liqv)"/>
<g clip-path="url(#${id}lq)">${bubbles}</g>
<g clip-path="url(#${id}gl)">${cubes}</g>
<ellipse cx="110" cy="60" rx="42" ry="4.5" fill="#e6cfa8"/>
${foam}
<ellipse cx="110" cy="36" rx="46" ry="6.5" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".65" stroke-width="1.4"/>
<path d="${glass}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linejoin="round"/>
<path d="M76,192 Q76,200 84,200 L136,200 Q144,200 144,192" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
<rect x="66" y="42" width="7" height="146" rx="3.5" fill="url(#${id}hl)" transform="skewX(3.6)" opacity=".8"/>
<rect x="153" y="48" width="3.5" height="128" rx="1.7" fill="url(#${id}hl)" opacity=".5" transform="skewX(-3.6)"/>
${drops}
<g transform="translate(70 40) rotate(-18)" filter="url(#${id}drop)">
  <ellipse rx="22" ry="17" fill="#f1d93a" stroke="#d5b81d" stroke-width="2.4"/>
  <ellipse rx="18" ry="13.5" fill="#fbed86"/>
  <path d="M0,0 L0,-13 M0,0 L11,-7 M0,0 L11,7 M0,0 L0,13 M0,0 L-11,7 M0,0 L-11,-7" stroke="#fff8c4" stroke-width="1" opacity=".85"/>
  <path d="M0,0 L22,0" stroke="#d5b81d" stroke-width="1.4"/>
</g>
</svg>`;
  }

  const MAKE = {
    hawaiian: () => pizza('hawaiian', 'พิซซ่าฮาวายเอี้ยน'),
    seafood: () => pizza('seafood', 'พิซซ่าซีฟู้ด'),
    hamcheese: () => pizza('hamcheese', 'พิซซ่าแฮมชีส'),
    pepperoni: () => pizza('pepperoni', 'พิซซ่าเปปเปอร์โรนี'),
    spinach, chicken, cola
  };

  return { render: (name) => MAKE[name](), glow: {
    hawaiian: '#6b5522', seafood: '#1f5160', hamcheese: '#664030', pepperoni: '#7a2a1c',
    spinach: '#2a5a30', chicken: '#7a4a14', cola: '#6a1f18'
  } };
})();
