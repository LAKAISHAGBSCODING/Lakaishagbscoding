// Cerita proyek dalam 10.000 titik. Bentuknya mengikuti guliran, digambar WebGL tanpa library. Bentuk tiap bagian ada di bentuk.js.
import { N, acak, BENTUK } from './bentuk.js';
const tayang = document.body.classList.contains('tayang'), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kanvas = document.querySelector('canvas'), bagian = [...document.querySelectorAll('section')], gl = kanvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });

// Wajah di pil atas ikut menonton: matanya mengejar titik selama bentuknya berubah, lalu bereaksi begitu bentuknya jadi.
const REAKSI = {
  satu: ['heran', 'Hm?'], ramai: ['kaget', 'Wah!'], rubik: ['bintang', 'Keren!'], waktu: ['kagum'], seribu: ['cinta', 'Banyak!'], hp: ['senang'], 'logo-cubingid': ['ketawa', 'Mantap!'],
  toga: ['kagum'], materi: ['senang'], kuis: ['heran', 'Yang mana?'], sertifikat: ['bintang', 'Lulus!'], 'logo-barubelajar': ['ketawa'],
  catatan: ['kaget', 'Waduh!'], meja: ['kagum'], kalender: ['senang', 'Gampang!'], fokus: ['heran'], sinkron: ['bintang', 'Wih!'], 'logo-kerjain': ['cinta'],
  kosakata: ['heran', 'Artinya?'], ketik: ['senang'], jadwal: ['kagum', 'Naik!'], layar: ['bintang'], 'logo-hafalin': ['ketawa', 'Hafal!'],
  berantakan: ['kaget', 'Waduh!'], kelompok: ['cinta', 'Rapi!'], kembar: ['heran', 'Kok sama?'], gembok: ['senang', 'Aman!'], 'logo-rapiin': ['ketawa'],
  berkas: ['kagum'], alur: ['heran'], status: ['senang', 'Diterima!'], 'logo-simag': ['ketawa', 'Sip!'],
  sinyal: ['kaget', 'Bip bip!'], fuzzy: ['pusing', 'Pusing!'], meteran: ['bintang', '82!'], 'logo-cubingcoach': ['cinta', 'Suka!'],
};
const pulau = document.querySelector('.pulau'), ucap = pulau.querySelector('span'); let jamPulau = [];
const rupa = (e, kata = '') => {
  pulau.dataset.e = e; if (kata) ucap.textContent = kata; pulau.classList.toggle('bicara', !!kata);
  pulau.style.width = kata ? 100 + ucap.offsetWidth + 'px' : '';
};
const nonton = (i, tunggu) => {
  jamPulau.forEach(clearTimeout); const [e, kata] = REAKSI[bagian[i].dataset.b] || ['senang'];
  rupa('ikut'); jamPulau = [setTimeout(() => rupa(e, kata), tunggu * .72), setTimeout(() => rupa(e), tunggu + 1500), setTimeout(() => rupa('lihat'), tunggu + 2600)];
};
pulau.onclick = () => { jamPulau.forEach(clearTimeout); rupa('ketawa', 'Hehe!'); jamPulau = [setTimeout(() => rupa('lihat'), 1500)]; };

// Judul muncul kata demi kata.
document.querySelectorAll('.tayang h1,.tayang h2').forEach(h => { const k = h.textContent.split(' '); h.setAttribute('aria-label', h.textContent); h.replaceChildren(...k.flatMap((v, i) => { const e = document.createElement('span'); e.textContent = v; e.style.setProperty('--n', i); e.setAttribute('aria-hidden', 'true'); return i ? [' ', e] : [e]; })); });

// Dibuka dari halaman utama: musik dan perpindahannya diurus halaman itu supaya lagunya tidak terputus. Dibuka langsung: diputar di sini.
{
  let induk = null; try { if (parent !== window && parent.tutupCerita) induk = parent; } catch {}
  const tombol = document.querySelector('.musik'), tampil = v => { tombol.classList.toggle('nyala', v); tombol.setAttribute('aria-label', v ? 'Matikan musik' : 'Putar musik'); };
  if (induk) {
    const saklar = induk.document.querySelector('.saklar'), baca = () => tampil(saklar.getAttribute('aria-label') === 'Matikan musik');
    new MutationObserver(baca).observe(saklar, { attributes: true }); baca(); tombol.onclick = () => saklar.click();
    document.querySelectorAll('a').forEach(a => { if (a.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; } else a.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); a.pathname === '/' ? induk.tutupCerita() : induk.ceritaLain(a.pathname); }; });
    addEventListener('keydown', e => { if (e.key === 'Escape') induk.tutupCerita(); });
  } else {
    const lagu = new Audio('/musik/canon-in-d.m4a'), ingat = v => { try { sessionStorage.setItem('musik', v); } catch {} }; let mati = false; try { mati = sessionStorage.getItem('musik') === 'mati'; } catch {}
    lagu.loop = true; lagu.volume = .7; lagu.addEventListener('loadedmetadata', () => { lagu.currentTime = 73.9; }, { once: true });
    lagu.onplaying = () => tampil(true); lagu.onpause = () => tampil(false);
    const acara = ['pointerdown', 'pointerup', 'keydown'], lepas = () => acara.forEach(n => removeEventListener(n, coba, true)), coba = e => { if (e && tombol.contains(e.target)) return lepas(); lagu.play().then(lepas, () => {}); };
    tombol.onclick = () => { if (lagu.paused) { lagu.play().catch(() => {}); ingat('nyala'); } else { lagu.pause(); ingat('mati'); } };
    document.addEventListener('visibilitychange', () => { if (document.hidden) { mati = lagu.paused; lagu.pause(); } else if (!mati) lagu.play().catch(() => {}); });
    if (!mati) { acara.forEach(n => addEventListener(n, coba, true)); coba(); }
  }
}

const VS = `
attribute vec3 pa,pb;attribute vec4 wa,wb;attribute float s;
uniform vec4 la,lb;uniform vec2 layar,kursor;uniform vec3 pr;uniform float t,w,dpr,ka,kb,ta,tb;varying vec4 v;
mat3 putar(vec2 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y);return mat3(c,b*d,-a*d,0.,a,b,d,-b*c,a*c);}
vec4 letak(vec3 p,vec4 l,float k){float n=1.;
 if(k<.5){p.z+=sin(p.x*3.2+w*2.)*.08;p.y+=sin(p.x*2.6-w*1.7)*.016;p=putar(vec2(.14*sin(w*.8+1.),.34*sin(w)))*p;}
 else if(k>1.5)p.xy+=vec2(sin(w*.6+p.y*5.),cos(w*.5+p.x*5.))*.03;
 else{vec3 q=abs(p),m=step(max(q.yzx,q.zxy),q)*sign(p);mat3 r=putar(vec2(.52,w*.6+pr.z));p=r*p;n=smoothstep(-.02,.14,(r*m).z);}
 float d=1./(1.-p.z*.28);return vec4(p.xy*l.zw*d+l.xy,d,n);}
void main(){
 float e=clamp(t*1.5-s*.5,0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);float m=sin(e*3.14159);
 vec4 a=letak(pa,la,ka),b=letak(pb,lb,kb);vec2 p=mix(a.xy,b.xy,e);
 float o=s*43.;vec2 j=vec2(sin(o*7.+w*.7),cos(o*5.+w*.6));
 p+=j*(m*layar.y*.055+1.1*pr.x);p+=vec2(-(b.y-a.y),b.x-a.x)*m*.16*(s-.5);
 vec2 h=p-kursor;float r=length(h)+.01;p+=h/r*30.*exp(-r*r/3600.)*pr.y;
 gl_Position=vec4(p/layar*2.,0.,1.);gl_PointSize=max(1.,mix(ta*a.z,tb*b.z,ta>12.?clamp(e*9.,0.,1.):e)*dpr);
 v=mix(wa,wb,e);v.a*=mix(a.w,b.w,e);}`;
const FS = `precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5);float a=v.a*smoothstep(.5,.36,d);if(a<.01)discard;gl_FragColor=vec4(v.rgb*a,a);}`;

// Cadangan untuk browser tanpa WebGL: hitungan yang sama, digambar di kanvas biasa.
const datar = () => {
  const c = kanvas.getContext('2d'), S = Float32Array.from({ length: N }, acak), rona = d => d.rona ||= Array.from({ length: N }, (_, i) => `rgb(${[3, 4, 5].map(k => Math.round(d[i * 7 + k] * 255)).join()})`), h = v => Math.max(0, Math.min(1, v)), rata = v => v * v * v * (v * (v * 6 - 15) + 10);
  const letak = (d, o, l, jenis, sudut, w) => {
    let x = d[o], y = d[o + 1], z = d[o + 2], n = 1;
    if (!jenis) { z += Math.sin(x * 3.2 + w * 2) * .08; y += Math.sin(x * 2.6 - w * 1.7) * .016; const u = .14 * Math.sin(w * .8 + 1), v = .34 * Math.sin(w), a = Math.cos(u), b = Math.sin(u), e = Math.cos(v), f = Math.sin(v); [x, y, z] = [e * x + f * z, b * f * x + a * y - b * e * z, -a * f * x + b * y + a * e * z]; }
    else if (jenis === 2) { const u = x; x += Math.sin(w * .6 + y * 5) * .03; y += Math.cos(w * .5 + u * 5) * .03; }
    else { const q = [x, y, z], k = [0, 1, 2].reduce((a, b) => Math.abs(q[b]) > Math.abs(q[a]) ? b : a), m = [0, 0, 0]; m[k] = Math.sign(q[k]); const a = Math.cos(.52), b = Math.sin(.52), e = Math.cos(sudut), f = Math.sin(sudut), r = v => [e * v[0] + f * v[2], b * f * v[0] + a * v[1] - b * e * v[2], -a * f * v[0] + b * v[1] + a * e * v[2]]; [x, y, z] = r(q); n = rata(h((r(m)[2] + .02) / .16)); }
    const p = 1 / (1 - z * .28); return [x * l[2] * p + l[0], y * l[3] * p + l[1], p, n];
  };
  return (A, B, t, w, W, H, dpr, la, lb, ta, tb, putaran, ka, kb) => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); const g = tenang ? 0 : 1;
    for (let i = 0; i < N; i++) {
      const s = S[i], e = rata(h(t * 1.5 - s * .5)), o = i * 7; if (!(e < 1 ? A[o + 6] : 0) && !(e ? B[o + 6] : 0)) continue;
      const p = letak(A, o, la, ka, putaran, w), q = letak(B, o, lb, kb, putaran, w), m = Math.sin(e * Math.PI), j = m * H * .055 + 1.1 * g, k = m * .16 * (s - .5);
      const alfa = (A[o + 6] + (B[o + 6] - A[o + 6]) * e) * (p[3] + (q[3] - p[3]) * e); if (alfa < .02) continue;
      const x = p[0] + (q[0] - p[0]) * e + Math.sin(s * 215 + w * .7) * j - (q[1] - p[1]) * k + W / 2, y = H / 2 - (p[1] + (q[1] - p[1]) * e + Math.cos(s * 301 + w * .6) * j + (q[0] - p[0]) * k), u = Math.max(1, ta * p[2] + (tb * q[2] - ta * p[2]) * (ta > 12 ? h(e * 9) : e)) * .84;
      c.globalAlpha = alfa; c.fillStyle = rona(e < .5 ? A : B)[i];
      if (u > 8) { c.beginPath(); c.arc(x, y, u / 2, 0, 7); c.fill(); } else c.fillRect(x - u / 2, y - u / 2, u, u);
    }
  };
};

{
  await Promise.race([document.fonts.load('800 100px Figtree', '0123456789.,abcdefghijklmnopqrstuvwxyz'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  // Bentuk dihitung saat dibutuhkan, yang berikutnya disiapkan lebih dulu di sela waktu kosong.
  const simpan = [], ambil = i => simpan[i] ||= BENTUK[bagian[i].dataset.b](), siapkan = i => { if (bagian[i] && !simpan[i]) setTimeout(() => ambil(i), 120); };
  let lukis, pr, U, A, pasang;
  if (!gl) lukis = datar();
  else {
  pr = gl.createProgram();
  for (const [j, k] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(j); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
  gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = n => gl.getUniformLocation(pr, n), at = n => { const a = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(a); return a; };
  U = Object.fromEntries(['la', 'lb', 'layar', 'kursor', 'pr', 't', 'w', 'dpr', 'ka', 'kb', 'ta', 'tb'].map(n => [n, u(n)])); A = { pa: at('pa'), pb: at('pb'), wa: at('wa'), wb: at('wb'), s: at('s') };
  const benih = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, benih); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N }, acak), gl.STATIC_DRAW); gl.vertexAttribPointer(A.s, 1, gl.FLOAT, false, 0, 0);
  pasang = (o, p, w) => { if (!o.buf) { o.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.buf); gl.bufferData(gl.ARRAY_BUFFER, o.d, gl.STATIC_DRAW); } gl.bindBuffer(gl.ARRAY_BUFFER, o.buf); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(w, 4, gl.FLOAT, false, 28, 12); };
  }

  let W, H, dpr, letak, k, pusat;
  const titik = (o, w) => o.l === 'titik' ? o.u * (1 + .2 * Math.sin(w * 4.5)) : o.tetap ? o.u : o.u * k;
  const ukur = () => {
    W = innerWidth; H = kanvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); kanvas.width = Math.round(W * dpr); kanvas.height = Math.round(H * dpr); if (gl) gl.viewport(0, 0, kanvas.width, kanvas.height);
    // Layar lebar: bentuk di kanan. Layar tegak: bentuk di atas tulisan.
    const tegak = W <= H || W <= 820 && W <= H * 1.3, x = tegak ? 0 : W * .235, y = tegak ? H * (tayang ? .2 : .17) : tayang ? H * .045 : 0, r = tegak ? Math.min(W * .46, H * (tayang ? .235 : .29)) : Math.min(W * .235, H * (tayang ? .37 : .43)), l = tegak ? Math.min(W * .47, H * .4) : Math.min(W * .25, H * .62);
    letak = { titik: [x, y, 1, 1], layar: [0, 0, W * .54, H * .54], r: [x, y, r, r], l: [x, y, l, l] }; k = Math.max(.72, Math.min(1.25, r / 270));
    pusat = bagian.map(b => b.offsetTop + b.offsetHeight / 2 - H / 2); pusat[0] = 0; pusat[pusat.length - 1] = document.documentElement.scrollHeight - H;
  };
  let halus = null, kx = 1e5, ky = 1e5, kuat = 0, tuju = 0, reda;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !tenang) { addEventListener('pointermove', e => { kx = e.clientX - W / 2; ky = H / 2 - e.clientY; tuju = 1; clearTimeout(reda); reda = setTimeout(() => { tuju = 0; }, 260); }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { tuju = 0; }); }
  // Satu bingkai: bentuk `a` berubah menjadi `b` sejauh `t`.
  const bingkai = (a, b, t, w, sudut) => {
    kuat += (tuju - kuat) * .08; if (tenang) { t = Math.round(t); w = 0; } w /= 1000;
    if (lukis) return lukis(a.d, b.d, t, w, W, H, dpr, letak[a.l], letak[b.l], titik(a, w), titik(b, w), w * .6 + sudut, a.k, b.k);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); pasang(a, A.pa, A.wa); pasang(b, A.pb, A.wb);
    gl.uniform4fv(U.la, letak[a.l]); gl.uniform4fv(U.lb, letak[b.l]); gl.uniform1f(U.ta, titik(a, w)); gl.uniform1f(U.tb, titik(b, w)); gl.uniform1f(U.ka, a.k || 0); gl.uniform1f(U.kb, b.k || 0);
    gl.uniform2f(U.layar, W, H); gl.uniform2f(U.kursor, kx, ky); gl.uniform3f(U.pr, tenang ? 0 : 1, kuat, sudut); gl.uniform1f(U.t, t); gl.uniform1f(U.w, w); gl.uniform1f(U.dpr, dpr);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  ukur(); addEventListener('resize', ukur); addEventListener('load', ukur);

  if (!tayang) {
    let lihat = -1;
    const gambar = w => {
      requestAnimationFrame(gambar); if (document.hidden) return;
      let i = 0; while (i < pusat.length - 2 && scrollY >= pusat[i + 1]) i++;
      const f = i + Math.max(0, Math.min(1, (scrollY - pusat[i]) / (pusat[i + 1] - pusat[i])));
      halus = halus === null || tenang ? f : halus + (f - halus) * .11; if (Math.abs(f - halus) < .0004) halus = f;
      const a = Math.min(bagian.length - 2, Math.floor(halus)); siapkan(a + 2);
      if (Math.round(halus) !== lihat) { lihat = Math.round(halus); nonton(lihat, 500); }
      bingkai(ambil(a), ambil(a + 1), Math.max(0, Math.min(1, (halus - a - .2) / .6)), w, halus * 1.2);
    };
    requestAnimationFrame(gambar);
  } else {
    // Semua cerita berganti sendiri. Ketuk kanan atau kiri untuk maju dan mundur, atau pilih proyek dari dok.
    const UBAH = 1500, dok = [...document.querySelectorAll('.dok button')], n = bagian.length, milik = bagian.map(b => +b.dataset.p);
    const lama = bagian.map(b => UBAH + 650 + b.textContent.trim().split(/\s+/).length * 95);
    let dari = 0, ke = 0, mau = 0, t = 1, jam = 0, lalu = 0, main = !tenang;
    const isi = dok.map((_, p) => milik.reduce((j, m, i) => m === p ? j + lama[i] : j, 0));
    const tampil = () => { bagian.forEach((b, i) => { b.classList.toggle('ada', i === ke); b.inert = i !== ke; }); dok.forEach((d, p) => d.setAttribute('aria-pressed', p === milik[ke])); };
    const pindah = i => { mau = (i + n) % n; };
    const gambar = w => {
      requestAnimationFrame(gambar); const d = Math.min(60, w - lalu); lalu = w; if (document.hidden) return;
      if (t < 1) t = Math.min(1, t + d / (mau === ke ? UBAH : 320)); // dilompati: perubahan yang sedang jalan dipercepat dulu
      if (t >= 1 && mau !== ke) { dari = ke; ke = mau; ambil(ke); t = 0; jam = 0; tampil(); nonton(ke, UBAH); siapkan((ke + 1) % n); }
      if (main && mau === ke) { jam += d; if (jam >= lama[ke]) pindah(ke + 1); }
      let sudah = Math.min(jam, lama[ke]); for (let i = ke - 1; i >= 0 && milik[i] === milik[ke]; i--) sudah += lama[i];
      dok.forEach((e, p) => e.style.setProperty('--maju', p < milik[ke] ? 1 : p > milik[ke] ? 0 : (sudah / isi[p]).toFixed(4)));
      bingkai(ambil(dari), ambil(ke), t, w, 0);
    };
    dok.forEach((d, p) => { d.onclick = () => { pindah(milik.indexOf(p)); main = true; }; });
    document.querySelector('main').addEventListener('click', e => { if (!e.target.closest('a,button')) pindah(ke + (e.clientX < innerWidth * .3 ? -1 : 1)); });
    let kunci = 0; addEventListener('wheel', e => { if (Math.abs(e.deltaY) + Math.abs(e.deltaX) < 14 || e.timeStamp < kunci) return; kunci = e.timeStamp + 750; pindah(ke + Math.sign(e.deltaY || e.deltaX)); }, { passive: true });
    let sx = null, sy = 0; addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    addEventListener('touchend', e => { if (sx === null) return; const a = sx - e.changedTouches[0].clientX, b = sy - e.changedTouches[0].clientY, g = Math.abs(a) > Math.abs(b) ? a : b; sx = null; if (Math.abs(g) > 45) pindah(ke + Math.sign(g)); });
    addEventListener('keydown', e => { if (['ArrowRight', 'ArrowDown'].includes(e.key)) pindah(ke + 1); else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) pindah(ke - 1); else if (e.key === ' ' && !e.target.closest('a,button')) { e.preventDefault(); main = !main; } });
    tampil(); nonton(0, 700); siapkan(1); requestAnimationFrame(gambar);
  }
}
