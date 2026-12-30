import { baca, dekat, tgl } from './kerjain-inti.js';
import './musik.js';
import './rubik.js';
import './nilai.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const buat = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; };
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tumpukan proyek: `p` adalah posisi pecahan yang dikejar pegas menuju `t`. Yang terdekat dengan `p` ada di depan.
const asal = {};
{
  const p0 = $('.panggung'), dek = $('.dek'), kartu = $$('.geser'), dok = $$('.dok button'), judul = $('.judul'), N = kartu.length;
  let p = 0, v = 0, t = 0, miring = tenang ? 0 : 1, tujuMiring = miring, lalu = 0, jalan = false, tarik = null, depan = 0, geserTadi = false;
  const mod = n => ((n % N) + N) % N, jarak = i => { const d = mod(i - p); return d > N / 2 ? d - N : d; };
  const gambar = () => {
    const l = dek.offsetWidth, sempit = innerWidth < 760, datar = `rotateX(${(miring * 16).toFixed(2)}deg) `;
    kartu.forEach((k, i) => {
      const d = jarak(i), a = Math.abs(d), m = Math.min(a, 1), s = Math.sign(d);
      // Lewat dari samping lalu masuk ke belakang, jadi tidak pernah saling tembus.
      const x = s * (m * (sempit ? .2 : .3) + Math.max(0, a - 1) * (sempit ? .07 : .13)) * l + Math.sin(m * Math.PI) * s * l * .2;
      k.style.transform = `${datar}translate3d(${x.toFixed(1)}px,${(-m * 6 - Math.max(0, a - 1) * 8).toFixed(1)}px,${(-a * 230).toFixed(1)}px) rotateY(${(-s * m * 13).toFixed(2)}deg)`;
      k.style.opacity = Math.max(0, Math.min(1, (2.5 - a) * 2)).toFixed(3);
      k.style.zIndex = 100 - Math.round(a * 10);
      k.style.visibility = a > 2.5 ? 'hidden' : '';
    });
    const kini = mod(Math.round(p));
    if (kini !== depan || !dok[kini].hasAttribute('aria-pressed')) {
      depan = kini;
      dok.forEach((b, i) => b.setAttribute('aria-pressed', i === kini));
      kartu.forEach((k, i) => { k.tabIndex = i === kini ? 0 : -1; });
      judul.firstElementChild.textContent = kartu[kini].dataset.nama; judul.lastElementChild.textContent = kartu[kini].dataset.ket;
      judul.classList.remove('ganti'); void judul.offsetWidth; judul.classList.add('ganti');
    }
  };
  const langkah = w => {
    let dt = Math.min(.032, (w - lalu) / 1000 || .016); lalu = w;
    if (!tarik) { for (let i = 0; i < 4; i++) { v += ((t - p) * 130 - v * 20) * dt / 4; p += v * dt / 4; } }
    miring += (tujuMiring - miring) * Math.min(1, dt * 8);
    const diam = !tarik && Math.abs(t - p) < .0006 && Math.abs(v) < .004 && Math.abs(tujuMiring - miring) < .002;
    if (diam) { p = t = mod(t); v = 0; miring = tujuMiring; }
    gambar();
    if (diam) jalan = false; else requestAnimationFrame(langkah);
  };
  const mulai = () => { if (jalan) return; jalan = true; lalu = performance.now(); requestAnimationFrame(langkah); };
  const ke = n => { t = n; if (tenang) { p = t = mod(n); v = 0; gambar(); } else mulai(); };
  const keIndeks = i => { let d = mod(i - Math.round(t)); if (d > N / 2) d -= N; ke(Math.round(t) + d); };

  p0.addEventListener('pointerdown', e => { if (e.button) return; geserTadi = false; tarik = { id: e.pointerId, x: e.clientX, p, x0: e.clientX, w: e.timeStamp, aktif: false }; });
  addEventListener('pointermove', e => {
    if (!tarik || e.pointerId !== tarik.id) return;
    if (!tarik.aktif) { if (Math.abs(e.clientX - tarik.x0) < 7) return; tarik.aktif = geserTadi = true; tarik.x = e.clientX; tarik.p = p; v = 0; p0.setPointerCapture(e.pointerId); p0.classList.add('tarik'); }
    const baru = tarik.p - (e.clientX - tarik.x) / (dek.offsetWidth * .5), dt = Math.max(1, e.timeStamp - tarik.w) / 1000;
    v = v * .6 + (baru - p) / dt * .4; p = baru; tarik.w = e.timeStamp; mulai();
  });
  const lepas = e => {
    if (!tarik || e.pointerId !== tarik.id) return;
    const { aktif, p: awal, w } = tarik; tarik = null; p0.classList.remove('tarik');
    if (!aktif) return mulai();
    if (e.timeStamp - w > 90) v = 0;
    v = Math.max(-9, Math.min(9, v));
    const dekat = Math.round(awal), arah = p + v * .16 - awal; let n = Math.round(p + v * .16);
    if (n === dekat && Math.abs(arah) > .16) n += Math.sign(arah);
    ke(Math.max(dekat - 2, Math.min(dekat + 2, n)));
  };
  addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
  p0.addEventListener('dragstart', e => e.preventDefault());
  // Yang di samping maju dulu; yang sudah di depan dibuka.
  kartu.forEach((k, i) => k.addEventListener('click', e => {
    if (geserTadi || i !== depan) { e.preventDefault(); if (!geserTadi) keIndeks(i); return; }
    if (k.hash && k.origin === location.origin) { asal[k.dataset.id] = k; bukaProyek(e, k); }
  }));
  dok.forEach((b, i) => b.onclick = () => keIndeks(i));
  $('.buka').addEventListener('keydown', e => { const a = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (a) { e.preventDefault(); ke(Math.round(t) + a); } });
  let kunci = 0;
  p0.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); if (Math.abs(e.deltaX) < 12 || e.timeStamp < kunci) return; kunci = e.timeStamp + 420; ke(Math.round(t) + Math.sign(e.deltaX)); }, { passive: false });
  const gulir = () => { const r = p0.getBoundingClientRect(); tujuMiring = 1 - Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (innerHeight * .4))); if (Math.abs(tujuMiring - miring) > .002) mulai(); };
  if (!tenang) { addEventListener('scroll', gulir, { passive: true }); gulir(); }
  addEventListener('resize', gambar);
  gambar();
  // Berganti sendiri, dan menunggu kalau pengunjung sedang melihat-lihat.
  let tunda = 0, diAtas = false;
  [p0, $('.dok')].forEach(e => {
    ['pointerdown', 'focusin', 'wheel'].forEach(n => e.addEventListener(n, () => { tunda = Date.now() + 9000; }, { passive: true }));
    e.addEventListener('pointerenter', v => { diAtas = v.pointerType === 'mouse'; }); e.addEventListener('pointerleave', () => { diAtas = false; });
  });
  if (!tenang) setInterval(() => { if (!diAtas && !tarik && Date.now() > tunda && !document.hidden && !document.documentElement.classList.contains('menyapa') && scrollY < innerHeight && !$('dialog[open]')) ke(Math.round(t) + 1); }, 4200);
}

let bukaProyek;
// Nama besar: huruf di dekat kursor terangkat pelan.
{
  const huruf = [], h1 = $('h1');
  $$('span', h1).forEach(s => s.replaceChildren(...[...s.textContent].map(c => { const e = buat('i', '', c); e.style.setProperty('--n', huruf.length); huruf.push(e); return e; })));
  if (!tenang && matchMedia('(hover:hover)').matches) {
    h1.addEventListener('pointermove', e => huruf.forEach(k => { const d = Math.abs(e.clientX - h1.getBoundingClientRect().left - k.offsetLeft - k.offsetWidth / 2 + h1.offsetLeft) / h1.offsetHeight; k.style.translate = `0 ${(-.07 * Math.max(0, 1 - d)).toFixed(3)}em`; }));
    h1.addEventListener('pointerleave', () => huruf.forEach(k => { k.style.translate = ''; }));
  }
}

// Detail proyek: kartu yang diketuk tumbuh menjadi lembar, lalu kembali lagi. Alamatnya ikut berubah supaya tombol kembali jalan.
{
  const kartu = id => $(`[data-buka="${id}"]`), sumber = id => asal[id] || kartu(id), lembar = id => $('#d-' + id), ada = id => id && kartu(id);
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
    if (lama) await ganti(lembar(lama), sumber(lama), () => { lembar(lama).close(); sumber(lama).focus({ preventScroll: true }); });
    if (mau) {
      await Promise.all($$('img', lembar(mau)).map(i => { i.loading = 'eager'; return Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 350))]); }));
      await ganti(sumber(mau), lembar(mau), () => lembar(mau).showModal());
    }
  });
  let dariSini = false;
  const tutup = () => { if (dariSini) { dariSini = false; history.back(); } else { history.replaceState(null, '', location.pathname); cocokkan(); } };
  bukaProyek = (e, a) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); dariSini = true; history.pushState(null, '', a.hash); cocokkan(); };
  $$('[data-buka]').forEach(a => a.onclick = e => { delete asal[a.dataset.buka]; bukaProyek(e, a); });
  $$('.lembar').forEach(d => {
    $('.tutup', d).onclick = tutup;
    d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
    d.addEventListener('click', e => { if (e.target === d) tutup(); });
  });
  addEventListener('popstate', cocokkan); cocokkan();
}

// Ganti halaman Kerjain.
{
  const gambar = $('#d-kerjain .layar'), tombol = $$('#d-kerjain .pilih button');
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

// Menu di layar kecil.
{
  const tombol = $('.buka-menu'), menu = $('.menu'), buka = v => { menu.hidden = !v; tombol.setAttribute('aria-expanded', v); };
  tombol.onclick = () => buka(menu.hidden);
  menu.addEventListener('click', e => { if (e.target.closest('a')) buka(false); });
  addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !tombol.contains(e.target)) buka(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { buka(false); tombol.focus(); } });
}

// Skill utama: bandingkan prompt biasa dengan prompt yang lengkap.
{
  const kotak = $('.prompt'), tombol = $$('[data-p]', kotak);
  tombol.forEach(b => b.onclick = () => {
    const polos = b.dataset.p === 'biasa';
    kotak.classList.toggle('polos', polos);
    tombol.forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.jelas', kotak).forEach(x => x.setAttribute('aria-hidden', polos)); $$('.biasa', kotak).forEach(x => x.setAttribute('aria-hidden', !polos));
    $('.akibat', kotak).textContent = polos ? 'AI harus menebak sisanya, hasilnya untung-untungan.' : 'AI tahu apa yang dibuat dan kapan hasilnya benar.';
  });
}

// Nama di bar: diketuk, bar mengecil jadi pil, namanya jadi wajah yang ngambek, lalu semuanya kembali sendiri. Ketuk lagi untuk melebarkannya langsung.
{
  const bar = $('.bar'); let jam = [];
  const siap = () => !bar.getAnimations({ subtree: true }).some(a => a.animationName === 'kekiri' || a.animationName === 'susul');
  const kabari = v => dispatchEvent(new CustomEvent('pil', { detail: v })); // didengar kunang-kunang di teman.js
  const nanti = (ms, f) => jam.push(setTimeout(f, ms));
  $('.nama', bar).addEventListener('click', e => {
    if (tenang) return; // tanpa animasi, nama tetap jadi tautan ke atas
    e.preventDefault();
    if (!siap()) return;
    jam.forEach(clearTimeout); jam = [];
    if (bar.classList.contains('sempit')) { bar.classList.remove('sempit', 'ngambek', 'pamit'); return kabari(false); }
    bar.classList.add('sempit'); kabari(true);
    nanti(480, () => bar.classList.add('ngambek'));
    nanti(4080, () => bar.classList.add('pamit'));
    nanti(4450, () => { bar.classList.remove('sempit', 'ngambek', 'pamit'); kabari(false); });
  });
}

// Tautan proyek di Tentang membuka lembar yang sama, tumbuh dari tempat yang diketuk.
$$('[data-buka-dari]').forEach(a => a.onclick = e => { const el = a.classList.contains('petak') ? a : $('img', a); asal[a.dataset.bukaDari] = el; el === a || (el.tabIndex = -1); bukaProyek(e, a); });

// Tema terang dan gelap. Pergantiannya melebar dari tombol yang ditekan, dan pilihannya diingat.
{
  const akar = document.documentElement, tombol = $$('.tema');
  const label = () => { const g = akar.dataset.tema === 'gelap', t = `Pakai tema ${g ? 'terang' : 'gelap'}`; tombol.forEach(b => { b.setAttribute('aria-label', t); const s = $('span', b); if (s) s.textContent = g ? 'Tema terang' : 'Tema gelap'; }); };
  const ubah = () => { const g = akar.dataset.tema !== 'gelap'; if (g) akar.dataset.tema = 'gelap'; else delete akar.dataset.tema; try { localStorage.setItem('tema', g ? 'gelap' : 'terang'); } catch {} label(); };
  tombol.forEach(b => b.onclick = async () => {
    if (tenang || !document.startViewTransition) return ubah();
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, jari = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    akar.classList.add('ganti-tema');
    const t = document.startViewTransition(ubah);
    t.ready.then(() => akar.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${jari}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    await t.finished.catch(() => {}); akar.classList.remove('ganti-tema');
  });
  label();
}

$('#salin').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('faqihlakaishaputra36@gmail.com'); b.textContent = 'Tersalin'; } catch { b.textContent = 'Salin manual, ya'; }
  setTimeout(() => b.textContent = 'Salin email', 2200);
};

// Cerita proyek tampil di atas halaman ini, jadi musiknya terus jalan. Alamatnya ikut berubah, dan tombol kembali menutupnya.
{
  let layar = null;
  const tutup = () => { if (!layar) return; const l = layar; layar = null; l.classList.add('bubar'); setTimeout(() => { l.close(); l.remove(); }, tenang ? 0 : 280); };
  const buka = url => {
    layar = buat('dialog', 'bioskop'); layar.setAttribute('aria-label', 'Cerita proyek');
    const f = buat('iframe'); f.src = url; f.title = 'Cerita proyek'; f.onload = () => f.contentWindow.focus(); layar.append(f);
    layar.addEventListener('cancel', e => { e.preventDefault(); history.back(); });
    document.body.append(layar); layar.showModal(); history.pushState({ cerita: 1 }, '', url);
  };
  $$('.buka-cerita, .petak.utama, .putar-cerita').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); buka(a.pathname); }));
  addEventListener('popstate', tutup);
  // Dipanggil dari dalam cerita (cerita.js).
  window.ceritaLain = url => { layar.firstChild.contentWindow.location.replace(url); history.replaceState({ cerita: 1 }, '', url); };
  window.tutupCerita = () => history.back();
}
