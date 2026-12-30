// Penilai solve dari CubingCoach: fuzzy Mamdani dengan himpunan dan 27 aturan yang sama.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const masuk = {
  tps: { batas: [0, 12], lambat: [0, 0, 3, 5], sedang: [3, 5, 6, 8], cepat: [6, 8, 12, 12] },
  gerakan: { batas: [30, 150], boros: [59, 63, 150, 150], normal: [52, 56, 59, 63], efisien: [30, 30, 52, 56] },
  jeda: { batas: [0, 100], banyak: [33, 43, 100, 100], sedang: [10, 20, 33, 43], sedikit: [0, 0, 10, 20] },
};
const keluar = { pemula: [0, 0, 25, 45], menengah: [25, 45, 55, 75], mahir: [55, 75, 100, 100] }, warna = { pemula: '#e5484d', menengah: '#e2a300', mahir: '#1ea45d' };
// Urutan: tps (lambat, sedang, cepat), gerakan (boros, normal, efisien), jeda (banyak, sedang, sedikit). p, m, h = pemula, menengah, mahir.
const aturan = 'ppmppmpmm' + 'ppmpmmpmh' + 'pmmpmhmmh', singkat = { p: 'pemula', m: 'menengah', h: 'mahir' };
const trap = (x, [a, b, c, d]) => x < a || x > d ? 0 : x >= b && x <= c ? 1 : x < b ? (x - a) / (b - a) : (d - x) / (d - c);
export const hitung = isi => {
  const mu = {}, alfa = { pemula: 0, menengah: 0, mahir: 0 };
  for (const v in masuk) { const { batas, ...h } = masuk[v], x = Math.min(batas[1], Math.max(batas[0], isi[v])); mu[v] = Object.fromEntries(Object.entries(h).map(([k, p]) => [k, trap(x, p)])); }
  let i = 0; for (const a in mu.tps) for (const b in mu.gerakan) for (const c in mu.jeda) { const k = singkat[aturan[i++]]; alfa[k] = Math.max(alfa[k], Math.min(mu.tps[a], mu.gerakan[b], mu.jeda[c])); }
  let atas = 0, bawah = 0; const ys = [];
  for (let n = 0; n <= 200; n++) { const z = n / 2, y = Math.max(...Object.keys(keluar).map(k => Math.min(alfa[k], trap(z, keluar[k])))); ys.push(y); atas += z * y; bawah += y; }
  const skor = bawah ? atas / bawah : 0, kategori = Object.keys(keluar).reduce((a, k) => trap(skor, keluar[k]) > trap(skor, keluar[a]) ? k : a);
  const saran = [mu.tps.lambat >= .5 ? 'Latih fingertrick dan hafalkan algoritma sampai otomatis.' : mu.tps.sedang >= .5 && 'Latih algoritma yang sering dipakai agar lebih cepat.', mu.gerakan.boros >= .5 && 'Pelajari F2L intuitif supaya gerakannya lebih hemat.', mu.jeda.banyak >= .5 ? 'Latih lookahead: solve pelan tanpa berhenti.' : mu.jeda.sedang >= .5 && 'Coba slow turning untuk mengurangi waktu diam.'].filter(Boolean);
  return { skor, kategori, ys, saran: saran.length ? saran : ['Performa seimbang. Lanjut ke OLL dan PLL penuh.'] };
};

const lembar = $('#d-cubingcoach');
if (lembar) {
  const geser = $$('input[type=range]', lembar), skala = $('.skala', lembar);
  const tampil = () => {
    const isi = Object.fromEntries(geser.map(g => [g.name, +g.value])), h = hitung(isi);
    geser.forEach(g => { g.style.setProperty('--p', (g.value - g.min) / (g.max - g.min) * 100 + '%'); g.closest('label').querySelector('output').textContent = String(g.value).replace('.', ',') + (g.name === 'jeda' ? '%' : ''); });
    skala.style.setProperty('--k', warna[h.kategori]); $('.busur', skala).style.strokeDashoffset = 100 - h.skor;
    $('.angka', skala).textContent = Math.round(h.skor); $('.tingkat', skala).textContent = h.kategori[0].toUpperCase() + h.kategori.slice(1);
    $('.luas', skala).setAttribute('d', 'M0 60' + h.ys.map((y, i) => `L${i} ${(60 - y * 54).toFixed(1)}`).join('') + 'L200 60z'); const g = $('.titik', skala); g.setAttribute('x1', h.skor * 2); g.setAttribute('x2', h.skor * 2);
    $('.saran', lembar).replaceChildren(...h.saran.map(t => { const l = document.createElement('p'); l.textContent = t; return l; }));
  };
  const setel = v => { geser.forEach(g => { g.value = v[g.name]; }); tampil(); };
  geser.forEach(g => g.addEventListener('input', tampil));
  $$('[data-contoh]', lembar).forEach(b => b.onclick = () => { const [tps, gerakan, jeda] = b.dataset.contoh.split(','); setel({ tps, gerakan, jeda }); });
  addEventListener('solve', e => setel(e.detail)); tampil();
}
