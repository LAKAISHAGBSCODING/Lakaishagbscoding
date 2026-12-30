// Rubik 3x3 yang bisa diputar. Setiap kubus kecil menyimpan satu matriks putaran dari pusat rubik.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lembar = $('#d-cubingid'), panggung = $('.arena', lembar), kubus = $('.kubus', lembar);
const waktu = $('.waktu', lembar), pesan = $('.pesan', lembar), nilai = $('.nilai-solve', lembar);
const arah = [[0, -1, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]], warna = ['#fff', '#ffd500', '#12b85a', '#1668ff', '#ff3b3b', '#ff8a1f'];
const muka = ['rotateX(90deg)', 'rotateX(-90deg)', '', 'rotateY(180deg)', 'rotateY(90deg)', 'rotateY(-90deg)'];
const kali = (m, [x, y, z]) => [m.m11 * x + m.m21 * y + m.m31 * z, m.m12 * x + m.m22 * y + m.m32 * z, m.m13 * x + m.m23 * y + m.m33 * z];
const bulat = v => v.map(Math.round), silang = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
const putaran = (s, sudut) => new DOMMatrix().rotateAxisAngle(+(s === 0), +(s === 1), +(s === 2), sudut);
const rapikan = m => { for (const k of ['m11', 'm12', 'm13', 'm21', 'm22', 'm23', 'm31', 'm32', 'm33']) m[k] = Math.round(m[k]); return m; };

const pandang = () => new DOMMatrix().rotateAxisAngle(1, 0, 0, vx).rotateAxisAngle(0, 1, 0, vy);

const bagian = [];
for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
  if (!x && !y && !z) continue;
  const p = [x, y, z], e = document.createElement('div'); e.className = 'kubik';
  arah.forEach((n, i) => {
    const luar = n[0] * x + n[1] * y + n[2] * z === 1, f = document.createElement('i');
    f.style.transform = `${muka[i]} translateZ(calc(var(--s) / 2))`; if (luar) { f.style.setProperty('--c', warna[i]); f.className = 'stiker'; } e.append(f);
  });
  kubus.append(e); bagian.push({ e, p, m: new DOMMatrix() });
}
const taruh = (b, m = b.m) => { b.e.style.transform = `${m} translate3d(calc(var(--s) * ${b.p[0]}), calc(var(--s) * ${b.p[1]}), calc(var(--s) * ${b.p[2]}))`; };
bagian.forEach(b => taruh(b));

// Panah petunjuk menempel di sisi rubik yang paling terlihat.
const panah = document.createElement('div'); panah.className = 'panah'; panah.hidden = true; kubus.append(panah);
panah.innerHTML = '<svg viewBox="0 0 290 86" aria-hidden="true"><path d="M14 31h190V8l72 35-72 35V55H14z"/></svg>';
let petunjuk = false, rencana = [], total = 0, vx = -26, vy = -34; const lihat = () => { kubus.style.transform = `rotateX(${vx}deg) rotateY(${vy}deg)`; arahkan(); };
let dorong = '';
const arahkan = () => {
  if (panah.hidden || !rencana.length) return;
  const [s, l, q] = rencana[0], v = pandang(), sb = [0, 1, 2].map(i => +(i === s) * Math.sign(q));
  const n = arah.filter(a => !a[s]).reduce((a, b) => kali(v, b)[2] > kali(v, a)[2] + .001 ? b : a), x = silang(sb, n), y = silang(n, x);
  const t = n.map((k, i) => k * 1.6 + (i === s) * l);
  panah.style.transform = `${dorong}translate3d(${t.map(k => `calc(var(--s) * ${k})`).join()}) matrix3d(${[...x, 0, ...y, 0, ...n, 0, 0, 0, 0, 1].join()})`;
};
const rampung = () => arah.every(n => new Set(bagian.flatMap(b => arah.flatMap((a, i) => a.every((v, k) => v * b.p[k] >= 0) && a[0] * b.p[0] + a[1] * b.p[1] + a[2] * b.p[2] === 1 && bulat(kali(b.m, a)).join() === n.join() ? [i] : []))).size === 1);

let antre = Promise.resolve(), riwayat = [], main = null, detak = 0;
const putarSisi = ([s, l, q], lama) => new Promise(ok => {
  const kena = bagian.filter(b => bulat(kali(b.m, b.p))[s] === l), t0 = performance.now(); if (tenang) lama = 0;
  const langkah = w => {
    const t = lama ? Math.min(1, Math.max(0, (w - t0) / lama)) : 1, m = putaran(s, 90 * q * (1 - (1 - t) ** 3));
    if (t < 1) { kena.forEach(b => taruh(b, m.multiply(b.m))); return requestAnimationFrame(langkah); }
    const akhir = putaran(s, 90 * q); kena.forEach(b => { b.m = rapikan(akhir.multiply(b.m)); taruh(b); }); ok();
  };
  requestAnimationFrame(langkah);
});
const giliran = (g, lama) => { riwayat.push(g); return antre = antre.then(() => putarSisi(g, lama)); };

// ---- Petunjuk ----
const tombol = { u: [1, -1, -1], d: [1, 1, 1], r: [0, 1, 1], l: [0, -1, -1], f: [2, 1, 1], b: [2, -1, -1] };
const ujung = [-1, 0, 1], susun = (a, b, f) => a.flatMap(i => b.map(k => f(i, k))), terbalik = [1, 0, -1];
// Urutan stiker yang diminta pencari solusi: U R F D L B, tiap sisi dibaca dari kiri atas.
const baca = [susun(ujung, ujung, (z, x) => [0, [x, -1, z]]), susun(ujung, terbalik, (y, z) => [4, [1, y, z]]), susun(ujung, ujung, (y, x) => [2, [x, y, 1]]), susun(terbalik, ujung, (z, x) => [1, [x, 1, z]]), susun(ujung, ujung, (y, z) => [5, [-1, y, z]]), susun(ujung, terbalik, (y, x) => [3, [x, y, -1]])].flat();
const keadaan = () => {
  const lihatan = new Map();
  for (const b of bagian) arah.forEach((a, i) => { if (a[0] * b.p[0] + a[1] * b.p[1] + a[2] * b.p[2] === 1) lihatan.set(bulat(kali(b.m, b.p)).map(k => k + 0).join() + '|' + bulat(kali(b.m, a)).map(k => k + 0).join(), i); });
  const w = baca.map(([n, p]) => lihatan.get(p.join() + '|' + arah[n].map(k => k + 0).join())), nama = {};
  'URFDLB'.split('').forEach((h, i) => { nama[w[i * 9 + 4]] = h; });
  return w.map(k => nama[k]).join('');
};
let pekerja, nomor = 0; const tunggu = new Map();
const siapkan = () => {
  if (pekerja) return;
  pekerja = new Worker('/js/pemecah.js');
  pekerja.onmessage = ({ data }) => { tunggu.get(data.id)?.(data.solusi); tunggu.delete(data.id); };
  pekerja.onerror = () => { tunggu.forEach(f => f(null)); tunggu.clear(); };
};
// Gabungkan putaran berurutan pada lapis yang sama, lalu buang yang saling meniadakan.
const ringkas = g => g.reduce((o, [s, l, q]) => {
  const a = o.at(-1); if (!a || a[0] !== s || a[1] !== l) { o.push([s, l, q]); return o; }
  const n = (((a[2] + q) % 4) + 4) % 4; if (n) a[2] = n === 3 ? -1 : n; else o.pop(); return o;
}, []);
const balikkan = g => g.slice().reverse().map(([s, l, q]) => [s, l, -q]);
const cariJalan = async () => {
  if (rampung()) return [];
  const mundur = ringkas(balikkan(riwayat)); if (mundur.length && mundur.length <= 6) return mundur;
  siapkan(); const id = ++nomor, isi = keadaan();
  const solusi = await new Promise(ok => { tunggu.set(id, ok); pekerja.postMessage({ id, isi }); });
  if (solusi == null) return mundur;
  const jalan = ringkas(solusi.trim().split(/\s+/).map(k => { const [s, l, q] = tombol[k[0].toLowerCase()]; return [s, l, k[1] === '2' ? 2 : k[1] === "'" ? -q : q]; }));
  return mundur.length && mundur.length <= jalan.length ? mundur : jalan;
};
const sebut = ([s, l, q]) => {
  const dua = Math.abs(q) === 2 ? ' dua kali' : '', maju = silang([0, 1, 2].map(i => +(i === s) * Math.sign(q)), [0, 0, 1]);
  if (s === 1) return `Putar baris ${{ '-1': 'atas', 0: 'tengah', 1: 'bawah' }[l]} ke ${maju[0] > 0 ? 'kanan' : 'kiri'}${dua}.`;
  if (s === 0) return `Putar kolom ${{ '-1': 'kiri', 0: 'tengah', 1: 'kanan' }[l]} ke ${maju[1] > 0 ? 'bawah' : 'atas'}${dua}.`;
  return `Putar sisi ${{ '-1': 'belakang', 0: 'tengah', 1: 'depan' }[l]} ${q > 0 ? 'searah jarum jam' : 'berlawanan jarum jam'}${dua}.`;
};
let goyang = 0;
const matikan = () => { cancelAnimationFrame(goyang); dorong = ''; panah.hidden = true; bagian.forEach(b => { b.e.classList.remove('redup'); taruh(b); }); };
const tunjuk = awalan => {
  matikan(); if (!petunjuk) return;
  if (!rencana.length) { waktu.textContent = 'Rapi'; pesan.textContent = awalan || 'Rubiknya sudah rapi. Acak dulu, nanti langkahnya muncul di sini.'; return; }
  const [s, l, q] = rencana[0], lapis = bagian.filter(b => bulat(kali(b.m, b.p))[s] === l);
  bagian.forEach(b => b.e.classList.toggle('redup', !lapis.includes(b)));
  panah.hidden = false; arahkan();
  waktu.textContent = `${total - rencana.length + 1}/${total}`; pesan.textContent = (awalan ? awalan + ' ' : '') + sebut(rencana[0]);
  if (tenang) return;
  // Sisi yang benar ikut bergerak sedikit ke arah yang dituju.
  const t0 = performance.now(), f = w => { const t = ((w - t0) % 1500) / 1500, a = t < .6 ? Math.sin(t / .6 * Math.PI) ** 2 * 15 * Math.sign(q) : 0, m = putaran(s, a); lapis.forEach(b => taruh(b, m.multiply(b.m))); dorong = m + ' '; arahkan(); goyang = requestAnimationFrame(f); };
  goyang = requestAnimationFrame(f);
};
let giliranHitung = 0;
const hitungJalan = async awalan => {
  const n = ++giliranHitung; matikan(); rencana = []; if (!petunjuk) return;
  waktu.textContent = '...'; pesan.textContent = 'Mencari langkahnya...';
  await antre; const jalan = await cariJalan(); if (n !== giliranHitung || !petunjuk || terkunci) return;
  rencana = jalan; total = jalan.length; tunjuk(awalan);
};
const detik = ms => (ms / 1000).toFixed(2).replace('.', ',');

const berhenti = () => { cancelAnimationFrame(detak); main = null; };
const hitung = () => { if (!main?.mulai || petunjuk) return; waktu.textContent = detik(performance.now() - main.mulai); detak = requestAnimationFrame(hitung); };
const sibuk = v => $$('.aksi-rubik button', lembar).forEach(b => { b.disabled = v; });
let terkunci = false;
const pemain = async g => {
  if (terkunci) return;
  const kini = performance.now();
  if (main) { if (!main.mulai) { main.mulai = kini; hitung(); } else if (kini - main.akhir > 500) main.jeda += kini - main.akhir; main.akhir = kini; main.gerak++; }
  if (petunjuk) {
    if (main) main.bantu = true; matikan();
    const [s, l, q] = rencana[0] || [], sama = rencana.length && s === g[0] && l === g[1], tepat = sama && (Math.abs(q) === 2 || q === g[2]);
    const n = ++giliranHitung;
    if (tepat) { if (Math.abs(q) === 2) rencana[0] = [s, l, g[2]]; else rencana.shift(); }
    await giliran(g, 170); if (n !== giliranHitung) return;
    if (!rampung()) return tepat && rencana.length ? tunjuk() : hitungJalan(tepat ? '' : 'Bukan yang itu, jadi langkahnya disesuaikan.');
    rencana = [];
  } else await giliran(g, 170);
  if (!rampung()) return; riwayat = [];
  if (petunjuk) { berhenti(); tunjuk('Selesai! Coba acak lagi, lalu kerjakan tanpa petunjuk.'); return rayakan(); }
  if (!main?.mulai) return;
  const lama = main.akhir - main.mulai, { gerak, jeda, penuh, bantu } = main; berhenti(); waktu.textContent = detik(lama);
  pesan.textContent = `Selesai dalam ${gerak} gerakan.`;
  if (penuh && lama && !bantu) { nilai.hidden = false; nilai.onclick = () => dispatchEvent(new CustomEvent('solve', { detail: { tps: gerak / lama * 1000, gerakan: gerak, jeda: jeda / lama * 100 } })); }
  rayakan();
};
const rayakan = () => {
  if (!tenang) { const a = vy, t0 = performance.now(), f = w => { const t = Math.min(1, (w - t0) / 1100); vy = a + 360 * (1 - (1 - t) ** 3); lihat(); if (t < 1) requestAnimationFrame(f); else vy = a; }; requestAnimationFrame(f); }
};
const acak = async (n, penuh) => {
  if (terkunci) return; terkunci = true; sibuk(true); berhenti(); giliranHitung++; matikan(); rencana = []; nilai.hidden = true; waktu.textContent = '0,00'; pesan.textContent = 'Mengacak...';
  // Acakan gampang dimulai dari rubik yang rapi, supaya benar-benar bisa dibalik dalam 3 langkah.
  if (!penuh) { const balik = riwayat.reverse().map(([s, l, q]) => [s, l, -q]); riwayat = []; for (const g of balik) giliran(g, 40); await antre; riwayat = []; }
  let lalu = -1; for (let i = 0; i < n; i++) { let s; do s = Math.floor(Math.random() * 3); while (s === lalu); lalu = s; giliran([s, Math.random() < .5 ? -1 : 1, Math.random() < .5 ? -1 : 1], penuh ? 70 : 190); }
  await antre; terkunci = false; sibuk(false); main = { mulai: 0, akhir: 0, gerak: 0, jeda: 0, penuh };
  if (petunjuk) return hitungJalan();
  pesan.textContent = penuh ? 'Waktu jalan begitu kamu memutar sisi pertama.' : 'Cukup 3 putaran untuk menyelesaikannya.';
};
$('.gampang', lembar).onclick = () => acak(3, false); $('.penuh', lembar).onclick = () => acak(22, true);
$('.otomatis', lembar).onclick = async () => {
  if (terkunci) return;
  if (petunjuk) { if (rencana.length) { const [s, l, q] = rencana[0]; pemain([s, l, Math.sign(q)]); } else tunjuk(); return; }
  if (rampung()) { pesan.textContent = 'Rubiknya sudah selesai. Acak dulu, yuk.'; return; }
  terkunci = true; sibuk(true); berhenti(); pesan.textContent = 'Mencari langkahnya...'; await antre;
  const jalan = await cariJalan(); pesan.textContent = `Beres dalam ${jalan.length} langkah. Perhatikan urutannya.`;
  jalan.forEach(([s, l, q]) => { for (let i = 0; i < Math.abs(q); i++) giliran([s, l, Math.sign(q)], 260); });
  await antre; riwayat = []; terkunci = false; sibuk(false); if (petunjuk) hitungJalan(); else pesan.textContent = 'Beres. Sekarang giliran kamu.';
};

// Geser stiker untuk memutar sisinya, geser di luar rubik untuk melihat dari arah lain.
// Hitung sendiri stiker mana yang disentuh, karena hit-test browser untuk elemen 3D tidak selalu tepat.
const cari = (px, py) => {
  const r = panggung.getBoundingClientRect(), s = $('.kubik i', kubus).offsetWidth, X = px - r.left - r.width / 2, Y = py - r.top - r.height / 2, v = pandang();
  for (const b of bagian) for (let n = 0; n < 6; n++) {
    const a = arah[n]; if (a[0] * b.p[0] + a[1] * b.p[1] + a[2] * b.p[2] !== 1) continue;
    const m = v.multiply(b.m), k = a.findIndex(q => q), [i, j] = [0, 1, 2].filter(q => q !== k);
    const sudut = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([c, d]) => { const q = b.p.map((w, h) => (w + a[h] / 2) * s); q[i] += c * s / 2; q[j] += d * s / 2; const [x, y, z] = kali(m, q), g = 1100 / (1100 - z); return [x * g, y * g, z]; });
    const tengah = b.p.map((w, h) => (w + a[h] / 2) * s), pusat = kali(m, tengah), normal = kali(m, a);
    if (normal[2] * (1100 - pusat[2]) - normal[0] * pusat[0] - normal[1] * pusat[1] <= 0) continue;
    const sisi = sudut.map(([x, y], h) => { const [x2, y2] = sudut[(h + 1) % 4]; return (x2 - x) * (Y - y) - (y2 - y) * (X - x); });
    if (sisi.every(q => q >= 0) || sisi.every(q => q <= 0)) return { b, n };
  }
};
let t = null;
panggung.addEventListener('pointerdown', e => {
  if (e.button) return; panggung.setPointerCapture(e.pointerId);
  const kena = cari(e.clientX, e.clientY);
  t = { id: e.pointerId, x: e.clientX, y: e.clientY, b: kena?.b, n: kena?.n };
});
panggung.addEventListener('pointermove', e => {
  if (!t || e.pointerId !== t.id) return; const dx = e.clientX - t.x, dy = e.clientY - t.y;
  if (!t.b) { vy += dx * .5; vx = Math.max(-80, Math.min(80, vx - dy * .5)); t.x = e.clientX; t.y = e.clientY; return lihat(); }
  if (Math.hypot(dx, dy) < 12) return;
  const n = bulat(kali(t.b.m, arah[t.n])), p = bulat(kali(t.b.m, t.b.p)), v = pandang();
  let bagus = -1, d; for (const a of arah) { if (a[0] * n[0] + a[1] * n[1] + a[2] * n[2]) continue; const [x, y] = kali(v, a), c = (x * dx + y * dy) / (Math.hypot(x, y) || 1); if (c > bagus) { bagus = c; d = a; } }
  const u = silang(n, d), s = u.findIndex(x => x); t = null; pemain([s, p[s], u[s]]);
});
['pointerup', 'pointercancel'].forEach(x => panggung.addEventListener(x, () => { t = null; }));
addEventListener('keydown', e => { const g = tombol[e.key.toLowerCase()]; if (!lembar.open || !g || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); pemain([g[0], g[1], e.shiftKey ? -g[2] : g[2]]); });
lembar.addEventListener('close', () => { cancelAnimationFrame(goyang); if (main?.mulai) { berhenti(); waktu.textContent = '0,00'; pesan.textContent = 'Geser satu baris stiker untuk memutarnya.'; } });
// Dibuka lagi saat mode petunjuk masih menyala.
new MutationObserver(() => { if (lembar.open && petunjuk && !terkunci) hitungJalan(); }).observe(lembar, { attributeFilter: ['open'] });

$$('.pilih button', lembar).forEach((b, i, semua) => b.onclick = () => {
  semua.forEach(x => x.setAttribute('aria-pressed', x === b));
  if (petunjuk === (i === 1)) return; petunjuk = i === 1; giliranHitung++;
  $('.otomatis', lembar).textContent = petunjuk ? 'Putarkan' : 'Selesaikan'; nilai.hidden = true;
  if (petunjuk) { if (main) main.bantu = true; siapkan(); if (!terkunci) hitungJalan(); return; }
  matikan(); rencana = [];
  if (main?.mulai) hitung(); else waktu.textContent = '0,00';
  if (!terkunci) pesan.textContent = 'Geser satu baris stiker untuk memutarnya.';
});
lihat();
