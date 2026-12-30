// Kunang-kunang yang menemani kursor. Saat nama di bar jadi pil, ia mampir dan membujuk wajah yang ngambek.
// Di layar sentuh ia hanya datang untuk pil itu, lalu pergi lagi.
const teman = document.querySelector('.teman'), bar = document.querySelector('.bar');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const berkursor = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const kelas = (n, v) => teman.classList.toggle(n, v);
  let x = innerWidth / 2, y = 43, vx = 0, vy = 0, kursor = null, tujuan = null, pandang = null, jalan = false, lalu = 0, jam = [], diam;

  // Titik di sekitar tengah pil, dan tempat menunggu di dekat kursor.
  const pil = (dx, dy) => () => { const r = bar.getBoundingClientRect(); return [innerWidth / 2 + dx, r.top + r.height / 2 + dy]; };
  const dekatKursor = () => {
    if (!kursor) { const r = bar.getBoundingClientRect(); return [Math.min(r.right + 44, innerWidth - 34), r.right + 78 < innerWidth ? r.top + 32 : r.bottom + 34]; }
    return [kursor[0] + (kursor[0] > innerWidth - 90 ? -48 : 46), kursor[1] + (kursor[1] > innerHeight - 80 ? -40 : 40)];
  };
  const bangun = () => { kelas('tidur', false); clearTimeout(diam); diam = setTimeout(() => tujuan || kelas('tidur', true), 7000); };
  const pulang = () => { tujuan = null; bangun(); if (!berkursor) { tujuan = () => [innerWidth + 60, 120]; jam.push(setTimeout(() => kelas('pergi', true), 500)); } terbang(); };

  const gambar = () => {
    teman.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${Math.max(-24, Math.min(24, vx * .035)).toFixed(1)}deg)`;
    const lihat = tujuan ? (pandang || pil(0, 0))() : kursor || [x, y], a = lihat[0] - x, b = lihat[1] - y, j = Math.hypot(a, b) || 1, k = Math.min(1, j / 40);
    teman.style.setProperty('--lx', (a / j * 3.2 * k).toFixed(1) + 'px'); teman.style.setProperty('--ly', (b / j * 2.4 * k).toFixed(1) + 'px');
  };
  const langkah = w => {
    const dt = Math.min(.032, (w - lalu) / 1000 || .016); lalu = w;
    const [tx, ty] = (tujuan || dekatKursor)();
    vx += ((tx - x) * 62 - vx * 12.5) * dt; vy += ((ty - y) * 62 - vy * 12.5) * dt;
    x += vx * dt; y += vy * dt; gambar();
    if (Math.hypot(tx - x, ty - y) < .3 && Math.hypot(vx, vy) < 3) { vx = vy = 0; gambar(); jalan = false; } else requestAnimationFrame(langkah);
  };
  const terbang = () => { if (!jalan) { jalan = true; lalu = performance.now(); requestAnimationFrame(langkah); } };

  const lompat = () => { kelas('lompat', false); void teman.offsetWidth; kelas('lompat', true); };
  const cinta = () => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'cinta'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M12 21C5 15.5 2 12 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 4-3 7.5-10 13z"/>'; document.body.append(s);
    const [px, py] = pil(0, 0)(), ke = (px - x) * .55;
    s.animate([{ transform: `translate(${x}px,${y - 14}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x + ke * .4}px,${y - 30}px) scale(1.15)`, opacity: 1, offset: .35 }, { transform: `translate(${x + ke}px,${py - 26}px) scale(.7)`, opacity: 0 }], { duration: 950, easing: 'ease-out' }).onfinish = () => s.remove();
  };

  const naskah = daftar => { jam.forEach(clearTimeout); jam = []; kelas('gembira', false); kelas('tidur', false); kelas('ajak', false); pandang = null; clearTimeout(diam); daftar.forEach(([ms, f]) => jam.push(setTimeout(f, ms))); };
  const ke = (dx, dy) => () => { tujuan = pil(dx, dy); terbang(); };
  const senang = v => () => kelas('gembira', v);

  // Halaman baru dibuka: keluar dari balik pil nama, menyapa, lalu menuju kursor.
  teman.hidden = false; kelas('pergi', true); gambar();
  naskah([[420, () => { kelas('pergi', false); ke(98, -2)(); }], [800, () => { senang(true)(); lompat(); }], [1500, () => { senang(false)(); pulang(); }]]);

  // Sekali setelah bar terbuka: mencolek nama dua kali dan mengajak mengekliknya. Batal kalau pengunjung sudah mengekliknya duluan.
  const nama = bar.querySelector('.nama'), balon = teman.querySelector('.balon'); balon.textContent = berkursor ? 'Klik ini' : 'Ketuk ini';
  const bawahNama = d => () => { const r = nama.getBoundingClientRect(); return [r.left + r.width / 2, bar.getBoundingClientRect().bottom + d]; };
  const dekati = d => () => { tujuan = bawahNama(d); pandang = bawahNama(-30); terbang(); };
  const colek = () => { dekati(4)(); jam.push(setTimeout(() => {
    nama.animate({ transform: ['none', 'translateY(-5px) scale(1.09)', 'none'], offset: [0, .35, 1] }, { duration: 500, easing: 'ease-out' });
    nama.animate([{ opacity: .38, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(1.18)' }], { duration: 700, easing: 'ease-out', pseudoElement: '::after' });
  }, 150), setTimeout(dekati(28), 260)); };
  let ajakan = setTimeout(() => {
    if (document.querySelector('dialog[open]')) return;
    if (!berkursor) { x = innerWidth + 40; y = 130; vx = vy = 0; gambar(); kelas('pergi', false); }
    naskah([[0, dekati(28)], [750, () => kelas('ajak', true)], [1000, colek], [1850, colek], [3250, () => kelas('ajak', false)], [3500, () => { pandang = null; pulang(); }]]);
  }, 4200);

  // Pil diketuk: menyapa dari kanan, dicuekin, pindah ke kiri lewat bawah, dicuekin lagi, memberi hati, akhirnya baikan.
  addEventListener('pil', e => {
    clearTimeout(ajakan);
    if (!e.detail) { naskah([]); return pulang(); }
    if (!berkursor && teman.classList.contains('pergi')) { x = innerWidth + 40; y = 130; vx = vy = 0; gambar(); kelas('pergi', false); }
    naskah([[150, ke(100, 2)], [1000, lompat], [2000, ke(0, 62)], [2260, ke(-100, 2)], [2900, cinta], [3120, cinta], [3250, () => { senang(true)(); lompat(); }], [4000, senang(false)]]);
  });

  if (berkursor) {
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      kursor = [e.clientX, e.clientY]; if (tujuan) return;
      bangun(); if (!document.querySelector('dialog[open]')) { kelas('gembira', !!e.target.closest?.('a,button')); terbang(); }
    }, { passive: true });
    addEventListener('pointerdown', () => { if (!tujuan && !document.querySelector('dialog[open]')) { bangun(); lompat(); } });
  }
  addEventListener('resize', terbang);
}
