// Pemutar musik di menu. Semua lagu dan sampul albumnya berasal dari Spotify, diputar lewat pemutar resminya.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lagu = [
  { nama: 'Backburner', oleh: 'NIKI', id: '7gqdZpe7MlTLA59viClLoY', sampul: 'ab67616d00001e02d3997a4c208ac08dafff374f' },
  { nama: 'Halu', oleh: 'Feby Putri', id: '5AIUYHW46a5J59k0N73LmV', sampul: 'ab67616d00001e026b6e3d9d38e4a092742b3f62' },
  { nama: 'Runtuh', oleh: 'Feby Putri, Fiersa Besari', id: '6Hii26x3qDErVitnGW8QtO', sampul: 'ab67616d00001e024788f7886c01b9b2ee95cbdd' },
  { nama: 'Take A Chance With Me', oleh: 'NIKI', id: '21acb66djKRlDPJOXRBCkc', sampul: 'ab67616d00001e02d3997a4c208ac08dafff374f' },
  { nama: 'Usik', oleh: 'Feby Putri', id: '5GgRntbjr23OK9MMST02di', sampul: 'ab67616d00001e02b43accd449468d819918efea' },
  { nama: "You'll Be in My Heart", oleh: 'NIKI', id: '1UPB5rYJ0bzn6mNSoAHrZC', sampul: 'ab67616d00001e027cd329ea4a204a8a47caf3d5' },
];
const alamat = l => `https://image-cdn-fa.spotifycdn.com/image/${l.sampul}`;
const kotak = $('.putar'), pilih = $('.pilih-lagu'), saklar = $('.saklar'), daftar = $('.daftar'), spot = $('.spot');
const ingat = v => { try { localStorage.setItem('musik', v); } catch {} };
const dimatikan = () => { try { return localStorage.getItem('musik') === 'mati'; } catch { return false; } };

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
  const ada = mulai && !!kendali; spot.classList.toggle('ada', ada); spot.inert = !ada;
};

// Spotify
let kendali, siapkan;
const spotify = () => siapkan ||= new Promise((ok, gagal) => {
  window.onSpotifyIframeApiReady = api => api.createController($('#spotify'), { uri: 'spotify:track:' + lagu[0].id, width: '100%', height: 80 }, c => {
    let jalan = false, posisi = 0, panjang = 0, kapan = 0;
    // Cuplikan yang habis tidak selalu memberi kabar, jadi dilihat dari posisi terakhirnya.
    setInterval(() => {
      const diam = performance.now() - kapan;
      if (!jalan || !main || document.hidden || diam < 2500) return;
      if (posisi + diam >= panjang - 500 || posisi > 27000 && posisi < 31000) { jalan = bunyi = false; putar(kini + 1); }
    }, 1000);
    c.addListener('ready', () => { kendali = c; tampil(); ok(c); });
    c.addListener('playback_update', ({ data: d }) => {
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
  // Kalau Spotify menahan suaranya, pemutarnya tetap tampil supaya bisa ditekan langsung.
  const gagal = () => { if (g === giliran && !bunyi) { main = false; tampil(); } };
  try {
    const c = kendali || await spotify(); if (g !== giliran || !main) return;
    if (sama) c.resume(); else { c.loadUri('spotify:track:' + lagu[kini].id); c.play(); }
    jaga = setTimeout(gagal, 8000);
  } catch { siapkan = null; gagal(); }
};
const berhenti = () => { giliran++; main = bunyi = false; clearTimeout(jaga); kendali?.pause(); tampil(); };

const saklarkan = () => { if (main) { berhenti(); ingat('mati'); } else { ingat('nyala'); putar(kini); } };
saklar.onclick = saklarkan;
const buka = v => { daftar.hidden = !v; pilih.setAttribute('aria-expanded', v); };
pilih.onclick = () => buka(daftar.hidden);
baris.forEach((b, n) => b.onclick = () => { if (mulai && n === kini) return saklarkan(); ingat('nyala'); putar(n); });
addEventListener('pointerdown', e => { if (!kotak.contains(e.target)) buka(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !daftar.hidden) { buka(false); pilih.focus(); } });
let tadi = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { tadi = main; if (main) kendali?.pause(); }
  else if (tadi && main) kendali?.resume();
});

// Browser menahan suara sampai ada klik atau ketukan pertama. Kalau sudah boleh, langsung bunyi.
if (!dimatikan()) {
  const pemicu = ['pointerup', 'keydown'];
  const awal = e => { if (e && kotak.contains(e.target) || e?.key === 'Escape') return; pemicu.forEach(x => removeEventListener(x, awal, true)); if (!mulai) putar(0); };
  pemicu.forEach(x => addEventListener(x, awal, true));
  const siap = () => { spotify().catch(() => {}); const a = document.createElement('audio'); a.src = '/musik/hening.m4a'; a.play().then(() => awal(), () => {}); };
  document.readyState === 'complete' ? siap() : addEventListener('load', siap);
}

// Suara dari Spotify tidak bisa dibaca halaman ini, jadi gerak batangnya ditiru.
if (!tenang) {
  const tinggi = [.4, .75, .55, .9, .35];
  const gambar = w => {
    requestAnimationFrame(gambar); if (document.hidden) return;
    for (let i = 0; i < 5; i++) {
      let t = bunyi || !mulai ? .5 + .3 * Math.sin(w / (170 + i * 37) + i * 2) + .18 * Math.sin(w / (91 + i * 13) + i) : .16;
      t = Math.max(.12, Math.min(1, t)); tinggi[i] += (t - tinggi[i]) * (t > tinggi[i] ? .38 : .14);
      for (const b of batang) b[i].style.transform = `scaleY(${tinggi[i].toFixed(3)})`;
    }
  };
  requestAnimationFrame(gambar);
}
tampil();
