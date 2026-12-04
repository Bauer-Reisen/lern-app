// Hilfe für Eltern: Rundgang (beim ersten Öffnen, später wieder aufrufbar), „Was ist neu?", Update-Prüfung.
import { h, knopf } from './ui.js';
import { z, sichere, APP_VERSION, KIND_INFO } from './zustand.js';
import { BAU } from './version.js';

const N = (k) => KIND_INFO[k].name;
const tour = () => [
  ['Willkommen!', `Diese App übt mit ${N('insel')} und ${N('sternwarte')} Mathe, Lesen, Logik und Knobeln, Geometrie und Daten, Rechtschreibung, Englisch sowie Wissen und Welt – jeden Tag ein bisschen, immer passend zum eigenen Können. Alles bleibt auf diesem Gerät. Es gibt kein Konto und keine Werbung.`],
  ['Zwei eigene Welten', `${N('insel')} hat „Die Insel“ mit dem Fuchs Funki: große Knöpfe, alles wird vorgelesen. ${N('sternwarte')} hat „Die Sternwarte“. Jedes Kind öffnet seine Welt mit einem Bilder-Code und sieht nur sich selbst.`],
  ['Zuerst die Expedition', 'An den ersten Tagen findet die App heraus, was jedes Kind schon kann. Das dauert mehrere kurze Tage. Es gibt dabei kein Richtig oder Falsch – Raten, Müdigkeit und schlechte Tage erkennt die App selbst.'],
  ['Dann jeden Tag eine Runde', `${N('insel')} übt etwa 10 Minuten, ${N('sternwarte')} etwa 18. Die Runde endet immer nach einer gelösten Aufgabe. Danach gibt es keinen „Weiter"-Knopf. Ruhetage und Abendruhe sind eingestellt.`],
  ['Fehler sind erlaubt', 'Bei einem Fehler kommt zuerst ein Hinweis, beim zweiten die Lösung mit kurzer Erklärung. Die Kinder sehen nie Prozente, Noten oder einen Vergleich mit dem Geschwister.'],
  ['Dein Heft', `Jedes Kind hat ein echtes Heft: ${N('insel')} das „Inselbuch“, ${N('sternwarte')} das „Sternenbuch“. Höchstens einmal pro Runde wird eine Aufgabe ins Heft geschrieben, am Ende kommt eine Merk-Seite, und beim nächsten Mal wird sie zuerst aus dem Kopf abgefragt. Während der Heft-Zeit steht die Uhr still – Papierzeit zählt nicht als Bildschirmzeit. Schreiben mit der Hand hilft beim Merken (Longcamp 2005; James & Engelhardt 2012).`],
  ['Der Elternbereich', 'Hinter der PIN siehst du für jedes Kind die Einstufung mit Spanne und Sicherheit, den Verlauf, typische Fehler und die Einstellungen – jeweils mit Empfehlung.'],
  ['Wichtig: Sicherung', 'Safari kann Daten von Webseiten löschen, die länger nicht geöffnet wurden. Lege die App deshalb auf den Homescreen und mache einmal pro Woche eine Sicherung (Elternbereich → Sicherung).'],
];

export function zeigeTour(fertig) {
  let i = 0; const TOUR = tour();
  const s = h('div', { class: 'schleier', role: 'dialog', 'aria-modal': 'true' });
  const box = h('div', { class: 'dialog' });
  s.appendChild(box); document.body.appendChild(s);
  const male = () => {
    box.innerHTML = '';
    box.appendChild(h('h2', null, TOUR[i][0]));
    box.appendChild(h('p', null, TOUR[i][1]));
    const punkte = h('div', { class: 'tourpunkte' });
    TOUR.forEach((_, j) => punkte.appendChild(h('button', { type: 'button', class: j === i ? 'aktiv' : '', 'aria-label': `Karte ${j + 1}`, onclick: () => { i = j; male(); } })));
    box.appendChild(punkte);
    box.appendChild(h('div', { class: 'unten' },
      knopf('Zurück', () => { i--; male(); }, 'zweit', { disabled: i === 0 }),
      knopf(i === TOUR.length - 1 ? 'Fertig' : 'Weiter', () => { if (i === TOUR.length - 1) { s.remove(); z().gesehen.tour = true; sichere(); if (fertig) fertig(); } else { i++; male(); } })));
  };
  male();
}

// Neuigkeiten je Version (neueste oben)
export const NEWS = [
  { version: '1.18.0', punkte: ['Elternbereich → Profil des Kindes: neue Karte „Fehler und was die App daraus macht“. Sie zeigt die Themen mit den meisten Fehlern und dazu, ob das Thema gerade häufiger geübt, nachgeprüft oder wiederholt wird. Außerdem stehen dort die letzten Fehler im Einzelnen: Aufgabe, Antwort des Kindes, richtige Lösung.'] },
  { version: '1.17.1', punkte: ['Englisch: Hat das Gerät keine englische Stimme, liest die App Englisch nicht mehr vor (vorher sprach die deutsche Stimme z. B. „bird“ falsch aus). Hörübungen werden dann durch Leseübungen ersetzt.', 'Elternbereich → Einstellungen → Allgemein: „Englisch vorlesen“ (Automatisch / Immer / Nie) mit Knopf „Englische Stimme testen“.'] },
  { version: '1.17.0', punkte: ['Alle Aufgaben wurden neu geprüft – so, wie das Kind sie sieht und hört. Verbessert: Klammer-Aufgaben und negative Zahlen werden richtig vorgelesen, Geldbeträge mit zwei Nachkommastellen (1,30 €), echtes Minuszeichen, passendes Fahrzeug zur Geschwindigkeit, eindeutige Tabellenfragen.', 'Lesen: 6 neue, anspruchsvolle Texte mit je 4 Fragen bis Klasse 10 (z. B. Wem kann man glauben? Was ist nur ein Einzelfall? Was bedeutet ein Bild im Text?).'] },
  { version: '1.16.2', punkte: ['Merk-Seite im Heft: Das Ergebnis steht jetzt an der richtigen Stelle (43 + 19 = 62 statt „43 + 19 = ? 62“).', 'Vorlesen: Antwort-Zahlen wie „42“ werden nicht mehr als „zweiundvierzigster“ gelesen.'] },
  { version: '1.16.1', punkte: ['Ins Heft kommen nur noch Aufgaben, die man ohne Bild lösen kann (vorher konnte z. B. „Wie viele Punkte siehst du?“ ohne die Punkte erscheinen).'] },
  { version: '1.16.0', punkte: ['Grundaufgaben (z. B. 7 · 8) zeigen jetzt deutlich „⚡ Blitzrunde“ – nur dort zählt das Tempo, und das Kind weiß es.', 'Wer bei einer Grundaufgabe sehr lange braucht (z. B. abgelenkt oder kurz weg), wird dafür nicht mehr als langsam gewertet – die Antwort zählt einfach nicht fürs Tempo.', 'Alle anderen Aufgaben werden wie bisher nur nach richtig oder falsch bewertet, die Zeit senkt dort nie das Niveau.'] },
  { version: '1.15.0', punkte: ['Übungen passen jetzt besser zum Ergebnis der Expedition: Stoff weit unter dem Niveau des Kindes (z. B. 2 + 1 für eine starke Viertklässlerin) wird nicht mehr abgefragt. Zum Aufwärmen kommen nur noch die schwersten Grundaufgaben.', 'Der Heft-Rückblick („Blättert zusammen im Heft“) kommt erst, wenn wirklich mindestens 3 Einträge im Heft stehen.'] },
  { version: '1.14.0', punkte: ['Elternbereich → Profil: Während der Expedition gibt es jetzt einen vorläufigen Zwischenstand je Bereich – mit ehrlicher Einschätzung, wie sicher er schon ist.'] },
  { version: '1.13.0', punkte: ['Elternbereich → Einstellungen: Während der Expedition kannst du „Heute ein Extra-Stück der Expedition erlauben“ – auch an Ruhetagen. So ist die Expedition schneller geschafft.'] },
  { version: '1.12.0', punkte: ['Zwei Lautsprecher: 🔊 liest normal vor, 🐢 liest langsam vor.'] },
  { version: '1.11.5', punkte: ['Behoben: Die App startete auf manchen Geräten nicht mehr (blieb bei „Die App wird geladen …“ stehen).'] },
  { version: '1.11.2', punkte: ['Startet jetzt auch auf älteren iPads und iPhones (vorher blieb dort „Die App wird geladen …“ stehen). Startet die App trotzdem nicht, erscheint nach 8 Sekunden ein Hinweis.'] },
  { version: '1.11.0', punkte: ['Elternbereich: Die App meldet von selbst, wenn ein Kind neue Inhalte braucht (oberste Stufe fast erreicht oder Fragen schon sehr oft wiederholt). Mit „Bericht kopieren“ kannst du die Meldung weitergeben.'] },
  { version: '1.10.0', punkte: ['Lesen: 6 neue, längere Texte für Klasse 5–9 (Erzählungen sowie Sachtexte über Bienen, Plastik im Meer und Mondphasen, dazu ein Brief an die Bürgermeisterin) mit Fragen vom genauen Lesen bis zum kritischen Bewerten.'] },
  { version: '1.9.1', punkte: ['Wissen und Welt: 61 weitere Fragen (jetzt über 110), darunter Planeten, Kontinente, Stromkreis, Feuer, Wikinger, Gutenberg und Mauerfall.'] },
  { version: '1.9.0', punkte: ['Neu: Wissen und Welt (Körper, Tiere, Pflanzen, Wetter, Erde und Weltall, Deutschland und Bayern, Technik, früher und heute, Gesundheit). Jede Erklärung nennt ihre Quelle.'] },
  { version: '1.8.0', punkte: ['Extra-Jubel: Klappt eine Aufgabenart, die vorher mindestens zweimal schiefging, endlich beim ersten Versuch, gibt es einen großen, hüpfenden Jubel (z. B. „WUHUUU! Das war vorher schwer – und jetzt kannst du es!“).'] },
  { version: '1.7.1', punkte: ['Lob kinderfreundlicher und kürzer (z. B. „Super, das stimmt!“). Nach einem zweiten Versuch wird das Dranbleiben gelobt.'] },
  { version: '1.7.0', punkte: ['Rechtschreibung: Neu sind Diktat-Aufgaben. Das Kind hört ein Wort und schreibt es selbst, die Autokorrektur des Geräts ist dabei aus.', 'Englisch: Neu ist Nachsprechen von Wörtern und Sätzen. Ein Erwachsener tippt danach „Gut gesagt“, „Fast“ oder „Noch üben“. Ohne Erwachsenen zählt die Aufgabe nicht.'] },
  { version: '1.6.1', punkte: ['Bei neuen Aufgabenarten (z. B. Koordinaten, Analogien, Zahlenquadrate, Schlussfolgern) erscheint beim ersten Mal eine kurze Erklärung mit Beispiel. Die Koordinaten-Aufgabe ist einfacher formuliert.'] },
  { version: '1.6.0', punkte: ['Neu: Rechtschreibung (doppelte Mitlaute, ie, ck/tz, Verlängern, Ableiten, Dehnungs-h, ss/ß, das/dass, Großschreibung, Kommas, Fremdwörter).', 'Neu: Englisch mit englischer Stimme: Hören, Wörter, Fragen und Antworten, Sätze verstehen, Grammatik (he/she -s, Mehrzahl, do/does, Vergangenheit, Steigerung).', 'Pro Runde wechseln sich Knobeln, Geometrie, Rechtschreibung und Englisch ab, jeweils mit eigenem Wert im Elternbereich.'] },
  { version: '1.5.1', punkte: ['Abendruhe gilt jetzt bis 6 Uhr morgens (vorher war nach Mitternacht wieder offen).'] },
  { version: '1.5.0', punkte: ['Neu: Geometrie und Daten (Formen und Körper, Würfel, Symmetrie, Drehungen, Winkel, Koordinaten, Maßstab, Tabellen und Diagramme, Zentralwert, Wahrscheinlichkeit). Pro Runde 1–2 Aufgaben, die sich dem Kind anpassen.', 'Im Elternbereich gibt es dafür einen eigenen Wert. Auf Mathe und Lesen wirkt er sich nicht aus.'] },
  { version: '1.4.0', punkte: ['Neu: Logik und Knobeln (Bilderfolgen, „Was passt nicht?“, Analogien, Zahlenquadrate, Rätsel). In jeder Runde kommen 2–3 Knobel-Aufgaben dran, die sich dem Kind anpassen.', 'Im Elternbereich steht Logik und Knobeln als eigener Wert. Am Anfang ist er noch grob, und auf Mathe und Lesen wirkt er sich nicht aus.'] },
  { version: '1.3.1', punkte: ['Lesefragen: Die Lösung zeigt jetzt die passende Stelle im Text.'] },
  { version: '1.3.0', punkte: ['Die Namen und Klassen der Kinder trägst du einmal selbst ein (Elternbereich → Einstellungen → „Namen und Klassen ändern“). Sie bleiben nur auf diesem Gerät. Die Klasse steigt jedes Schuljahr von allein.', 'Zahlenfolgen: Die Erklärung nennt jetzt die Regel. Sachaufgaben mit besser passenden Verben.', 'Erneutes Vorlesen (🔊) hält die Zeit an. „Geht nicht – es fehlt …“ nur noch bei Geschichten. Nach 3 falschen Bilder-Codes kurz warten; Warnung bei gleichem Code.', 'Elternbereich: Zusatzwerte (z. B. Hören neben dem Lesen) sind als grob gekennzeichnet.'] },
  { version: '1.2.0', punkte: ['Neu für die Sternwarte: Mathe-Aufgaben werden automatisch vorgelesen (im Elternbereich abschaltbar). Lesen-Aufgaben liest das Kind weiter selbst.', 'Genauere Messung: schnelle richtige Antworten während des Vorlesens gelten nicht mehr als geraten. Rundenzeit zählt jetzt die ganze Zeit am Bildschirm (ohne Heft).', 'Elternbereich: Tempo wird angezeigt, Klassenangaben „vor Klasse 1“/„über Klasse 9“, Hinweis bei zu vielen schnellen Antworten.'] },
  { version: '1.1.0', punkte: ['Neu: Heft-Bausteine – Heft-Aufgabe, Merk-Seite am Ende, Abruf aus dem Kopf, Wochenrückblick; auf der Insel Schreibaufgaben an Lesetagen.', 'Heft-Zeit zählt nicht zur Bildschirmzeit und nicht ins Tempo. Elternbereich: Papierzeit, Behaltensquote, Einstellung je Kind.'] },
  { version: '1.0.0', punkte: ['Erste Version: Expedition (Einstiegstest), tägliche Übung, Balken-Hilfe, Elternbereich mit Sicherung.'] },
];
export function ungeseheneNews() {
  const gesehen = z().gesehen.news;
  if (!gesehen) return [];
  const idx = NEWS.findIndex(n => n.version === gesehen);
  return idx < 0 ? NEWS : NEWS.slice(0, idx);
}
export function zeigeNews(liste) {
  const s = h('div', { class: 'schleier', role: 'dialog' });
  s.appendChild(h('div', { class: 'dialog' }, h('h2', null, 'Was ist neu?'),
    ...liste.map(n => h('div', null, h('strong', null, 'Version ' + n.version), h('ul', null, n.punkte.map(p => h('li', null, p))))),
    h('div', { class: 'unten' }, knopf('Alles klar', () => { s.remove(); z().gesehen.news = APP_VERSION; sichere(); }))));
  document.body.appendChild(s);
}

// Update-Prüfung wie in der Film-App: version.json ohne Zwischenspeicher holen, bei neuer Version einmal neu laden
export async function pruefeUpdate() {
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (j.bau && j.bau !== BAU && sessionStorage.getItem('update-versucht') !== j.bau) {
      sessionStorage.setItem('update-versucht', j.bau);
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update();
          // warten, bis der neue Offline-Speicher fertig ist – sonst lädt die Seite noch einmal die alte Fassung
          const neu = reg.installing || reg.waiting;
          if (neu) await new Promise((ok) => { const t = setTimeout(ok, 6000); neu.addEventListener('statechange', () => { if (neu.state === 'activated' || neu.state === 'redundant') { clearTimeout(t); ok(); } }); });
        }
      }
      location.replace(location.pathname + '?v=' + encodeURIComponent(j.bau));
    }
  } catch (e) { /* offline: nichts tun */ }
}
