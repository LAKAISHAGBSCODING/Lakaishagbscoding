// Kunang-kunang yang menemani kursor. Saat nama di bar jadi pil, ia mampir dan membujuk wajah yang ngambek.
// Di layar sentuh ia berkeliling sendiri, mendatangi tempat yang disentuh, dan ikut terbawa saat halaman digulir.
const teman = document.querySelector('.teman'), bar = document.querySelector('.bar');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const berkursor = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const kelas = (n, v) => teman.classList.toggle(n, v);
  let arah = [46, 40], dikejar = 0, langkahLalu = 0, tersinggung = false; // letak di dekat kursor, dan seberapa jauh kursor mengejar
  let x = innerWidth / 2, y = 43, vx = 0, vy = 0, kursor = null, tujuan = null, pandang = null, jalan = false, lalu = 0, jam = [], diam;

  // Titik di sekitar tengah pil, dan tempat menunggu di dekat kursor.
  const pil = (dx, dy) => () => { const r = bar.getBoundingClientRect(); return [innerWidth / 2 + dx, r.top + r.height / 2 + dy]; };
  let rumah = [innerWidth - 44, innerHeight * .4], sentuh = 0;
  const dekatKursor = () => {
    if (!berkursor) return kursor && performance.now() - sentuh < 2600 ? [Math.max(40, Math.min(innerWidth - 40, kursor[0])), Math.max(110, kursor[1] - 74)] : rumah;
    if (!kursor) { const r = bar.getBoundingClientRect(); return [Math.min(r.right + 44, innerWidth - 34), r.right + 78 < innerWidth ? r.top + 32 : r.bottom + 34]; }
const taruh = (k, a, batas) => { const h = k + a; return h < 34 || h > batas - 34 ? k - a : h; };
    return [taruh(kursor[0], arah[0], innerWidth), taruh(kursor[1], arah[1], innerHeight)];
  };
  const bangun = () => { kelas('tidur', false); clearTimeout(diam); diam = setTimeout(() => tujuan || kelas('tidur', true), berkursor ? 7000 : 26000); };
  const pulang = () => { tujuan = null; bangun(); terbang(); };

  const gambar = () => {
    kelas('pinggir', x > innerWidth - 130);
    teman.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${Math.max(-24, Math.min(24, vx * .035)).toFixed(1)}deg)`;
    const lihat = tujuan ? (pandang || pil(0, 0))() : kursor || [x, y], a = lihat[0] - x, b = lihat[1] - y, j = Math.hypot(a, b) || 1, k = Math.min(1, j / 40) * (teman.classList.contains('marah') ? -1 : 1); // ngambek: matanya malah menjauh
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

  const naskah = daftar => { jam.forEach(clearTimeout); jam = []; kelas('gembira', false); kelas('tidur', false); for (const n of ['ajak', 'takut', 'marah']) kelas(n, false); pandang = null; tersinggung = false; dikejar = 0; clearTimeout(diam); daftar.forEach(([ms, f]) => jam.push(setTimeout(f, ms))); };
  const ke = (dx, dy) => () => { tujuan = pil(dx, dy); terbang(); };
  const senang = v => () => kelas('gembira', v);

  teman.hidden = false; kelas('pergi', true); gambar();

  // Setelah bar terbuka, lalu tiap 30 detik: mencolek nama dua kali dan mengajak mengekliknya.
  const nama = bar.querySelector('.nama'), balon = teman.querySelector('.balon'); balon.textContent = berkursor ? 'Klik ini' : 'Ketuk ini';
  const bawahNama = d => () => { const r = nama.getBoundingClientRect(); return [r.left + r.width / 2, bar.getBoundingClientRect().bottom + d]; };
  const dekati = d => () => { tujuan = bawahNama(d); pandang = bawahNama(-30); terbang(); };
  const colek = () => { dekati(4)(); jam.push(setTimeout(() => {
    nama.animate({ transform: ['none', 'translateY(-5px) scale(1.09)', 'none'], offset: [0, .35, 1] }, { duration: 500, easing: 'ease-out' });
    nama.animate([{ opacity: .38, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(1.18)' }], { duration: 700, easing: 'ease-out', pseudoElement: '::after' });
  }, 150), setTimeout(dekati(28), 260)); };
  let ajakan, sudah = false;
  const jadwal = ms => { clearTimeout(ajakan); ajakan = setTimeout(ajak, ms); };
  const ajak = () => {
    if (document.hidden || tujuan || document.querySelector('dialog[open],.menu:not([hidden]),.daftar:not([hidden])')) return jadwal(4000);
    jadwal(30000); balon.textContent = (berkursor ? 'Klik ' : 'Ketuk ') + (sudah ? 'lagi' : 'ini');
    naskah([[0, dekati(28)], [750, () => kelas('ajak', true)], [1000, colek], [1850, colek], [3250, () => kelas('ajak', false)], [3500, () => { pandang = null; pulang(); }]]);
  };

  const kartu = document.documentElement.classList.contains('menyapa') && document.querySelector('.kartu-nama');
  if (kartu) {
    // Kartu pembuka: hinggap di pojoknya dan menyapa. Begitu "Masuk" ditekan, ikut terbang bersama kartunya ke pil nama.
    x = innerWidth + 40; y = innerHeight * .2;
    const pojok = () => { const r = kartu.getBoundingClientRect(); return [Math.min(r.right - 10, innerWidth - 32), r.top - 4]; };
    // Selama kamera menyusuri lorong proyek, ia terbang di depan sebagai penunjuk jalan.
    const sapa = kartu.closest('.sapa');
    if (!sapa.classList.contains('tiba')) { x = innerWidth / 2; y = innerHeight + 40; naskah([[250, () => { kelas('pergi', false); tujuan = () => { const w = performance.now() / 1000; return [innerWidth * (.5 + .1 * Math.sin(w * 1.5)), innerHeight * (.5 + .07 * Math.sin(w * 2.3))]; }; terbang(); }]]); }
    const hinggap = () => naskah([[850, () => { kelas('pergi', false); tujuan = pojok; pandang = () => { const [a, b] = pojok(); return [a - 200, b + 160]; }; terbang(); }], [1650, () => { senang(true)(); lompat(); balon.textContent = 'Halo!'; kelas('ajak', true); }], [3600, () => { senang(false)(); kelas('ajak', false); }], [4000, () => { pandang = null; pulang(); }]]);
    if (sapa.classList.contains('tiba')) hinggap(); else addEventListener('tiba', hinggap, { once: true });
    addEventListener('masuk', () => { naskah([[0, () => { kelas('pergi', false); ke(98, -2)(); }], [850, () => { senang(true)(); lompat(); }], [1650, () => { senang(false)(); pulang(); }]]); jadwal(5200); }, { once: true });
  } else {
    // Halaman baru dibuka: keluar dari balik pil nama, menyapa, lalu menuju kursor.
    naskah([[420, () => { kelas('pergi', false); ke(98, -2)(); }], [800, () => { senang(true)(); lompat(); }], [1500, () => { senang(false)(); pulang(); }]]);
    jadwal(4200);
  }

  // Pil diketuk: menyapa dari kanan, dicuekin, pindah ke kiri lewat bawah, dicuekin lagi, memberi hati, akhirnya baikan.
  addEventListener('pil', e => {
    sudah = true; jadwal(30000);
    if (!e.detail) { naskah([]); return pulang(); }
    naskah([[150, ke(100, 2)], [1000, lompat], [2000, ke(0, 62)], [2260, ke(-100, 2)], [2900, cinta], [3120, cinta], [3250, () => { senang(true)(); lompat(); }], [4000, senang(false)]]);
  });

  // Kursor yang mendekatinya terus-terusan membuatnya kaget dan kabur, lalu ngambek di kejauhan sampai dibiarkan sebentar.
  const kabur = () => {
    naskah([[1100, () => { kelas('takut', false); kelas('marah', true); balon.textContent = 'Hmph!'; }], [1350, () => kelas('ajak', true)], [2900, () => kelas('ajak', false)], [4100, () => { kelas('marah', false); tersinggung = false; pulang(); }]]);
    tersinggung = true; kelas('takut', true);
    let a = x - kursor[0], b = y - kursor[1]; const j = Math.hypot(a, b) || 1; a = a / j || 1; b /= j;
    // Pilih arah lari yang paling jauh dari kursor dan masih di dalam layar.
    let baik = null, nilai = -1;
    for (const s of [0, .7, -.7, 1.4, -1.4, 2.2, -2.2, 3.1]) {
      const c = Math.cos(s), d = Math.sin(s), p = Math.max(44, Math.min(innerWidth - 120, x + (a * c - b * d) * 300)), q = Math.max(44, Math.min(innerHeight - 44, y + (a * d + b * c) * 300));
      const n = Math.hypot(p - kursor[0], q - kursor[1]) - Math.abs(s) * 14; if (n > nilai) { nilai = n; baik = [p, q]; }
    }
    tujuan = () => baik; pandang = () => kursor; terbang();
  };

  if (berkursor) {
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const lama = kursor, dt = Math.max(1, e.timeStamp - langkahLalu); langkahLalu = e.timeStamp; kursor = [e.clientX, e.clientY];
      const terbuka = !!document.querySelector('dialog[open]');
      if (lama && !terbuka && (!tujuan || tersinggung)) {
        const a = kursor[0] - lama[0], b = kursor[1] - lama[1], g = Math.hypot(a, b), p = x - lama[0], q = y - lama[1], j = Math.hypot(p, q) || 1, searah = (a * p + b * q) / (g * j || 1);
        dikejar *= Math.exp(-dt / 900);
        if (j < 105 && searah > .6) dikejar += g; else if (searah < 0) dikejar *= .7;
        if (dikejar > 130 || (Math.hypot(x - kursor[0], y - kursor[1]) < 24 && g / dt < .6 && searah > .5)) return kabur();
        // Kursor pergi menjauh: ikut dari belakangnya.
        if (j > 125 && g > 2 && !tujuan) arah = [-a / g * 60, -b / g * 60];
      }
      if (tujuan) return;
      bangun(); if (!terbuka) { kelas('gembira', !!e.target.closest?.('a,button')); terbang(); }
    }, { passive: true });
    addEventListener('pointerdown', e => {
      if (tujuan || document.querySelector('dialog[open]')) return;
      kursor = [e.clientX, e.clientY]; bangun(); if (Math.hypot(x - kursor[0], y - kursor[1]) < 34) kabur(); else lompat();
    });
  }
  else {
    // Pindah tempat tiap beberapa detik, lebih sering di tepi supaya tidak menutupi tulisan.
    let sisi = 1, kena = false;
    const keliling = () => {
      if (!tujuan && !document.hidden && !teman.classList.contains('tidur')) { sisi = Math.random() < .2 ? -1 : 1; rumah = [sisi > 0 ? innerWidth - 34 - Math.random() * 22 : 34 + Math.random() * 22, innerHeight * (.24 + Math.random() * .56)]; terbang(); }
      setTimeout(keliling, 4200 + Math.random() * 2600);
    };
    setTimeout(keliling, 9000);
    // Yang disentuh kunang-kunangnya, bukan kartu di belakangnya.
    addEventListener('click', e => { if (kena) { kena = false; e.preventDefault(); e.stopPropagation(); } }, true);
    addEventListener('pointerdown', e => {
      kena = false; if (tujuan || document.querySelector('dialog[open]')) return;
      kursor = [e.clientX, e.clientY]; bangun();
      if (Math.hypot(x - kursor[0], y - kursor[1]) < 30) { kena = true; return kabur(); }
      sentuh = performance.now(); setTimeout(terbang, 2650); terbang();
    });
    let gulir = scrollY;
    addEventListener('scroll', () => { const d = scrollY - gulir; gulir = scrollY; vy -= Math.max(-60, Math.min(60, d)) * 7; vy = Math.max(-900, Math.min(900, vy)); terbang(); }, { passive: true });
  }
  addEventListener('resize', () => { rumah = [innerWidth - 44, innerHeight * .4]; terbang(); });
}
