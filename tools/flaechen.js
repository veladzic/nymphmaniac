// Flimmer-Scanner: sucht Flaechen, die genau aufeinander liegen.
//
// Zwei Flaechen auf derselben Ebene kann die Grafikkarte nicht auseinanderhalten. Sie
// sind gleich weit weg, die Tiefenwerte sind bis aufs letzte Bit gleich, und je nach
// Blickwinkel und Entfernung gewinnt mal die eine, mal die andere: Das Bild flimmert.
// Solche Stellen entstehen beim Bauen aus Quadern ganz von selbst - eine Decke genau
// auf der Wandkrone, zwei Wandstuecke, die sich in der Ecke ueberlappen, ein Fenster,
// das buendig in der Wand sitzt.
//
// Vorher habe ich sie gesucht, indem ich auf Screenshots gestarrt habe. Das findet, was
// gerade im Bild ist, und sonst nichts. Dieser Scanner rechnet stattdessen: Er nimmt
// jeden sichtbaren Quader der Szene, bildet seine sechs Flaechen und prueft jedes Paar
// darauf, ob die Flaechen parallel sind, in derselben Ebene liegen und sich auch wirklich
// ueberlappen. Was er meldet, flimmert nicht zwangslaeufig - zwei Raeder auf derselben
// Achse etwa beruehren sich voellig zu Recht -, aber was flimmert, steht in der Liste.
//
// Aufruf im Browser (die Szene muss stehen, also erst ins Revier oder ins Dorf):
//     window.__flTol = 0.004;            // optional: wie nah "dieselbe Ebene" ist
//     <diese Datei als <script> einhaengen>
//     window.__fl                        // Ergebnis
(() => {
  const nm = window.__nm;
  if (!nm || !nm.world || !nm.world.scene) { window.__fl = { fatal: 'keine Szene - erst ein Revier oder das Dorf betreten' }; return; }
  const W = nm.world;
  const EPS = window.__flTol || 0.003;   // so nah gilt als dieselbe Ebene
  const MIN = window.__flMin || 0.04;    // so weit muessen sich zwei Flaechen ueberlappen

  // three.js liegt hier nicht global herum, also leihen wir uns die Konstruktoren von
  // einem Objekt, das es ohnehin gibt. Das ist kein Trick, sondern die einzige Art, in
  // einem eingehaengten Skript an dieselben Klassen zu kommen wie das Spiel.
  const V3 = W.scene.position.constructor;
  const QU = W.scene.quaternion.constructor;

  // --- Alle sichtbaren Quader einsammeln, in Weltkoordinaten ---
  const Q = [];
  W.scene.traverse(o => {
    if (!o.isMesh || !o.geometry || o.geometry.type !== 'BoxGeometry') return;
    for (let p = o; p; p = p.parent) if (!p.visible) return;   // auch ein unsichtbarer Vorfahr zaehlt
    o.updateWorldMatrix(true, false);
    const pos = new V3(), qu = new QU(), sc = new V3();
    o.matrixWorld.decompose(pos, qu, sc);
    const g = o.geometry.parameters;
    const h = [g.width * Math.abs(sc.x) / 2, g.height * Math.abs(sc.y) / 2, g.depth * Math.abs(sc.z) / 2];
    const ax = [new V3(1, 0, 0).applyQuaternion(qu), new V3(0, 1, 0).applyQuaternion(qu), new V3(0, 0, 1).applyQuaternion(qu)];
    // Haelften der achsenparallelen Huelle - damit lassen sich 99 % der Paare vorab ausschliessen
    const r = [0, 1, 2].map(k => Math.abs(ax[0].getComponent(k)) * h[0] + Math.abs(ax[1].getComponent(k)) * h[1] + Math.abs(ax[2].getComponent(k)) * h[2]);
    const mm = Array.isArray(o.material) ? o.material : [o.material];
    // Woran man zwei Materialien unterscheidet: Farbe und Textur. Zwei Flaechen desselben
    // Materials koennen zwar genauso flimmern, aber man sieht es nicht - es wechselt
    // zwischen zwei identischen Bildern. Sichtbar wird es erst, wo sich die Flaechen
    // unterscheiden, und nur das meldet der Scanner als Treffer.
    const kennung = mm.map(m => (m && m.color ? m.color.getHexString() : '?') + (m && m.map ? '+t' + (m.map.id || '') : '')).join('|');
    Q.push({ pos, ax, h, r, mesh: o, kennung,
      was: `${g.width.toFixed(2)}x${g.height.toFixed(2)}x${g.depth.toFixed(2)} @ ${pos.x.toFixed(2)},${pos.y.toFixed(2)},${pos.z.toFixed(2)} #${kennung}` });
  });

  // --- Die sechs Flaechen eines Quaders: Mitte, Normale, die zwei Richtungen in der Ebene ---
  const flaechen = b => {
    const f = [];
    for (let i = 0; i < 3; i++) for (const s of [1, -1]) {
      const n = b.ax[i].clone().multiplyScalar(s);
      const mitte = b.pos.clone().addScaledVector(b.ax[i], s * b.h[i]);
      const j = (i + 1) % 3, k = (i + 2) % 3;
      f.push({ n, mitte, u: b.ax[j], hu: b.h[j], v: b.ax[k], hv: b.h[k], achse: i, vz: s });
    }
    return f;
  };

  // Ueberlappen sich zwei Flaechen derselben Ebene? Getrennte Achsen suchen (SAT in 2D):
  // Sobald es eine Richtung gibt, in der sie nebeneinander liegen, beruehren sie sich nicht.
  const haelfte = (f, r) => Math.abs(f.u.dot(r)) * f.hu + Math.abs(f.v.dot(r)) * f.hv;
  const ueberlapp = (a, b) => {
    const d = b.mitte.clone().sub(a.mitte);
    let min = Infinity;
    for (const r of [a.u, a.v, b.u, b.v]) {
      const u = haelfte(a, r) + haelfte(b, r) - Math.abs(d.dot(r));
      if (u < min) min = u;
      if (u <= MIN) return 0;
    }
    return min;
  };

  const treffer = [], still = [];
  let paare = 0, stoesse = 0;
  for (let i = 0; i < Q.length; i++) {
    const A = Q[i], fa = flaechen(A);
    for (let j = i + 1; j < Q.length; j++) {
      const B = Q[j];
      // Huellen weit auseinander? Dann kann keine Flaeche auf einer anderen liegen.
      if (Math.abs(A.pos.x - B.pos.x) > A.r[0] + B.r[0] + EPS) continue;
      if (Math.abs(A.pos.y - B.pos.y) > A.r[1] + B.r[1] + EPS) continue;
      if (Math.abs(A.pos.z - B.pos.z) > A.r[2] + B.r[2] + EPS) continue;
      paare++;
      const fb = flaechen(B);
      for (const a of fa) for (const b of fb) {
        const nn = a.n.dot(b.n);
        if (Math.abs(nn) < 0.9995) continue;                           // nicht parallel
        const d = b.mitte.clone().sub(a.mitte).dot(a.n);
        if (Math.abs(d) > EPS) continue;                               // nicht dieselbe Ebene
        // Zeigen die Normalen auseinander, stossen die zwei Koerper Ruecken an Ruecken
        // aneinander - eine Wand an der naechsten, der Boden an der Wand. Jede der beiden
        // Flaechen steckt dann im anderen Koerper und ist gar nicht zu sehen; da flimmert
        // nichts. Gefaehrlich ist nur der gleichgerichtete Fall: zwei Oberflaechen, die
        // beide nach aussen schauen und sich dieselbe Ebene teilen.
        if (nn < 0) { stoesse++; continue; }
        const u = ueberlapp(a, b);
        if (u <= MIN) continue;
        const fund = { a: A.was, b: B.was, achse: 'xyz'[a.achse], abstand: +d.toFixed(5), ueberlapp: +u.toFixed(3),
          wo: { x: +a.mitte.x.toFixed(2), y: +a.mitte.y.toFixed(2), z: +a.mitte.z.toFixed(2) } };
        (A.kennung === B.kennung ? still : treffer).push(fund);
        break;                                                          // ein Fund je Paar reicht
      }
    }
  }

  treffer.sort((x, y) => y.ueberlapp - x.ueberlapp);
  // still: dieselbe Flaeche zweimal, aber in demselben Material - es flimmert zwischen
  // zwei gleichen Bildern und faellt darum nicht auf. Gezaehlt, nicht aufgelistet.
  window.__fl = { quader: Q.length, geprueft: paare, stoesse, treffer: treffer.length, still: still.length, liste: treffer.slice(0, 80) };
})();
