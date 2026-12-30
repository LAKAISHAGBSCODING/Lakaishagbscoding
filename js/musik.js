// Pemutar musik di menu. Canon in D (aransemen baru) dan Kunang-kunang (orisinal) disimpan di sini.
// Lagu lain dan sampul albumnya berasal dari Spotify, diputar lewat pemutar resminya.
import irama from './irama.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lagu = [
  { nama: 'Canon in D', oleh: 'Pachelbel, aransemen baru', file: '/musik/canon-in-d.m4a', irama: irama.canon, masuk: 73.9, gambar: '/gambar/sampul-canon.svg' },
  { nama: 'Kunang-kunang', oleh: 'Musik orisinal', file: '/musik/kunang-kunang.m4a', irama: irama.kunang, gambar: '/gambar/sampul-kunang.svg' },
  { nama: 'Backburner', oleh: 'NIKI', id: '7gqdZpe7MlTLA59viClLoY', sampul: 'ab67616d00001e02d3997a4c208ac08dafff374f' },
  { nama: 'Halu', oleh: 'Feby Putri', id: '5AIUYHW46a5J59k0N73LmV', sampul: 'ab67616d00001e026b6e3d9d38e4a092742b3f62' },
  { nama: 'Runtuh', oleh: 'Feby Putri, Fiersa Besari', id: '6Hii26x3qDErVitnGW8QtO', sampul: 'ab67616d00001e024788f7886c01b9b2ee95cbdd' },
  { nama: 'Take A Chance With Me', oleh: 'NIKI', id: '21acb66djKRlDPJOXRBCkc', sampul: 'ab67616d00001e02d3997a4c208ac08dafff374f' },
  { nama: 'Usik', oleh: 'Feby Putri', id: '5GgRntbjr23OK9MMST02di', sampul: 'ab67616d00001e02b43accd449468d819918efea' },
  { nama: "You'll Be in My Heart", oleh: 'NIKI', id: '1UPB5rYJ0bzn6mNSoAHrZC', sampul: 'ab67616d00001e027cd329ea4a204a8a47caf3d5' },
];
const alamat = l => l.gambar ? new URL(l.gambar, location).href : `https://image-cdn-fa.spotifycdn.com/image/${l.sampul}`;
const kotak = $('.putar'), pilih = $('.pilih-lagu'), saklar = $('.saklar'), daftar = $('.daftar');
const ingat = v => { try { sessionStorage.setItem('musik', v); } catch {} };
const dimatikan = () => { try { return sessionStorage.getItem('musik') === 'mati'; } catch { return false; } };

daftar.innerHTML = lagu.map(l => `<button><img class="sampul" src="${alamat(l)}" width="300" height="300" loading="lazy" alt=""><span><b>${l.nama}</b><small>${l.oleh}</small></span><b class="nada" aria-hidden="true"><u></u><u></u><u></u><u></u><u></u></b></button>`).join('');
const baris = $$('button', daftar), batang = $$('.nada').map(n => $$('u', n));

let kini = 0, mulai = false, main = false, bunyi = false, jaga = 0, giliran = 0;

const tampil = () => {
  const l = lagu[kini], i = $('.sampul', pilih);
  if (i.src !== alamat(l)) i.src = alamat(l);
  $('span', pilih).textContent = mulai ? l.nama : 'Putar musik';
  pilih.setAttribute('aria-label', `Pilih lagu, sekarang ${l.nama}`);
  saklar.setAttribute('aria-label', main ? 'Matikan musik' : 'Putar musik');
  baris.forEach((b, n) => b.setAttribute('aria-current', mulai && n === kini));
};

// Lagu sendiri: diputar penuh, lalu bergantian terus. Volumenya naik pelan di awal.
const sendiri = new Audio(); sendiri.preload = 'none'; sendiri.src = lagu[0].file;
const KERAS = .7; let naik;
// Yang pertama terdengar langsung beberapa detik menjelang bagian terkenalnya. Putaran berikutnya mulai dari awal.
let masuk = lagu[0].masuk;
const lompatMasuk = () => { if (masuk && pakaiSendiri() && kini === 0) { sendiri.currentTime = masuk; masuk = 0; } };
sendiri.addEventListener('loadedmetadata', lompatMasuk);
const bunyikan = () => {
  const f = new URL(lagu[kini].file, location).href; if (sendiri.src !== f) sendiri.src = f;
  if (sendiri.readyState) lompatMasuk();
  clearInterval(naik); sendiri.volume = .05;
  naik = setInterval(() => { sendiri.volume = Math.min(KERAS, sendiri.volume + .05); if (sendiri.volume >= KERAS) clearInterval(naik); }, 60);
  return sendiri.play();
};
const pakaiSendiri = () => !!lagu[kini].file;
sendiri.addEventListener('playing', () => { if (pakaiSendiri() && main) { bunyi = true; tampil(); } });
sendiri.addEventListener('ended', () => { if (pakaiSendiri() && main) putar(lagu[kini + 1]?.file ? kini + 1 : 0); });
// Dijeda dari luar halaman, misalnya tombol di headset.
sendiri.addEventListener('pause', () => { if (pakaiSendiri() && main && !sendiri.ended && sendiri.src === new URL(lagu[kini].file, location).href && !document.hidden) { main = bunyi = false; tampil(); } });

// Spotify
let kendali, siapkan;
const spotify = () => siapkan ||= new Promise((ok, gagal) => {
  window.onSpotifyIframeApiReady = api => api.createController($('#spotify'), { uri: 'spotify:track:' + lagu.find(l => l.id).id, width: '100%', height: 80 }, c => {
    let jalan = false, posisi = 0, panjang = 0, kapan = 0;
    // Cuplikan yang habis tidak selalu memberi kabar, jadi dilihat dari posisi terakhirnya.
    setInterval(() => {
      const diam = performance.now() - kapan;
      if (!jalan || !main || pakaiSendiri() || document.hidden || diam < 2500) return;
      if (posisi + diam >= panjang - 500 || posisi > 27000 && posisi < 31000) { jalan = bunyi = false; putar(kini + 1); }
    }, 1000);
    c.addListener('ready', () => { kendali = c; tampil(); ok(c); });
    c.addListener('playback_update', ({ data: d }) => {
      if (pakaiSendiri()) { jalan = false; if (!d.isPaused) c.pause(); return; }
      if (!d.isPaused && !d.isBuffering && d.position > 0) { clearTimeout(jaga); posisi = d.position; panjang = d.duration; kapan = performance.now(); if (!jalan || !main) { jalan = bunyi = main = true; tampil(); } bunyi = true; }
      else if (d.isPaused && jalan) {
        jalan = bunyi = false;
        if (d.duration && d.position >= d.duration - 900 || d.position === 0) { if (main) putar(kini + 1); } else if (!document.hidden) { main = false; tampil(); }
      }
    });
  });
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; s.onerror = gagal; document.head.append(s);
  setTimeout(gagal, 9000);
});

const putar = async n => {
  const g = ++giliran, sama = mulai && n === kini; kini = n % lagu.length; mulai = main = true; bunyi = false; clearTimeout(jaga); tampil();
  // Kalau Spotify menahan suaranya, tombol di menu kembali ke posisi mati.
  const gagal = () => { if (g === giliran && !bunyi) { main = false; tampil(); } };
  if (pakaiSendiri()) { kendali?.pause(); return bunyikan().then(() => true, () => { gagal(); return false; }); }
  sendiri.pause();
  try {
    const c = kendali || await spotify(); if (g !== giliran || !main) return;
    if (sama) c.resume(); else { c.loadUri('spotify:track:' + lagu[kini].id); c.play(); }
    jaga = setTimeout(gagal, 8000);
  } catch { siapkan = null; gagal(); }
};
const berhenti = () => { giliran++; main = bunyi = false; clearTimeout(jaga); clearInterval(naik); kendali?.pause(); sendiri.pause(); tampil(); };

const saklarkan = () => { if (main) { berhenti(); ingat('mati'); } else { ingat('nyala'); putar(kini); } };
saklar.onclick = saklarkan;
const buka = v => { if (v) spotify().catch(() => { siapkan = null; }); // disiapkan saat daftar dibuka supaya lagu pertama tidak telat
  daftar.hidden = !v; pilih.setAttribute('aria-expanded', v); };
pilih.onclick = () => buka(daftar.hidden);
baris.forEach((b, n) => b.onclick = () => { if (mulai && n === kini) return saklarkan(); ingat('nyala'); putar(n); });
addEventListener('pointerdown', e => { if (!kotak.contains(e.target)) buka(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !daftar.hidden) { buka(false); pilih.focus(); } });
let tadi = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { tadi = main; if (main) pakaiSendiri() ? sendiri.pause() : kendali?.pause(); }
  else if (tadi && main) pakaiSendiri() ? bunyikan().catch(() => {}) : kendali?.resume();
});

// Browser menahan suara sampai ada klik atau ketukan pertama. Kalau sudah boleh, langsung bunyi.
if (!dimatikan()) {
  const pemicu = ['pointerdown', 'pointerup', 'keydown'];
  const lepas = () => pemicu.forEach(x => removeEventListener(x, awal, true));
  const awal = async e => {
    // Mouse sudah boleh bersuara sejak ditekan, jari baru setelah diangkat.
    if (kotak.contains(e.target) || e.key === 'Escape' || e.type === 'pointerdown' && e.pointerType !== 'mouse') return;
    if (mulai) return lepas();
    if (await putar(0)) lepas(); else if (!bunyi) { mulai = false; tampil(); }
  };
  pemicu.forEach(x => addEventListener(x, awal, true));
  const siap = () => {
    sendiri.preload = 'auto'; if (mulai) return;
    bunyikan().then(() => { if (dimatikan()) return sendiri.pause(); lepas(); kini = 0; mulai = main = bunyi = true; tampil(); }, () => clearInterval(naik));
  };
  siap();
}

// Batang mengikuti suara asli lagu sendiri. Suara dari Spotify tidak bisa dibaca halaman ini, jadi untuk itu geraknya ditiru.
if (!tenang) {
  const tinggi = [.4, .75, .55, .9, .35];
  const gambar = w => {
    requestAnimationFrame(gambar); if (document.hidden) return;
    const asli = bunyi && pakaiSendiri() ? Math.floor(sendiri.currentTime * 15) * 5 : -1;
    for (let i = 0; i < 5; i++) {
      let t = bunyi || !mulai ? .5 + .3 * Math.sin(w / (170 + i * 37) + i * 2) + .18 * Math.sin(w / (91 + i * 13) + i) : [.38, .62, .46, .72, .34][i];
      if (asli >= 0) t = .14 + (+lagu[kini].irama[asli + i] || 0) / 9 * .86;
      t = Math.max(.12, Math.min(1, t)); tinggi[i] += (t - tinggi[i]) * (t > tinggi[i] ? .38 : .14);
      for (const b of batang) b[i].style.transform = `scaleY(${tinggi[i].toFixed(3)})`;
    }
  };
  requestAnimationFrame(gambar);
}
tampil();
