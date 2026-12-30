// Bentuk-bentuk yang disusun dari 10.000 titik. Tiap bentuk: d (x, y, z, r, g, b, a per titik), u (ukuran titik), l (tata letak), k (rubik 3D yang berputar).
export const N = 10000;
const PUTIH = [1, 1, 1], EMAS = [1, .86, .28], LANGIT = [.56, .86, 1], TUA = [.03, .12, .36];
const P = '#ffffff', K = '#ffdb47', O = '#ff9d52', M = '#ff5a66', H = '#43e0a4', L = '#8fdcff', B = '#0a2a7a';

// Acak yang selalu sama, supaya susunannya tidak berubah tiap kunjungan.
let bibit = 7; export const acak = () => { bibit = (bibit * 16807) % 2147483647; return bibit / 2147483647; };
const urut = [...Array(N).keys()]; for (let i = N - 1; i; i--) { const j = Math.floor(acak() * (i + 1)); [urut[i], urut[j]] = [urut[j], urut[i]]; }
const susun = titik => { const d = new Float32Array(N * 7); for (let i = 0; i < N; i++) d.set(titik(i), urut[i] * 7); return d; };
const sebar = (() => { const p = []; const k = Math.ceil(Math.sqrt(N)); for (let i = 0; i < N; i++) p.push([((i % k) + .5 + (acak() - .5) * 1.5) / k * 2 - 1, (Math.floor(i / k) + .5 + (acak() - .5) * 1.5) / k * 2 - 1]); return p; })();

// Titik-titik berjarak rata di dalam gambar yang dilukis di kanvas bayangan.
const dariGambar = (lukis, n = N, l = 900, t = 900) => {
  const c = document.createElement('canvas'); c.width = l; c.height = t; const x = c.getContext('2d', { willReadFrequently: true }); lukis(x, l, t);
  const d = x.getImageData(0, 0, l, t).data; let isi = 0; for (let i = 3; i < d.length; i += 4) isi += d[i] > 128;
  let jarak = Math.sqrt(isi / n), h;
  do { h = []; for (let b = 0, y = jarak / 2; y < t; y += jarak, b++) for (let a = (b % 2 ? .25 : .75) * jarak; a < l; a += jarak) { const k = (Math.floor(y) * l + Math.floor(a)) * 4; if (d[k + 3] > 128) h.push([(a - l / 2) / (l / 2), -(y - t / 2) / (l / 2), d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]); } jarak *= .985; } while (h.length < n);
  return i => h[Math.floor(i * h.length / n)];
};
const lukisan = (lukis, u = 3, l = 'r', t = 900) => { const p = dariGambar(lukis, N, 900, t); return { d: susun(i => { const [x, y, ...w] = p(i); return [x, y, (acak() - .5) * .04, ...w, 1]; }), u, l }; };

const kotak = (x, w, a, b, c, d, r = 0) => { x.fillStyle = w; x.beginPath(); x.roundRect(a, b, c, d, r); x.fill(); };
const bolong = (x, f) => { x.globalCompositeOperation = 'destination-out'; f(); x.globalCompositeOperation = 'source-over'; };
const garis = (x, w, tebal, titik, tutup) => { x.strokeStyle = w; x.lineWidth = tebal; x.lineCap = x.lineJoin = 'round'; x.beginPath(); titik.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (tutup) x.closePath(); x.stroke(); };
const busur = (x, w, tebal, a, b, r, m, s) => { x.strokeStyle = w; x.lineWidth = tebal; x.lineCap = 'round'; x.beginPath(); x.arc(a, b, r, m, s); x.stroke(); };
const bulat = (x, w, a, b, r) => { x.fillStyle = w; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
const kata = (x, isi, w, besar, a, b) => { x.fillStyle = w; x.font = `800 ${besar}px Figtree, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = `${-besar * .02}px`; x.fillText(isi, a, b); };
const bingkai = (x, w, a, b, c, d, r, tebal) => { kotak(x, w, a, b, c, d, r); bolong(x, () => kotak(x, '#000', a + tebal, b + tebal, c - tebal * 2, d - tebal * 2, Math.max(2, r - tebal))); };
const miring = (x, a, b, sudut, f) => { x.save(); x.translate(a, b); x.rotate(sudut); f(); x.restore(); };
const jendela = (x, a, b, c, d) => { bingkai(x, P, a, b, c, d, 34, 14); [M, K, H].forEach((w, i) => bulat(x, w, a + 48 + i * 36, b + 46, 11)); };
const ponsel = (x, a, b, c, d) => { bingkai(x, P, a, b, c, d, c * .18, 16); kotak(x, P, a + c / 2 - c * .13, b + 34, c * .26, 16, 8); };

const rubik = () => {
  // Enam sisi, sembilan stiker per sisi. Diacak dengan putaran sungguhan, jadi susunan warnanya memang bisa terjadi di rubik asli.
  const warna = [[1, 1, 1], [1, .83, .2], [1, .3, .33], [1, .58, .2], [.22, .9, .52], TUA], per = Math.ceil(N / 54), g = Math.ceil(Math.sqrt(per));
  const tempat = (s, a, b) => { const m = s % 2 ? -1 : 1; return [[[a, m, b], [m, a, b], [a, b, m]][s >> 1], [[0, m, 0], [m, 0, 0], [0, 0, m]][s >> 1]]; };
  const stiker = [...Array(54).keys()].map(i => { const s = Math.floor(i / 9), [p, n] = tempat(s, i % 3 - 1, Math.floor(i % 9 / 3) - 1); return { p, n, w: warna[s] }; });
  for (const [e, l] of [[0, 1], [1, 1], [2, 1], [1, -1], [0, -1], [2, -1], [1, 1], [0, 1], [2, 1], [1, -1], [0, 1], [1, 1], [2, -1], [0, -1]]) {
    const putar = v => { const r = [...v], a = (e + 1) % 3, b = (e + 2) % 3; r[a] = -v[b] || 0; r[b] = v[a]; return r; };
    for (const t of stiker) if (t.p[e] === l) { t.p = putar(t.p); t.n = putar(t.n); }
  }
  const kunci = (p, n) => [...p, ...n].map(v => v + 0).join(), peta = new Map(stiker.map(t => [kunci(t.p, t.n), t.w]));
  return { u: 4.3, l: 'r', k: 1, d: susun(i => {
    const st = i % 54, k = Math.floor(i / 54), s = Math.floor(st / 9), q = st % 9, a = (k % g + .5) / g, b = ((Math.floor(k / g) % g) + .5) / g;
    const u = ((q % 3) + .07 + a * .86) / 3 * 2 - 1, v = (Math.floor(q / 3) + .07 + b * .86) / 3 * 2 - 1;
    return [...tempat(s, u, v)[0].map(e => e * .56), ...peta.get(kunci(...tempat(s, q % 3 - 1, Math.floor(q / 3) - 1))), k >= g * g ? 0 : 1];
  }) };
};

// File warna-warni di Rapiin: berserakan, lalu berbaris menurut jenisnya.
const jenis = [[P, 5], [M, 4], [K, 5], [H, 3], [O, 4]];
const file = (x, w) => { kotak(x, w, -56, -56, 112, 112, 24); bolong(x, () => { kotak(x, '#000', -32, 6, 64, 11, 5); kotak(x, '#000', -32, 26, 42, 11, 5); }); };

export const BENTUK = {
  // Dipakai di cerita Cubing.id
  satu: () => ({ u: 34, l: 'titik', d: susun(i => [0, 0, 0, ...PUTIH, i < 40 ? 1 : 0]) }),
  // Titik di sekitar tulisan dibuat samar supaya kalimatnya tetap terbaca.
  ramai: () => ({ u: 2.7, l: 'layar', tetap: 1, k: 2, d: susun(i => { const [x, y] = sebar[i], j = Math.hypot(x / .95, y / .36); return [x, y, (acak() - .5) * .3, ...(i % 9 === 0 ? EMAS : i % 5 === 0 ? LANGIT : PUTIH), (.55 + acak() * .45) * Math.max(.1, Math.min(1, (j - .72) * 2.4))]; }) }),
  rubik,
  waktu: () => lukisan(x => kata(x, '9,87', P, 430, 450, 300), 2.9, 'l', 600),
  // 1.000 titik emas jadi angka, sisanya tetap ramai di belakang.
  seribu: () => { const p = dariGambar(x => kata(x, '1.000', P, 318, 450, 300), 1000, 900, 600); return { u: 5.6, l: 'l', d: susun(i => { if (i % 10) return [sebar[i][0] * 4.4, sebar[i][1] * 3.4, -.3, ...PUTIH, .3]; const [x, y] = p(i / 10); return [x, y, .1, ...EMAS, 1]; }) }; },
  hp: () => lukisan(x => {
    ponsel(x, 235, 20, 430, 860); kotak(x, L, 285, 122, 330, 190, 34);
    [[K, 250], [P, 215], [O, 180], [P, 150]].forEach(([w, p], i) => { kotak(x, w, 285, 350 + i * 92, 62, 62, 20); kotak(x, P, 367, 369 + i * 92, p, 24, 12); });
    kotak(x, P, 285, 742, 330, 78, 39);
  }),
  'logo-cubingid': () => lukisan(x => [P, K, M, H, O, B].forEach((w, i) => kotak(x, w, 120 + (i % 3) * 228, 80 + Math.floor(i / 3) * 228, 204, 204, 46)), 3.1, 'l', 600),

  // Rapiin
  berantakan: () => { const p = [[150, 180], [330, 110], [520, 170], [720, 130], [800, 300], [120, 370], [280, 290], [450, 340], [640, 300], [770, 470], [200, 520], [370, 480], [540, 520], [690, 620], [110, 690], [290, 660], [450, 680], [590, 740], [800, 770], [200, 810], [380, 820]]; let n = 0; const s = jenis.flatMap(([w, j]) => Array(j).fill(w)); return lukisan(x => p.forEach(([a, b], i) => miring(x, a, b, ((i * 37) % 11 - 5) * .13, () => file(x, s[(i * 8) % 21])))); },
  kelompok: () => lukisan(x => jenis.forEach(([w, j], i) => { for (let y = 0; y < j; y++) miring(x, 122 + i * 164, 770 - y * 142, 0, () => file(x, w)); kotak(x, L, 66 + i * 164, 846, 112, 14, 7); })),
  kembar: () => lukisan(x => { [[70, 170], [470, 170]].forEach(([a, b]) => { kotak(x, P, a, b, 360, 480, 44); bolong(x, () => { x.beginPath(); x.moveTo(a + 250, b - 2); x.lineTo(a + 362, b - 2); x.lineTo(a + 362, b + 110); x.fill(); }); bolong(x, () => kotak(x, '#000', a + 36, b + 124, 288, 178, 36)); kotak(x, O, a + 50, b + 138, 260, 150, 26); bolong(x, () => bulat(x, '#000', a + 118, b + 192, 26)); [250, 170].forEach((p, i) => { bolong(x, () => kotak(x, '#000', a + 50, b + 320 + i * 58, p, 26, 13)); }); }); kotak(x, L, 120, 700, 260, 40, 20); kotak(x, K, 560, 700, 180, 40, 20); }),
  gembok: () => lukisan(x => { busur(x, P, 74, 450, 330, 165, Math.PI, 0); kotak(x, P, 248, 325, 74, 120); kotak(x, P, 578, 325, 74, 120); kotak(x, K, 170, 430, 560, 400, 76); bolong(x, () => { bulat(x, '#000', 450, 590, 50); kotak(x, '#000', 426, 600, 48, 120, 24); }); }),
  'logo-rapiin': () => lukisan(x => { kotak(x, P, 90, 190, 720, 138, 69); kotak(x, P, 90, 381, 510, 138, 69); kotak(x, K, 90, 572, 300, 138, 69); }),

  // Kerjain
  catatan: () => lukisan(x => [[190, 190, K, -.18], [470, 150, P, .1], [730, 230, O, -.08], [150, 470, H, .14], [430, 430, L, -.12], [720, 520, K, .2], [240, 740, P, -.06], [520, 710, M, .13], [780, 780, P, -.2]].forEach(([a, b, w, s]) => miring(x, a, b, s, () => { kotak(x, w, -108, -96, 216, 192, 26); bolong(x, () => { kotak(x, '#000', -72, -50, 144, 18, 9); kotak(x, '#000', -72, -8, 110, 18, 9); }); }))),
  meja: () => lukisan(x => { jendela(x, 20, 130, 860, 640); [[H, 1], [K, 0], [P, 0], [P, 0], [O, 0]].forEach(([w], i) => { kotak(x, w, 66, 222 + i * 98, 58, 58, 18); kotak(x, P, 142, 240 + i * 98, 104, 20, 10); }); kotak(x, L, 292, 176, 15, 546, 7); for (let i = 0; i < 5; i++) { const s = i < 2, a = 350, b = 222 + i * 98; if (s) { bulat(x, H, a + 26, b + 28, 27); bolong(x, () => garis(x, '#000', 9, [[a + 14, b + 28], [a + 23, b + 38], [a + 39, b + 19]])); } else bingkai(x, P, a, b + 1, 54, 54, 27, 10); kotak(x, s ? L : P, a + 78, b + 17, [330, 270, 380, 300, 350][i], 24, 12); } }),
  kalender: () => lukisan(x => { kotak(x, P, 110, 130, 680, 660, 70); bolong(x, () => kotak(x, '#000', 140, 300, 620, 460, 44)); [260, 600].forEach(a => { bolong(x, () => kotak(x, '#000', a - 14, 70, 68, 130, 34)); kotak(x, K, a, 80, 40, 110, 20); }); for (let i = 0; i < 12; i++) { const a = 180 + (i % 4) * 142, b = 336 + Math.floor(i / 4) * 138; i === 6 ? (kotak(x, H, a - 10, b - 10, 130, 126, 32), bolong(x, () => garis(x, '#000', 18, [[a + 22, b + 54], [a + 46, b + 80], [a + 90, b + 28]]))) : kotak(x, i === 5 ? O : L, a + 8, b + 6, 94, 94, 26); } }),
  fokus: () => lukisan(x => { busur(x, L, 26, 450, 450, 340, 0, 7); busur(x, K, 74, 450, 450, 340, -Math.PI / 2, Math.PI * .92); kata(x, '25', P, 330, 450, 430); kotak(x, P, 340, 600, 220, 30, 15); }),
  sinkron: () => lukisan(x => { jendela(x, 10, 170, 590, 420); kotak(x, P, 260, 590, 90, 90); kotak(x, P, 170, 670, 270, 28, 14); for (let i = 0; i < 3; i++) { kotak(x, [H, K, O][i], 62, 262 + i * 98, 58, 58, 18); kotak(x, P, 142, 279 + i * 98, [360, 280, 320][i], 24, 12); } bolong(x, () => kotak(x, '#000', 560, 250, 330, 570, 60)); ponsel(x, 590, 280, 270, 510); for (let i = 0; i < 3; i++) { kotak(x, [H, K, O][i], 632, 390 + i * 98, 54, 54, 17); kotak(x, P, 702, 406 + i * 98, [112, 84, 98][i], 22, 11); } }),
  'logo-kerjain': () => lukisan(x => { kotak(x, L, 215, 130, 470, 120, 60); kotak(x, P, 80, 300, 740, 480, 110); bolong(x, () => garis(x, '#000', 66, [[320, 550], [415, 645], [590, 440]])); }),

  // Hafalin
  kosakata: () => lukisan(x => [['das Buch', K, 124, 300, 130, -.05], ['die Tür', P, 150, 610, 270, .04], ['der Tisch', H, 134, 300, 420, .03], ['das Auto', L, 128, 610, 560, -.04], ['die Stadt', O, 120, 290, 690, -.03], ['ja', M, 150, 740, 780, .08]].forEach(([k, w, b, a, c, s]) => miring(x, a, c, s, () => kata(x, k, w, b, 0, 0)))),
  ketik: () => lukisan(x => { kotak(x, L, 40, 190, 260, 60, 30); bingkai(x, P, 20, 290, 860, 250, 64, 16); kata(x, 'das Fenster', P, 142, 440, 412); kotak(x, K, 836, 342, 14, 146, 7); for (let b = 0; b < 3; b++) for (let i = 0; i < 9 - b; i++) kotak(x, b === 1 && i === 3 ? K : P, 76 + b * 42 + i * 84, 600 + b * 84, 66, 66, 18); }),
  jadwal: () => lukisan(x => { [[L, 130], [L, 215], [P, 320], [P, 440], [K, 580]].forEach(([w, t], i) => { kotak(x, w, 70 + i * 160, 800 - t, 116, t, 40); }); bulat(x, H, 768, 150, 56); bolong(x, () => garis(x, '#000', 17, [[742, 150], [762, 170], [795, 130]])); }),
  layar: () => lukisan(x => { jendela(x, 130, 110, 740, 500); kotak(x, P, 440, 610, 120, 86); kotak(x, P, 330, 690, 340, 30, 15); kotak(x, L, 440, 220, 380, 150, 34); [K, P, O].forEach((w, i) => kotak(x, w, 440 + i * 132, 402, 112, 160, 26)); bolong(x, () => kotak(x, '#000', 0, 250, 350, 620, 80)); ponsel(x, 20, 270, 310, 590); kata(x, 'das', K, 104, 175, 470); kotak(x, P, 80, 580, 190, 26, 13); kotak(x, H, 70, 710, 210, 74, 37); }),
  'logo-hafalin': () => lukisan(x => { miring(x, 560, 470, .22, () => kotak(x, L, -230, -320, 460, 640, 84)); miring(x, 400, 440, -.06, () => { bolong(x, () => kotak(x, '#000', -270, -360, 540, 720, 100)); kotak(x, P, -245, -335, 490, 670, 84); bolong(x, () => { kotak(x, '#000', -128, -190, 74, 300, 14); kotak(x, '#000', 54, -190, 74, 300, 14); kotak(x, '#000', -70, -76, 140, 70); kotak(x, '#000', -100, 176, 200, 44, 22); }); }); }),

  // Barubelajar.id
  toga: () => lukisan(x => { x.fillStyle = P; x.beginPath(); [[450, 150], [880, 340], [450, 530], [20, 340]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); x.fillStyle = L; x.beginPath(); x.moveTo(210, 470); x.lineTo(450, 576); x.lineTo(690, 470); x.lineTo(690, 640); x.quadraticCurveTo(450, 790, 210, 640); x.fill(); garis(x, K, 24, [[790, 390], [790, 620]]); kotak(x, K, 752, 620, 76, 130, 30); }),
  materi: () => lukisan(x => { bingkai(x, P, 40, 130, 820, 500, 60, 18); kotak(x, L, 76, 166, 748, 428, 34); bolong(x, () => bulat(x, '#000', 450, 380, 122)); bulat(x, P, 450, 380, 104); bolong(x, () => { x.fillStyle = '#000'; x.beginPath(); x.moveTo(418, 322); x.lineTo(512, 380); x.lineTo(418, 438); x.fill(); }); kotak(x, P, 40, 700, 820, 44, 22); bolong(x, () => kotak(x, '#000', 40, 694, 560, 56)); kotak(x, K, 40, 700, 530, 44, 22); bulat(x, K, 575, 722, 44); }),
  kuis: () => lukisan(x => { kotak(x, P, 60, 80, 780, 70, 35); kotak(x, P, 60, 180, 480, 54, 27); [0, 1, 2, 3].forEach(i => { const b = 300 + i * 142; if (i === 2) { kotak(x, H, 60, b, 780, 116, 44); bolong(x, () => { garis(x, '#000', 18, [[106, b + 58], [130, b + 82], [172, b + 34]]); kotak(x, '#000', 226, b + 44, 390, 28, 14); }); } else { bingkai(x, L, 60, b, 780, 116, 44, 13); bingkai(x, P, 106, b + 30, 56, 56, 28, 11); kotak(x, P, 226, b + 44, [420, 330, 0, 460][i], 28, 14); } }); }),
  sertifikat: () => lukisan(x => { bingkai(x, P, 20, 140, 860, 600, 48, 22); bingkai(x, K, 66, 186, 768, 508, 24, 9); kotak(x, P, 270, 270, 360, 46, 23); kotak(x, L, 200, 370, 500, 74, 37); kotak(x, P, 240, 490, 420, 24, 12); kotak(x, L, 130, 610, 210, 30, 15); bolong(x, () => { bulat(x, '#000', 710, 650, 128); }); garis(x, O, 50, [[672, 690], [650, 830]]); garis(x, O, 50, [[748, 690], [770, 830]]); bulat(x, K, 710, 650, 106); bolong(x, () => garis(x, '#000', 24, [[664, 650], [698, 686], [758, 614]])); }),
  'logo-barubelajar': () => lukisan(x => { miring(x, 450, 230, -.08, () => { kotak(x, P, -330, -92, 660, 184, 60); bolong(x, () => kotak(x, '#000', 140, -100, 56, 200)); }); kotak(x, L, 172, 366, 570, 166, 52); bolong(x, () => kotak(x, '#000', 572, 360, 54, 180)); kotak(x, P, 94, 566, 710, 172, 60); bolong(x, () => kotak(x, '#000', 610, 560, 54, 190)); }),

  // SIMAG-BPN
  berkas: () => lukisan(x => { miring(x, 520, 430, .17, () => kotak(x, L, -250, -330, 500, 660, 50)); miring(x, 410, 460, -.05, () => { bolong(x, () => kotak(x, '#000', -276, -356, 552, 712, 66)); kotak(x, P, -250, -330, 500, 660, 50); bolong(x, () => { kotak(x, '#000', -184, -80, 368, 28, 14); kotak(x, '#000', -184, -10, 368, 28, 14); kotak(x, '#000', -184, 60, 240, 28, 14); kotak(x, '#000', -194, -272, 156, 156, 34); }); bulat(x, K, -116, -218, 30); busur(x, K, 34, -116, -128, 36, Math.PI, 0); kotak(x, K, 40, 180, 150, 70, 35); }); }),
  alur: () => lukisan(x => { garis(x, L, 30, [[190, 200], [710, 200], [710, 450], [190, 450], [190, 700], [710, 700]]); [[190, 200, P], [710, 200, P], [710, 450, K], [190, 450, P], [190, 700, P], [710, 700, H]].forEach(([a, b, w], i) => { bolong(x, () => bulat(x, '#000', a, b, 98)); bulat(x, w, a, b, 80); bolong(x, () => i === 5 ? garis(x, '#000', 22, [[a - 36, b], [a - 8, b + 28], [a + 38, b - 28]]) : kata(x, String(i + 1), '#000', 104, a, b + 6)); }); }),
  status: () => lukisan(x => [[H, 'cek'], [H, 'cek'], [K, 'jam'], [L, '']].forEach(([w, j], i) => { const b = 90 + i * 188; bingkai(x, P, 30, b, 840, 156, 50, 12); bulat(x, w, 118, b + 78, 46); bolong(x, () => { if (j === 'cek') garis(x, '#000', 15, [[96, b + 78], [112, b + 95], [142, b + 60]]); if (j === 'jam') garis(x, '#000', 13, [[118, b + 52], [118, b + 80], [138, b + 92]]); }); kotak(x, P, 200, b + 46, [310, 250, 340, 280][i], 24, 12); kotak(x, L, 200, b + 88, [210, 270, 190, 230][i], 20, 10); kotak(x, w, 660, b + 48, 160, 60, 30); })),
  'logo-simag': () => lukisan(x => { kotak(x, P, 170, 130, 560, 690, 92); bolong(x, () => kotak(x, '#000', 296, 40, 308, 196, 80)); kotak(x, K, 322, 64, 256, 146, 73); bolong(x, () => garis(x, '#000', 130, [[306, 500], [416, 610], [606, 392]])); garis(x, K, 78, [[306, 500], [416, 610], [606, 392]]); }),

  // CubingCoach
  sinyal: () => lukisan(x => { [M, K, H, K, H, M, H, M, K].forEach((w, i) => kotak(x, w, 40 + (i % 3) * 122, 270 + Math.floor(i / 3) * 122, 108, 108, 26)); [90, 170, 250].forEach((r, i) => busur(x, [P, P, L][i], 34, 440, 445, r, -.72, .72)); ponsel(x, 730, 270, 160, 350); }),
  fuzzy: () => lukisan(x => { kotak(x, P, 30, 700, 840, 20, 10); garis(x, O, 40, [[50, 250], [230, 250], [420, 670]]); garis(x, K, 40, [[260, 670], [450, 250], [640, 670]]); garis(x, H, 40, [[480, 670], [670, 250], [850, 250]]); [[130, O], [450, K], [770, H]].forEach(([a, w]) => kotak(x, w, a - 66, 760, 132, 34, 17)); }),
  meteran: () => lukisan(x => { const s = i => Math.PI * (1 + i / 3); busur(x, O, 80, 450, 560, 350, s(0), s(.86)); busur(x, K, 80, 450, 560, 350, s(1.14), s(1.86)); busur(x, H, 80, 450, 560, 350, s(2.14), s(3)); kata(x, '82', P, 340, 450, 500); kotak(x, P, 300, 720, 300, 40, 20); }),
  'logo-cubingcoach': () => lukisan(x => [M, K, H, K, H, M, H, M, K].forEach((w, i) => kotak(x, w, 90 + (i % 3) * 250, 90 + Math.floor(i / 3) * 250, 222, 222, 46))),
};
