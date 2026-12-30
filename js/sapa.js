// Kartu pembuka. Kamera menyusuri lorong proyek dulu, lalu kartunya muncul di ujung. Setelah "Masuk", kartunya mengecil dan terbang ke atas menjadi pil nama, lalu bar melebar dari sana.
const akar = document.documentElement, sapa = document.querySelector('.sapa');
if (akar.classList.contains('menyapa')) {
  const kartu = sapa.querySelector('.kartu-nama'), nama = sapa.querySelector('.namaku'), masuk = sapa.querySelector('.tombol'), bar = document.querySelector('.bar');
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const luar = [...document.body.children].filter(e => e !== sapa && !/^(SCRIPT|DIALOG)$/.test(e.tagName) && !e.inert);
  luar.forEach(e => { e.inert = true; });
  sapa.focus({ preventScroll: true });

  // Kartu menoleh ke arah kursor, dikejar halus. Di layar sentuh ia bergoyang pelan sendiri.
  const kursor = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let tx = 0, ty = 0, x = 0, y = 0, hidup = !tenang;
  const toleh = e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } };
  const gerakkan = w => {
    if (!hidup) return;
    if (!kursor) { tx = Math.sin(w / 1700) * .6; ty = Math.cos(w / 2300) * .4; }
    if (Math.abs(tx - x) + Math.abs(ty - y) > .001) { x += (tx - x) * .08; y += (ty - y) * .08; sapa.style.setProperty('--x', x.toFixed(4)); sapa.style.setProperty('--y', y.toFixed(4)); }
    requestAnimationFrame(gerakkan);
  };
  if (hidup) { if (kursor) sapa.addEventListener('pointermove', toleh, { passive: true }); requestAnimationFrame(gerakkan); }

  // Lorong 3D. Tiap layar punya kedalaman sendiri; yang dilewati membesar, menepi, lalu hilang. Ketukan atau tombol apa pun melewatinya.
  const lorong = sapa.querySelector('.lorong'), layar = [...lorong.children];
  let terbang = true;
  const tiba = () => { if (!sapa.classList.contains('tiba')) { sapa.classList.add('tiba'); dispatchEvent(new Event('tiba')); } };
  const mendarat = () => { if (!terbang) return; terbang = false; tiba(); lorong.animate({ opacity: [1, 0] }, { duration: 350, fill: 'forwards' }).finished.then(() => lorong.remove(), () => {}); };
  const LAMA = 5600, JARAK = .47, AWAL = 1.5, ujung = AWAL + (layar.length - 1) * JARAK;
  const susuri = () => {
    let mulai;
    const tempat = layar.map((e, i) => { const s = i % 2 ? 1 : -1, naik = [-.7, .55, .75, -.5][i % 4]; return [s * (e.className ? .3 : .37), naik * .42, s * -24]; });
    const maju = w => {
      if (!terbang) return;
      mulai ??= w; const u = Math.min(1, (w - mulai) / LAMA), kam = (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI) * .55) * (ujung + .1);
      layar.forEach((e, i) => {
        const d = AWAL + i * JARAK - kam, [px, py, sudut] = tempat[i];
        const o = Math.max(0, Math.min(1, (4.6 - d) / 1.6, (d - .24) / .3)) * Math.min(1, u * 9);
        e.style.opacity = o.toFixed(3); if (!o) return;
        const s = 1 / Math.max(d, .2); e.style.zIndex = 99 - i;
        e.style.transform = `translate(${((px * s - x * .05) * innerWidth).toFixed(1)}px,${((py * s - y * .04) * innerHeight).toFixed(1)}px) scale(${s.toFixed(4)}) perspective(900px) rotateY(${(sudut * Math.min(1.3, s)).toFixed(2)}deg)`;
      });
      if (u > .7) tiba();
      if (u < 1) requestAnimationFrame(maju); else { terbang = false; lorong.remove(); }
    };
    requestAnimationFrame(maju);
  };
  if (tenang) { terbang = false; lorong.remove(); tiba(); }
  else {
    sapa.addEventListener('pointerdown', mendarat, { once: true });
    Promise.race([Promise.all([...lorong.querySelectorAll('img')].slice(0, 8).map(g => g.decode().catch(() => {}))), new Promise(r => setTimeout(r, 1500))]).then(susuri);
  }

  const selesai = () => { akar.classList.remove('menyapa', 'terbuka'); luar.forEach(e => { e.inert = false; }); sapa.remove(); };
  const buka = async () => {
    if (akar.classList.contains('terbuka')) return;
    removeEventListener('keydown', tekan);
    hidup = false;
    const miring = getComputedStyle(kartu).transform;
    const sudut = getComputedStyle(kartu).borderRadius;
    kartu.style.transform = kartu.style.animation = 'none';
    const k = kartu.getBoundingClientRect(), n = nama.getBoundingClientRect(), b = bar.getBoundingClientRect(), kx = k.left + k.width / 2, ky = k.top + k.height / 2;
    akar.classList.add('dari-kartu', 'terbuka');
    dispatchEvent(new Event('masuk')); // didengar kunang-kunang di teman.js
    if (tenang) return selesai();
    const pegas = getComputedStyle(bar).getPropertyValue('--pegas').trim();
    const gerak = { duration: 950, easing: CSS.supports('transition-timing-function', pegas) ? pegas : 'cubic-bezier(.3,1.1,.4,1)', fill: 'forwards' };
    const x = (k.width - 132) / 2, y = (k.height - b.height) / 2;
    const a = kartu.animate([
      { transform: miring === 'none' ? 'matrix(1,0,0,1,0,0)' : miring, clipPath: `inset(0px 0px 0px 0px round ${sudut})` },
      { transform: `translate(${innerWidth / 2 - kx}px,${b.top + b.height / 2 - ky}px)`, clipPath: `inset(${y}px ${x}px ${y}px ${x}px round 30px)` },
    ], gerak);
    nama.animate({ transform: ['none', `translate(${kx - n.left - n.width / 2}px,${ky - n.top - n.height / 2}px) scale(${19 / parseFloat(getComputedStyle(nama).fontSize)})`] }, gerak);
    await Promise.race([a.finished, new Promise(r => setTimeout(r, 1300))]).catch(() => {});
    selesai();
  };
  const tekan = e => { if (terbang) return mendarat(); if (e.key === 'Enter' && !e.repeat && e.target !== masuk) buka(); };
  masuk.onclick = buka; addEventListener('keydown', tekan);
}
