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

  // Haeuser, in die man hineingeht. Sie sind nicht ein Block mit aufgemalter Tuer,
  // sondern vier Waende mit einer Oeffnung, einem Boden und einer Decke.
  //
  // Die Tuer sitzt bei jedem in der oertlichen +z-Wand. Das ist keine Einschraenkung,
  // sondern der Grund, warum es nur einen Bauplan gibt: Wohin die Tuer in der Welt
  // zeigt, entscheidet allein ry. Beim Gasthaus dreht ry den Bau um eine Vierteldrehung,
  // und schon schaut die Tuer nach Westen, zum Platz hin. Mit einer Angabe "Tuerseite"
  // und einer Fallunterscheidung in jeder Formel waeren es zwei Bauplaene gewesen, die
  // sich nur zufaellig aehnlich sehen.
  //
  // h ist die lichte Hoehe im Raum, hoch die Hoehe der Aussenwand: Das Gasthaus hat zwei
  // Stockwerke, betreten kann man nur das untere.
  innen: [
    { id: 'laden', name: 'Angelladen', x: 12, z: -10, w: 11, d: 9, h: 3.5, ry: 0,
      wand: 0.34, tuerB: 2.0, reihen: 1, tresenU: 1.9, ladenFarbe: 0x3d5566 },
    { id: 'gasthaus', name: 'Gasthaus zur Smaragda', x: 25, z: 5, w: 10, d: 11, h: 3.6, hoch: 6.6,
      ry: -Math.PI / 2, wand: 0.34, tuerB: 2.0, reihen: 2, tresenU: 2.4, ladenFarbe: 0x6b4a2c,
      // Die Einrichtung steht in oertlichen Koordinaten, und sie steht hier, weil der
      // Bau und die Kollision dieselbe Liste lesen muessen. Zwei Listen waeren zwei
      // Wahrheiten, die eine Weile uebereinstimmen und dann nicht mehr - und dann geht
      // man durch den Tisch, den man sieht.
      moebel: [
        { ux: 2.7, uz: 2.9, bw: 1.7, bd: 2.2, art: 'tisch' },
        { ux: -2.7, uz: 2.9, bw: 1.7, bd: 2.2, art: 'tisch' },
        { ux: 2.7, uz: 0.3, bw: 1.7, bd: 2.2, art: 'tisch' },
        { ux: -2.7, uz: 0.3, bw: 1.7, bd: 2.2, art: 'tisch' },
        { ux: -4.21, uz: -0.5, bw: 0.9, bd: 2.0, art: 'kamin' },
      ],
      // Wer an den Tischen sitzt. Oertliche Koordinaten wie die Moebel, ry oertlich
      // gegen +z gerechnet - eine Bank liegt 0,85 m neben der Tischmitte, und wer
      // darauf sitzt, schaut zum Tisch.
      gaeste: [
        { ux: 2.2, uz: 3.75, ry: Math.PI, hemd: 0x8a4a3a },
        { ux: 3.2, uz: 2.05, ry: 0, hemd: 0x3f5a4a },
        { ux: -2.7, uz: 1.15, ry: Math.PI, hemd: 0x6a6a7c },
      ] },
  ],

  // Haeuser ohne Innen: Kulisse, begehbar nur aussen herum.
  // art: 'haus' | 'scheune' - entscheidet ueber Farbe, Hoehe und Dach
  haeuser: [
    // wand und laden: Putzfarbe und Farbe der Fensterlaeden. Drei Haeuser im selben
    // Grauweiss sahen aus wie dreimal dasselbe Haus - und genau das waren sie auch.
    { id: 'haus1', art: 'haus', name: 'Haus', x: 12, z: 11.5, w: 8, d: 7, h: 5.2, ry: 0.06, wand: 0xdfc9a2, ladenFarbe: 0x3f5a46, holzstoss: true },
    { id: 'haus2', art: 'haus', name: 'Haus', x: 27, z: -18, w: 7.5, d: 6.5, h: 4.8, ry: -0.35, wand: 0xccd3cf, ladenFarbe: 0x8a3f33 },
    { id: 'scheune', art: 'scheune', name: 'Scheune', x: 31, z: -6, w: 10, d: 8, h: 5.8, ry: 0.42 },
  ],
  // Das Revierbrett am Platz: hier steht, wo man fischen darf.
  brett: { x: 4.6, z: -1.5, ry: 0.25 },
};

// Die begehbaren Haeuser stehen auf einem Sockel - drinnen liegen die Dielen einen
// halben Meter ueber der Wiese. Diese zwei Zahlen gelten fuer das Gelaende und fuer die
// Stufen davor, damit der Spieler wirklich auf dem Holz steht und nicht darin.
// ---------- Wer sich im Dorf bewegt ----------
// Bisher hatte das Tal zwei Menschen, und beide standen hinter einem Tresen. Ein Dorf,
// in dem sich auf der Strasse nichts ruehrt, ist eine Kulisse mit Tueren.
//
// Die Wege laufen im Kreis: Der letzte Punkt ist der erste. Ein Weg, der endet, zwingt
// die Figur zum Umdrehen - und eine Figur, die auf der Stelle kehrtmacht, sieht aus wie
// ein Fehler, nicht wie ein Spaziergang.
export const LEUTE = [
  { id: 'platz', hemd: 0x6d7f4a, tempo: 1.05,
    weg: [[5.5, 8], [14, 6], [18.6, 7.2], [18, -2], [12, -4.2], [5.8, -6], [4.4, 1], [5.5, 8]] },
  { id: 'strasse', hemd: 0x7a5a7a, tempo: 1.3,
    weg: [[0.4, 26], [-0.8, 12], [-3.2, -6], [-4.6, -24], [-3.2, -6], [-0.8, 12], [0.4, 26]] },
  // Einer steht und liest, was am Brett haengt.
  { id: 'brett', hemd: 0x4a6478, x: 6.4, z: -2.6, ry: -1.02 },
];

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

  // Steht hier ein Haus? Gibt den Abstand zur Wand zurueck, negativ innerhalb. Die
  // begehbaren Haeuser zaehlen hier nicht mit - die sind hohl und haben ihre eigene Regel.
  function hausD(x, z) {
    let bd = 1e9;
    for (const h of ORT.haeuser) {
      const c = Math.cos(h.ry), s = Math.sin(h.ry);
      const dx = x - h.x, dz = z - h.z;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const d = Math.max(Math.abs(lx) - h.w / 2, Math.abs(lz) - h.d / 2);
      if (d < bd) bd = d;
    }
    return bd;
  }

  // Ein begehbares Haus in seinen eigenen Koordinaten: x quer, z laengs, Tuer bei +z.
  // Dies muss genau die Umkehrung davon sein, wie world.js zeichnet: Dort setzt ein
  // Quader rotation.y = ry, also x = ux*cos + uz*sin, z = -ux*sin + uz*cos. Die Umkehrung
  // dreht mit demselben Winkel zurueck, nicht mit dem negativen - das stand hier falsch.
  // Beim Laden fiel es nicht auf, weil er ry = 0 hat und beide Formeln dasselbe liefern;
  // beim Gasthaus, das um eine Vierteldrehung steht, lag danach der Tresen quer durch den
  // Raum an einer Stelle, wo gar keiner ist, und man blieb mitten im Gastraum haengen.
  function lokal(L, x, z) {
    const c = Math.cos(L.ry), si = Math.sin(L.ry), dx = x - L.x, dz = z - L.z;
    return { lx: dx * c - dz * si, lz: dx * si + dz * c };
  }
  // In welchem Haus steht man? Gibt das Haus zurueck, sonst null.
  function imInnen(x, z) {
    for (const L of ORT.innen) {
      const { lx, lz } = lokal(L, x, z);
      if (Math.abs(lx) < L.w / 2 - L.wand && Math.abs(lz) < L.d / 2 - L.wand) return L;
    }
    return null;
  }
  // Durch eine Wand geht man nicht, durch die Tuer schon - und ueber den Tresen auch nicht.
  function innenFrei(x, z) {
    for (const L of ORT.innen) {
      const { lx, lz } = lokal(L, x, z);
      const hw = L.w / 2, hd = L.d / 2, t = L.wand;
      if (Math.max(Math.abs(lx) - hw, Math.abs(lz) - hd) > 0.02) continue;          // an diesem Haus vorbei
      if (Math.max(Math.abs(lx) - (hw - t), Math.abs(lz) - (hd - t)) < -0.02) {     // drinnen
        if (lz > -hd + L.tresenU - 0.4 && lz < -hd + L.tresenU + 0.4 && Math.abs(lx) < hw - t - 0.4) return false;
        for (const m of L.moebel || [])
          if (Math.abs(lx - m.ux) < m.bw / 2 + 0.28 && Math.abs(lz - m.uz) < m.bd / 2 + 0.28) return false;
        return true;
      }
      return lz > hd - t - 0.02 && Math.abs(lx) < L.tuerB / 2;                      // die Tuer
    }
    return true;
  }
  // Wo der Wirt steht und wo man vor ihm steht
  const tresenVon = L => {
    const c = Math.cos(L.ry), si = Math.sin(L.ry), lz = -L.d / 2 + L.tresenU;
    return { x: L.x + lz * si, z: L.z + lz * c, y: 0 };
  };

  // Das Tal ist eben, und am Rand steigt es an. Mehr braucht ein Dorfboden nicht -
  // auf einer Wiese mit Wellen stuende jedes Haus schief.
  function grund(x, z) {
    const r = Math.hypot(x * 0.78, z * 0.72);
    const rand = smooth(52, 96, r) * 26;
    const wiese = (vnoise(x * 0.09 + 11, z * 0.09) - 0.5) * 0.5;
    return rand + wiese * (1 - belag(x, z)) * (1 - smooth(40, 60, r));
  }

  // Wie weit man hier schon auf einem Dielenboden steht: 1 drinnen, 0 auf der Wiese.
  //
  // Die begehbaren Haeuser stehen auf einem Sockel, ihr Boden liegt einen halben Meter
  // hoeher. Das Gelaende wusste davon nichts und gab drinnen die Wiesenhoehe zurueck:
  // Man stand bis zu den Knien im Holz und sah dem Haendler von unten zu. Gehoben wird
  // nur drinnen und vor der Tuer; seitlich und hinten ist der Sockel Mauerwerk, und ein
  // Erdwall rings um das Haus waere falscher als das Loch, das er stopfen soll.
  function stufe(L, x, z) {
    const { lx, lz } = lokal(L, x, z);
    const hw = L.w / 2, hd = L.d / 2;
    if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) return 1;
    if (lz <= hd) return 0;
    return Math.min(1 - smooth(0, LADEN_TREPPE, lz - hd),
                    1 - smooth(L.tuerB / 2, L.tuerB / 2 + 0.5, Math.abs(lx)));
  }

  // Die Haeuser stehen auf dem Platz, also ist der Grund unter ihnen eben - eine Zahl je
  // Haus reicht, und drinnen ist der Boden darum wirklich waagrecht.
  const GY = new Map(ORT.innen.map(L => [L.id, grund(L.x, L.z)]));

  // Wichtig: heightAt bleibt das Gelaende. Aus ihm wird die Bodenplatte gebaut, aus ihm
  // kommt die Hoehe der Haeuser selbst - haette es den Dielenboden eingerechnet, stuende
  // jedes begehbare Haus einen halben Meter zu hoch und seine Bodenplatte laege genau in
  // den Dielen, Flaeche auf Flaeche. Der Zuschlag gehoert allein unter die Fuesse, und
  // dort holt ihn main.js mit bodenPlus.
  const heightAt = grund;
  const bodenPlus = (x, z) => {
    let best = 0;
    for (const L of ORT.innen) {
      const k = stufe(L, x, z);
      if (k > 0) best = Math.max(best, (GY.get(L.id) + LADEN_BODEN - grund(x, z)) * k);
    }
    return best;
  };

  const strasseY = (x, z) => (strNah(x, z) <= ORT.R || belag(x, z) > 0.4 ? heightAt(x, z) : null);

  return {
    ort: true, rv: { id: 'ort', name: 'Das Dorf', season: 1 },
    halfW: 0.01, rocks: [], pools: [], lies: [], falls: [], sideFalls: [],
    cx: () => 0, dcx: () => 0, off: () => 999,
    depthAt: () => 0, speedAt: () => 0, lift: () => 0,
    heightAt, bankH: (x, z) => heightAt(x, z), bodenPlus,
    strasse: (x, z) => { const d = strNah(x, z); return d > ORT.R ? null : { k: 1 - smooth(ORT.W, ORT.R, d), y: heightAt(x, z), d, bruecke: false }; },
    strasseY, belag, hausD, strNah, innenFrei, imInnen, lokal, tresenVon, stufe,
    hausGrund: id => GY.get(id),
    zugang: () => null, zugangD: () => 999,
    PARK: { x: ORT.ein.x, y: 0, z: ORT.ein.z, ru: 4, rz: 4 },
    PFAD: [{ x: 0, z: 0, y: 0 }, { x: 0, z: -1, y: 0 }],
  };
}
