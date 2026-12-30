// Pemutar musik di menu. Lagu orang lain lewat pemutar resmi Spotify, sisanya file sendiri di /musik.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lagu = [
  { nama: 'Backburner', oleh: 'NIKI', warna: '#ff6b4a', ikon: 'M12 21c4 0 6.5-2.6 6.5-6.2 0-4.6-4.5-6-4-11.3C10.5 5 8.8 8.2 9.3 11 8 10.6 7.5 9.5 7.4 8.5 6 10.2 5.5 12.5 5.5 14.6 5.5 18.4 8 21 12 21z', spotify: '7gqdZpe7MlTLA59viClLoY' },
  { nama: 'Halu', oleh: 'Feby Putri', warna: '#8f7bff', ikon: 'M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 11 3.6 3.6 0 0 0 7 18z', spotify: '5AIUYHW46a5J59k0N73LmV' },
  { nama: 'Pesan Semalam', oleh: 'Instrumental', warna: '#ff5f8f', ikon: 'M5 5h14v11h-8l-4 3.5V16H5z', file: 'pesan-semalam' },
  { nama: 'Halte Terakhir', oleh: 'Instrumental', warna: '#12b76a', ikon: 'M6 5h12v11H6zM6 11h12M8.5 16v2.5M15.5 16v2.5', file: 'halte-terakhir' },
  { nama: 'Kopi Pagi', oleh: 'Instrumental', warna: '#ff9500', ikon: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.2 2.2 0 0 1 0 4.5H16M8.5 3.5v2M12.5 3.5v2', file: 'kopi-pagi' },
  { nama: 'Hujan Malam', oleh: 'Instrumental', warna: '#1f8bff', ikon: 'M12 4c3.5 4 5.5 6.8 5.5 9.7a5.5 5.5 0 0 1-11 0C6.5 10.8 8.5 8 12 4z', file: 'hujan-malam' },
];
const gambarIkon = l => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${l.ikon}"/></svg>`;
const kotak = $('.putar'), pilih = $('.pilih-lagu'), saklar = $('.saklar'), daftar = $('.daftar'), spot = $('.spot');
const ingat = v => { try { localStorage.setItem('musik', v); } catch {} };
const dimatikan = () => { try { return localStorage.getItem('musik') === 'mati'; } catch { return false; } };

daftar.innerHTML = lagu.map(l => `<button><i class="sampul" style="--w:${l.warna}">${gambarIkon(l)}</i><span><b>${l.nama}</b><small>${l.oleh}</small></span><b class="nada" aria-hidden="true"><u></u><u></u><u></u><u></u><u></u></b></button>`).join('');
const baris = $$('button', daftar), batang = $$('.nada').map(n => $$('u', n));

let kini = 0, mulai = false, main = false, bunyi = false, jaga = 0, giliran = 0;
const audio = new Audio(); audio.preload = 'none';
let ctx, ukur, keras, data;

const tampil = () => {
  const l = lagu[kini], i = $('.sampul', pilih);
  i.style.setProperty('--w', l.warna); i.innerHTML = gambarIkon(l);
  $('span', pilih).textContent = mulai ? l.nama : 'Putar musik';
  pilih.setAttribute('aria-label', `Pilih lagu, sekarang ${l.nama}`);
  saklar.setAttribute('aria-label', main ? 'Matikan musik' : 'Putar musik');
  baris.forEach((b, n) => b.setAttribute('aria-current', mulai && n === kini));
  const s = mulai && !!l.spotify; spot.classList.toggle('ada', s); spot.inert = !s;
};

// Spotify
let kendali, siapkan;
const spotify = () => siapkan ||= new Promise((ok, gagal) => {
  window.onSpotifyIframeApiReady = api => api.createController($('#spotify'), { uri: 'spotify:track:' + lagu[0].spotify, width: '100%', height: 80 }, c => {
    let jalan = false, posisi = 0, panjang = 0, kapan = 0;
    // Cuplikan yang habis tidak selalu memberi kabar, jadi dilihat dari posisi terakhirnya.
    setInterval(() => {
      const diam = performance.now() - kapan;
      if (!jalan || !main || !lagu[kini].spotify || document.hidden || diam < 2500) return;
      if (posisi + diam >= panjang - 500 || posisi > 27000 && posisi < 31000) { jalan = bunyi = false; putar(kini + 1); }
    }, 1000);
    c.addListener('ready', () => { kendali = c; ok(c); });
    c.addListener('playback_update', ({ data: d }) => {
      if (!lagu[kini].spotify) return;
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

const siapkanSuara = () => {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); ukur = ctx.createAnalyser(); ukur.fftSize = 512; ukur.smoothingTimeConstant = .72; data = new Uint8Array(ukur.frequencyBinCount);
    keras = ctx.createGain(); ctx.createMediaElementSource(audio).connect(ukur); ukur.connect(keras); keras.connect(ctx.destination);
  }
  ctx.resume();
};
const putarFile = async l => {
  siapkanSuara();
  const alamat = `/musik/${l.file}.m4a`; if (!audio.src.endsWith(alamat)) audio.src = alamat;
  keras.gain.cancelScheduledValues(ctx.currentTime); keras.gain.setValueAtTime(0, ctx.currentTime); keras.gain.linearRampToValueAtTime(.7, ctx.currentTime + 1);
  await audio.play();
};
// `otomatis`: kalau Spotify tidak bisa jalan, pindah ke lagu sendiri supaya tetap ada musik.
const putar = async (n, otomatis = true) => {
  const g = ++giliran, sama = mulai && n === kini; kini = n % lagu.length; mulai = main = true; clearTimeout(jaga); tampil();
  const l = lagu[kini];
  if (l.spotify) {
    audio.pause(); bunyi = false;
    const pindah = () => { if (g === giliran && main && otomatis) putar(lagu.findIndex(x => x.file)); };
    try {
      const c = kendali || await spotify(); if (g !== giliran || !main) return;
      if (sama) c.resume(); else { c.loadUri('spotify:track:' + l.spotify); c.play(); }
      jaga = setTimeout(() => { if (!bunyi) { if (otomatis) c.pause(); pindah(); } }, 6000);
    } catch { siapkan = null; if (otomatis) pindah(); else if (g === giliran) { main = false; tampil(); } }
  } else {
    kendali?.pause();
    try { await putarFile(l); if (g === giliran) bunyi = true; } catch (e) { if (g === giliran && e.name !== 'AbortError') { main = bunyi = false; tampil(); } }
  }
};
const berhenti = () => { giliran++; main = bunyi = false; clearTimeout(jaga); audio.pause(); kendali?.pause(); tampil(); };
audio.addEventListener('ended', () => { if (bunyi && !lagu[kini].spotify) putar(kini + 1); });

const saklarkan = () => { if (main) { berhenti(); ingat('mati'); } else { ingat('nyala'); putar(kini, false); } };
saklar.onclick = saklarkan;
const buka = v => { daftar.hidden = !v; pilih.setAttribute('aria-expanded', v); };
pilih.onclick = () => buka(daftar.hidden);
baris.forEach((b, n) => b.onclick = () => { if (mulai && n === kini) return saklarkan(); ingat('nyala'); putar(n, false); });
addEventListener('pointerdown', e => { if (!kotak.contains(e.target)) buka(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !daftar.hidden) { buka(false); pilih.focus(); } });
let tadi = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { tadi = main; if (main) { audio.pause(); kendali?.pause(); } }
  else if (tadi && main) { if (lagu[kini].spotify) kendali?.resume(); else { ctx?.resume(); audio.play().catch(() => {}); } }
});

// Browser menahan suara sampai ada klik atau ketukan pertama. Kalau sudah boleh, langsung bunyi.
if (!dimatikan()) {
  const pemicu = ['pointerup', 'keydown'];
  const awal = e => { if (e && kotak.contains(e.target) || e?.key === 'Escape') return; pemicu.forEach(x => removeEventListener(x, awal, true)); if (mulai) return; siapkanSuara(); audio.src = '/musik/hening.m4a'; audio.play().catch(() => {}); putar(0); };
  pemicu.forEach(x => addEventListener(x, awal, true));
  const siap = () => { spotify().catch(() => {}); const a = document.createElement('audio'); a.src = '/musik/hening.m4a'; a.play().then(() => awal(), () => {}); };
  document.readyState === 'complete' ? siap() : addEventListener('load', siap);
}

// Batang mengikuti suara. Untuk Spotify suaranya tidak bisa dibaca, jadi iramanya ditiru.
if (!tenang) {
  const tinggi = [.4, .75, .55, .9, .35], rentang = [[1, 3], [3, 6], [6, 11], [11, 20], [20, 40]], puncak = [90, 90, 80, 60, 50];
  const gambar = w => {
    requestAnimationFrame(gambar); if (document.hidden) return;
    const asli = bunyi && lagu[kini].file && ukur; if (asli) ukur.getByteFrequencyData(data);
    for (let i = 0; i < 5; i++) {
      let t;
      if (asli) { const [a, b] = rentang[i]; let j = 0; for (let k = a; k < b; k++) j += data[k]; j /= b - a; puncak[i] = Math.max(j, puncak[i] * .998, 40); t = Math.pow(j / puncak[i], 3); }
      else if (bunyi || !mulai) t = .5 + .3 * Math.sin(w / (170 + i * 37) + i * 2) + .18 * Math.sin(w / (91 + i * 13) + i);
      else t = .16;
      t = Math.max(.12, Math.min(1, t)); tinggi[i] += (t - tinggi[i]) * (t > tinggi[i] ? .38 : .14);
      for (const b of batang) b[i].style.transform = `scaleY(${tinggi[i].toFixed(3)})`;
    }
  };
  requestAnimationFrame(gambar);
}
tampil();
