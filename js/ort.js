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
  // Der Laden ist das einzige Haus, in das man hineingeht. Er besteht darum nicht aus
  // einem Block, sondern aus vier Waenden mit einer Tuer - und innen steht ein Tresen,
  // hinter dem der Outfitter steht.
  laden: { x: 12, z: -10, w: 11, d: 9, h: 3.5, ry: 0, wand: 0.34, tuerB: 2.0, name: 'Angelladen' },
  // art: 'gasthaus' | 'haus' | 'scheune' - entscheidet ueber Farbe, Hoehe und Dach
  haeuser: [
    { id: 'gasthaus', art: 'gasthaus', name: 'Gasthaus zur Smaragda', x: 25, z: 4, w: 11, d: 9.5, h: 7.0, ry: -0.08, tuer: { x: 20.1, z: 4 } },
    { id: 'haus1', art: 'haus', name: 'Haus', x: 12, z: 11.5, w: 8, d: 7, h: 5.2, ry: 0.06 },
    { id: 'haus2', art: 'haus', name: 'Haus', x: 26, z: -16, w: 7.5, d: 6.5, h: 4.8, ry: -0.35 },
    { id: 'scheune', art: 'scheune', name: 'Scheune', x: 30, z: -5, w: 10, d: 8, h: 5.8, ry: 0.42 },
  ],
  // Das Revierbrett am Platz: hier steht, wo man fischen darf.
  brett: { x: 4.6, z: -1.5, ry: 0.25 },
};

// Der Laden steht auf einem Sockel - drinnen liegen die Dielen einen halben Meter
// ueber der Wiese. Diese zwei Zahlen gelten fuer das Gelaende und fuer die Stufen
// davor, damit der Spieler wirklich auf dem Holz steht und nicht darin.
export const LADEN_BODEN = 0.50;    // Oberkante der Dielen ueber dem Gelaende
export const LADEN_TREPPE = 0.75;   // Tiefe der Stufen vor der Tuer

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

  // Steht hier ein Haus? Gibt den Abstand zur Wand zurueck, negativ innerhalb. Der Laden
  // zaehlt hier nicht mit - der ist hohl und hat seine eigene Regel.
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

  // Der Laden in seinen eigenen Koordinaten: x quer, z laengs, Tuer in der Nordwand.
  function ladenLokal(x, z) {
    const L = ORT.laden, c = Math.cos(-L.ry), si = Math.sin(-L.ry), dx = x - L.x, dz = z - L.z;
    return { lx: dx * c - dz * si, lz: dx * si + dz * c };
  }
  const imLaden = (x, z) => {
    const L = ORT.laden, { lx, lz } = ladenLokal(x, z);
    return Math.abs(lx) < L.w / 2 - L.wand && Math.abs(lz) < L.d / 2 - L.wand;
  };
  // Durch eine Wand geht man nicht, durch die Tuer schon.
  function ladenFrei(x, z) {
    const L = ORT.laden, { lx, lz } = ladenLokal(x, z);
    const hw = L.w / 2, hd = L.d / 2, t = L.wand;
    if (Math.max(Math.abs(lx) - hw, Math.abs(lz) - hd) > 0.02) return true;      // draussen
    if (Math.max(Math.abs(lx) - (hw - t), Math.abs(lz) - (hd - t)) < -0.02) {    // drinnen
      // der Tresen steht quer im Raum und ist keine Durchgangsflaeche
      return !(lz > -hd + 1.5 && lz < -hd + 2.3 && Math.abs(lx) < hw - t - 0.4);
    }
    return lz > hd - t - 0.02 && Math.abs(lx) < L.tuerB / 2;                     // die Tuer
  }
  // Wo der Outfitter steht und wo man vor ihm steht
  const tresen = () => {
    const L = ORT.laden, c = Math.cos(L.ry), si = Math.sin(L.ry), lz = -L.d / 2 + 1.9;
    return { x: L.x + (0) * c + lz * si, z: L.z - (0) * si + lz * c, y: 0 };
  };

  // Das Tal ist eben, und am Rand steigt es an. Mehr braucht ein Dorfboden nicht -
  // auf einer Wiese mit Wellen stuende jedes Haus schief.
  function grund(x, z) {
    const r = Math.hypot(x * 0.78, z * 0.72);
    const rand = smooth(52, 96, r) * 26;
    const wiese = (vnoise(x * 0.09 + 11, z * 0.09) - 0.5) * 0.5;
    return rand + wiese * (1 - belag(x, z)) * (1 - smooth(40, 60, r));
  }

  // Wie weit man hier schon auf dem Ladenboden steht: 1 drinnen, 0 auf der Wiese.
  //
  // Der Laden hat als einziges Haus ein Innen, und sein Dielenboden liegt auf dem
  // Sockel - ein halber Meter. Das Gelaende wusste davon nichts und gab drinnen die
  // Wiesenhoehe zurueck: Man stand bis zu den Knien im Holz und sah dem Haendler
  // von unten zu. Gehoben wird nur drinnen und vor der Tuer; seitlich und hinten
  // ist der Sockel Mauerwerk, und ein Erdwall rings um den Laden waere falscher
  // als das Loch, das er stopfen soll.
  function ladenStufe(x, z) {
    const L = ORT.laden, { lx, lz } = ladenLokal(x, z);
    const hw = L.w / 2, hd = L.d / 2;
    if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) return 1;
    if (lz <= hd) return 0;
    return Math.min(1 - smooth(0, LADEN_TREPPE, lz - hd),
                    1 - smooth(L.tuerB / 2, L.tuerB / 2 + 0.5, Math.abs(lx)));
  }

  // Der Laden liegt auf dem Platz, also ist der Grund unter ihm eben - eine Zahl
  // reicht, und drinnen ist der Boden darum wirklich waagrecht.
  const LADEN_GY = grund(ORT.laden.x, ORT.laden.z);

  // Wichtig: heightAt bleibt das Gelaende. Aus ihm wird die Bodenplatte gebaut, aus ihm
  // kommt die Hoehe des Ladens selbst - haette es den Dielenboden eingerechnet, stuende
  // der Laden einen halben Meter zu hoch und seine Bodenplatte laege genau in den
  // Dielen, Flaeche auf Flaeche. Der Zuschlag gehoert allein unter die Fuesse, und dort
  // holt ihn main.js mit bodenPlus.
  const heightAt = grund;
  const bodenPlus = (x, z) => {
    const k = ladenStufe(x, z);
    return k > 0 ? (LADEN_GY + LADEN_BODEN - grund(x, z)) * k : 0;
  };

  const strasseY = (x, z) => (strNah(x, z) <= ORT.R || belag(x, z) > 0.4 ? heightAt(x, z) : null);

  return {
    ort: true, rv: { id: 'ort', name: 'Das Dorf', season: 1 },
    halfW: 0.01, rocks: [], pools: [], lies: [], falls: [], sideFalls: [],
    cx: () => 0, dcx: () => 0, off: () => 999,
    depthAt: () => 0, speedAt: () => 0, lift: () => 0,
    heightAt, bankH: (x, z) => heightAt(x, z),
    strasse: (x, z) => { const d = strNah(x, z); return d > ORT.R ? null : { k: 1 - smooth(ORT.W, ORT.R, d), y: heightAt(x, z), d, bruecke: false }; },
    strasseY, belag, hausD, strNah, ladenFrei, imLaden, ladenLokal, tresen, ladenStufe, bodenPlus,
    zugang: () => null, zugangD: () => 999,
    PARK: { x: ORT.ein.x, y: 0, z: ORT.ein.z, ru: 4, rz: 4 },
    PFAD: [{ x: 0, z: 0, y: 0 }, { x: 0, z: -1, y: 0 }],
  };
}
