// Pencari solusi rubik di latar belakang, supaya halaman tidak tersendat. Memakai cubejs (algoritma dua fase Kociemba).
importScripts('cubejs/cube.js', 'cubejs/solve.js');
Cube.initSolver();
onmessage = ({ data: { id, isi } }) => { let solusi = null; try { solusi = Cube.fromString(isi).solve(); } catch { } postMessage({ id, solusi }); };
