import { baca, dekat, tgl } from './kerjain-inti.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const buat = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; };
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Pembuka: jendela menegak mengikuti guliran dan sedikit ikut arah kursor.
{
  const p = $('.panggung'), tuju = { s: 0, x: 0, y: 0 }, kini = { s: 0, x: 0, y: 0 };
  let jalan = false;
  const pasang = () => { for (const k in kini) p.style.setProperty('--' + k, kini[k].toFixed(4)); };
  const langkah = () => {
    let sisa = 0;
    for (const k in kini) { const d = tuju[k] - kini[k]; kini[k] += d * .11; sisa += Math.abs(d); }
    pasang();
    if (sisa > .002) requestAnimationFrame(langkah); else jalan = false;
  };
  const mulai = () => { if (!jalan) { jalan = true; requestAnimationFrame(langkah); } };
  const gulir = () => { const r = p.getBoundingClientRect(), t = innerHeight; tuju.s = Math.min(1, Math.max(0, (t * .82 - r.top) / (t * .62))); mulai(); };
  if (tenang) { kini.s = 1; pasang(); }
  else {
    addEventListener('scroll', gulir, { passive: true }); addEventListener('resize', gulir); gulir();
    if (matchMedia('(hover: hover)').matches) $('.buka').addEventListener('pointermove', e => { tuju.x = e.clientX / innerWidth * 2 - 1; tuju.y = e.clientY / innerHeight * 2 - 1; mulai(); });
  }
}

// Detail proyek: kartu yang diketuk tumbuh menjadi lembar, lalu kembali lagi. Alamatnya ikut berubah supaya tombol kembali jalan.
{
  const kartu = id => $(`[data-buka="${id}"]`), lembar = id => $('#d-' + id), ada = id => id && kartu(id);
  let buka = null, antre = Promise.resolve();
  const ganti = async (dari, ke, ubah) => {
    if (tenang || !document.startViewTransition) return ubah();
    if (dari) dari.style.viewTransitionName = 'lembar';
    const t = document.startViewTransition(() => { if (dari) dari.style.viewTransitionName = ''; ubah(); if (ke) ke.style.viewTransitionName = 'lembar'; });
    await t.finished.catch(() => {});
    if (ke) ke.style.viewTransitionName = '';
  };
  const cocokkan = () => antre = antre.then(async () => {
    const id = decodeURIComponent(location.hash.slice(1)), mau = ada(id) ? id : null;
    if (mau === buka) return;
    const lama = buka; buka = mau;
    if (lama) await ganti(lembar(lama), kartu(lama), () => { lembar(lama).close(); kartu(lama).focus({ preventScroll: true }); });
    if (mau) {
      await Promise.all($$('img', lembar(mau)).map(i => { i.loading = 'eager'; return Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 350))]); }));
      await ganti(kartu(mau), lembar(mau), () => lembar(mau).showModal());
    }
  });
  let dariSini = false;
  const tutup = () => { if (dariSini) { dariSini = false; history.back(); } else { history.replaceState(null, '', location.pathname); cocokkan(); } };
  $$('[data-buka]').forEach(a => a.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); dariSini = true; history.pushState(null, '', a.hash); cocokkan(); });
  $$('.lembar').forEach(d => {
    $('.tutup', d).onclick = tutup;
    d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
    d.addEventListener('click', e => { if (e.target === d) tutup(); });
  });
  addEventListener('popstate', cocokkan); cocokkan();
}

// Ganti halaman Kerjain.
{
  const gambar = $('#d-kerjain .layar'), tombol = $$('.pilih button');
  const alt = { 'kerjain-hari': gambar.alt, 'kerjain-papan': 'Papan konten di Kerjain, dari Ide sampai Tayang', 'kerjain-fokus': 'Timer fokus di Kerjain dengan rekap jam per bulan' };
  for (const b of tombol) b.onclick = async () => {
    tombol.forEach(x => x.setAttribute('aria-pressed', x === b));
    const n = b.dataset.g, baru = new Image(); baru.sizes = gambar.sizes; baru.srcset = `gambar/${n}-kecil.webp 960w, gambar/${n}.webp 1920w`;
    await baru.decode().catch(() => {});
    if (b.getAttribute('aria-pressed') !== 'true') return;
    gambar.srcset = baru.srcset; gambar.src = `gambar/${n}.webp`; gambar.alt = alt[n];
    gambar.classList.remove('masuk'); void gambar.offsetWidth; gambar.classList.add('masuk');
  };
}

// Pembaca kalimat dari Kerjain.
{
  const kotak = $('#coba-kerjain'), isi = $('input', kotak), hasil = $('.hasil', kotak);
  const kategori = [{ id: 1, name: 'Kuliah' }, { id: 2, name: 'Kerja' }, { id: 3, name: 'Pribadi' }];
  const ulang = { Daily: 'Tiap hari', Weekly: 'Tiap minggu', Monthly: 'Tiap bulan' };
  const tampil = muncul => {
    const hari = tgl(new Date()), t = baca(isi.value, kategori, [], hari);
    if (!t.title) { hasil.textContent = 'Tulis tugasnya dulu, misalnya: kirim laporan besok.'; return; }
    const k = buat('div', 'tugas' + (muncul ? ' muncul' : '')), kiri = buat('div');
    const ket = [t.star && 'Penting', kategori.find(c => c.id === t.cat)?.name, ulang[t.repeat]].filter(Boolean).join(', ');
    kiri.append(buat('b', '', t.title)); if (ket) kiri.append(buat('span', '', ket));
    k.append(buat('i'), kiri); if (t.due) k.append(buat('em', '', dekat(t.due, hari)));
    hasil.replaceChildren(k);
  };
  isi.oninput = () => tampil();
  $$('.contoh button', kotak).forEach(b => b.onclick = () => { isi.value = b.textContent; tampil(true); });
  tampil();
}

// Kuis Hafalin: jawaban harus diketik sendiri.
{
  const kata = [['jendela', 'das Fenster'], ['meja', 'der Tisch'], ['pintu', 'die Tür'], ['mobil', 'das Auto'], ['buku', 'das Buch']];
  const f = $('#coba-hafalin'), isi = $('input', f), soal = $('.soal', f), hasil = $('.hasil', f); let i = 0;
  const jarak = (a, b) => { let v = [...Array(b.length + 1).keys()]; for (let x = 1; x <= a.length; x++) { const n = [x]; for (let y = 1; y <= b.length; y++) n[y] = Math.min(v[y] + 1, n[y - 1] + 1, v[y - 1] + (a[x - 1] !== b[y - 1])); v = n; } return v[b.length]; };
  const kata2 = (k, t) => hasil.replaceChildren(buat('span', k, t));
  const lanjut = () => { i = (i + 1) % kata.length; soal.textContent = kata[i][0]; isi.value = ''; };
  f.onsubmit = e => {
    e.preventDefault();
    const a = isi.value.trim(), b = kata[i][1]; if (!a) { kata2('', 'Ketik jawabannya dulu.'); isi.focus(); return; }
    const d = jarak(a.toLowerCase(), b.toLowerCase());
    if (!d) { const lama = kata[i][0]; lanjut(); kata2('ya', `Benar, ${lama} itu ${b}. Lanjut yang ini.`); }
    else if (d <= 2) kata2('kurang', 'Hampir. Cek lagi artikel dan ejaannya.');
    else kata2('tidak', `Belum tepat. Petunjuk: diawali ${b.slice(0, 5)}...`);
    isi.focus();
  };
  $$('.contoh button[type=button]:not(.nyerah)', f).forEach(b => b.onclick = () => { const [p, q] = [isi.selectionStart, isi.selectionEnd]; isi.setRangeText(b.textContent, p, q, 'end'); isi.focus(); });
  $('.nyerah', f).onclick = () => { const [a, b] = kata[i]; lanjut(); kata2('', `${a} itu ${b}. Coba kata berikutnya.`); isi.focus(); };
}

// Rapiin: berantakan lalu berkelompok.
{
  const jenis = [['Dokumen', '#2f7bff', 'DOC', 5], ['Video', '#a94be0', 'MP4', 4], ['Foto', '#ff9500', 'JPG', 5], ['Audio', '#ff3b62', 'MP3', 3], ['Installer', '#17a95f', 'EXE', 3]];
  const k = $('#coba-rapiin'), meja = $('.meja', k), tombol = $('.tombol', k), hasil = $('.hasil', k), file = []; let rapi = false;
  jenis.forEach(([n, w, t, j], x) => {
    const b = buat('b', '', n); b.style.left = x * 20 + '%'; meja.append(b);
    for (let y = 0; y < j; y++) { const e = buat('i', '', t); e.style.background = w; e.style.transitionDelay = (x * 40 + y * 30) + 'ms'; meja.append(e); file.push([e, x, y]); }
  });
  const acak = () => { const s = [...file.keys()].sort(() => Math.random() - .5); file.forEach(([e], i) => { const n = s[i]; e.style.left = (n % 5) * 20 + Math.random() * 6 + '%'; e.style.top = Math.floor(n / 5) * 24 + Math.random() * 8 + '%'; e.style.rotate = Math.random() * 36 - 18 + 'deg'; }); };
  const susun = () => file.forEach(([e, x, y]) => { e.style.left = x * 20 + '%'; e.style.top = 11 + y * 17.8 + '%'; e.style.rotate = '0deg'; });
  tombol.onclick = () => { rapi = !rapi; rapi ? susun() : acak(); meja.classList.toggle('rapi', rapi); tombol.textContent = rapi ? 'Acak lagi' : 'Rapikan'; hasil.textContent = rapi ? '20 file sudah dikelompokkan ke 5 jenis.' : '20 file dengan jenis campur aduk.'; };
  acak();
}

$('#salin').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('faqihlakaishaputra36@gmail.com'); b.textContent = 'Tersalin'; } catch { b.textContent = 'Salin manual, ya'; }
  setTimeout(() => b.textContent = 'Salin email', 2200);
};
