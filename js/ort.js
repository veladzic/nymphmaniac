// Der Ort: das Dorf am Talausgang, in das die Strasse aus jedem Revier fuehrt.
//
// Er ist kein zwanzigstes Revier. Es gibt kein Wasser, keine Fische, keinen Besatz -
// aber er muss sich fuer den Rest des Spiels wie eines anhalten koennen, sonst muesste
// an hundert Stellen "falls kein Fluss da ist" stehen. makeOrt liefert darum ein Modell
// mit derselben Form wie makeRiver: heightAt, depthAt, off, cx, halfW. Das Wasser ist
// null tief und unendlich weit weg, und schon stimmt alles Uebrige von selbst.

import { vnoise } from './river.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Die Durchgangsstrasse laeuft von Norden (grosses z, von den Revieren her) nach Sueden
// aus dem Bild. Der Platz liegt oestlich davon, und daran die Haeuser.
export const ORT = {
  STR: [[0, 54], [0, 18], [-1.5, 4], [-5, -14], [-5, -54]],
  W: 3.0, R: 5.2,                       // Fahrbahn und ausgefahrener Rand
  platz: { x0: 3.5, x1: 31, z0: -15, z1: 15 },
  ein: { x: 0, z: 46, yaw: Math.PI },   // hier kommt man an, Blick nach Sueden
  aus: -46,                             // wer so weit kommt, faehrt weiter
  // art: 'laden' | 'gasthaus' | 'haus' | 'scheune' - entscheidet ueber Farbe und Dach
  haeuser: [
    { id: 'laden', art: 'laden', name: 'Angelladen', x: 11.5, z: -9.5, w: 9.5, d: 7.5, h: 4.0, ry: 0, tuer: { x: 11.5, z: -5.4 } },
    { id: 'gasthaus', art: 'gasthaus', name: 'Gasthaus zur Smaragda', x: 24, z: 3, w: 11, d: 9.5, h: 7.0, ry: -0.08, tuer: { x: 19.1, z: 3 } },
    { id: 'haus1', art: 'haus', name: 'Haus', x: 11, z: 10.5, w: 8, d: 7, h: 5.2, ry: 0.06 },
    { id: 'scheune', art: 'scheune', name: 'Scheune', x: 27.5, z: -12.5, w: 10, d: 8, h: 5.8, ry: 0.5 },
  ],
  // Das Revierbrett am Platz: hier steht, wo man fischen darf.
  brett: { x: 4.6, z: -1.5, ry: 0.25 },
};

export function makeOrt() {
  const P = ORT.platz;

  // Abstand zur Strassenmitte
  function strNah(x, z) {
    let bd = 1e9;
    for (let i = 0; i < ORT.STR.length - 1; i++) {
      const a = ORT.STR[i], b = ORT.STR[i + 1], dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
      const d = Math.hypot(x - (a[0] + dx * t), z - (a[1] + dz * t));
      if (d < bd) bd = d;
    }
    return bd;
  }

  // Wie sehr eine Stelle befestigt ist: 1 auf Fahrbahn und Platz, 0 auf der Wiese.
  function belag(x, z) {
    const s = 1 - smooth(ORT.W, ORT.R, strNah(x, z));
    const pl = 1 - smooth(0.0, 2.4, Math.max(Math.max(P.x0 - x, x - P.x1), Math.max(P.z0 - z, z - P.z1)));
    return Math.max(s, pl);
  }

  // Steht hier ein Haus? Gibt den Abstand zur Wand zurueck, negativ innerhalb.
  function hausD(x, z) {
    let bd = 1e9;
    for (const h of ORT.haeuser) {
      const c = Math.cos(-h.ry), s = Math.sin(-h.ry);
      const dx = x - h.x, dz = z - h.z;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const d = Math.max(Math.abs(lx) - h.w / 2, Math.abs(lz) - h.d / 2);
      if (d < bd) bd = d;
    }
    return bd;
  }

  // Das Tal ist eben, und am Rand steigt es an. Mehr braucht ein Dorfboden nicht -
  // auf einer Wiese mit Wellen stuende jedes Haus schief.
  function heightAt(x, z) {
    const r = Math.hypot(x * 0.78, z * 0.72);
    const rand = smooth(52, 96, r) * 26;
    const wiese = (vnoise(x * 0.09 + 11, z * 0.09) - 0.5) * 0.5;
    return rand + wiese * (1 - belag(x, z)) * (1 - smooth(40, 60, r));
  }

  const strasseY = (x, z) => (strNah(x, z) <= ORT.R || belag(x, z) > 0.4 ? heightAt(x, z) : null);

  return {
    ort: true, rv: { id: 'ort', name: 'Das Dorf', season: 1 },
    halfW: 0.01, rocks: [], pools: [], lies: [], falls: [], sideFalls: [],
    cx: () => 0, dcx: () => 0, off: () => 999,
    depthAt: () => 0, speedAt: () => 0, lift: () => 0,
    heightAt, bankH: (x, z) => heightAt(x, z),
    strasse: (x, z) => { const d = strNah(x, z); return d > ORT.R ? null : { k: 1 - smooth(ORT.W, ORT.R, d), y: heightAt(x, z), d, bruecke: false }; },
    strasseY, belag, hausD, strNah,
    zugang: () => null, zugangD: () => 999,
    PARK: { x: ORT.ein.x, y: 0, z: ORT.ein.z, ru: 4, rz: 4 },
    PFAD: [{ x: 0, z: 0, y: 0 }, { x: 0, z: -1, y: 0 }],
  };
}
