// Flussmodell: Tiefe, Strömung, Gelände, Standplätze – reine Logik, von Welt und Spiel geteilt

export const LANE_X = 3.4;   // Watspur des Anglers
export const Z_MIN = -56;    // am weitesten stromauf
export const Z_MAX = 2;      // unterhalb davon wird nicht mehr gefischt
export const Z_PARK = 24;    // Kiesplatz an der Strasse: hier endet die begehbare Welt
export const Z_BRUECKE = 30; // die Bruecke, von der die Strecke immer schon geredet hat
export const Z_RAND = 62;    // wo das Revier aufhoert und die Fahrt ins Tal beginnt

export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
export function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function makeRiver(rv) {
  const rnd = mulberry32(rv.seed);
  const halfW = rv.width / 2;

  // Maeander: Mittellinie des Flusses als Funktion von z. Alles Weitere rechnet quer zur Mittellinie (u = x - cx(z)).
  const bend = rv.bend || [3.5, 0.05];
  const rawC = z => bend[0] * Math.sin(z * bend[1] + rv.seed * 0.7) + bend[0] * 0.35 * Math.sin(z * bend[1] * 2.3 + rv.seed * 1.9);
  const c0 = rawC(0);
  const cx = z => rawC(z) - c0;                    // am Einstieg (z = 0) liegt die Mitte bei x = 0
  const dcx = z => cx(z + 0.5) - cx(z - 0.5);      // Steigung dx/dz
  const off = (x, z) => x - cx(z);

  const rocks = [];
  for (let i = 0; i < rv.rocks; i++) {
    const u = -halfW + 1 + rnd() * (halfW * 2 - 2);
    const z = -64 + rnd() * 70;
    const r = 0.35 + rnd() * rv.rockSize;
    if (Math.hypot(u - LANE_X, z) < r + 1.5) continue;
    rocks.push({ x: cx(z) + u, z, r });
  }
  const pools = [];
  for (let i = 0; i < rv.pools; i++) {
    const u = -3.5 + rnd() * 4, z = -54 + rnd() * 48;
    pools.push({ x: cx(z) + u, z, r: 2 + rnd() * 1.5, d: rv.poolDepth * (0.7 + rnd() * 0.5) });
  }
  if (rv.bigPool) pools.push({ ...rv.bigPool, x: cx(rv.bigPool.z) + rv.bigPool.x, big: true });

  const chan = z => Math.sin(z * 0.09 + rv.seed) * 1.6 - 1.0 - Math.max(-1.2, Math.min(1.2, dcx(z) * 5));   // Stromrinne drueckt in die Aussenkurve
  const bankF = u => 1 - smooth(0.55, 1.0, Math.abs(u) / halfW);

  function depthAt(xw, z) {
    const x = xw - cx(z);
    const b = bankF(x);
    if (b <= 0) return 0;
    const c = Math.exp(-(((x - chan(z)) / 2.4) ** 2));
    let d = rv.depth * (0.38 + 0.62 * c);
    for (const p of pools) d += p.d * Math.exp(-((xw - p.x) ** 2 + (z - p.z) ** 2) / (p.r * p.r));
    for (const k of rocks) {
      const dx = xw - k.x, dz = z - (k.z + k.r * 1.9);
      d += 0.3 * Math.exp(-(dx * dx + dz * dz) / (k.r * k.r * 2.2));
    }
    d += (vnoise(xw * 0.9, z * 0.9) - 0.5) * 0.14;
    return Math.max(0, d * b);
  }

  function speedAt(xw, z) {
    const x = xw - cx(z);
    const b = bankF(x);
    const c = Math.exp(-(((x - chan(z)) / 2.4) ** 2));
    let v = rv.speed * (0.4 + 0.6 * c) * (0.3 + 0.7 * b);
    for (const p of pools) v *= 1 - 0.5 * Math.exp(-((xw - p.x) ** 2 + (z - p.z) ** 2) / (p.r * p.r));
    for (const k of rocks) {
      const dx = (xw - k.x) / (k.r * 1.1), dz = (z - (k.z + k.r * 2)) / (k.r * 2.3);
      v *= 1 - 0.78 * Math.exp(-(dx * dx + dz * dz));
    }
    return Math.max(0.06, v);
  }

  // Wasserfaelle: oberhalb der befischbaren Strecke kommt der Fluss ueber zwei Stufen herab. Stromauf davon liegen Bett, Ufer und
  // Wasserspiegel um die Fallhoehe hoeher; die Strecke selbst (z >= Z_MIN) bleibt eben, damit Drift und Drill unveraendert rechnen.
  const fallH = rv.fall !== undefined ? rv.fall : rv.cliff ? 3.4 : Math.min(2.2, Math.max(0.9, 0.6 + rv.speed * 1.1));
  const falls = [{ z: Z_MIN - 12, h: fallH }, { z: Z_MIN - 27, h: fallH * 0.65 }];
  // x: die Kante laeuft nicht schnurgerade quer, sondern springt je nach Stelle bis 0,7 m vor und zurueck
  const lift = (z, sh = 0, x) => { if (x !== undefined) z += (vnoise(x * 0.55, 7.3) - 0.5) * 1.4; let a = 0; for (const f of falls) a += f.h * (1 - smooth(f.z + sh - 0.7, f.z + sh + 0.7, z)); return a; };
  // Seitliche Faelle ueber die Uferwand, nur wo das Ufer hoch genug ist. Eigener Zufall, damit Steine und Standplaetze unveraendert bleiben.
  const sideFalls = [];
  if (rv.bankMax >= 4) {
    const r2 = mulberry32(rv.seed * 13 + 5), z1 = -20 - r2() * 26;
    sideFalls.push({ z: z1, side: -1, w: 0.7 + r2() * 0.5 });                       // gegenueber der Watspur, also immer im Blick
    if (rv.bankMax >= 7) sideFalls.push({ z: z1 < -33 ? z1 + 15 + r2() * 6 : z1 - 15 - r2() * 6, side: r2() < 0.6 ? 1 : -1, w: 0.5 + r2() * 0.4 });
  }

  // ---------------------------------------------------------------------------
  // Der Zugang: wie man ans Wasser kommt.
  //
  // Unterhalb der befischbaren Strecke oeffnet sich das Tal - die Uferwand faellt ueber
  // sechzehn Meter auf Wiesenhoehe ab. Das ist keine Bequemlichkeit, sondern noetig:
  // Eine Klamm mit 22 m Wand haette sonst keinen Platz, auf dem ein Auto steht, und das
  // Spiel haette zwei Arten von Revier - solche mit Zugang und solche ohne. Gefischt
  // wird dort unten nicht, also darf das Gelaende nachgeben.
  const ZU_A = Z_MAX + 2, ZU_B = Z_MAX + 15;
  const zuK = z => smooth(ZU_A, ZU_B, z);
  const bmax = z => { const o = zuK(z); return rv.bankMax * (1 - o) + Math.min(rv.bankMax, 2.6) * o; };
  const bslp = z => { const o = zuK(z); return rv.bankSlope * (1 - o) + Math.min(rv.bankSlope, 0.22) * o; };

  // Die nackte Boeschung. 'roh' laesst das Rauschen weg - daran haengen Kiesplatz und
  // Pfad, die eben sein sollen und nicht gewellt.
  function bankH(x, z, roh) {
    const o = Math.abs(x - cx(z)) - halfW, bm = bmax(z), bs = bslp(z);
    let h = bm * (1 - Math.exp(-o * bs / bm));
    if (!roh) h += (vnoise(x * 0.25 + 9, z * 0.25) - 0.3) * Math.min(o * 0.5, rv.cliff ? 4 : 1.6);
    return Math.max(0.02, h);
  }

  // Platz und Pfad liegen im Gelaende selbst, nicht als Modell darueber: heightAt traegt
  // sie, und damit tragen Bild, Bewuchs, Kollision und Kamera sie zugleich. Es gibt keine
  // zweite Wahrheit, die auseinanderlaufen koennte.
  const parkU = halfW + 7.5;
  const PARK = { z: Z_PARK - 5, ru: 4.8, rz: 3.8, x: 0, y: 0 };
  PARK.x = cx(PARK.z) + parkU;
  PARK.y = bankH(PARK.x, PARK.z, true);
  // Der Pfad laeuft nicht schnurgerade vom Platz ans Wasser: Er zieht vom Platz schraeg
  // den Hang hinunter und haelt sich dann dicht an die Uferkante. Das ist nicht nur
  // huebscher, es ist noetig - in der Klamm ist die Kante die einzige Linie, an der man
  // ueberhaupt gehen kann, und ein Steig laeuft dort in Wirklichkeit genauso.
  const PFAD = [[parkU - 0.8, PARK.z - PARK.rz + 0.6], [parkU * 0.72, 12.0], [halfW + 2.4, 8.5], [halfW + 1.0, 5.2], [halfW + 0.45, 2.6]]
    .map(([u, z]) => { const x = cx(z) + u; return { x, z, y: 0 }; });
  // Die Hoehe des Pfades ist eine gerade Rampe vom Platz hinunter zur Wasserkante, nach
  // Weglaenge verteilt. Ein Weg steigt nicht zwischendurch wieder an; wo der Hang das
  // anders will, ist der Weg eben hineingeschnitten - so liegt er in Wirklichkeit auch.
  {
    const seg = [0]; let L = 0;
    for (let i = 1; i < PFAD.length; i++) { L += Math.hypot(PFAD[i].x - PFAD[i - 1].x, PFAD[i].z - PFAD[i - 1].z); seg.push(L); }
    const yB = bankH(PFAD[PFAD.length - 1].x, PFAD[PFAD.length - 1].z, true);
    for (let i = 0; i < PFAD.length; i++) PFAD[i].y = PARK.y + (yB - PARK.y) * (seg[i] / L);
  }
  // Breit genug, dass man ihn gehen kann, ohne staendig nachzulenken: Der Fluss maeandert,
  // also maeandert der Pfad mit, und wer stur geradeaus laeuft, waere sonst nach drei
  // Schritten im Zaun. Die feste Spur ist schmal, der ausgetretene Rand macht die Breite.
  const PFAD_W = 1.25, PFAD_R = 3.0;

  function pfadNah(x, z) {   // Abstand zum Streckenzug und die Pfadhoehe an der naechsten Stelle
    let bd = 1e9, by = 0;
    for (let i = 0; i < PFAD.length - 1; i++) {
      const a = PFAD[i], b = PFAD[i + 1], dx = b.x - a.x, dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
      const d = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
      if (d < bd) { bd = d; by = a.y + (b.y - a.y) * t; }
    }
    return { d: bd, y: by };
  }

  // Wie sehr eine Stelle zum Zugang gehoert: 1 auf dem Kies und in der ausgetretenen Spur,
  // 0 auf der unberuehrten Wiese. Daran haengt alles Weitere - die Hoehe, Kies statt Gras,
  // wo kein Baum steht, und wie weit der Angler vom Wasser weg darf.
  // 'frei' weitet Platz und Spur fuer den, der Abstand braucht: Ein Baum darf nicht am
  // Wegrand stehen, auch wenn Gras es darf. Seine Krone legt sich sonst ueber den Pfad,
  // die Kamera steckt beim Hinuntergehen dauernd im Laub und blendet auf die Sicht des
  // Anglers um - der Weg waere dann ein Tunnel.
  function zugang(x, z, frei = 0) {
    if (z < -2) return null;
    const pk = 1 - smooth(0.80, 1.0, Math.hypot((x - PARK.x) / (PARK.ru + frei), (z - PARK.z) / (PARK.rz + frei)));
    const p = pfadNah(x, z), wg = 1 - smooth(PFAD_W + frei, PFAD_R + frei, p.d);
    if (pk <= 0 && wg <= 0) return null;
    return pk >= wg ? { k: pk, y: PARK.y, park: true } : { k: wg, y: p.y, park: false };
  }

  // ---------------------------------------------------------------------------
  // Die Strasse. Sie beginnt am Kiesplatz, laeuft am Ufer hinunter, geht bei Z_BRUECKE
  // ueber die Bruecke auf die andere Seite und verlaesst das Revier bei Z_RAND.
  //
  // Auf dem Land liegt sie wie der Pfad im Gelaende selbst. Ueber dem Fluss nicht: Dort
  // wuerde aus der Fahrbahn ein Damm quer durch das Wasser. Die Bruecke ist ein eigenes
  // Netz, und das Auto erfaehrt ihre Hoehe aus strasseY - das Gelaende darunter bleibt
  // Flussbett.
  const bruecke = { z: Z_BRUECKE, halb: 1.75 };
  bruecke.y = bankH(cx(Z_BRUECKE) + halfW + 3.5, Z_BRUECKE, true) + 1.2;

  // Die Bruecke wird quer ueberfahren, nicht schraeg: Die drei mittleren Knoten liegen
  // alle auf ihrer Hoehe und auf ihrer z-Linie. Schraeg waere der Wagen nach drei Metern
  // neben dem Deck - es ist vier Meter breit, die Fahrbahn zwei.
  const STR = [[parkU, PARK.z + 1.0], [halfW + 5.0, Z_BRUECKE], [0, Z_BRUECKE], [-(halfW + 5.0), Z_BRUECKE], [-(halfW + 9.0), 40], [-(halfW + 9.0), Z_RAND]]
    .map(([u, z]) => { const x = cx(z) + u; return { x, z, y: 0, u }; });
  for (let i = 0; i < STR.length; i++) STR[i].y = (i >= 1 && i <= 3) ? bruecke.y : bankH(STR[i].x, STR[i].z, true);
  const STR_W = 2.3, STR_R = 4.4;   // feste Fahrbahn, dann der ausgefahrene Rand

  function strNah(x, z) {
    let bd = 1e9, by = 0;
    for (let i = 0; i < STR.length - 1; i++) {
      const a = STR[i], b = STR[i + 1], dx = b.x - a.x, dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
      const d = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
      if (d < bd) { bd = d; by = a.y + (b.y - a.y) * t; }
    }
    return { d: bd, y: by };
  }

  // Wie sehr eine Stelle zur Strasse gehoert, und wie hoch sie dort liegt.
  function strasse(x, z) {
    if (z < Z_MAX + 2) return null;
    const p = strNah(x, z);
    if (p.d > STR_R) return null;
    return { k: 1 - smooth(STR_W, STR_R, p.d), y: p.y, d: p.d, bruecke: Math.abs(x - cx(z)) < halfW + 1.4 };
  }

  // Die Hoehe, auf der ein Fahrzeug dort liegt. Ueber dem Fluss ist es das Deck und nur
  // das Deck - dort gibt es keinen Boden, mit dem sich etwas mitteln liesse.
  // Ausserhalb der Strasse gibt es keine Hoehe: dort faehrt niemand.
  function strasseY(x, z) {
    const st = strasse(x, z);
    if (!st) return null;
    if (st.bruecke) return st.y;
    return heightAt(x, z) * (1 - st.k) + st.y * st.k;
  }

  // Wie weit eine Stelle vom Zugang weg ist: zur Pfadmitte, oder zum Rand des Platzes.
  // Daran entscheidet die Welt, welcher Baum noch stehen darf - nicht an einem festen
  // Abstand, sondern an seiner eigenen Krone. Eine grosse Fichte hat fuenf Meter Schirm
  // und muss weit weg; ein Busch darf an den Weg.
  function zugangD(x, z) {
    const q = Math.hypot((x - PARK.x) / PARK.ru, (z - PARK.z) / PARK.rz);
    return Math.min(pfadNah(x, z).d, Math.max(0, (q - 1) * Math.min(PARK.ru, PARK.rz)));
  }

  function heightAt(x, z) {
    const ax = Math.abs(x - cx(z)), lf = z < Z_MIN - 8 ? lift(z, -0.6, x) : 0;   // die Felsstufe liegt knapp hinter dem fallenden Wasser
    if (ax < halfW) return lf - depthAt(x, z);
    let h = bankH(x, z, false);
    const zu = zugang(x, z);
    if (zu) h += (zu.y - h) * zu.k;   // Platz und Pfad ziehen den Hang auf ihre eigene Hoehe
    if (z > Z_MAX + 2) {              // und die Strasse auch - aber nur an Land
      const p = strNah(x, z);
      if (p.d <= STR_R) { const k = 1 - smooth(STR_W, STR_R, p.d); h += (p.y - h) * k * 0.9; }
    }
    return lf + Math.max(0.02, h);
  }

  const lies = [];
  const valid = (x, z) => depthAt(x, z) > 0.38 && Math.hypot(x - LANE_X, z) > 3.2 && Math.abs(off(x, z)) < halfW - 0.6 && z > Z_MIN - 4 && z < Z_MAX - 2.5;
  const far = (x, z) => lies.every(l => (l.x - x) ** 2 + (l.z - z) ** 2 > 2.2);
  for (const p of pools) {
    if (p.big) { lies.push({ x: p.x, z: p.z, type: 'Gumpen', big: true }); continue; }
    // Gumpen: Einlauf und Auslauf – frei anwerfbar, kein Stein im Weg
    const x = p.x + 0.4, z = p.z - p.r * 0.2;
    if (valid(x, z) && far(x, z)) lies.push({ x, z, type: 'Gumpen' });
    const x2 = p.x - 0.5, z2 = p.z + p.r * 0.55;
    if (valid(x2, z2) && far(x2, z2)) lies.push({ x: x2, z: z2, type: 'Gumpen' });
  }
  // Steine: nicht immer die Tasche dahinter – auch das Kissen davor und die Strömungskante daneben
  for (const k of rocks) {
    const side = rnd() < 0.5 ? -1 : 1;
    const opts = [
      { x: k.x, z: k.z + k.r * 2.1 + 0.3, type: 'Tasche' },
      { x: k.x + side * 0.15, z: k.z - k.r - 0.75, type: 'Kissen' },
      { x: k.x + side * (k.r + 0.7), z: k.z + k.r * 0.5, type: 'Kante' },
    ];
    const r = rnd(), first = r < 0.3 ? 0 : r < 0.62 ? 1 : 2;
    for (let i = 0; i < 3; i++) {
      const o = opts[(first + i) % 3];
      if (valid(o.x, o.z) && far(o.x, o.z) && rocks.every(q => q === k || Math.hypot(o.x - q.x, o.z - q.z) > q.r + 0.45)) { lies.push({ ...o, rock: true }); break; }
    }
  }
  for (let z = Z_MIN; z < Z_MAX - 4; z += 6) {
    const zz = z + rnd() * 3, x = cx(zz) + chan(zz) + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.9);
    if (valid(x, zz) && far(x, zz)) lies.push({ x, z: zz, type: 'Rinne' });
  }

  return { rv, rocks, pools, lies, halfW, chan, cx, dcx, off, depthAt, speedAt, heightAt, falls, lift, sideFalls, zugang, zugangD, bankH, PARK, PFAD, strasse, strasseY, STR, bruecke };
}
