// Aturan yang sama dengan Kerjain di laptop: tanggal, tugas berulang, rutinitas, dan timer. Tidak menyentuh tampilan.
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
export const TAHAP = ['Ide', 'Naskah', 'Rekam', 'Edit', 'Siap upload', 'Tayang'];
const p2 = n => String(n).padStart(2, '0');

// Tanggal disimpan sebagai teks "2026-12-28" dan dihitung di UTC supaya tidak tergeser jam.
export const tgl = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const jam = d => `${tgl(d)}T${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
const utc = s => new Date(s + 'T00:00:00Z'), dari = d => d.toISOString().slice(0, 10);
export const geser = (s, n) => { const d = utc(s); d.setUTCDate(d.getUTCDate() + n); return dari(d); };
export const selisih = (a, b) => Math.round((utc(a) - utc(b)) / 864e5);
export const ke = s => (utc(s).getUTCDay() + 6) % 7; // 0 = Senin
export const senin = s => geser(s, -ke(s));
export const tanggal = s => utc(s).getUTCDate();
export const panjang = s => `${HARI[ke(s)]}, ${tanggal(s)} ${BULAN[utc(s).getUTCMonth()]}`;
export function dekat(s, kini) {
  const n = selisih(s, kini);
  if (n === 0) return 'Hari ini'; if (n === 1) return 'Besok'; if (n === -1) return 'Kemarin'; if (n > 1 && n < 7) return HARI[ke(s)];
  const d = utc(s);
  return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()].slice(0, 3)}${s.slice(0, 4) !== kini.slice(0, 4) && Math.abs(n) > 180 ? ' ' + s.slice(0, 4) : ''}`;
}
const tanggalBulan = (basis, i, hari) => { const d = utc(basis), a = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 1)); const akhir = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 0)).getUTCDate(); a.setUTCDate(Math.min(hari, akhir)); return dari(a); };
export function berikutnya(t, kini) {
  const basis = t.due || kini, sesudah = basis > kini ? basis : kini;
  if (t.repeat === 'Weekly') return geser(basis, (Math.floor(selisih(sesudah, basis) / 7) + 1) * 7);
  if (t.repeat === 'Monthly') { const h = t.day > 0 ? t.day : tanggal(basis); for (let i = 1; ; i++) { const d = tanggalBulan(basis, i, h); if (d > kini) return d; } }
  return geser(sesudah, 1);
}

const ada = (y, m, d) => { const x = new Date(Date.UTC(y, m - 1, d)); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? dari(x) : null; };
const tahun = (d, m, kini) => { const y = +kini.slice(0, 4), s = ada(y, m, d); return s && s < kini ? ada(y + 1, m, d) : s; };
/** Baca "kirim laporan besok ! #kuliah" jadi tugas lengkap. */
export function baca(s, kategori, proyek, kini) {
  const w = s.trim().split(/\s+/).filter(Boolean), low = w.map(x => x.replace(/^[,.]+|[,.]+$/g, '').toLowerCase()), at = i => low[i] || '';
  const hari = x => x === "jum'at" ? 4 : HARI.findIndex(h => h.toLowerCase() === x);
  const depan = k => { const n = (k - ke(kini) + 7) % 7; return geser(kini, n || 7); };
  const t = { title: '', note: '', due: null, star: false, repeat: 'No', day: 0, cat: null, project: null, done: null }, sisa = [];
  for (let i = 0; i < w.length;) {
    const x = at(i), bebas = !t.due; let n = 0;
    if (x === 'tiap' || x === 'setiap') {
      const y = at(i + 1), k = hari(y);
      const r = y === 'hari' ? ['Daily', kini] : y === 'minggu' ? ['Weekly', kini] : y === 'bulan' ? ['Monthly', kini] : k >= 0 ? ['Weekly', ke(kini) === k ? kini : depan(k)] : null;
      if (r) { t.repeat = r[0]; if (bebas) t.due = r[1]; n = 2; }
    } else if (x === '!') { t.star = true; n = 1; }
    else if (x[0] === '#' && x.length > 1) {
      const sama = v => v.name.toLowerCase().replaceAll(' ', '').startsWith(x.slice(1)), c = kategori.find(sama), p = proyek.find(v => !v.closed && sama(v));
      if (c) { t.cat = c.id; n = 1; } else if (p) { t.project = p.id; n = 1; }
    } else if (bebas && x === 'hari' && at(i + 1) === 'ini') { t.due = kini; n = 2; }
    else if (bebas && x === 'besok') { t.due = geser(kini, 1); n = 1; }
    else if (bebas && x === 'lusa') { t.due = geser(kini, 2); n = 1; }
    else if (bebas && x === 'minggu' && at(i + 1) === 'depan') { t.due = geser(senin(kini), 7); n = 2; }
    else if (bebas && hari(x) >= 0) {
      const sebelum = at(i - 1), satuan = x === 'minggu' && (['ini', 'lalu', 'ke'].includes(at(i + 1)) || ['per', 'se', 'satu', 'dua', 'akhir', 'sebulan'].includes(sebelum) || /^\d+$/.test(sebelum));
      if (!satuan) { t.due = depan(hari(x)); n = 1; }
    } else if (bebas && /^\d+\/\d+$/.test(x)) { const [a, b] = x.split('/').map(Number), d = tahun(a, b, kini); if (d) { t.due = d; n = 1; } }
    else if (bebas && /^\d+$/.test(x) && at(i + 1).length >= 3) {
      const m = BULAN.findIndex(b => b.toLowerCase() === at(i + 1) || b.toLowerCase().slice(0, 3) === at(i + 1)), d = m >= 0 ? tahun(+x, m + 1, kini) : null;
      if (d) { t.due = d; n = 2; }
    }
    if (n) i += n; else sisa.push(w[i++]);
  }
  t.title = sisa.join(' ');
  if (!t.title) return { ...t, title: s.trim(), due: null, star: false, repeat: 'No', cat: null, project: null, day: 0 };
  t.day = t.due ? tanggal(t.due) : 0;
  return t;
}

// ---- Fokus
export const terpakai = (stints, id, a, b) => stints.reduce((n, s) => n + (s.tag === id && s.at && s.at.slice(0, 10) >= a && s.at.slice(0, 10) < b ? s.secs : 0), 0);
export const terpakai2 = (stints, d) => stints.reduce((n, s) => n + (s.at?.slice(0, 10) === d ? s.secs : 0), 0);
export const detik = (run, kini) => run.acc + (run.since ? Math.max(0, Math.floor((kini - new Date(run.since)) / 1000)) : 0);
/** Nomor catatan dari jam mulainya, jadi kalau laptop dan HP mencatat timer yang sama hasilnya tetap satu. */
export const nomorCatatan = begun => Math.floor(Date.parse(begun.slice(0, 19) + 'Z') / 1000) * 1000 + 1;
export const lama = s => { const m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h} jam${m % 60 ? ` ${m % 60} menit` : ''}` : m ? `${m} menit` : `${Math.max(0, s)} detik`; };
export const pendek = s => { const m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h}j${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`; };
export const angka = s => { s = Math.max(0, s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${p2(m)}:${p2(s % 60)}` : `${p2(m)}:${p2(s % 60)}`; };

// ---- Rentang waktu untuk laporan dan rekap: [hari pertama, hari sesudah terakhir)
const bulanKe = (s, n) => tanggalBulan(s.slice(0, 8) + '01', n, 1);
export const rentang = (r, d) => r === 'hari' ? [d, geser(d, 1)] : r === 'minggu' ? [senin(d), geser(senin(d), 7)] : r === 'tahun' ? [d.slice(0, 4) + '-01-01', `${+d.slice(0, 4) + 1}-01-01`] : [d.slice(0, 8) + '01', bulanKe(d, 1)];
export const pindah = (r, d, n) => { const [a, b] = rentang(r, d); return n > 0 ? b : rentang(r, geser(a, -1))[0]; };
export const namaRentang = (r, d, kini) => { const [a, b] = rentang(r, d), p = s => `${tanggal(s)} ${BULAN[+s.slice(5, 7) - 1].slice(0, 3)}`; return r === 'hari' ? dekat(d, kini) : r === 'minggu' ? `${p(a)} - ${p(geser(b, -1))}` : r === 'tahun' ? a.slice(0, 4) : `${BULAN[+a.slice(5, 7) - 1]} ${a.slice(0, 4)}`; };
export const enamBulan = d => [...Array(6)].map((_, i) => bulanKe(d, i - 5));
export const bulanIni = (d, n) => bulanKe(d, n);

// ---- Angka laporan
export const titik = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const singkat = n => { const f = (v, u) => `${v.toFixed(1).replace(/\.0$/, '').replace('.', ',')} ${u}`; return n < 10000 ? titik(n) : n < 999950 ? f(n / 1e3, 'rb') : f(n / 1e6, 'jt'); };
/** "12,5rb", "1.234", "1.2k" jadi angka; null = kosong, undefined = tidak terbaca. */
export function bacaAngka(s) {
  s = s.toLowerCase().replace(/\s+/g, ''); if (!s) return null;
  const m = /^([\d.,]+)(ribu|rb|k|juta|jt|m)?$/.exec(s); if (!m) return undefined;
  if (m[2]) { const v = Number(m[1].replace(',', '.')); return Number.isFinite(v) ? Math.round(v * (/^(ribu|rb|k)$/.test(m[2]) ? 1e3 : 1e6)) : undefined; }
  const p = m[1].split(/[.,]/); return p.length > 1 && (!p[0] || p[0].length > 3 || p.slice(1).some(x => x.length !== 3)) ? undefined : Number(p.join(''));
}
// Situs sosmed: kode di data, nama, singkatan, warna, dan alamat profilnya.
export const SITUS = { Ig: ['ig', 'Instagram', 'IG', '#d62976', 'https://www.instagram.com/'], Tt: ['tt', 'TikTok', 'TikTok', 'var(--ink)', 'https://www.tiktok.com/'], Yt: ['yt', 'YouTube', 'YouTube', '#ff1e28', 'https://www.youtube.com/'] };
export const situs = s => { const [k, nama, pendek, warna, url] = SITUS[s] || SITUS.Ig; return { k, nama, pendek, warna, url, profil: u => !/^[\w.-]+$/.test(u) ? url : k === 'ig' ? `${url}${u}/` : `${url}@${u}` }; };
export const view = c => (c.ig || 0) + (c.tt || 0) + (c.yt || 0);
export const terisi = c => c.ig != null || c.tt != null || c.yt != null;
export function reaksi(v) {
  let n = 0; const r = [0, 0, 0];
  for (const c of v) { const x = [[c.ig_react, c.ig], [c.tt_react, c.tt], [c.yt_react, c.yt]].filter(y => y[0]); if (x.length) n++; for (const [[l, k], w] of x) { r[0] += l; r[1] += k; r[2] += w || 0; } }
  return n ? { n, suka: r[0], komentar: r[1], persen: r[2] ? ((r[0] + r[1]) * 100 / r[2]).toFixed(1).replace('.', ',') + '%' : null } : null;
}
