// Anzeige-Prüfung: jede Aufgabe der Bank so, wie das Kind sie SIEHT und HÖRT (Vorlesetext), plus Heft-Texte.
// Ergänzt tools/pruefen.mjs (dort werden die Lösungen nachgerechnet). Start: node tools/anzeige-test.mjs [muster]
// Mit „muster“ wird zusätzlich je Familie ein Beispiel in tools/muster.txt geschrieben (zum Durchlesen).
import { writeFileSync } from 'node:fs';
import { baueBank } from '../app/js/bank.js';
import { aufgabeAus } from '../app/js/ablauf.js';
import { baueSprechtext, loesungText } from '../app/js/aufgabe.js';
import { heftTexte } from '../app/js/heft.js';
import { thetaZuLs } from '../app/js/kern/skala.js';
import { ZUSATZ } from '../app/js/kern/knobel.js';
import { rngAus } from '../app/js/inhalte/werkzeug.js';

const B = baueBank();
const fehler = [], muster = new Map();
const F = (id, msg, x) => fehler.push(`${id}: ${msg}${x ? '  | ' + String(x).slice(0, 160) : ''}`);
const istRechnung = (s) => /\d/.test(s) && /^[\d\s+−–·×:=?□().,]+$/.test(s);
const BILDWORT = /\bsiehst du\b|\bim Bild\b|\babgebildet|\bauf dem Bild|\bSchau dir das Bild/i;
const TRANSFER = ['sig', 'ueb', 'feh', 'dar', 'fach', 'sort'];
let n = 0;

function pruefe(auf, id, kind) {
  n++;
  const sicht = [auf.text, auf.frage, ...(auf.liste || []), ...(auf.wahl || []).map(String), ...(auf.tabelle ? auf.tabelle.zeilen.flat().map(String) : [])].filter(x => x != null).join(' | ');
  const spr = auf.vorlesen === 'nichts' ? '' : auf.sprache ? String(auf.sprech || '') : baueSprechtext(auf); // wie in aufgabe.js
  if (/\d,\d\s*(€|Euro)(?!\w)/.test(sicht)) F(id, 'Geldbetrag mit nur einer Nachkommastelle', sicht);
  if (/(^|[\s(=])-\d/.test(sicht)) F(id, 'Bindestrich statt Minuszeichen', sicht);
  if (/undefined|NaN|\bnull\b|\[object/.test(sicht)) F(id, 'kaputter Text sichtbar', sicht);
  if (/undefined|NaN|\bnull\b|\[object/.test(spr)) F(id, 'kaputter Vorlesetext', spr);
  if (/undefined|NaN/.test(String(auf.hinweis || '') + String(auf.erklaerung || ''))) F(id, 'kaputter Hinweis/Erklärung', auf.erklaerung);
  if (!String(auf.text || '').trim() && !String(auf.frage || '').trim()) F(id, 'keine Frage sichtbar');
  if (spr) {
    if (/\d\.(\s+\d|\s*$)/.test(spr)) F(id, 'Stimme liest Zahl als Ordnungszahl', spr);
    if (/[□·×÷_]|\d\/\d/.test(spr)) F(id, 'Zeichen, das die Stimme nicht sinnvoll liest', spr);
    if (/\p{Extended_Pictographic}/u.test(spr)) F(id, 'Emoji im Vorlesetext', spr);
    if (/[+−–·×:=]\s*\?|\?\s*[+−–·×:=]/.test(spr)) F(id, 'Fragezeichen mitten in der Rechnung', spr);
  }
  if (auf.vorlesen === 'alles' && !String(spr).trim()) F(id, 'soll vorgelesen werden, aber Vorlesetext leer');
  if (BILDWORT.test(sicht) && !(auf.bild || auf.textBild || auf.bildWahl || auf.tabelle)) F(id, 'Text verweist auf ein Bild, aber es gibt keins', sicht);
  if (auf.art === 'wahl') {
    const w = (auf.wahl || []).map(x => String(x).trim());
    if (w.length < 2) F(id, 'zu wenig Auswahl');
    if (new Set(w).size !== w.length) F(id, 'doppelte Auswahl', w.join(' / '));
    if (w.some(x => !x)) F(id, 'leere Auswahl');
    if (!(auf.antwort >= 0 && auf.antwort < w.length)) F(id, 'Antwortindex außerhalb', auf.antwort);
  }
  // Heft: Merk-Rechnung muss die Lösung an der Stelle der Lücke zeigen
  const f = String(auf.frage || auf.text || '').trim();
  if ((auf.skala === 'RE') && auf.art !== 'wahl' && f.length <= 40 && istRechnung(f)) {
    const lo = loesungText(auf), t = heftTexte({ art: 'rechnung', text: f, loesung: lo });
    if (/[?□]/.test(t.zeigen) || t.zeigen.indexOf(lo) < 0) F(id, 'Merk-Seite falsch', t.zeigen);
  }
  // Muster: je Vorlage die erste und die letzte Stufe (Transfer: je Art einmal)
  const stufe = id.replace(/[#~].*$/, ''), vorlage = auf.istTransfer ? 'transfer~' + auf.typ : (auf.vorlage || stufe.replace(/\.[^.]+$/, ''));
  const m = muster.get(vorlage) || {}; if (!m.erste) m.erste = { stufe, auf, spr, kind }; else if (m.erste.stufe !== stufe && !auf.istTransfer) m.letzte = { stufe, auf, spr, kind };
  muster.set(vorlage, m);
}

for (const [sk, pool] of Object.entries(B.pools)) {
  for (const it of pool) {
    const ls = it.b != null && (sk === 'RE' || sk === 'SA' || sk === 'GA') ? thetaZuLs(it.b, 'M') : it.b != null ? thetaZuLs(it.b, 'L') : 50;
    const kinder = ls < 30 ? ['insel', 'sternwarte'] : ['sternwarte'];
    for (const kind of kinder) {
      try { pruefe(aufgabeAus({ item: it }, kind), it.id, kind); } catch (e) { F(it.id, 'Fehler beim Bauen: ' + e.message); }
    }
  }
}
for (const sk of Object.keys(B.tpools || {})) {
  for (const it of B.tpools[sk].filter((_, i) => i % 3 === 0)) {
    for (const typ of TRANSFER) {
      try { pruefe(aufgabeAus({ item: it, transfer: { typ, d: 1, mu: 0 } }, 'sternwarte', 'a'), it.id + '~' + typ, 'sternwarte'); } catch (e) { /* nicht jeder Zwilling kann jede Art */ }
    }
  }
}

// Zusatzbereiche (Knobeln, Geometrie, Rechtschreibung, Englisch, Wissen): jede Stufe 25-mal
for (const [key, Z] of Object.entries(ZUSATZ)) {
  for (const st of Z.stufen) {
    for (let i = 0; i < 25; i++) {
      const id = Z.feld + ':' + st.id + '#' + i;
      try {
        const a = Z.erzeuge(rngAus(Z.feld, i, Math.round(st.ls * 10)), st);
        const item = { id, skala: key, vorlage: Z.feld + '-' + st.art, ls: st.ls, c: a.wahl ? 1 / a.wahl.length : 0, a };
        pruefe(aufgabeAus({ item }, st.ls < 30 ? 'insel' : 'sternwarte'), id, st.ls < 30 ? 'insel' : 'sternwarte');
      } catch (e) { F(id, 'Fehler beim Bauen: ' + e.message); }
    }
  }
}

if (process.argv[2] === 'muster') {
  const z = [];
  const k = (s, n = 260) => { s = String(s || '').replace(/\s+/g, ' '); return s.length > n ? s.slice(0, n) + '…' : s; };
  for (const [, m] of muster) for (const x of [m.erste, m.letzte]) {
    if (!x) continue; const { stufe, auf, spr, kind } = x;
    const lo = (() => { try { return loesungText(auf); } catch (e) { return '?'; } })();
    const sicht = [auf.text, auf.frage].filter(Boolean).join(' / ');
    z.push(`## ${stufe}${auf.istTransfer ? '~' + auf.typ : ''} [${kind[0]}] ${k(sicht)}${auf.wahl ? ' WAHL: ' + k(auf.wahl.join(' | '), 160) : ''}${auf.tabelle ? ' TAB: ' + k(auf.tabelle.zeilen.map(r => r.join(',')).join('; '), 120) : ''}${auf.bild ? ' BILD:' + auf.bild.typ : ''} => ${k(lo, 60)}${kind === 'insel' && spr && spr !== sicht ? '\n   HÖREN: ' + k(spr, 200) : ''}`);
  }
  writeFileSync(new URL('./muster.txt', import.meta.url), z.join('\n\n'));
  console.log('Muster geschrieben: ' + muster.size + ' Familien');
}
const gruppen = {};
for (const x of fehler) { const k = x.split(':')[0].replace(/[#~].*$/, '').replace(/\.[a-z0-9]+$/, '') + ' :: ' + x.split(':')[1].split('|')[0].trim(); gruppen[k] = (gruppen[k] || 0) + 1; }
console.log(`Geprüft: ${n} Anzeigen`);
for (const [k, c] of Object.entries(gruppen).sort((a, b) => b[1] - a[1]).slice(0, 80)) console.log(String(c).padStart(5) + '× ' + k);
console.log(fehler.slice(0, Number(process.env.ZEIGE || 15)).join('\n'));
console.log(`\nAnzeige-Fehler: ${fehler.length}`);
process.exit(fehler.length ? 1 : 0);
