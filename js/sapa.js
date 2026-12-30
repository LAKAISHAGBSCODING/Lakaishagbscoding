// Kartu pembuka. Setelah "Masuk", kartunya mengecil dan terbang ke atas menjadi pil nama, lalu bar melebar dari sana.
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
    if (Math.abs(tx - x) + Math.abs(ty - y) > .001) { x += (tx - x) * .08; y += (ty - y) * .08; kartu.style.setProperty('--x', x.toFixed(4)); kartu.style.setProperty('--y', y.toFixed(4)); }
    requestAnimationFrame(gerakkan);
  };
  if (hidup) { if (kursor) sapa.addEventListener('pointermove', toleh, { passive: true }); requestAnimationFrame(gerakkan); }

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
  const tekan = e => { if (e.key === 'Enter' && !e.repeat && e.target !== masuk) buka(); };
  masuk.onclick = buka; addEventListener('keydown', tekan);
}
