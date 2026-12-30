// Cerita Cubing.id dalam 10.000 titik, satu titik untuk satu pengguna. Bentuknya mengikuti guliran, digambar WebGL tanpa library.
const N = 10000, tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kanvas = document.querySelector('canvas'), bagian = [...document.querySelectorAll('section')], gl = kanvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
const PUTIH = [1, 1, 1], EMAS = [1, .86, .28], LANGIT = [.56, .86, 1], TUA = [.03, .12, .36];

// Acak yang selalu sama, supaya susunannya tidak berubah tiap kunjungan.
let bibit = 7; const acak = () => { bibit = (bibit * 16807) % 2147483647; return bibit / 2147483647; };
const urut = [...Array(N).keys()]; for (let i = N - 1; i; i--) { const j = Math.floor(acak() * (i + 1)); [urut[i], urut[j]] = [urut[j], urut[i]]; }

// Tiap bentuk: x, y, z, r, g, b, a untuk setiap titik.
const bentuk = titik => { const d = new Float32Array(N * 7); for (let i = 0; i < N; i++) { const t = titik(i); d.set(t, urut[i] * 7); } return d; };
const sebar = (() => { const p = []; const k = Math.ceil(Math.sqrt(N)); for (let i = 0; i < N; i++) p.push([((i % k) + .5 + (acak() - .5) * 1.5) / k * 2 - 1, (Math.floor(i / k) + .5 + (acak() - .5) * 1.5) / k * 2 - 1]); return p; })();
// Titik-titik berjarak rata di dalam gambar yang dilukis di kanvas bayangan.
const dariGambar = (lukis, n, l = 900, t = 600) => {
  const c = document.createElement('canvas'); c.width = l; c.height = t; const x = c.getContext('2d', { willReadFrequently: true }); lukis(x, l, t);
  const d = x.getImageData(0, 0, l, t).data; let isi = 0; for (let i = 3; i < d.length; i += 4) isi += d[i] > 128;
  let jarak = Math.sqrt(isi / n), hasil;
  do { hasil = []; for (let b = 0, y = jarak / 2; y < t; y += jarak, b++) for (let a = (b % 2 ? .25 : .75) * jarak; a < l; a += jarak) { const k = (Math.floor(y) * l + Math.floor(a)) * 4; if (d[k + 3] > 128) hasil.push([(a - l / 2) / (l / 2), -(y - t / 2) / (l / 2), d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]); } jarak *= .985; } while (hasil.length < n);
  return hasil;
};
const pilih = (h, n) => i => h[Math.floor(i * h.length / n)];

const susun = () => {
  const satu = bentuk(i => [0, 0, 0, ...PUTIH, i < 40 ? 1 : 0]);
  // Titik di sekitar tulisan dibuat samar supaya kalimatnya tetap terbaca.
  const ramai = bentuk(i => { const [x, y] = sebar[i], j = Math.hypot(x / .95, y / .36); return [x, y, (acak() - .5) * .3, ...(i % 9 === 0 ? EMAS : i % 5 === 0 ? LANGIT : PUTIH), (.55 + acak() * .45) * Math.max(.1, Math.min(1, (j - .72) * 2.4))]; });
  // Rubik: 6 sisi, 9 stiker per sisi, titiknya berbaris rapi di tiap stiker.
  const warna = [[1, 1, 1], [1, .83, .2], [1, .3, .33], [1, .58, .2], [.22, .9, .52], TUA], per = Math.ceil(N / 54), g = Math.ceil(Math.sqrt(per));
  // Diacak dengan putaran sungguhan, jadi susunan warnanya memang bisa terjadi di rubik asli.
  const stiker = [...Array(54).keys()].map(st => { const s = Math.floor(st / 9), a = st % 3 - 1, b = Math.floor(st % 9 / 3) - 1, m = s % 2 ? -1 : 1; return { p: [[a, m, b], [m, a, b], [a, b, m]][s >> 1], n: [[0, m, 0], [m, 0, 0], [0, 0, m]][s >> 1], w: warna[s] }; });
  const kunci = (p, n) => p.join() + '|' + n.join();
  for (const [e, l] of [[0, 1], [1, 1], [2, 1], [1, -1], [0, -1], [2, -1], [1, 1], [0, 1], [2, 1], [1, -1], [0, 1], [1, 1], [2, -1], [0, -1]]) {
    const putar = v => { const r = [...v], a = (e + 1) % 3, b = (e + 2) % 3; r[a] = -v[b] || 0; r[b] = v[a]; return r; };
    for (const t of stiker) if (t.p[e] === l) { t.p = putar(t.p); t.n = putar(t.n); }
  }
  const peta = new Map(stiker.map(t => [kunci(t.p.map(v => v + 0), t.n.map(v => v + 0)), t.w]));
  const warnaDi = (s, q) => { const a = q % 3 - 1, b = Math.floor(q / 3) - 1, m = s % 2 ? -1 : 1; return peta.get(kunci([[a, m, b], [m, a, b], [a, b, m]][s >> 1], [[0, m, 0], [m, 0, 0], [0, 0, m]][s >> 1])); };
  const rubik = bentuk(i => {
    const st = i % 54, k = Math.floor(i / 54), s = Math.floor(st / 9), q = st % 9, sisa = k >= g * g, a = (k % g + .5) / g, b = ((Math.floor(k / g) % g) + .5) / g;
    const u = ((q % 3) + .07 + a * .86) / 3 * 2 - 1, v = (Math.floor(q / 3) + .07 + b * .86) / 3 * 2 - 1, m = s % 2 ? -1 : 1, z = [[u, m, v], [m, u, v], [u, v, m]][s >> 1];
    return [...z.map(e => e * .56), ...warnaDi(s, q), sisa ? 0 : 1];
  });
  const tulis = (kata, besar, w) => (x, l, t) => { x.fillStyle = w; x.font = `800 ${besar}px Figtree, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '-8px'; x.fillText(kata, l / 2, t / 2); };
  const jam = pilih(dariGambar(tulis('9,87', 430, '#fff'), N), N);
  const waktu = bentuk(i => { const [x, y] = jam(i); return [x, y, (acak() - .5) * .05, ...PUTIH, 1]; });
  // 1.000 titik emas jadi angka, sisanya tetap ramai di belakang.
  const ribu = pilih(dariGambar(tulis('1.000', 318, '#fff'), 1000), 1000);
  const peserta = bentuk(i => { if (i % 10) return [sebar[i][0] * 4.4, sebar[i][1] * 3.4, -.3, ...PUTIH, .3]; const [x, y] = ribu(i / 10); return [x, y, .1, ...EMAS, 1]; });
  const kotak = (x, w, a, b, c, d, r) => { x.fillStyle = w; x.beginPath(); x.roundRect(a, b, c, d, r); x.fill(); };
  const hp = pilih(dariGambar((x, l, t) => {
    const a = l / 2 - 215; kotak(x, '#fff', a, 20, 430, 860, 76); x.globalCompositeOperation = 'destination-out'; kotak(x, '#000', a + 20, 40, 390, 820, 58); x.globalCompositeOperation = 'source-over';
    kotak(x, '#ffffff', l / 2 - 55, 62, 110, 26, 13); kotak(x, '#8fdcff', a + 50, 122, 330, 190, 34);
    [['#ffdb47', 250], ['#ffffff', 215], ['#ff9433', 180], ['#ffffff', 150]].forEach(([w, p], i) => { kotak(x, w, a + 50, 350 + i * 92, 62, 62, 20); kotak(x, '#ffffff', a + 132, 369 + i * 92, p, 24, 12); });
    kotak(x, '#ffffff', a + 50, 742, 330, 78, 39);
  }, N, 900, 900), N);
  const ponsel = bentuk(i => { const [x, y, ...w] = hp(i); return [x, y, 0, ...w, 1]; });
  // Enam kotak warna dari logo di web Cubing.id.
  const lg = pilih(dariGambar((x, l, t) => ['#ffffff', '#ffd13b', '#ff4d5a', '#43e0a4', '#ff9d52', '#0a2a7a'].forEach((w, i) => kotak(x, w, 120 + (i % 3) * 228, 80 + Math.floor(i / 3) * 228, 204, 204, 46)), N), N);
  const logo = bentuk(i => { const [x, y, ...w] = lg(i); return [x, y, 0, ...w, 1]; });
  return [satu, ramai, rubik, waktu, peserta, ponsel, logo];
};

const VS = `
attribute vec3 pa,pb;attribute vec4 wa,wb;attribute float s;
uniform vec4 la,lb;uniform vec2 layar,kursor;uniform vec3 pr;uniform float t,w,dpr,ka,kb,ta,tb;varying vec4 v;
mat3 putar(vec2 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y);return mat3(c,b*d,-a*d,0.,a,b,d,-b*c,a*c);}
vec4 letak(vec3 p,vec4 l,float k){float n=1.;if(k>.5){vec3 q=abs(p),m=step(max(q.yzx,q.zxy),q)*sign(p);mat3 r=putar(vec2(.52,w*.35+pr.z));p=r*p;n=smoothstep(-.02,.14,(r*m).z);}
 float d=1./(1.-p.z*.28);return vec4(p.xy*l.zw*d+l.xy,d,n);}
void main(){
 float e=smoothstep(0.,1.,clamp(t*1.55-s*.55,0.,1.)),m=sin(e*3.14159);
 vec4 a=letak(pa,la,ka),b=letak(pb,lb,kb);vec2 p=mix(a.xy,b.xy,e);
 float o=s*43.;vec2 j=vec2(sin(o*7.+w*.7),cos(o*5.+w*.6));
 p+=j*(m*layar.y*.055+1.1*pr.x);p+=vec2(-(b.y-a.y),b.x-a.x)*m*.16*(s-.5);
 vec2 h=p-kursor;float r=length(h)+.01;p+=h/r*46.*exp(-r*r/6200.)*pr.y;
 gl_Position=vec4(p/layar*2.,0.,1.);gl_PointSize=max(1.,mix(ta*a.z,tb*b.z,ta>12.?clamp(e*9.,0.,1.):e)*dpr);
 v=mix(wa,wb,e);v.a*=mix(a.w,b.w,e);}`;
const FS = `precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5);float a=v.a*smoothstep(.5,.36,d);if(a<.01)discard;gl_FragColor=vec4(v.rgb*a,a);}`;

// Cadangan untuk browser tanpa WebGL: hitungan yang sama, digambar di kanvas biasa.
const datar = data => {
  const c = kanvas.getContext('2d'), S = Float32Array.from({ length: N }, acak), rona = data.map(d => Array.from({ length: N }, (_, i) => `rgb(${[3, 4, 5].map(k => Math.round(d[i * 7 + k] * 255)).join()})`)), h = v => Math.max(0, Math.min(1, v)), rata = v => v * v * (3 - 2 * v);
  const letak = (d, o, l, kubus, sudut) => {
    let x = d[o], y = d[o + 1], z = d[o + 2], n = 1;
    if (kubus) { const q = [x, y, z], k = [0, 1, 2].reduce((a, b) => Math.abs(q[b]) > Math.abs(q[a]) ? b : a), m = [0, 0, 0]; m[k] = Math.sign(q[k]); const a = Math.cos(.52), b = Math.sin(.52), e = Math.cos(sudut), f = Math.sin(sudut), r = v => [e * v[0] + f * v[2], b * f * v[0] + a * v[1] - b * e * v[2], -a * f * v[0] + b * v[1] + a * e * v[2]]; [x, y, z] = r(q); n = rata(h((r(m)[2] + .02) / .16)); }
    const p = 1 / (1 - z * .28); return [x * l[2] * p + l[0], y * l[3] * p + l[1], p, n];
  };
  return (a, b, t, w, W, H, dpr, la, lb, ta, tb, putaran) => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); const A = data[a], B = data[b], g = tenang ? 0 : 1;
    for (let i = 0; i < N; i++) {
      const s = S[i], e = rata(h(t * 1.55 - s * .55)), o = i * 7; if (!(e < 1 ? A[o + 6] : 0) && !(e ? B[o + 6] : 0)) continue;
      const p = letak(A, o, la, a === 2, putaran), q = letak(B, o, lb, b === 2, putaran), m = Math.sin(e * Math.PI), j = m * H * .055 + 1.1 * g, k = m * .16 * (s - .5);
      const alfa = (A[o + 6] + (B[o + 6] - A[o + 6]) * e) * (p[3] + (q[3] - p[3]) * e); if (alfa < .02) continue;
      const x = p[0] + (q[0] - p[0]) * e + Math.sin(s * 215 + w * .7) * j - (q[1] - p[1]) * k + W / 2, y = H / 2 - (p[1] + (q[1] - p[1]) * e + Math.cos(s * 301 + w * .6) * j + (q[0] - p[0]) * k), u = Math.max(1, ta * p[2] + (tb * q[2] - ta * p[2]) * (ta > 12 ? h(e * 9) : e)) * .84;
      c.globalAlpha = alfa; c.fillStyle = rona[e < .5 ? a : b][i];
      if (u > 8) { c.beginPath(); c.arc(x, y, u / 2, 0, 7); c.fill(); } else c.fillRect(x - u / 2, y - u / 2, u, u);
    }
  };
};

{
  await Promise.race([document.fonts.load('800 100px Figtree', '0123456789.,'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const data = susun();
  let lukis, pr, U, A, peny, pasang;
  if (!gl) lukis = datar(data);
  else {
  pr = gl.createProgram();
  for (const [j, k] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(j); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
  gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = n => gl.getUniformLocation(pr, n), at = n => { const a = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(a); return a; };
  U = Object.fromEntries(['la', 'lb', 'layar', 'kursor', 'pr', 't', 'w', 'dpr', 'ka', 'kb', 'ta', 'tb'].map(n => [n, u(n)])); A = { pa: at('pa'), pb: at('pb'), wa: at('wa'), wb: at('wb'), s: at('s') };
  peny = data.map(d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; });
  const benih = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, benih); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N }, acak), gl.STATIC_DRAW); gl.vertexAttribPointer(A.s, 1, gl.FLOAT, false, 0, 0);
  pasang = (b, p, w) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(w, 4, gl.FLOAT, false, 28, 12); };
  }

  let W, H, dpr, tata, titik, pusat;
  const ukur = () => {
    W = innerWidth; H = kanvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); kanvas.width = Math.round(W * dpr); kanvas.height = Math.round(H * dpr); if (gl) gl.viewport(0, 0, kanvas.width, kanvas.height);
    // Layar lebar: bentuk di kanan. Layar tegak: bentuk di atas tulisan.
    const tegak = W <= 820 || W <= H, x = tegak ? 0 : W * .235, y = tegak ? H * .17 : 0, r = tegak ? Math.min(W * .46, H * .29) : Math.min(W * .235, H * .43), l = tegak ? Math.min(W * .47, H * .4) : Math.min(W * .25, H * .62);
    tata = [[x, y, 1, 1], [0, 0, W * .54, H * .54], [x, y, r * 1.02, r * 1.02], [x, y, l, l], [x, y, l, l], [x, y, r, r], [x, y, l, l]];
    const k = Math.max(.72, Math.min(1.25, r / 270)); titik = [34, 2.7, 4.3 * k, 2.9 * k, 5.6 * k, 2.9 * k, 3.1 * k];
    pusat = bagian.map(b => b.offsetTop + b.offsetHeight / 2 - H / 2); pusat[0] = 0; pusat[pusat.length - 1] = document.documentElement.scrollHeight - H;
  };
  let halus = null, kx = 1e5, ky = 1e5, kuat = 0, tuju = 0;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !tenang) { addEventListener('pointermove', e => { kx = e.clientX - W / 2; ky = H / 2 - e.clientY; tuju = 1; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { tuju = 0; }); }
  const gambar = w => {
    requestAnimationFrame(gambar); if (document.hidden) return;
    let i = 0; while (i < pusat.length - 2 && scrollY >= pusat[i + 1]) i++;
    const f = i + Math.max(0, Math.min(1, (scrollY - pusat[i]) / (pusat[i + 1] - pusat[i])));
    halus = halus === null || tenang ? f : halus + (f - halus) * .11; if (Math.abs(f - halus) < .0004) halus = f;
    kuat += (tuju - kuat) * .08;
    const a = Math.min(data.length - 2, Math.floor(halus)), t = Math.max(0, Math.min(1, (halus - a - .2) / .6)), b = a + 1;
    if (lukis) return lukis(a, b, tenang ? Math.round(t) : t, tenang ? 0 : w / 1000, W, H, dpr, tata[a], tata[b], titik[a], titik[b], (tenang ? 0 : w / 1000) * .35 + halus * 1.2);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    pasang(peny[a], A.pa, A.wa); pasang(peny[b], A.pb, A.wb);
    gl.uniform4fv(U.la, tata[a]); gl.uniform4fv(U.lb, tata[b]); gl.uniform1f(U.ta, titik[a]); gl.uniform1f(U.tb, titik[b]); gl.uniform1f(U.ka, a === 2 ? 1 : 0); gl.uniform1f(U.kb, b === 2 ? 1 : 0);
    gl.uniform2f(U.layar, W, H); gl.uniform2f(U.kursor, kx, ky); gl.uniform3f(U.pr, tenang ? 0 : 1, kuat, halus * 1.2); gl.uniform1f(U.t, tenang ? Math.round(t) : t); gl.uniform1f(U.w, tenang ? 0 : w / 1000); gl.uniform1f(U.dpr, dpr);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  ukur(); addEventListener('resize', ukur); addEventListener('load', ukur); requestAnimationFrame(gambar);
}
