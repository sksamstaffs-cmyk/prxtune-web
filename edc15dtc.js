// PRX Tune · quitar DTC en EDC15P (512 KB) con corrección automática de checksum.
// Lógica tomada de la app EDC15P mapswitch (PRX). Funciona en el navegador: el archivo no se envía a ningún sitio.
(function(){
const M = 0xFFFF;
const FLASH_BASE = 0x80000;
const SIZE = 0x80000;
const hex = (v, n = 4) => '0x' + (v >>> 0).toString(16).toUpperCase().padStart(n, '0');
const rd16 = (b, o) => b[o] | (b[o + 1] << 8);
const wr16 = (b, o, v) => { b[o] = v & 0xFF; b[o + 1] = (v >> 8) & 0xFF; };
function v1calc(d, p, end, a, b) {
  for (;;) {
    let v2 = 0;
    a ^= rd16(d, p); p += 2;
    let n = b & 0xF;
    if (n) { a = ((a << n) & M) | (a >>> (16 - n)); v2 = a & 1; }
    b = (b - rd16(d, p) - v2) & M; p += 2;
    b ^= a;
    if (p === end) break;
    a = (a - rd16(d, p) + 0xDAAC) & M; p += 2;
    b ^= rd16(d, p); p += 2;
    n = a & 0xF;
    if (n) b = (b >>> n) | ((b << (16 - n)) & M);
    if (p === end) break;
  }
  a = (a - 0x8631 + 0xDAAC) & M; b ^= 0xDF9B;
  return ((b << 16) | a) >>> 0;
}
const V1_BLOCKS = [0x10000, 0x14000, 0x4C000, 0x50000, 0x50B80, 0x5C000, 0x60000, 0x60B80, 0x6C000, 0x70000, 0x70B80, 0x7C000];
function v1slots() {
  const o = [];
  for (let i = 0; i < V1_BLOCKS.length - 1; i++) {
    const s = V1_BLOCKS[i], e = V1_BLOCKS[i + 1];
    o.push({ algo: 'v1', at: e - 4, calc: d => v1calc(d, s, e - 4, i === 0 ? 0 : 0x8631, i === 0 ? 0 : 0xEFCD) });
  }
  return o;
}
function c2calc(d, start, end, sa, sb, sc, sd, first) {
  let count = start >>> 1; const endc = end >>> 1; let p = start, v1 = 0, v2 = 0;
  if (count !== endc) {
    v1 = sa; v2 = sb;
    if (start === 0x8000) { v1 ^= 0xD565; v2 = (v2 + 0x308A) & M; }
    for (;;) {
      v1 ^= rd16(d, p); const n = v2 & 0xF; count++; p += 2; let v4 = 0;
      for (let i = 0; i < n; i++) { v4 = v1 >>> 15; v1 = ((v1 << 1) & M) | v4; }
      v2 = (v2 - ((v4 + rd16(d, p)) & M)) & M;
      v2 = v1 ^ v2; p += 2; count++;
      if (count > endc) break;
      const v5 = rd16(d, p); p += 4;
      v1 = (v1 + ((0xFFFF - v5 + 0xDAAD) & M)) & M;
      v2 ^= rd16(d, p - 2);
      const k = v1 & 0xF; count += 2;
      for (let i = 0; i < k; i++) v2 = (v2 >>> 1) | ((v2 & 1) << 15);
      if (!(count <= endc)) break;
    }
  }
  if (start === 0) { v1 = (v1 - 0x79CF) & M; v2 = (v2 - 0x1033) & M; }
  if (!first) {
    v1 = (v1 - sc + 0xDAAC) & M;
    let v5 = sd; for (let i = 0; i < (sc & 0xF); i++) v5 = ((v5 << 1) & M) | (v5 >>> 15);
    return ((v1 + ((v5 ^ v2) << 16)) >>> 0);
  }
  return ((v1 + (v2 << 16)) >>> 0);
}
function c2slots(d) {
  const seed1 = () => { const s = c2calc(d, 0x14000, 0x4BFFE, 0x8631, 0xEFCD, 0, 0, true); return [s & M, s >>> 16]; };
  const seed2 = () => { const s = c2calc(d, 0, 0x7FFE, 0, 0, 0, 0, true); return [s & M, s >>> 16]; };
  const o = [
    { algo: '2002', at: 0xFFFC, calc: d => { const [l, h] = seed2(); return c2calc(d, 0x8000, 0xFFFB, l, h, 0x4531, 0x3550, false); } },
    { algo: '2002', at: 0x13FFC, calc: d => c2calc(d, 0x10000, 0x13FFB, 0, 0, 0x8631, 0xEFCD, false) }
  ];
  for (let st = 0x4FFFB; st + 5 < d.length; st += 0x10000) {
    if (d[st + 13] === 0x56 && d[st + 14] === 0x34 && d[st + 15] === 0x2E && d[st + 16] === 0x31) {
      const S = st;
      o.push({ algo: '2002', at: S + 1, calc: d => { const [l, h] = seed1(); return c2calc(d, S - 0x3FFB, S, l, h, l, h, false); } });
      o.push({ algo: '2002', at: S + 2945, calc: d => { const [l, h] = seed1(); return c2calc(d, S + 5, S + 0xB80, l, h, l, h, false); } });
      o.push({ algo: '2002', at: S + 49153, calc: d => { const [l, h] = seed1(); return c2calc(d, S + 0xB85, S + 0xC000, l, h, l, h, false); } });
    }
  }
  return o;
}
const rd32 = (d, a) => (d[a] | (d[a + 1] << 8) | (d[a + 2] << 16) | (d[a + 3] << 24)) >>> 0;
const BANKS = [0x50000, 0x60000, 0x70000];
const isBCD = v => [0, 4, 8, 12].every(s => ((v >> s) & 0xF) <= 9);
const saeName = v => 'P' + v.toString(16).toUpperCase().padStart(4, '0');
function checksumStatus(d) {
  const list = [...v1slots(), ...c2slots(d)].map(s => {
    const stored = rd32(d, s.at), calc = s.calc(d);
    return { algo: s.algo, at: s.at, stored, calc, ok: stored === calc, c3: stored === 0xC3C3C3C3 };
  });
  const score = a => list.filter(x => x.algo === a && x.ok).length;
  return { list, v1: score('v1'), y2002: score('2002'), type: score('2002') >= score('v1') ? '2002' : 'v1' };
}
function fixChecksums(d, before, fixAll) {
  const okBefore = new Set(before.list.filter(x => x.ok).map(x => x.algo + '@' + x.at));
  const fixed = [];
  const apply = (s) => { const c = s.calc(d); if (rd32(d, s.at) !== c) { d[s.at] = c & 0xFF; d[s.at + 1] = (c >>> 8) & 0xFF; d[s.at + 2] = (c >>> 16) & 0xFF; d[s.at + 3] = c >>> 24; fixed.push(s.algo + ' ' + hex(s.at, 5)); } };
  const v1 = v1slots(), c2 = c2slots(d);
  const want = (s) => okBefore.has(s.algo + '@' + s.at) || (fixAll && s.algo === before.type && s.at !== 0x13FFC);
  // 1) bloque de código v1 (0x14000-0x4BFFF), del que depende la semilla del resto
  for (const s of v1) if (s.at === 0x4BFFC && want(s)) apply(s);
  // 2) bloques 2002
  for (const s of c2) if (want(s)) apply(s);
  // 3) bloques v1 restantes
  for (const s of v1) if (s.at !== 0x4BFFC && want(s) && !(c2.some(c => c.at === s.at) && okBefore.has('2002@' + s.at))) apply(s);
  const after = checksumStatus(d);
  const lost = before.list.filter(x => x.ok && !after.list.find(y => y.algo === x.algo && y.at === x.at).ok);
  return { before, after, fixed, lost };
}
function scanDtc(b, bank) {
  const out = [];
  for (let i = bank; i < bank + 0xC000 - 10; i += 2) {
    const cl = rd16(b, i + 4), vag = rd16(b, i + 6), sae = rd16(b, i + 8);
    if ([0x20, 0x21, 0x22, 0x23].includes(cl >> 8) && (vag === 0 || (vag >= 16384 && vag <= 19999)) && isBCD(sae) && sae <= 0x3999)
      out.push({ at: i, off: i - bank, fault: rd16(b, i), heal: rd16(b, i + 2), cls: cl, vag, sae });
  }
  // solo entradas encadenadas (otra entrada a ±10 bytes o cabecera de ruta delante): descarta coincidencias sueltas
  const set = new Set(out.map(e => e.off));
  return out.filter(e => set.has(e.off - 10) || set.has(e.off + 10) || (rd16(b, e.at - 12) >> 8) === 0xC3 || (rd16(b, e.at - 12) & 0xF000) === 0x0000 && (rd16(b, e.at - 10) & 0xFF00) === 0x0F00);
}
function analyzeDtc(b) {
  const per = BANKS.map(k => scanDtc(b, k));
  const codes = new Map();
  for (const e of per[0]) {
    if (!e.sae && !e.vag) continue;
    const k = saeName(e.sae);
    if (!codes.has(k)) codes.set(k, { sae: k, vags: new Set(), entries: 0, off: 0 });
    const c = codes.get(k); if (e.vag) c.vags.add(e.vag); c.entries++; if (e.fault === 0xFFFF && e.heal === 0) c.off++;
  }
  const list = [...codes.values()].map(c => ({ sae: c.sae, vag: [...c.vags], entries: c.entries, disabled: c.off === c.entries })).sort((a, b) => a.sae < b.sae ? -1 : 1);
  return { banks: per.map(p => p.length), list, ok: per[0].length > 20 };
}
function parseDtc(s) {
  s = String(s).trim().toUpperCase();
  let m = s.match(/^P?([0-3][0-9]{3})$/); if (m && s.startsWith('P')) return { sae: parseInt(m[1], 16) };
  m = s.match(/^(1[6-9][0-9]{3})$/); if (m) return { vag: +m[1] };
  m = s.match(/^([0-3][0-9]{3})$/); if (m) return { sae: parseInt(m[1], 16) };
  return null;
}
function writeDtcOff(b, codes, log) {
  const done = [], missing = [];
  for (const raw of codes) {
    const q = parseDtc(raw); if (!q) { missing.push(raw); continue; }
    let n = 0;
    for (const k of BANKS) for (const e of scanDtc(b, k)) {
      if ((q.sae !== undefined && e.sae === q.sae && (e.vag || e.sae)) || (q.vag !== undefined && e.vag === q.vag)) {
        wr16(b, e.at, 0xFFFF); wr16(b, e.at + 2, 0x0000); n++;
      }
    }
    if (n) done.push(`${raw} (${n} entradas)`); else missing.push(raw);
  }
  if (done.length) log.push(`DTC off: ${done.join(', ')} → cuenta de defecto 65535, curación 0 en los 3 bancos (códigos sin tocar).`);
  if (missing.length) log.push(`DTC no encontrados en este software: ${missing.join(', ')}.`);
  return { done, missing };
}
function edc15DtcOff(input, codes) {
  if (!(input instanceof Uint8Array)) input = new Uint8Array(input);
  if (input.length !== SIZE) throw new Error('El archivo debe ser una lectura completa de EDC15P de 512 KB (este tiene ' + Math.round(input.length / 1024) + ' KB).');
  const b = new Uint8Array(input);
  const info = analyzeDtc(b);
  if (!info.ok) throw new Error('No encuentro la tabla de DTC de EDC15P en este archivo.');
  const csBefore = checksumStatus(b);
  const log = [];
  const dtc = writeDtcOff(b, codes, log);
  if (!dtc.done.length) throw new Error('Ninguno de los DTC pedidos existe en este software: ' + dtc.missing.join(', ') + '.');
  const cs = fixChecksums(b, csBefore, false);
  if (cs.lost.length) throw new Error('El checksum no ha quedado bien (' + cs.lost.map(x => x.algo + ' ' + hex(x.at, 5)).join(', ') + '). No se genera el archivo.');
  const okCount = cs.after.list.filter(x => x.ok).length;
  log.push(cs.fixed.length ? `Checksum corregido: ${cs.fixed.length} bloque(s) (${cs.fixed.join(', ')}).` : 'Checksum: no ha hecho falta tocar nada.');
  log.push(`Checksums correctos: ${okCount} de ${cs.after.list.length} (tipo ${csBefore.type}).`);
  return { data: b, done: dtc.done, missing: dtc.missing, log, checksum: { fixed: cs.fixed, ok: okCount, total: cs.after.list.length, okBefore: csBefore.list.filter(x => x.ok).length, type: csBefore.type } };
}
function edc15DtcList(input) {
  const b = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (b.length !== SIZE) return null;
  const a = analyzeDtc(b); return a.ok ? a : null;
}
const api = { edc15DtcOff, edc15DtcList, parseDtc };
if (typeof window !== 'undefined') window.EDC15 = api;
if (typeof module !== 'undefined') module.exports = api;
})();
