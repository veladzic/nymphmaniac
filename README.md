# Nymphmaniac – Das Erbe der Smaragda

Ein 3D-Fliegenfischer-Spiel für den Browser mit Schwerpunkt Euro-Nymphing. Gedacht fürs Handy im Hochformat, läuft aber auch am Desktop.

Opa Emil hinterlässt dir seine Nymphenrute, eine Fliegendose und ein Tagebuch mit fünf Strecken der Smaragda. Am Ende wartet ein Fisch, den er nie landen konnte.

Vier Staffeln mit 19 Revieren und 57 Aufgaben: Opas Tagebuch (Wiese bis Smaragdgumpen, dazu Mühlbach und Kiesbank), Lenis Karte (Quellbach, Wasserfallgumpen, Moorbach, Seeauslauf), Herbst im Unterlauf (Auwald, Altarm, Steinbrücke, altes Wehr) und der Winterkönig (Winterzug, Eisrinne, Nebelstrecke, Mündung mit Huchen). Der Fluss mäandriert in jedem Revier anders.

## Spielen

Es gibt keinen Build-Schritt. Lokal reicht ein statischer Server im Projektordner:

```bash
python -m http.server 8123
```

Dann `http://localhost:8123` öffnen.

## Steuerung

| | Handy | PC |
|---|---|---|
| Waten | Stick unten links | W/A/S/D |
| Umschauen | am Himmel oder Ufer ziehen | Rechtsklick ziehen oder Q/E |
| Werfen | Finger aufs Wasser (Richtung), nach oben ziehen (Weite), loslassen | wie am Handy mit der Maus |
| Rute führen | nach unten ziehen | Maus ziehen |
| Anhieb | nach oben wischen oder ANHIEB | Leertaste / Rechtsklick |
| Drill | auf dem Bild oder am Rutenstick unten Mitte: nach unten ziehen = Druck, seitlich = Seitendruck; DRILL (links oder rechts) halten = fester Druck | Maus ziehen oder Leertaste, A/D |
| Rig-Baukasten | Rig-Anzeige unten neben dem Watstick antippen | R, Fliegen direkt mit F |
| Anglersicht | Knopf „POV“ | V |
| Tagebuch, Opas Seiten, Fangbuch, Album | Knopf 📖 | T |
| Kamera | Knopf 📷 oben rechts, auslösen mit FOTO | linke Maustaste, Vergrößerung mit Z oder Mausrad |

Drei Methoden: Euro-Nymphe mit Sighter, ab Staffel 2 Nymphe unter einem schwimmenden Indikator (sechs Typen mit eigener Tragkraft) und Trockenfliege auf steigende Fische.

**Rig-Baukasten.** Oben zeigt eine Vorschau das montierte Rig, darunter liegen die Steckplätze Rute, Fliege, Perle, Vorfach und beim Indikator zusätzlich Indikator und Tiefe. Ein Steckplatz öffnet seine Auswahl mit Balken für Sinkrate, Unauffälligkeit, Reißfestigkeit, Reizwert und Hängerrisiko; Antippen montiert. Gesperrtes steht ausgegraut mit „ab Stufe X“ oder „ab Staffel 2“ da. Am Handy sind Übersicht und Auswahl zwei Ansichten, ab 760 px Breite stehen sie nebeneinander.

**Einstellungen** (⚙️) sind in drei Abschnitte geteilt, weil sie drei verschiedene Fragen beantworten:

| Abschnitt | was darin steht | wonach man entscheidet |
|---|---|---|
| **Hilfen** | Bisshilfe, Führungshilfe, Wurfhilfe, Klare Sicht | wie schwer es sein soll – jede abgeschaltete Hilfe bringt mehr XP |
| **Grafik** | Qualität (vier Stufen), Umgebungsverdeckung | was der Rechner hergibt |
| **Ton & Vibration** | Ton, Lautstärke, Vibration | wie laut es sein soll |

Darunter folgen die beiden Nachschlageteile: „Punkte & Stufen" und „Steuerung".

**Zu zweit fischen** (Stufe A). Ohne eigenen Server, ohne Konto, ohne Lobby — durchgesagt wird eine **fünfstellige Kennung**:

Der Einstieg steht auf dem **Startbildschirm** unter „Weiterfischen"; in den Einstellungen gibt es ihn außerdem.

**Es gibt keine Rollenwahl.** Wer den Dialog öffnet, bekommt sofort eine **fünfstellige Kennung** wie `FYETP`, und darunter steht das Feld für die Kennung des anderen. Einer sagt seine durch, der andere tippt sie ein — wer von beiden, ist egal. „Kennung teilen" schickt sie samt Adresse des Spiels über das Systemblatt (am Handy mit WhatsApp obenauf) oder WhatsApp Web.

Die Kennung kommt vom **öffentlichen Vermittler von PeerJS** (`0.peerjs.com`) — kein Konto, kein Schlüssel. Er leitet nur die Verbindungsaufnahme weiter und sieht den Spielverkehr nie: Sobald die Verbindung steht, läuft alles direkt zwischen den Rechnern. Die Bibliothek von PeerJS wird nicht gebraucht, das Protokoll steckt in `js/net.js`.

Der Buchstabenvorrat lässt `I`, `O`, `0` und `1` weg, damit man die Kennung vorlesen kann, ohne sich zu verhaspeln. Ist eine Kennung schon vergeben, wird eine neue gezogen (bis zu sechsmal).

**Fällt der Vermittler aus**, sagt der Dialog das und bietet einen neuen Versuch an. Darunter stand lange ein zweiter Weg ohne fremden Dienst: ein Einladungslink hin, ein Antwortlink zurück, beides 700 Zeichen im Fragment der Adresse. Der ist **entfernt** — im Gebrauch kam damit keine Verbindung zustande, und ein Rückfall, der nicht trägt, ist schlimmer als keiner: Er sieht aus wie ein Ausweg und kostet den Spieler nur Zeit. Mit ihm fielen `host()`, `join()`, `accept()` und die ganze Kompression des SDP-Textes weg.

**Kommt keine direkte Leitung zustande**, läuft das Spiel über denselben Vermittler weiter. Zwischen manchen Netzen geht es nicht direkt — vor allem hinter Mobilfunk, wo sich viele Anschlüsse eine Adresse teilen. Dafür gibt es sonst einen Relaisserver (TURN), und früher gab es frei nutzbare. Gemessen im November 2026 antwortet keiner mehr: `openrelay.metered.ca`, `relay.metered.ca`, `freeturn.net` und `freestun.net` lösen nicht einmal auf.

Also übernimmt der Vermittler. Er leitet nur die Nachrichten seines eigenen Protokolls weiter — schickt man ihm etwas anderes, schließt er die Verbindung (gemessen: Schluss nach dem ersten Paket). Darum reist das Spielpaket als Kandidat verkleidet; auf den Inhalt schaut er nicht, nur auf die Form. Gemessen: 15 Pakete je Sekunde, kein Verlust, 89 ms im Mittel, 110 ms im 95. Hundertstel. Weil der Dienst für kurze Nachrichten gedacht ist, geht über diesen Weg nur die Hälfte raus — 10 statt 15 je Sekunde. Der Dialog sagt es offen: „es läuft über den Vermittler".

Umgeschaltet wird, sobald der Browser `failed` meldet — oder nach 12 Sekunden ohne Verbindung, denn mit abgeriegelten Netzen meldet er gar nichts und bleibt ewig auf `new` stehen. Geht die direkte Leitung später doch noch auf, wird sie wieder benutzt. Ein Lebenszeichen alle fünf Sekunden hängt nicht am Spiel, sondern am Herzschlag der Vermittlerverbindung: Wer das Fenster weglegt, zeichnet nicht mehr und würde sonst fälschlich als weg gelten.

**Reißt die Verbindung ab**, holt der Dialog von selbst eine neue Kennung und sagt darüber, was passiert ist — *sofern er offen ist*. Dieser Nachsatz war der Kern eines Fehlers, der den zweiten Spieler mitten im Spiel lahmlegte: Ob der Dialog offen sei, wurde im DOM nachgesehen („liegt irgendwo ein Knopf von ihm herum?"). `closeModal()` versteckt die Karte aber nur und räumt nichts weg, also lag der Knopf auch Stunden später noch da. Ein Abriss riss den Dialog damit von selbst auf — und **solange ein Dialog steht, ruht das Spiel**: kein Wurf, kein Anhieb, kein Drill, und ein laufender Wurf bleibt auf halbem Weg stehen, weil seine Uhr nicht weiterläuft. Nachgemessen blieb der Spieler dauerhaft im Zustand `cast` hängen. Jetzt sagt der Dialog beim Öffnen selbst, wer er ist (`openModal(h, { kind: 'multi' })`), und `closeModal()` leert die Karte.

**Eine kurz stille Leitung ist noch kein Abriss.** WebRTC meldet `disconnected` schon bei ein paar verlorenen Paketen und kommt meist von selbst zurück. Vorher galt die Runde damit sofort als beendet — ein Funkloch von zwei Sekunden warf beide auseinander. Jetzt: sechs Sekunden Geduld, und erst wenn es dann noch still ist, geht es über den Vermittler weiter oder die Runde endet.

Die Verbindung läuft danach direkt zwischen den beiden Rechnern (WebRTC).

**Wo einer steckt, ist nicht dasselbe wie welches Revier er zuletzt gewählt hat.** Im Dorf bleibt `save.revier` stehen — es sagt ja, wohin die Straße zurückführt —, und genau daran ist die Sicht aufeinander gescheitert. `enterRevier` meldete jeden Wechsel über die Leitung, `enterOrt` meldete gar nichts, und beide Seiten verglichen weiter dieselbe Zahl. Die Folge ging in beide Richtungen, beides mit zwei Tabs nachgemessen: Wer ins Dorf fuhr, sah seinen Mitspieler **43 m die Dorfstraße hinunter** stehen, und der sah ihn gleichzeitig auf dessen Dorfkoordinaten **mitten im Fluss** (`2,2 | 42,8`).

Jetzt gibt es eine einzige Wahrheit darüber, wo man ist, und gesendet wie verglichen wird nur noch sie:

```js
const NET_ORT = -2;                      // kein Revier hat diese Nummer
const wo = () => (imOrt ? NET_ORT : save.revier);
```

Dass das Dorf eine eigene Nummer bekommt statt gar keiner, fällt nebenbei richtig aus: **Zwei im Dorf sehen einander jetzt auch.** Vorher ging das nicht — und konnte auch nicht auffallen, weil niemand ins Dorf kam, ohne dem anderen im Wasser zu stehen. Die Probe, zwei Tabs, jeder Schritt gemessen:

| ich | er | ich sehe ihn | er sieht mich |
|---|---|---|---|
| Rausche | Rausche | ja | ja |
| Dorf | Rausche | nein | nein |
| Dorf | Dorf | **ja** | **ja** |
| Rausche | Dorf | nein | nein |

**Und die Rute musste mit ins Dorf.** Die eigene wird dort längst eingepackt (`setRute(false)`); die fremde stand mit ausgefahrener Rute und hängender Schnur auf dem Dorfplatz. Auch das konnte vorher nicht auffallen.

**Ihr seht einander waten, werfen, drillen und landen — aber jeder fischt seinen eigenen Besatz.** Niemand nimmt dem anderen einen Fisch weg, niemand scheucht dem anderen einen. Der Spielstand zählt nur lokal; Mehrspieler ist ein Nebenschauplatz, keine zweite Fortschrittslinie.

| | |
|---|---|
| Bewegung | 20 Byte, 15-mal je Sekunde = **2,9 kbit/s je Spieler**; gezeichnet wird 120 ms verzögert (siehe unten) |
| Im Paket | Ort, Blickrichtung, Zustand, Montage, Rutenspitze, Fliege mit Tiefe (**im Wurf: das Ende der fliegenden Schnur mit Höhe**), Watschritt, **Spannung** |
| Ereignisse | Begrüßung, Revierwechsel, Wurf, Fang, Abschied — über einen zuverlässigen Kanal |
| Nicht übertragen | der Fluss (beide bauen ihn aus `rv.seed` identisch), die Fische, der Spielstand |

**Der Wurf war auf der anderen Seite unsichtbar.** Die Rute stand still, und dann lag die Fliege plötzlich auf dem Wasser. Der Grund: Während des Wurfs kommt die Rutenspitze aus der Wurfrechnung (`castPose`), nicht aus `S.tip` — und der Netzblock holte sie sich mit `tip3()` noch einmal selbst, was die *Drifthaltung* liefert. Gemessen über einen ganzen Wurf: 25 Pakete, 25-mal exakt derselbe Punkt. Jetzt merkt sich die Zeichenschleife die Spitze, die sie wirklich gezeichnet hat, und genau die geht raus.

Dazu reist das Ende der fliegenden Schnur mit — im selben Feld, in dem sonst die Fliege im Wasser steht. Der Zustand im Paket sagt ja schon, dass gerade geworfen wird, also heißt die Zahl dort eine **Höhe** statt einer Tiefe und bekommt den größeren Maßstab (0–5,1 m statt 0–2,55 m). Kein Byte mehr als vorher. Gemessen steigt das Ende auf 4,98 m und kommt auf 0,56 m herunter; die gezeichnete Schnur der Gegenseite folgt bis 4,75 m. Beim Euro-Nymphing wird dabei nur Vorfach mit Sighter gezeichnet, sonst die dicke Flugschnur mit etwas Durchhang — geworfen wird schließlich, was man fischt.

**Der zweite Spieler ist dieselbe Figur**, nur im grünen Hemd. Eine Figur mit Skelett lässt sich nicht einfach klonen – `clone()` hängt beide Kopien an dieselben Knochen, und dann bewegen sie sich im Gleichschritt. `cloneSkinned` klont den Knochenbaum mit und bindet die Kopie an ihre eigenen Knochen (wie `SkeletonUtils` aus den Three.js-Beispielen, hier in zwanzig Zeilen, damit keine weitere Datei nötig ist).

Eine Falle dabei: `Object3D.copy` schickt `userData` durch JSON. Aus der Ruhelage-Quaternion, die die Posenrechnung braucht, wird dabei ein gewöhnliches Objekt – jede Rechnung damit ergibt `NaN`, und die Figur kollabiert lautlos zu nichts Sichtbarem. Die Ruhelage wird deshalb nach dem Klonen neu festgehalten.

Das grüne Hemd entsteht aus der Textur: In `angler_body.jpg` ist das Hemd der einzige blaue Bereich (Hose khaki, Haut orange, Schuhe dunkel), also trifft ein gezielter Farbdreh auf einer Leinwand genau das Hemd. Die Helligkeit bleibt, damit die Falten erhalten bleiben. Das Bild wird dafür eigens geladen – beim Klonen ist die laufende Texturladung meist noch unterwegs.

Gestellt wird die Kopie knapper als die eigene Figur (`poseRemoteFigure`): Watschritt, Rumpfneigung, Kopf und die Haltung an der Rute.

**Beide Arme werden gezielt, nicht auf feste Winkel gestellt.** Feste Winkel sahen aus wie hängende Arme neben einer schwebenden Rute – was natürlich wirkt, hängt davon ab, wo die Rute gerade steht. `_aimArm` löst deshalb eine zweigliedrige Kette: Ellenbogen über den Kosinussatz, seitlich ausgestellt, damit der Arm nicht in die Figur knickt. Der Griffpunkt ist derselbe, den der Absender für seine eigene Rute benutzt (`hand()` in `js/main.js`, 0,2 m seitlich und 0,4 m vor dem Körper, 1,36 m über dem Grund) – nachgemessen liegt der Handknochen danach auf 0,000 m am Rutenende.

Auch die freie Hand läuft über dieselbe Rechnung, auf einen Punkt neben der Hüfte. Mit festen Winkeln klappte sie in den Körper, weil die Drehachse für die linke Seite spiegelverkehrt liegt; gezielt steht sie nachgemessen 0,28 m von der Körperachse entfernt, also außerhalb des Rumpfes. Im Drill fasst sie am Griff mit an.

**Gezeichnet wird verzögert, 120 bis 260 ms in der Vergangenheit.** Zwischen den beiden Paketen, die diesen Zeitpunkt einschließen, wird linear geteilt. Dadurch hängt die Darstellung nicht daran, wann genau ein Paket ankommt, und ein verlorenes Paket fällt nicht auf – der Kanal ist ja unzuverlässig.

Vorher wurde zwischen den letzten beiden Paketen geteilt, mit dem gemessenen Abstand als Dauer. Das hängt an der Paketfolge: Kommt eines später als das vorige, ist die Strecke schon abgelaufen und die Bewegung steht; kommt das nächste früher, springt sie. Am Körper fällt das kaum auf – an der Rutenspitze schon, denn die legt denselben Zeitfehler über einen viel größeren Weg zurück. In der Drift sah das aus wie heftiges Wackeln.

Gemessen an einer schwingenden Rutenspitze, mittlere Richtungsänderung je Bild in mm (die Bewegung selbst hat 2,66 – das ist die Untergrenze):

| Verfahren | gleichmäßig | 50 ms Schwanken | 30 ms + 10 % Verlust |
|---|---|---|---|
| zwischen den letzten zwei Paketen | 2,67 | 21,65 | 17,71 |
| weiches Nachlaufen | 11,61 | 11,18 | 11,37 |
| **120 ms Puffer** | **2,67** | **2,67** | **5,84** |

Weiches Nachlaufen war mein erster Versuch und die falsche Antwort: robust gegen Schwanken, aber nie gut, weil die Zentimeterstufen der Übertragung es bei jedem Paket neu anstoßen.

**Wie tief gepuffert wird, stellt sich selbst ein.** Gesendet wird alle 66 ms, gemessen kommen die Pakete aber mit 31 bis 133 ms Abstand an. Ein fester Puffer von 120 ms läuft bei jedem größeren Loch leer, friert ein und springt beim nächsten Paket – das sah man als Ruckeln. Die Tiefe folgt deshalb dem größten Loch der letzten Sekunden (`maxGap × 1,6`, begrenzt auf 120 bis 260 ms). Läuft er doch einmal leer, wird die letzte Bewegung kurz weitergeführt statt eingefroren: Einfrieren und Nachsetzen sieht aus wie ein Ruck, ein paar Zentimeter zu weit laufen sieht man nicht.

Die Verzögerung merkt man beim Zuschauen nicht.

**Die Schnur der Gegenseite** ist nicht nur eine Linie, sondern zusätzlich ein dünner Zylinder – eine 1-Pixel-Linie verschwindet auf Entfernung. Im Leerlauf hängt sie von der Spitze bis zur Wasseroberfläche; vorher war sie dort ein 50-cm-Stummel, den man nicht als Schnur erkannt hat.

**Die Montage wird mitübertragen** – ohne sie sähen alle drei Ruten gleich aus. Sie teilt sich ein Byte mit dem Zustand (unten der Zustand, oben die Rute), kostet also nichts:

| Rute | was die Gegenseite sieht | Abschnitte |
|---|---|---|
| Euro-Nymphe | dünnes Vorfach mit **Sighter** (pink–gelb–pink) über dem Wasser, darunter die Nymphe mit Perle | 5 |
| Indikator | dicke Flugschnur zur **orangen Kugel** an der Oberfläche, von dort dünnes Vorfach hinunter zur Nymphe | 13 |
| Trockenfliege | dicke Flugschnur, die aufs Wasser fällt und mittreibt, die Fliege sitzt obenauf | 12 |

Farben und Größen sind dieselben wie an der eigenen Montage, damit man sie wiedererkennt: Indikator 0,05 m wie die New-Zealand-Wolle, Fliege 0,03 m gegenüber 0,024 m an der eigenen Nymphenperle.

**Bei Indikator und Trockenfliege läuft die fremde Schnur denselben Weg wie die eigene.** Vorher war sie eine Gerade von der Rutenspitze zur Fliege – gleich dick, gleich farbig, straff gespannt. In Wirklichkeit fällt die Flugschnur von der Spitze aufs Wasser (über `min(Weite · 0,45; 2,6) m`, mit der Kurve `(1 − s/td)^1,7`), liegt dann auf der Oberfläche und treibt lose in einem Bogen stromab. Dazu teilt sie sich wie die eigene bei 62 % in dicke Flugschnur (0,0042 m, verjüngt auf 0,0032) und dünnes Vorfach (0,0019 m, ausgelaufen auf 0,0012), und wo ein Stein im Weg ist, legt sie sich darauf statt hindurchzugehen. Nachgemessen gegen die Formel der eigenen Schnur: **0 mm Abweichung** über alle dreizehn Stützpunkte. Im Drill liegt nichts mehr auf dem Wasser – dort zieht sie zum Fisch, mit dem Durchhang, den die Spannung zulässt.

Dafür wandert die **Spannung** als zwanzigstes Byte mit. Ohne sie weiß die Gegenseite nicht, wie tief die Schnur durchhängt. Das Paket bleibt bei 20 Byte und ist damit voll.

**Die Farben waren vertauscht.** Die fremde Flugschnur teilte sich das Material mit der eigenen, und `setRigStyle` färbt das bei jedem Rigwechsel um: Wer selbst Euro fischte, sah die fremde Indikatorschnur in Mono-Weiß statt Orange. Die Gegenseite hat jetzt eigene Materialien – Euro `#f0eedc`, Indikator `#ff9a3a`, Trockenfliege `#cfe08a`, Vorfach `#e9e9da`.

**Auch im Leerlauf hängt die Montage** unter der Rutenspitze (1,9 m darunter), so wie bei der eigenen Figur. Vorher hing dort ein nackter 3,2-m-Strang bis zum Wasser, ohne Sighter und ohne Nymphe – man sah, dass der andere eine Rute hält, aber nicht, womit er fischt. Die Indikatorkugel bleibt im Leerlauf aus, genau wie bei der eigenen Montage.

Geprüft über alle sechs Fälle: Euro im Leerlauf und in der Drift je 5 Abschnitte mit Sighter, Nymphe und Perle; Indikator in der Drift 13 Abschnitte (7 Flugschnur, 5 Vorfach, 1 Schenkel zur Nymphe) mit Kugel auf y = 0,05; Trockenfliege in der Drift 12 Abschnitte, Fliege auf y = 0,03, keine Perle; im Leerlauf je 1 Abschnitt mit der hängenden Montage. Der Schnuranfang sitzt an der Rutenspitze, das Ende an der Fliege.

Was fehlt: **TURN.** Scheitert die direkte Verbindung — meist hinter symmetrischem NAT, erfahrungsgemäß 10 bis 20 % der Paarungen — kommt sie gar nicht zustande. Das ließe sich nur mit einem bezahlten Relais lösen und widerspräche dem Zweck. Der Dialog sagt es deshalb offen. Der ganze Entwurf samt verworfener Stufen steht in [MULTIPLAYER.md](MULTIPLAYER.md).

**Zurück zum Hauptmenü** steht in den Einstellungen über „Spielstand löschen". Die Seite wird dabei nicht neu geladen; eine laufende Mehrspieler-Verbindung bleibt bestehen und lässt sich im selben Dialog trennen.

**Godmode.** Fünfzehnmal auf die Überschrift „Punkte & Stufen" tippen schaltet ihn ein: alle 19 Reviere offen, höchste Stufe, volle Fliegendose. Ab dem zehnten Tipper zählt eine Meldung herunter; eine Pause von mehr als 1,8 s setzt den Zähler zurück, damit er nicht aus Versehen anspringt.

Der Spielstand von vorher wird dabei in `save.god` weggelegt. „Godmode beenden" – der Knopf erscheint direkt unter der Überschrift – bringt ihn unverändert zurück: Stufe, XP, freigeschaltete Reviere, Bindematerial und Fliegendose. **Was im Godmode gefangen wurde, zählt also nicht.** Der Modus übersteht ein Neuladen.

**HUD.** Oben rechts liegen im Stehen vier Knöpfe (📖, POV, Rig, ⚙️); in Wurf, Drift und Drill bleibt nur POV. Im Drill leuchtet am Rutenstick die Seite, in die du ziehen sollst, und die untere Hälfte, wenn Druck fehlt; ein kleiner Pfeil darüber zeigt dasselbe. Ein frisch erschienener Dialog reagiert 0,45 s lang nicht, damit Tippen aus dem Drill nichts auslöst.

**Kamera.** Sie folgt im Wurf dem Ziel, in der Drift der Fliege und im Drill dem Fisch, und steigt dabei gut 2 m höher, damit der Angler die Fliege nicht verdeckt und man ins Wasser statt auf die Spiegelung schaut.

## Regelwerk

Dieses Kapitel beschreibt, was im Spiel tatsächlich gerechnet wird. Die Zahlen stammen aus `js/main.js`, `js/river.js` und `js/data.js`; wer dort etwas ändert, passt bitte auch diese Tabellen an.

### Wo die Fische stehen

Standplätze entstehen beim Aufbau eines Reviers aus dem Flussmodell (`js/river.js`). Ein Platz ist nur gültig, wenn das Wasser dort tiefer als 0,38 m ist, er mindestens 3,2 m vom Einstieg und 0,6 m vom Ufer entfernt liegt und kein anderer Platz näher als etwa 1,5 m ist.

| Standplatz | Wo genau | Besonderheit |
|---|---|---|
| Gumpen | Einlauf und Auslauf jedes Gumpens | Fische sind dort im Schnitt größer |
| Tasche | im ruhigen Wasser hinter einem Stein | |
| Kissen | im Stau direkt vor einem Stein | |
| Kante | an der Strömungsnaht neben einem Stein | |
| Rinne | links oder rechts der Stromrinne, alle 6 m | die Rinne liegt in der Außenkurve |

Pro Stein gibt es genau einen Platz (Tasche, Kissen oder Kante, zufällig gewichtet 30 / 32 / 38 %). Beim Betreten eines Reviers wird das 1,4-Fache des Revierwerts `fishN` besetzt (13 bis 17 Fische, höchstens so viele wie Plätze). Die Plätze werden dafür der Länge nach in gleich viele Abschnitte geteilt und in jedem genau einer zufällig besetzt, damit keine Teilstrecke leer bleibt. Zusätzlich stehen an jeder Art von Standplatz mindestens zwei Fische (soweit es so viele Plätze gibt), damit Standplatz-Aufgaben bei jedem Besuch lösbar sind. Verlangt eine offene Aufgabe ein bestimmtes Licht (Moorbach: Morgennebel oder Abendlicht), kommt man zu der Stunde an, zu der es herrscht, bis sie erfüllt ist (siehe „Die Uhr“). Art und Länge werden pro Fisch gewürfelt: die Art nach den Gewichten des Reviers, die Länge zwischen Mindest- und Höchstmaß der Art, kleine Fische deutlich häufiger als große.

Ein gefangener Fisch kommt nach 100 Sekunden am selben Platz wieder, sobald du mehr als 7 m entfernt bist. Der Alte im Smaragdgumpen erscheint erst, wenn dort die ersten beiden Aufgaben erfüllt sind, und steht immer am tiefsten Punkt.

### Scheuchen

| Auslöser | Wirkung |
|---|---|
| Waten im Wasser, näher als 1,5 m (langsam) bis 2,8 m (schnell) | Fisch flieht für 70 s |
| Waten im Wasser, bis 2,5 m weiter weg | Fisch ist 5 s misstrauisch und beißt nicht |
| Gehen am Ufer, näher als 0,5 bis 0,9 m | Fisch flieht für 70 s |
| Indikator setzt auf, Fisch im Scheuchradius (0,5 bis 2,0 m je nach Typ) | 9 s misstrauisch |
| Anhieb ins Leere, Fisch näher als 1,6 m | 7 s misstrauisch |
| Biss verpasst | 22 s misstrauisch |
| Anhieb mit zu loser Schnur | 20 s misstrauisch |
| Fisch im Drill verloren | flieht für 80 s |

Ein fliehender Fisch verschwindet nicht einfach: Er schießt vom Angler weg die Rinne entlang, weicht Steinen aus und wird erst nach gut 3 s oder 24 m Abstand ausgeblendet. Beim Biss schwimmt der Fisch sichtbar von seinem Platz zur Fliege; wird der Biss verpasst, kehrt er an den Platz zurück.

Ein Ladebildschirm deckt den Start und jeden Revierwechsel ab, bis Texturen, Anglerfigur und die ersten Bilder da sind. Der Balken zählt die wirklich geladenen Dateien; beim Revierwechsel stehen Staffel, Reviername und ein Rat von Opa darauf. „Weiterfischen“ baut die Strecke nicht mehr neu, sie steht seit dem Laden.

Wasserfälle: Oberhalb der befischbaren Strecke (12 m und 27 m hinter ihrem oberen Ende) kommt der Fluss über zwei Stufen herab; Bett, Ufer und Wasserspiegel liegen dort um die Fallhöhe höher. Die Höhe folgt aus dem Revier (`0,6 + 1,1 × Strömung`, zwischen 0,9 und 2,2 m, in Schluchten 3,4 m) oder steht als `fall` in den Revierdaten (Wasserfallgumpen 7,5 m). Wo das Ufer mindestens 4 m hoch ist, stürzt gegenüber der Watspur ein seitlicher Fall über die Wand, ab 7 m ein zweiter. Gischt steigt am Fuß auf, und das Rauschen schwillt im Umkreis von 26 m an. Die Strecke selbst bleibt eben – Drift, Drill und Standplätze rechnen unverändert.

Nach dem Landen liegt der Fisch im Kescher am Wasser: Die Kamera fährt nah heran, der Fisch liegt auf der Seite, atmet und schlägt alle gut vier Sekunden ein paar Mal kräftig. Name, Länge und Gewicht stehen oben, Punkte, Aufgaben und Stufenbalken in einer Leiste unten (Hochformat) oder rechts (Querformat). „Zurücksetzen“ lässt ihn sich aufrichten und davonschwimmen. In der Leiste steht oben das gezeichnete Porträt der Art.

Das 3D-Fischmodell trägt je Art eine eigene Haut, erzeugt aus denselben Farben und Zeichnungen wie das Porträt (`LOOK` in `js/fishart.js`): Rücken-, Flanken- und Bauchfarbe, Flecken, rote Punkte mit Hof, der rosa Streifen der Regenbogenforelle, die Marmorierung der Marmorata, Schuppen bei Äsche und Barbe, dazu Auge, Kiemendeckel und Maulspalte. Alle Flossen sind ausgeformt: gegabelte Schwanzflosse, Rücken-, Fett-, After-, Bauch- und Brustflossen, weißer Saum beim Saibling, Barteln bei der Barbe – und bei der Äsche die hohe, gefleckte Fahne.

Stein, Schnellwechsel und Rig-Anzeige stehen unten rechts neben dem Watstick. Nach Wurf, Drift, Drill oder Fang erscheinen sie erst 0,9 s später wieder, damit ein letzter Tipper auf ANHIEB oder DRILL nicht versehentlich den Stein umdreht oder die Rute wechselt.

Schnellwechsel: Neben dem Stein-Knopf wechselt ⇄ zur zuletzt gefischten Rute und beim nächsten Tippen wieder zurück (ohne Vorgeschichte zwischen Nymphe und Trockenfliege). Der Knopf erscheint ab Staffel 2 und zeigt, wohin er wechselt. Die Rig-Anzeige nennt in der dritten Zeile die Montage: Nymph Rig, Indikator Rig oder Dry Rig.

Steine sind für alles fest, bei jeder Rute: Die Schnur legt sich auf die Steinoberfläche, statt hindurchzugehen, und hält die Fliege dann fest. Fliege und Nymphe treiben am echten Steinumriss vorbei; eine Euro-Nymphe, die unter Wasser von vorn gegen einen Stein treibt, verklemmt sich mit 12 % Wahrscheinlichkeit (Hänger). Im Drill weicht der Fisch an den Rand eines Steins aus, statt hindurchzuschwimmen.

### Der Wurf

Der angetippte Punkt gibt die **Richtung**, die Länge deines Zugs nach oben die **Weite**: 8 m je 35 % der Bildschirmhöhe. Ein bloßer Tipper ohne Zug wirft genau dorthin, wo du hingetippt hast – wer nichts davon wissen will, fischt also wie bisher weiter.

Jede Rute hat eine bequeme Weite und eine Grenze (`cast` in `js/data.js`):

| Rute | bequem | Grenze |
|---|---|---|
| Euro-Nymphe | 4,0 m | 7,6 m |
| Indikator | 5,5 m | 10,5 m |
| Trockenfliege | 6,5 m | 12 m |

Diese Zahlen richten sich nach dem, was im Spiel wirklich vorkommt, nicht nach dem, was am Wasser realistisch wäre: Die Standplätze liegen im Median 2,6 m seitlich der Watspur, ein normaler Wurf ist 3 bis 6 m. Lag die bequeme Weite höher, lief jeder Wurf im genauen Bereich und von der ganzen Mechanik war nie etwas zu spüren.

Bis zur bequemen Weite läuft die Rute genau. Darüber wächst die Streuung quadratisch: `0,1 m + über² × 0,6 m`, wobei `über` von 0 an der bequemen Weite auf 1 an der Grenze steigt. Die Fliege landet dann nicht im Ring, sondern glockenförmig darum herum. Gemessen über je 40 Würfe mit der Euro-Rute:

| Wurf | Streuung | Fehler im Mittel | größter Fehler | geklatscht |
|---|---|---|---|---|
| 3 m | 0,10 m | 0,10 m | 0,20 m | 0 % |
| 4 m (bequem) | 0,10 m | 0,10 m | 0,19 m | 0 % |
| 5,8 m | 0,25 m | 0,30 m | 0,53 m | 0 % |
| 7,6 m (Grenze), ruhiger Zug | 0,70 m | 0,86 m | 1,43 m | 0 % |
| 7,6 m (Grenze), gerissener Zug | 0,70 m | 0,89 m | 1,42 m | 100 % |

**Der Ring zeigt das vorher an.** Sein Durchmesser folgt der Streuung (`0,7 + Streuung × 2,2`), wächst also von der ersten Unsicherheit an statt erst ab einer Schwelle – von Skala 0,92 bei einem kurzen Wurf auf 2,24 an der Grenze. Ab `über > 0,55` färbt er sich zusätzlich orange. Der Punkt in der Mitte bleibt das Ziel.

**Zielen bleibt frei.** Seitlich ziehen richtet die Richtung weiter neu aus, nach oben ziehen ändert nur die Weite: Die Richtung kommt immer vom Finger, die Weite allein vom Zugweg.

**Geklatscht** wird aus `über × 0,45 + (Zuggeschwindigkeit − 1400 px/s) / 2600`, ab 0,45. Die volle Weite allein reicht dafür nicht ganz; erst ein gerissener Zug obendrauf lässt die Fliege aufschlagen. Dann spritzt es, und alle Fische im Umkreis von `0,8 + Härte × 1,8` m werden für 8 bis 16 s misstrauisch. Beim ersten Wurf jenseits der bequemen Weite erklärt eine Meldung einmalig, warum der Ring aufgegangen ist.

Das Können liegt damit nicht im Zielen, sondern im **Waten**: Wer sich auf bequeme Weite heranarbeitet, ohne die Fische zu scheuchen, trifft. Wer vom Ufer aus über den halben Fluss wirft, streut und klatscht.

Die Einstellung **Wurfhilfe** stellt das alte Verhalten wieder her – die Fliege landet dann genau im Ring. Sie ist ab Werk aus.

### Der Wind

Die dritte Bedingung neben Wasser und Licht – und die erste, die den **Wurf** selbst anfasst (der [Regen](#der-regen) kam später dazu). Er wird bei jedem Besuch neu gewürfelt, steht in der Kopfzeile neben Klarheit und Licht und überlebt das Neuladen wie alles andere.

Vier Stufen: windstill, leichter Wind, mäßiger Wind, böig. Dazu eine Richtung, aus der es weht – gleichverteilt, also mal längs, mal quer zum Fluss.

**Er tut drei Dinge, und alle drei hängen an der Rute.** Eine Trockenfliege ist ein Stück Feder an einer dicken Flugschnur, eine Euro-Nymphe ein Bleiklumpen an einem Faden: Trockenfliege zählt voll, Indikator 0,7, Euro-Nymphe 0,35.

| | was passiert | gemessen bei böig, 8 m |
|---|---|---|
| **Weite** | gegen den Wind fällt die Schnur zusammen, mit ihm trägt sie | Trockenfliege 76 % dagegen, 120 % damit · Euro 92 % / 108 % |
| **Versatz** | Querwind drückt die Fliege zur Seite | Trockenfliege 0,68 m · Indikator 0,48 m · Euro 0,24 m |
| **Zielring** | Böen gehen auf die Streuung, nicht auf die Weite | 0,13 m → 0,29 m |

Gerechnet wird nur der **Seitenanteil** als Versatz; der Längsanteil steckt schon in der Weite. Zweimal dasselbe zu rechnen macht den Wind nicht ehrlicher, nur unberechenbar.

Mit **Wurfhilfe** hält der Angler von selbst in den Wind – sie nimmt einem ja auch das Abschätzen der Weite ab. Ohne sie muss man es selbst tun: ein Stück gegen den Wind halten und wissen, dass man gegen ihn nicht so weit kommt.

**Was der Wind zurückgibt.** Auf gekräuseltem Wasser fällt ein harter Wurf weniger auf: Die Schwelle, ab der es als Klatscher zählt, steigt von 0,45 auf 0,65, und das Misstrauen der Fische in der Nähe fällt um 35 %. Dafür schlüpft weniger – was aufsteigt, wird vom Wasser gerissen, bevor es fliegt: bei böigem Wind nur noch ein Viertel der Schlupfwahrscheinlichkeit.

**Wie windig ein Revier ist**, steht nicht in den Daten, es ergibt sich: Wald und Klamm geben Schutz (`trees`, `cliff`), Herbst und Winter wehen stärker. Gemessen über je 2000 Besuche:

| Revier | windstill | leicht | mäßig | böig |
|---|---|---|---|---|
| Die Klamm | 46 % | 47 % | 8 % | 0 % |
| Der Mühlbach | 43 % | 43 % | 12 % | 2 % |
| Die Wiesenstrecke | 28 % | 38 % | 26 % | 9 % |
| Das alte Wehr | 22 % | 37 % | 29 % | 13 % |
| Der Winterzug | 18 % | 33 % | 33 % | 16 % |

**Oben links steht eine Windrose**, 15 Bildpunkte gross, in der Zustandszeile neben Klarheit und Licht. Der Pfeil zeigt, **wohin es weht – im Bild, nicht auf der Karte**: Er dreht sich mit dem Blick mit, also zeigt er genau in die Richtung, in die der Wind deine Fliege treibt. Gerechnet wird er in Kamerakoordinaten (dort ist −z vorn und +x rechts); über Winkel im Weltsystem käme dasselbe heraus, nur mit zwei Vorzeichen, die man jedes Mal neu nachschlagen muss. Bei Windstille steht sie gar nicht da.

**Sehen kann man ihn auch.** Alles hängt am selben Uniform (`uWind`: Richtung mal Stärke, dazu die Stärke allein), damit Gras, Wasser und Insekten nicht auseinanderlaufen:

- Die **Baumkronen** legen sich als Block in den Wind und schwingen in der Böe nach, der Stamm bleibt stehen. Ohne sie liest sich die Szene als windstill, egal was in der Kopfzeile steht – wer aufs Wasser schaut, sieht das Gras ja gar nicht.
- Das Ufergras wiegt sich nicht mehr nur hin und her, es **legt sich in den Wind** und zittert darum herum – der Stoß läuft sichtbar durchs Revier.
- Auf dem Wasser liegt eine zusätzliche feine Lage, die **mit dem Wind zieht** (`kraus`), und die Oberfläche wird rauer.
- Die Schlupfwolke steht nicht mehr über der Strommitte, sondern dort, wohin der Wind sie drückt – bei Querwind also **am Leeufer**.
- **Hören** kann man ihn auch: Die Windstimme der Kulisse liegt bei Windstille auf 0,033 und steigt bei böigem Wind in den Böen bis 0,125 (der Fluss selbst liegt bei 0,196) – und sie pfeift dabei höher, weil die Filterfrequenz mit aufgeht, von 420 auf rund 660 Hz. Ein Wind, den man nicht hört, ist ein halber Wind: Man sieht die Kronen gehen und hält es für Grafik.

**Und dort steigen dann auch die Fische.** Wo die Wolke hintreibt, steht das Fressen: Bei Querwind kommen die zusätzlichen Steiger des Schlupfs überwiegend vom Leeufer. Gemessen über je 150 Schlupfbeginne in einem Revier, in dem nur 21 % des Besatzes am rechten Ufer steht:

| Wind | Anteil der neuen Steiger am Leeufer |
|---|---|
| böig | 50 % |
| mäßig | 42 % |
| leicht | 34 % |
| windstill | 20 % (= der Besatz selbst) |

Der Zufall bleibt die Hauptsache, die Windseite gibt nur den Ausschlag – sonst wäre es eine Regel statt eines Hinweises. Dazu wartet ein Fisch im Lee kürzer, bis er das nächste Mal hochkommt, einer auf der Luvseite länger. Beides gilt nur im Schlupf: Ohne schwimmende Insekten hat die Windseite nichts zu sagen.

### Die Uhr

Licht war bisher ein Wurf: Bei jedem Besuch kam eine von vier Stimmungen heraus, und die blieb, bis man wieder ging. Jetzt wird nicht mehr das Licht gewürfelt, sondern die **Ankunftszeit** – und danach läuft die Uhr weiter. Wer um 19:30 ans Wasser kommt, sieht es von selbst Nacht werden.

Die Uhr steht **oben links** in der Zustandszeile, vor der Windrose. Feste Ziffernbreite, damit die Zeile beim Weiterlaufen nicht zuckt.

**Eine wirkliche Minute sind zwanzig im Spiel** – eine Spielstunde dauert also drei Minuten am Stück, ein ganzer Tag 72. Langsamer, und man erlebt den Wechsel nie; schneller, und das Licht flackert einem im Besuch davon. Gemessen ab Ankunft um 19:30 im Frühling: nach 6 Minuten ist es Nacht, nach 30 wird es hell, nach 39 ist Mittag.

Auf- und Untergang hängen an der **Jahreszeit** (der Staffel des Reviers):

| Jahreszeit | Sonnenaufgang | Sonnenuntergang | Nacht dauert |
|---|---|---|---|
| Frühling (1) | 06:10 | 20:20 | 7 h 50 |
| Sommer (2) | 05:20 | 21:30 | 6 h 05 |
| Herbst (3) | 07:20 | 18:40 | 11 h 20 |
| Winter (4) | 08:00 | 16:40 | 13 h 35 |

Daraus ergibt sich die Stimmung, ohne eigene Regel: Die Dämmerung zählt noch zum Morgen bzw. Abend – 45 Minuten vor Sonnenaufgang fängt der Morgennebel an, 60 Minuten nach Untergang ist es Nacht.

```
Stunde  0 1 2 3 4 5 6 7 8 9 . . . . . . . . . . . . . 23
Frühling n n n n n n M M M t t t t t t t t t a a a a n n
Sommer   n n n n n M M M t t t t t t t t t t t t a a a n
Herbst   n n n n n n n M M M t t t t t t t a a a n n n n
Winter   n n n n n n n n M M M t t t t a a a n n n n n n
                M = Morgennebel · t = Mittag · a = Abend · n = Nacht
```

Im Winter ist es also dreizehneinhalb Stunden dunkel und im Sommer sechs – das verschiebt von selbst, wie oft man im Winterzug in die Nacht hineinfischt und wie selten an der Quelle.

**Bewölkung ist Wetter, keine Tageszeit.** Sie wird weiter gewürfelt (26 %) und legt sich bei Tag über die Stimmung; nachts gilt sie nicht, zwei Dunkelheiten wären eine zu viel.

Gewürfelt wird die Ankunft mit 28 % Morgen, 27 % Mittag, 27 % Abend und **18 % Nacht**. Die Nacht ist das Besondere; wer nur eine Stunde Zeit hat, soll nicht jedes zweite Mal im Dunkeln stehen. In Staffel 1 fällt sie ganz aus, die übrigen drei teilen ihren Anteil unter sich auf (je rund 33 %) – warum, steht unter „Nachtangeln“.

Verlangt eine offene **Aufgabe** oder das Revier selbst eine Stimmung (die Nebelstrecke steht auf Morgennebel, „Fange 2 Fische im Morgennebel oder Abendlicht"), kommt man zu der Stunde an, zu der sie herrscht – und zwar im ersten Viertel des Fensters, damit sie nicht gleich wieder kippt. Bewölkung fällt dabei aus, sie würde das verlangte Licht überdecken. Über 128 000 Proben trifft die Ankunftszeit in allen vier Jahreszeiten genau die gewünschte Stimmung; die erste Fassung verfehlte sie in 0,36 % der Fälle, immer um dieselbe Minute – der Rand des Fensters zählt noch zur Stimmung davor.

### Nachtangeln

**In Staffel 1 wird es nicht Nacht.** Opas Strecke fischt man bei Tag; die Nacht gehört den späteren Staffeln, denn erst dort stehen die großen Fische. Ein Anfänger mit lauter Fischen unter 30 cm stünde sonst eine Stunde im Dunkeln vor einem Fluss, in dem nichts geht.

#### Nur die Großen sind draußen

Nachts frisst kein Fisch besser als am Tag – nur die Kleinen fressen gar nicht mehr. Die Bissrate wird mit einem Faktor nach Länge multipliziert, und wer unter 32 cm hat, kommt überhaupt nicht mehr an die Oberfläche:

| Länge | 25 cm | 30 cm | 35 cm | 40 cm | 45 cm | ab 50 cm |
|---|---|---|---|---|---|---|
| Faktor | 0,12 | 0,28 | 0,46 | 0,66 | 0,87 | 1,00 |

Der Faktor erreicht bewusst nie mehr als 1. Wäre die Nacht obendrein ergiebiger als der beste Tag, wäre sie keine Wahl mehr, sondern die einzig richtige Antwort – und eine Bedingung, die man immer nimmt, ist keine Bedingung.

#### Den Biss hört man

Tagsüber sieht man ihn: der Ring auf dem Wasser, der Sighter, der stoppt, der Indikator, der eintaucht, und mit Bisshilfe die Lupe, die aufleuchtet. **Nachts fällt das alles weg.** Kein Ring, kein Aufleuchten, kein Rütteln aus der Hilfe – stattdessen ein **Schmatzen** draußen im Dunkeln, aus der Richtung, in der die Fliege treibt, und je größer der Fisch, desto tiefer und lauter. Ein Fisch von 60 cm schmatzt eine Oktave unter einem von 30.

Dafür bleibt mehr Zeit: Das Bissfenster ist nachts **1,4-mal so lang**, weil man auf ein Geräusch langsamer reagiert als auf etwas, das man kommen sah. Gemessen an einer 52er Bachforelle:

| | Trockenfliege | Euro-Nymphe |
|---|---|---|
| Mittag | 1,39 s, Lupe leuchtet | 1,26 s, Lupe leuchtet |
| Nacht | 2,22 s, nichts leuchtet | 2,02 s, nichts leuchtet |

#### Und man wirft schlechter

Man sieht weder das Ziel noch, wo die Fliege aufkommt. Der Streuradius des Wurfs steigt deshalb um 0,14 m – auf kurze Distanz von 0,10 auf 0,24 m, also mehr als das Doppelte. Das ist der Preis der Nacht, der nicht an den Reflexen hängt: Wer im Dunkeln den großen Fisch will, wirft dafür öfter daneben.

#### Die Maus

Eine neue Trockenfliege ab Stufe 18: ein Büschel Hirschhaar in Mausform, so groß wie ein Daumen. Am Tag die schlechteste Fliege im ganzen Spiel, nachts die mit Abstand beste – und zwar nur für Fische über 40 cm.

Gemessen als Summe der Bissraten über den ganzen sichtbaren Besatz des Seeauslaufs (je 12 Aufbauten):

| | Rate | davon ab 40 cm | Anteil | Steiger |
|---|---|---|---|---|
| Mittag, Stimulator | 11,19 | 7,24 | 65 % | 11,5 |
| Mittag, Royal Wulff | 8,60 | 4,50 | 52 % | 10,7 |
| Mittag, Maus | 2,55 | 1,13 | 44 % | 12,1 |
| **Nacht, Maus** | **11,56** | **11,03** | **95 %** | 8,6 |
| Nacht, Royal Wulff | 4,07 | 3,53 | 87 % | 7,8 |

Die Nacht mit der Maus bringt also **genauso viele Bisse wie die beste Tagfliege** – aber 95 % davon von Fischen ab 40 cm statt 65 %. Und es steigen von vornherein weniger Fische (8,6 statt 11,5), weil die Kleinen unten bleiben. Weniger Fische, größere Fische: Genau das soll die Nacht sein.

Die erste Fassung rechnete die Maus 2,4-mal so ergiebig wie die beste Tagfliege. Das ist keine Alternative mehr, sondern die Lösung – jeder hätte ab Stufe 18 nur noch nachts gefischt.

Am Seeauslauf („Wo die Großen ziehen") steht dafür eine eigene Aufgabe: **Fange bei Nacht einen Fisch ab 40 cm.** Solange sie offen ist, kommt man dort nur nachts an – nach derselben Regel, nach der der Moorbach auf Morgennebel steht.

### Die Nacht

Nachts schlüpft fast so viel wie am Abend (Gewicht 1,25 gegen 1,35 – die Dämmerung bleibt die beste Stunde, die Nacht ist die zweitbeste): Die großen Köcherfliegen warten auf die Dunkelheit. Die Singvögel schweigen; statt ihrer ruft alle 14 bis 40 Sekunden ein **Kauz** in zwei Silben oder eine **Unke** vom flachen Ufer. Sonnenstrahlen gibt es keine, dafür liegt wieder Dunst über dem Wasser, das wärmer ist als die Luft.

**Sterne und Mond kommen aus dem Shader, nicht aus einem Bild.** Ein Gitter über der Blickrichtung, in jeder Zelle höchstens ein Stern, dazu ein Flackern aus der Zellennummer – das dreht sich beim Umsehen richtig mit und kostet keine Ladezeit. Darunter liegt das Himmelsbild des Abends, auf ein Zwölftel heruntergedreht (`gain` 0,085); ein eigenes Nachtbild braucht es dafür nicht. Der Mond steht an der Stelle der Sonne: dasselbe gerichtete Licht, nur kalt und schwach (0,52 statt 3,1), mit derselben Mondstraße auf dem Wasser, die der Spiegelglanz ohnehin schon rechnet.

**Das Wasser ist unbeleuchtete Geometrie** – Sonne und Halbkugellicht gehen daran vorbei. Seine Farben müssen deshalb von Hand mit der Tageszeit heruntergedreht werden, sonst leuchtet der Fluss um Mitternacht wie am Mittag. Gemessen als mittlere Helligkeit der Wasserfläche (0–255):

| | glasklar | leicht angetrübt | trüb |
|---|---|---|---|
| Mittag | 140,5 | – | 142,3 |
| Nacht, erste Fassung | 28,0 | 55,7 | 83,4 |
| Nacht, jetzt | 25,4 | 31,2 | 32,8 |

Die erste Fassung hatte genau eine Stelle übersehen: Die Trübung hat im Shader eine eigene, feste Farbe (`vec3(0.26, 0.23, 0.12)`), die mit nichts verrechnet wurde. Dadurch war gerade das trübe Wasser nachts dreimal so hell wie das klare – ein brauner, leuchtender Fluss unter einem schwarzen Himmel.

**Umgebaut, damit das Licht mitten im Besuch wechseln kann:** Lichtstärken, Himmel, Nebel und Wasserfarben standen bisher mitten im Aufbau des Reviers. Sie stehen jetzt für sich (`World.setLicht`), und Nebel-, Sonnen- und Gischtfarbe sind dauerhafte Objekte, auf die die Materialien zeigen – so folgen sie von selbst. Beim Lichtwechsel wird nichts neu gebaut: Nachgemessen stehen nach einem vollen Tag-Nacht-Durchlauf dieselben 15 Fische an denselben Plätzen. Die Dunstlagen werden jetzt immer gebaut und nur in der Deckkraft geführt; sonst stünde man ohne sie da, wenn aus der Nacht der Morgen wird.

Gemessen kostet die Nacht nichts: 7,02 ms je Bild gegen 6,68 am Mittag und 8,13 im Morgennebel.

### Der Regen

Wasser, Licht und Wind stehen fest, wenn man ankommt. **Der Regen ist die erste Bedingung, die sich während des Besuchs noch dreht.** Er läuft in Wenden: eine trockene Strecke, dann vielleicht ein Zug, dann wieder trocken. Aufziehen geht schneller als Abziehen (0,035 gegen 0,022 je Sekunde, also rund 29 Sekunden hinauf und 45 herunter) – draußen ist es genauso: Die Wand kommt zügig, und danach tropft es noch eine Weile nach.

Die Stärke `r` läuft von 0 bis 1 und hat vier Stufen:

| r | | Was es heißt |
|---|---|---|
| bis 0,20 | trocken | ein paar Tropfen, die nichts ändern |
| 0,20–0,45 | **Nieselregen** | die Oberfläche bricht, der Fisch sieht nach oben weniger |
| 0,45–0,75 | **Regen** | die Trockenfliege säuft ab, die Nymphe gewinnt |
| ab 0,75 | **Wolkenbruch** | oben geht gar nichts mehr, und das Wasser steigt |

Wie nass ein Revier ist, steht nicht in den Daten – es ergibt sich aus der Jahreszeit. Gemessen über je 2000 Spielstunden:

| | trocken | Niesel | Regen | Wolkenbruch |
|---|---|---|---|---|
| Staffel 1 · Frühling | 74,1 % | 12,3 % | 10,2 % | 3,5 % |
| Staffel 2 · Sommer | 78,5 % | 9,9 % | 8,9 % | 2,7 % |
| Staffel 3 · Herbst | 67,3 % | 15,5 % | 13,7 % | 3,6 % |
| Staffel 4 · Winter | 84,3 % | 6,6 % | 6,6 % | 2,5 % |

Im Herbst ist ein Drittel der Zeit nass, im Winter nur ein Sechstel – dort fällt das meiste schon als Schnee. Der Wolkenbruch bleibt überall die Ausnahme: Er nimmt einem die Trockenfliege ganz weg, und was einem etwas wegnimmt, darf nicht die Regel sein.

#### Was er mit dem Beißen macht

Leichter Regen hilft **allem**: Die Oberfläche bricht, der Fisch sieht nach oben weniger und steht dreister. Im Guss kehrt sich das um – aber nur oben. Unter Wasser ist ein Wolkenbruch kein Lärm, sondern eine Einspülung: Würmer, Larven, alles, was der Regen vom Ufer holt. Gemessen als Summe der Bissraten über denselben Besatz des Auwalds, nur der Regen wird gedreht (12 Aufbauten gemittelt):

| r | Nymphe | Trockenfliege | zusammen |
|---|---|---|---|
| 0 (trocken) | 20,54 | 7,41 | 27,95 |
| 0,30 Niesel | 23,01 | 8,52 | 31,53 |
| 0,45 | 24,24 | **9,07** | **33,31** |
| 0,60 Regen | 25,48 | 7,29 | 32,77 |
| 0,75 Wolkenbruch | 26,71 | 0 | 26,71 |
| 0,90 | **27,94** | 0 | 27,94 |

Daran liest man die ganze Regel ab. **Leichter bis mäßiger Regen ist das beste Wetter, das es im Spiel gibt** – ein Fünftel mehr Bisse als im Trockenen, auf beiden Ruten. **Der Wolkenbruch ist es nicht:** Oben fällt alles weg, unten kommt weniger dazu, als oben verloren geht, und die Summe landet wieder dort, wo sie im Trockenen schon war. Der Fluss wird nicht besser, er wird **schmaler**.

Der Nymphenbonus (höchstens +40 %) bleibt bewusst unter dem, was die Lichtstimmung ausmacht (Aktivität 0,8 bis 1,25). Sonst wäre der Wolkenbruch die beste Bedingung im Spiel – und weil die Uhr läuft, könnte man einfach auf ihn warten, bis er kommt.

#### Was sonst noch anders ist

- **Im Wolkenbruch steigt kein Fisch mehr.** Auf einer Fläche, auf die es trommelt, findet keiner mehr eine Fliege. Wer gerade oben stand, geht runter; neue kommen nicht hoch. Deshalb steht in der Tabelle bei 0,75 eine glatte Null.
- **Es schlüpft weniger.** Ein Niesel stört noch nicht (bis `r` 0,30 voller Wert), ein Landregen halbiert (0,50 → 0,56), ab 0,76 schlüpft gar nichts mehr. Ein laufender Schlupf endet, wenn der Guss einsetzt.
- **Man kommt näher heran.** Das ist der Lohn des Regens: Der Scheuchradius beim Waten sinkt um bis zu 45 %. Im Wasser sind das beim langsamen Waten 0,83 m statt 1,50 m, beim schnellen 1,54 m statt 2,80 m – an Standplätze, die bei Sonne unerreichbar sind. Und ein geklatschter Wurf fällt weniger auf: Die Schwelle steigt (0,45 → 0,67), das Misstrauen danach sinkt um bis zu 40 %.
- **Der Mittag wird bewölkt.** Regen fällt aus einer Wolke, und eine Wolke nimmt die Sonne. Ab `r` 0,45 wird aus `Mittagssonne` ein `bedeckt` – Aktivität 1,1 statt 0,8. Das trifft **nur** den Mittag: Morgennebel, Abendlicht und Nacht sind ohnehin gedämpft, und die Aufgaben, die ein Licht verlangen, verlangen genau diese drei; an denen darf das Wetter nicht drehen.
- **Der Wurf wird ungenauer** – Streuradius plus `r` × 0,09 m. Man sieht weder das Ziel noch gut, wo die Fliege aufkommt.
- **Der Fluss steigt.** Was lange und stark fällt, holt Erde vom Ufer. Oberhalb `r` 0,55 läuft eine Summe mit; bei 22 steigt die Trübung um eine Stufe – gemessen nach 107 Sekunden Wolkenbruch, also gut einer halben Spielstunde. Nur einmal je Besuch, sonst stünde man nach jedem Regen vor einer Brühe.

Am Auwald („Trübes Wasser, graue Schatten") steht dafür eine eigene Aufgabe: **Fange 3 Fische im Regen.** Solange sie offen ist, kommt man dort im Regen an – nach derselben Regel, nach der der Moorbach auf Morgennebel steht.

#### Wie er aussieht und klingt

**Die Tropfen** sind dieselbe mitwandernde Wolke wie der Schnee, nur fällt sie schnell und fast gerade: 1600 kurze Striche (`LineSegments`), die unten ansetzen, sobald sie den Boden erreichen, und vom Wind seitlich geschoben werden. Gezeichnet wird nur der Teil, der zur Stärke passt – beim Niesel hängt knapp ein Drittel in der Luft, im Guss alle. Punkte wären falsch: Ein Regentropfen ist auf jedem Bild, das man von Regen kennt, ein Strich, weil das Auge ihn über die Belichtungszeit verschmiert sieht. Nachts wird der Strich auf 62 % gedämpft; ohne das hängt die Luft voller Leuchtspuren.

**Die Deckkraft hat einen hohen Boden** (0,22 bis 0,54 statt 0,12 bis 0,52), und das war keine Geschmacksfrage. Nachgemessen war ein Landregen (`r` = 0,55) an einem hellen Abend **unsichtbar**, während derselbe Regen im Wolkenbruch auffiel – nicht weil dort mehr Striche hingen, sondern weil die Szene dort ohnehin dunkel ist. Ein blasser Strich vor hellem Hintergrund ist kein Strich. Jetzt steht der Boden höher als die ganze Spanne, und die Farbe ist heller (`#ccd8e4` statt `#b6c6d4`).

**Auf dem Wasser** schlagen die Einschläge als Rauschen auf, das in Stufen weiterspringt (18-mal je Sekunde) statt zu fließen – ein Tropfen ist ein Punkt, der da ist und wieder weg, kein Wellenzug. Zwei Lagen übereinander, damit kein Muster stehen bleibt. **Einzelne Einschläge gibt es nur in der Nähe:** Weiter als 26 m zerfällt das Muster unter einem Bildpunkt zu Milch, dort bleibt vom Regen nur die Rauheit. Die erste Fassung hatte diese Grenze nicht und machte aus dem ganzen Fluss eine graue Fläche.

**Gemessen kostet der Regen nichts** – er spart sogar. Im Auwald, je 120 Bilder, fünf abwechselnde Durchgänge: trocken 15,4 ms im Median, Wolkenbruch 13,9 ms. 1600 Striche kommen dazu, aber der Durchgang für die Sonnenstrahlen fällt weg und die Kaustik mit ihm.

**Das Licht** bekommt der Regen nicht neu, er nimmt dem vorhandenen etwas weg – `World.setRegen` rechnet nur Faktoren auf das, was `setLicht` gesetzt hat. So überlebt der Regen einen Lichtwechsel, und das Licht einen Regen. Bei `r` = 1: Sonne −72 %, Halbkugel −30 %, Belichtung −20 %, Kaustik ganz weg, Sichtweite −52 %, Sonnenstrahlen ab `r` 0,56 gar nicht mehr. Dafür kommt Dunst dazu, und die Insektenwolke verschwindet ab 0,40 – im Regen schwirrt nichts.

**Der Klang hat zwei Stimmen, und das ist der ganze Trick an ihm:** oben das Zischen der Tropfen auf dem Wasser, hell und überall; darunter, erst ab Landregen, das dumpfe Trommeln auf Blatt, Stein und Hut. Ein Niesel ist nur die obere Stimme, ein Wolkenbruch beide – daran hört man die Stärke, ohne sie abzulesen. Die Vögel sitzen still: Ein Niesel streckt die Pausen (bis auf das Sechsfache), ab Landregen hört man keinen mehr. Dass es still wird, merkt man noch vor dem ersten Tropfen. Im Wolkenbruch grollt alle 20 bis 65 Sekunden **Donner** über den Hang – kein Knall, sondern ein langer tiefer Schwall mit Nachhall. Näher heran darf er nicht: Ein Einschlag wäre ein Ereignis, und Ereignisse gehören dem Fisch.

### Steigen: Nymphe oder Trockenfliege

Gestiegen wird erst, wenn die Trockenfliegen-Rute freigeschaltet ist (ab Staffel 2). Vorher bleiben alle Fische am Grund.

Nicht jeder Fisch steigt. Beim Besetzen wird pro Fisch gewürfelt, ob er überhaupt an die Oberfläche kommt: Barbe nie, Huchen 25 %, Marmorata 45 %, Seeforelle 60 %, Bachforelle, Regenbogenforelle und Saibling 72 %, Äsche 90 %. Der Alte steigt nie. Fische, die nicht steigen, bleiben immer am Grund und nehmen nur Nymphen.

Die übrigen wechseln selten zwischen zwei Zuständen:

| Zustand | Dauer | Nimmt |
|---|---|---|
| am Grund | 200 bis 400 s, geteilt durch die Aktivität des Lichts | nur Nymphen (Euro oder Indikator) |
| steigend | 150 bis 300 s; der Fisch steht dicht unter der Oberfläche und macht alle 2,5 bis 7 s einen Ring | nur Trockenfliegen |

Die Uhr eines Fischs läuft nur, solange du weiter als 16 m entfernt bist. Ein Fisch in deiner Nähe bleibt also bei dem, was er gerade tut – wer sein Rig auf ihn abstimmt, trifft ihn auch so an. Im Schlupf sind es 9 m, sonst bliebe ausgerechnet das Wasser vor dir leer.

Zu Beginn steigen etwa 35 % der steigfähigen Fische, und jeder startet an einer zufälligen Stelle seines Abschnitts, damit sie nicht alle gleichzeitig hochkommen. Bei Morgennebel und Abendlicht sind die Pausen am Grund kürzer, es steigen also mehr Fische.

### Der Schlupf

Für ein paar Minuten steigt **eine** Insektenart aus dem Wasser auf, die Fische stellen sich darauf ein und fressen oben. Das ist der Moment, in dem genau eine Fliege richtig ist – und der einzige im Spiel, in dem die Tageszeit etwas bedeutet.

**Es schlüpft nur, was unter dem Stein lag.** Eintagsfliegen, Köcherfliegen und Steinfliegen haben in `js/data.js` ein Feld `adult` – Bachflohkrebse und Würmer nicht, die bleiben ihr Leben lang unten. Geschlüpft wird darum möglichst die Art, die als häufigstes Futter im Revier liegt (`cond.i1`), sonst die zweite. Nur wenn beide Fundstücke unter Wasser bleiben, kommt eine andere Art des Reviers dran. Anders wäre die Steinprobe ein Ratespiel.

**Wann:** gewürfelt wird fortlaufend, mit einer mittleren Wartezeit von 190 s geteilt durch das Gewicht der Tageszeit und der Art.

| | Abendlicht | Nacht | Morgennebel | bedeckt | Mittagssonne |
|---|---|---|---|---|---|
| Gewicht | 1,35 | 1,25 | 1,0 | 0,85 | 0,3 |

Dazu kommt die Art: Köcherfliegen 1,1, Eintagsfliegen 1,0, Steinfliegen 0,65. Wind und [Regen](#der-regen) drücken das Ganze: böig auf ein Viertel, Landregen auf gut die Hälfte, Wolkenbruch auf null. Am Abend schlüpft also im Mittel alle zweieinhalb Minuten etwas, in der prallen Mittagssonne alle zehn. Ein Schlupf dauert **95 bis 180 s**, danach vergehen 70 bis 140 s, bis überhaupt wieder gewürfelt wird. Im Winter schlüpft nichts.

**Ein Fünftel mehr steigt – nicht alle.** Beim Start kommen rund 20 % der steigfähigen Fische zusätzlich hoch, in 1 bis 10 s; danach geht es in 12 bis 57 s wieder hinunter. Diese Zahl ist zugleich die **Obergrenze für den ganzen Schlupf**: Solange sie erreicht ist, schaltet kein weiterer Fisch nach oben, nach unten dagegen immer.

Beides zusammen ist nötig, und beides fehlte in der ersten Fassung:

- Ohne die Begrenzung beim Start stiegen **11 von 11** steigfähigen Fischen statt 5. Am Grund stand dann nichts mehr – und daran hängt der Fortschritt: Nymphen-Aufgaben, Standplatz-Aufgaben, die ganze erste Staffel.
- Ohne die Obergrenze füllt sich die Oberfläche langsam von selbst. Steigende wurden festgehalten, während unten weiter umgeschaltet wurde; nach drei Minuten wären doch alle oben gewesen.

Gemessen an 18 Fischen, 14 davon steigfähig: vorher 6 oben, im Schlupf 9, und diese 9 hielten über die ganzen 180 s. Zehn Fische standen durchgehend am Grund. Nach dem Schlupf waren es binnen 38 s wieder 7.

Wer bis zum Ende nicht oben war, kommt auch nicht mehr – ohne diesen Nachsatz liefen die kurzen Fristen aus `startHatch` nach dem Schlupf weiter, und gemessen stiegen hinterher mehr Fische als mittendrin.

**Und die Fliegenwahl kippt.** Im Schlupf zählt, was gerade fliegt: Eine Trockenfliege der richtigen Art bekommt +0,65, eine falsche −0,18, und die Nymphe am Grund −0,28. Gemessen an einem Steinfliegen-Schlupf:

| Fliege | ohne Schlupf | im Schlupf |
|---|---|---|
| Stimulator (trocken, Steinfliege) | 1,26 | **1,60** (Anschlag) |
| Pheasant Tail (Nymphe) | 1,20 | 0,92 |
| Stone Nymph (Nymphe) | 1,21 | 0,93 |
| Elk Hair Caddis (trocken, falsche Art) | 0,46 | 0,28 |

Ohne Schlupf liegt die passende Trockenfliege knapp über der Nymphe – man kann so oder so fischen. Im Schlupf ist sie die einzige Antwort.

**In Staffel 1 ändert ein Schlupf an der Fliegenwahl nichts.** Dort gibt es nur die Euro-Nymphe – Indikator und Trockenfliege kommen erst mit Staffel 2. Ein Abzug auf jede Fliege, die man überhaupt besitzt, wäre dann keine Entscheidung, sondern eine Strafe ohne Ausweg; und steigen tut dort ohnehin kein Fisch, weil `makeFish` das Steigen an die Trockenfliegen-Rute knüpft. Nachgemessen bleibt die Passung in Staffel 1 bei Schlupf auf den Hundertstel gleich. Zu sehen ist er trotzdem, und der Hinweis sagt, warum man gerade nicht herankommt – ein Vorgeschmack auf die zweite Staffel.

**Zu sehen** ist er an der Insektenwolke über dem Wasser. Sie gab es schon, aber immer in derselben blassen Farbe und nur morgens und abends. Jetzt nimmt sie Farbe und Körpergröße der schlüpfenden Art an (eine Steinfliege ist doppelt so groß wie eine Eintagsfliege), rückt über die Flussmitte, und jedes Tier steigt auf einer Sägezahnbahn von der Oberfläche nach oben – das ist, was man am Wasser wirklich sieht, keine gleichmäßig schwirrende Wolke. Ein Schlupf macht sie auch dann sichtbar, wenn sonst nichts schwärmt; er *ist* ja das Ereignis.

Zwei Dinge daran sind bewusst nicht maßstabsgetreu:

- **Vier Mal so viele Tiere** (440 statt 110). Ein Schlupf, bei dem genauso viel fliegt wie an jedem anderen Abend, ist keiner. Außerhalb parken die übrigen unter der Welt.
- **Gezeichnet wird mit Faktor 3,2.** Gemessen deckt eine 18 mm lange Köcherfliege auf sechs Meter knapp zwei Bildpunkte ab – das sieht niemand, und einen Schlupf, den man nicht sieht, gibt es nicht. Die Größen der Arten untereinander bleiben richtig.

Dazu bekamen die Punkte eine **runde Marke** (32 × 32, im Code gezeichnet). Bei 12 mm fiel nicht auf, dass ein Punkt ohne Bild ein Quadrat ist; bei der Größe eines Schlupfs lagen lauter Kästchen über dem Wasser. Ein weicher Verlauf von der Mitte an war dann wieder zu wenig – deckend bleibt davon nur ein Kern von wenigen Bildpunkten. Deckend bis 56 % des Radius, dann ein weicher Rand.

Gemessen kostet der ganze Schlupf nichts: 2,3 ms je Bild mit, 2,3 ms ohne (die Streuung zwischen zwei Durchgängen desselben Zustands war mit 0,3 ms größer als der Unterschied), 375 Zeichenaufrufe mit, 376 ohne.

Ein laufender Schlupf **übersteht das Neuladen**: Gespeichert wird sein Ende als Zeitpunkt, nicht die Restdauer – sonst liefe er bei jedem Neuladen von vorn los.

### Wann ein Fisch beißt

Ein Biss ist nur möglich, wenn alle Bedingungen erfüllt sind:

| Bedingung | Nymphe (Euro, Indikator) | Trockenfliege |
|---|---|---|
| Fisch ist weder geflohen noch misstrauisch | ja | ja |
| Zustand des Fischs | am Grund | steigend |
| Abstand Fliege–Fisch | höchstens 0,7 m + 0,6 m je Meter Fischlänge | höchstens 0,85 m + 0,5 m je Meter Fischlänge |
| Tiefe | Nymphe höchstens 0,28 m + 0,14 m × Lichtaktivität über Grund, bei Fischen über 45 cm 6 cm mehr | entfällt |
| Drift läuft seit mindestens 0,5 s | ja | ja |

Sind die Bedingungen erfüllt, beißt der Fisch pro Sekunde mit der Wahrscheinlichkeit

`Grundrate × Passung × Driftgüte² × Lichtaktivität × Nachtfaktor × Regenfaktor × Vorfachfaktor × (1,15 − 0,3 × Scheu)`

| Faktor | Wert |
|---|---|
| Grundrate | Euro 1,5 · Indikator 1,35 · Trockenfliege 2,2 |
| Passung | siehe unten, 0,12 bis 1,6 |
| Driftgüte | 1,0 bei sauberer Drift, bis 0,1 bei starkem Zug. Euro: auch lose Schnur zählt als schlecht. Indikator und Trockenfliege: nur Zug zählt; beim Indikator mal dessen Driftwert (0,86 bis 1,0) |
| Lichtaktivität | Morgennebel 1,2 · Mittagssonne 0,8 · Abendlicht 1,25 · bedeckt 1,1 · Nacht 0,9 |
| Vorfachfaktor | 0,18 mm: 0,58 · 0,16 mm: 0,72 · 0,14 mm: 0,9 · 0,12 mm: 1,06 · 0,10 mm: 1,2; bei scheuen Arten stärker, bei trübem Wasser schwächer gewichtet |
| Scheu | Regenbogen 0,3 · Saibling 0,4 · Bachforelle 0,5 · Barbe 0,6 · Huchen 0,7 · Seeforelle 0,75 · Marmorata 0,8 · Äsche 0,85 |

Der Alte beißt zusätzlich nur bei Passung ab 1,0 und Driftgüte ab 0,9.

### Passung der Fliege

Für jedes Revier werden beim Betreten aus dessen Insektenliste ein häufigstes und ein zweithäufigstes Insekt gewürfelt; bei trübem Wasser steht der Wurm vorn, wenn er im Revier vorkommt. Der umgedrehte Stein zeigt genau diese beiden an. Wasser, Licht, Insekten und der umgedrehte Stein bleiben beim Neuladen der Seite erhalten; neu gewürfelt wird erst beim nächsten Betreten des Reviers. Für Aufgaben mit „passender Nymphe“ zählt ein Fang auf eine Fliege, die eines der beiden Insekten imitiert, nachdem der Stein umgedreht wurde. Die Passung gilt für Nymphen und Trockenfliegen gleich und auch dann, wenn der Stein nicht umgedreht wurde.

| Baustein | Wert |
|---|---|
| Grundwert | 0,45 |
| Fliege imitiert das häufigste Insekt | +0,75 |
| Fliege imitiert das zweithäufigste | +0,40 |
| Reizwert der Fliege × (Trübung − 0,6) × 0,35 | glasklar: Abzug, trüb: Zuschlag |
| Lieblingsfliege der Art (z. B. Red Tag bei Äsche) | +0,30 |
| großes Muster bei Fischen über 45 cm | +0,30 bis +0,60 |

Eine unpassende Fliege wird also nicht verweigert, sie fängt nur etwa ein Drittel so oft.

| Insekt unter dem Stein | Nymphen | Trockenfliegen |
|---|---|---|
| Eintagsfliegenlarven | Pheasant Tail, Perdigon Olive, Frenchie | Parachute Adams, Klinkhåmer |
| Köcherfliegenlarven | Walt's Worm, Peeping Caddis, Mop Fly | Elk Hair Caddis, Klinkhåmer |
| Steinfliegenlarven | Pheasant Tail, Steinfliegennymphe, Huchen-Jig | Stimulator |
| Bachflohkrebse | Walt's Worm, Red Tag Jig, Eggstasy | keine |
| Würmer | Squirmy Wormy | keine |

### Tiefe und Hänger

| Methode | Wie die Nymphe auf Tiefe kommt |
|---|---|
| Euro-Nymphe | Sinkrate = Perle × Fliege × Vorfach, gebremst von der Strömung. Bei Kontakt schwebt sie bis 25 cm über Grund; lose Schnur lässt sie aufsetzen, Zug hebt sie an |
| Indikator | sinkt mit derselben Rate bis zur eingestellten Tiefe (0,3 bis 2,6 m), höchstens bis zum Grund |
| Trockenfliege | bleibt an der Oberfläche |

Liegt die Nymphe am Grund, tickt sie alle 0,3 bis 0,8 s; bei jedem Tick entsteht mit 0,6 bis 5 % ein Hänger, umso eher, je schwerer die Perle für die Wassertiefe ist. Ein Hänger löst sich per Anhieb; dabei geht die Fliege in 16 % der Fälle verloren, mit Vorfach von 0,12 mm oder dünner in 30 %.

### Indikatoren

Last = Sinkwert der Perle (2,5 mm: 0,16 · 3,0 mm: 0,26 · 3,5 mm: 0,38 · 4,0 mm: 0,54) × Sinkwert der Fliege.

| Indikator | Tragkraft | Bissfenster | Scheuchradius | Driftwert |
|---|---|---|---|---|
| Palsa-Klebeschaum | 0,24 | ×1,2 | 0,6 m | 0,97 |
| New-Zealand-Wolle | 0,30 | ×1,3 | 0,5 m | 1,00 |
| Loon Biostrike | 0,36 | ×1,15 | 0,7 m | 0,98 |
| Airlock | 0,50 | ×1,0 | 1,2 m | 0,93 |
| Oros | 0,62 | ×0,9 | 1,5 m | 0,90 |
| Thingamabobber | 0,85 | ×0,8 | 2,0 m | 0,86 |

Bis 85 % der Tragkraft schwimmt der Indikator normal. Darüber liegt er tief (Bissfenster ×0,8), über 100 % säuft er ab (Bissfenster ×0,35).

### Anhieb

Nach dem Biss bleibt ein Zeitfenster von `0,95 s − 0,3 s × Scheu`, mit Bisshilfe 20 % länger, im ersten Revier 0,3 s länger, bei der Trockenfliege 10 % länger, beim Indikator mal dessen Bissfenster-Wert. Wer es verpasst, verliert den Fisch für 22 s.

Der Anhieb kann trotz Biss scheitern: bei der Euro-Nymphe in 55 % der Fälle, wenn die Schnur zu weniger als 80 % gespannt ist; bei Indikator und Trockenfliege in 45 %, wenn sie unter 60 % liegt.

### Drill

Stärke des Fischs = Kampfwert der Art × (Länge / 40 cm)^1,1.

| Art | Maße | Kampfwert | Besonderheit |
|---|---|---|---|
| Äsche | 22–52 cm | 0,8 | |
| Bachsaibling | 16–42 cm | 0,9 | |
| Bachforelle | 18–60 cm | 1,0 | |
| Regenbogenforelle | 22–62 cm | 1,3 | springt; Gegenhalten im Sprung hakt sie aus |
| Seeforelle | 40–88 cm | 1,5 | |
| Barbe | 35–72 cm | 1,6 | |
| Marmorata | 38–82 cm | 1,6 | der Alte misst 92 cm |
| Huchen | 60–125 cm | 2,0 | |

- Alle 1,1 bis 3,3 s setzt der Fisch zu einer Flucht an, umso heftiger, je stärker und frischer er ist.
- Die Schnurspannung ergibt sich aus deinem Druck und der Flucht. Liegt sie länger als 0,75 s über der Grenze des Vorfachs, reißt es (0,10 mm: 0,72 · 0,12 mm: 0,80 · 0,14 mm: 0,88 · 0,16 mm: 0,95 · 0,18 mm: 1,06).
- Liegt sie länger als 1,7 s unter 0,16, schlitzt der Haken aus.
- Der Fisch ermüdet nur bei Spannung über 0,28, schwache Fische schneller, und um die Hälfte schneller, wenn die Rute auf der richtigen Seite steht (Seitendruck).
- Ist die Ausdauer aufgebraucht, kommt der Kescher.

### Erfahrung

XP je Fisch = Länge in cm × Artwert (Bachforelle und Regenbogen 1,0 · Saibling 1,2 · Äsche 1,3 · Barbe 1,4 · Seeforelle 1,6 · Marmorata 2,0 · Huchen 2,4). Dazu kommen, jeweils einzeln addiert: ohne Bisshilfe +25 % des Grundwerts, ohne Führungshilfe +15 %, ohne Wurfhilfe +5 XP, ohne „Klare Sicht“ +30 XP, je erfüllter Aufgabe 60 XP × Staffelnummer, der Alte +300 XP. Das Fangbild schlüsselt die Punkte auf; Stand und Bedarf stehen im HUD („Stufe 4 · 345 / 400 XP“) und in den Einstellungen unter „Punkte & Stufen“.

Es gibt 30 Stufen. Bis zur nächsten Stufe braucht man `160 + 60 × Stufe` XP, höchstens 640 (ab Stufe 8 gleichbleibend). Mit dem Durchspiel-Bot (`tools/playthrough.js`, 50 Läufe) gemessen: Staffel 1 endet etwa mit Stufe 10, Staffel 2 mit 15, Staffel 3 mit 22, Staffel 4 mit 30. **Nach den halbierten Raubtieren, dem Album und dem Wind noch einmal nachgerechnet** – dieselbe Kurve, 50 von 50 Läufen spielen alles durch, 89 Fische im Median, 57 Aufgaben, keine fehlende Seite, keine Warnung. **Mit der Uhr und der Nachtaufgabe am Seeauslauf** (20 Läufe) rückt Staffel 2 auf Stufe 16 und Staffel 3 auf 23 – die eine zusätzliche Aufgabe bringt ein Level mehr, 94 Fische, 58 Aufgaben, 20 von 20 spielen alles durch, keine Warnung, kein Fehler. Staffel 1 und das Ende bei 30 stehen unverändert. **Mit dem Regen und der Regenaufgabe im Auwald** (20 Läufe) bleibt die Kurve, wo sie war: Staffel 1 bei 10, Staffel 2 bei 15,6, Staffel 3 bei 22,6, Staffel 4 bei 30, 90 Fische, 59 Aufgaben, 20 von 20 spielen alles durch, keine fehlende Seite, keine Warnung, kein Fehler. Die neue Aufgabe kostet keinen zusätzlichen Besuch: Weil man im Auwald bei offener Aufgabe im Regen ankommt, wird sie im selben Durchgang wie die übrigen drei gelöst. Was der Bot dabei nicht sieht: Er setzt den Fisch direkt in den Kescher, wirft also nie – die Ungenauigkeit durch Wind und die XP aus dem Album stecken in diesen Zahlen nicht.

### Freischaltung

Ruten kommen mit der Staffel, alles andere mit der Stufe. Die Werte stehen in `js/data.js` (`season` bei `RIGS`, `level` bei `FLIES`, `BEADS`, `TIPPETS`, `INDICATORS`, Extras in `LEVEL_UNLOCKS`).

| Wann | Was |
|---|---|
| Start | Euro-Nymphe, Pheasant Tail, Walt's Worm, Perlen 2,5 und 3,0 mm, Vorfach 0,16 und 0,14 mm |
| Staffel 2 | Indikator-Rute (Palsa, New-Zealand-Wolle), Trockenfliegen-Rute (je 4 Parachute Adams und Elk Hair Caddis); ab jetzt steigen Fische |
| Stufe 2 | Polbrille, Perle 3,5 mm |
| Stufe 3 | Perdigon Olive |
| Stufe 4 | Vorfach 0,12 mm |
| Stufe 5 | Frenchie |
| Stufe 6 | Peeping Caddis |
| Stufe 7 | Perle 4,0 mm |
| Stufe 8 | Squirmy Wormy |
| Stufe 9 | Loon Biostrike |
| Stufe 10 | Steinfliegennymphe |
| Stufe 11 | Klinkhåmer |
| Stufe 12 | Airlock |
| Stufe 13 | Red Tag Jig |
| Stufe 14 | Vorfach 0,10 mm |
| Stufe 15 | Oros |
| Stufe 16 | Stimulator |
| Stufe 17 | Mop Fly |
| Stufe 18 | Thingamabobber |
| Stufe 20 | Vorfach 0,18 mm |
| Stufe 22 | Royal Wulff |
| Stufe 23 | Eggstasy |
| Stufe 25 | Huchen-Jig |
| Stufe 27 | Binden kostet 1 statt 2 Bindematerial |
| Stufe 30 | ein Bindematerial mehr pro Fisch |

Jede neu freigeschaltete Fliege liegt dreimal in der Dose. Aufgaben, die bestimmtes Material verlangen, liegen hinter dessen Freischaltung (3,5-mm-Perle in der Rausche, 0,12er Vorfach im Äschenzug, 4-mm-Perle ab Staffel 2, 0,10er Vorfach in Staffel 4). Ältere Spielstände werden beim Laden umgerechnet: die gesammelten XP zählen auf der neuen Kurve, und noch nicht freigeschaltetes Material wird abmontiert.

## Sprachen

Deutsch, Englisch und Italienisch – Auswahl auf dem Startbildschirm. Die Texte liegen in `js/i18n.js`, eine Zeile je Satz: `["deutsch", "english", "italiano"]`. `T('deutscher Text')` holt daraus die passende Spalte; Deutsch ist die Quellsprache und steht deshalb als Schlüssel in der Tabelle.

**Dasselbe gilt für Datenfelder, die `loc()` nicht kennt.** `loc()` übersetzt benannte Felder eines Datenobjekts an Ort und Stelle – aber nur die, die man ihm nennt. `INSECTS[].adult` stand nicht in der Liste, also hießen die fliegenden Insekten in jeder Sprache „Köcherfliegen"; und `CLARITY` ist ein nacktes Feld aus Zeichenketten, an dem `loc()` gar nicht greift, also stand die Wassertrübung in der Revierzeile ebenfalls immer deutsch da. Beides ist behoben – `adult` steht jetzt in der Liste, `CLARITY` läuft an der Verwendungsstelle durch `T()`. Die Zeilen in der Tabelle gab es längst, sie wurden nur nie nachgeschlagen.

**Was im HTML fest steht, übersetzt `applyLang()`** – Satz für Satz, von Hand gepflegt. Wer dort einen Knopf hinzufügt und ihn vergisst, bekommt kein Fehlersignal: Der Knopf bleibt einfach in jeder Sprache deutsch. Genau so war es beim Knopf „Zu zweit fischen" auf dem Startbildschirm, bei der kleinen Beschriftung „Rute" unter der Rute und bei allen sieben `aria-label` für Vorlesewerkzeuge, die seit jeher deutsch blieben.

**Zahlen gehören auch zur Sprache.** Das Dezimalkomma gilt im Deutschen und Italienischen, im Englischen steht dort ein Punkt; vor dem Prozentzeichen steht im Deutschen und Italienischen ein Leerzeichen, im Englischen nicht. Die handgeschriebenen Zeilen der Tabelle hielten sich daran („3.5 mm bead"), die gerechneten Zahlen nicht – mitten im englischen Text stand „Bead 4,0 mm". `fmt()` und `pct()` entscheiden das jetzt nach der eingestellten Sprache.

Geprüft wird das gegen die laufende Seite: Jeder sichtbare Textknoten und jedes `aria-label` wird nachgeschlagen; steht der deutsche Satz da, wo die Tabelle einen anderen kennt, ist er nicht übersetzt. In allen drei Sprachen bleibt davon nichts übrig.

## Technik

- [three.js](https://threejs.org) r160 (MIT), liegt unter `js/three.module.min.js`
- Texturen und Himmelsbilder von [Poly Haven](https://polyhaven.com) (CC0), verkleinert unter `assets/`
- Angler-Figur `Wood_Male_01` aus der [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) (MIT, siehe `assets/angler_LICENSE.md`), Texturen umgefärbt
- FBX-Loader aus den Three.js-Beispielen (MIT) unter `js/vendor/`
- Alles Weitere (Fluss, Bäume, Angler, Fische, Sound) wird im Code erzeugt
- Der Spielstand liegt im `localStorage` des Browsers

### Jahreszeiten

Die vier Staffeln spielen zu verschiedenen Jahreszeiten, und das Revier sieht jetzt auch danach aus. Die Staffel des Reviers (`season` in `js/data.js`) schaltet das um: 3 ist Herbst, 4 Winter.

**Winter** (Winterzug, Eisrinne, Nebelstrecke, Mündung):

- **Kahle Laubbäume.** Dieselbe Krone wie im Sommer, aber mit einer Geäst-Karte statt der Laubkarte. Die Karte wird im Code gezeichnet (`twigTex` in `js/world.js`): rekursiv verzweigte Linien, vom Mittelpunkt nach außen immer dünner. Keine Datei, kein Ladezeit-Zuschlag.
- Die Winterreviere standen in den Daten auf `leafShare: 0` – das war bisher die einzige Art zu sagen „hier hängt kein Laub". Da es nun kahles Geäst gibt, stehen dort wieder Laubbäume (45 %), sie tragen eben keine Blätter.
- **Schnee am Boden.** Im Bodenshader: hält auf Gras und Kies, kaum an der blanken Felswand (Gewichte 1 / 0,85 / 0,22), setzt erst ein Stück über der Wasserlinie an, damit der Saum nass bleibt, und wird von der Rauschtextur fleckig aufgebrochen.
- **Schnee auf Steinen, Treibholz und der Wathose.** Über denselben Weg wie die Kaustiken (`World.caustic`), nur andersherum: unter Wasser Kaustiken, darüber Schnee auf allem, was nach oben zeigt (`smoothstep(0.32, 0.82, Normale.y)`).
- **Es schneit.** 900 Flocken als `Points` um den Angler herum; jede fällt, driftet seitlich und setzt oben wieder an, sobald sie unten ankommt. Bei praller Mittagssonne schneit es nicht. Insekten schwärmen im Winter keine mehr.
- Gras ist auf 28 % ausgedünnt, halb so hoch und grau; Farne fehlen ganz, Schilf steht nur halb so dicht.
- Die **Schneegrenze** im Hintergrundgebirge rückt von 104 m auf 34 m herunter.

**Herbst** (Auwald, Altarm, Steinbrücke, altes Wehr):

- **Gelbes Laub.** Die Laubkarte ist grün; damit daraus Gelb wird, muss Rot weit über Grün liegen und Blau fast verschwinden – der Faktor ist `[3,1 / 2,0 / 0,16]`. Ein sanfterer Wert ergibt nur Oliv, wie die erste Fassung gezeigt hat.
- **Laubteppich am Ufer:** 2600 flach hingelegte Laubkarten, dieselbe Textur.
- Gras auf 40 % ausgedünnt und braun, Farne auf 45 % und ebenfalls braun.

**Der Hintergrund folgt mit.** Wald und Almen im Hintergrundgebirge waren fest auf Grün verdrahtet und wurden nur vom Licht getönt – obwohl sie die halbe Bildfläche füllen. Jetzt färbt die Staffel sie mit: im Herbst warm (`[1,5 / 1,12 / 0,52]`), im Winter kühl (`[0,85 / 0,88 / 0,95]`).

Gemessen kostet das nichts: 60,3 Bilder je Sekunde im Sommer, 60,1 im Winter; die Zeichenaufrufe steigen um rund 28.

## Der Weg zum Wasser

Bis hierher fing jeder Besuch damit an, dass man **im Fluss stand**. Man wählte ein Revier aus einer Liste und war drin. Flussab hielt einen eine Meldung auf: „Weiter unten ist die Brücke." Die Brücke gab es nicht, sie war eine Absage.

Jetzt gibt es sie. **Unterhalb der befischbaren Strecke liegt ein Kiesplatz an der Straße, darauf steht das Auto, und von dort führt ein Pfad hinunter ans Wasser.** Man kommt am Auto an und geht die letzten fünfzehn Meter selbst – rund acht Sekunden, gemessen über vier Reviere (7,5 bis 9,3 s). In dieser Zeit sieht man, wie das Wetter steht, wie hoch der Fluss geht und wohin das Licht fällt, bevor die erste Entscheidung fällig ist.

### Was dafür gebaut werden musste – und was nicht

**Das Gelände war schon da.** Das Bodengitter reichte immer von `z = −150` bis `z = +72`; die Welt hörte nicht am Rand des Geländes auf, sondern an einer Zeile in `updateMove`. Unterhalb von `Z_MAX = 2` lag eine fertige Landschaft, die niemand betreten durfte.

**Das Tal öffnet sich.** Zwischen `z = 4` und `z = 17` fällt die Uferwand auf Wiesenhöhe ab (`bankMax` → höchstens 2,6 m, `bankSlope` → höchstens 0,22). Das ist keine Bequemlichkeit, sondern notwendig: Die Klamm hat 22 m Wand bei `bankSlope 3.2`. Ohne diese Weitung hätte sie keinen Platz, auf dem ein Auto steht – und das Spiel hätte zwei Arten von Revier, solche mit Zugang und solche ohne. Gefischt wird dort unten nicht, also darf das Gelände nachgeben. Oben in der Strecke, wo die Wand etwas bedeutet, bleibt sie unangetastet.

**Platz und Pfad liegen im Gelände selbst, nicht als Modell darüber.** `heightAt` zieht beide auf ihre eigene, ebene Höhe – und damit tragen Bild, Bewuchs, Kollision und Kamera sie zugleich. Es gibt keine zweite Wahrheit, die auseinanderlaufen könnte. Dieselbe Funktion sagt auch, wie sehr eine Stelle zum Weg gehört (`zugang`, 0 bis 1), und daran hängt alles Weitere: Kies statt Gras in der Bodenfarbe, wo kein Halm und kein Baum wächst, und wie weit der Angler vom Wasser weg darf.

Gemessen über alle 19 Reviere liegt der Platz **0,60 bis 1,39 m** über dem Wasser, der Pfad ist **14,6 bis 17,5 m** lang und steigt nirgends steiler als **7 %**. Seine Höhe ist eine gerade Rampe nach Weglänge: Ein Weg steigt nicht zwischendurch wieder an, und wo der Hang das anders will, ist er eben hineingeschnitten. In der Klamm, in der Eisrinne und am Wasserfallgumpen wird daraus von selbst ein **Steig, der sich dicht an die Uferkante hält** – dort ist die Kante die einzige Linie, an der man überhaupt gehen kann, und so liegt ein Steig in einer Schlucht in Wirklichkeit auch.

### Der Weg als Weg, nicht als Fläche

Unterhalb von `Z_MAX` gibt es **nur den Pfad**. Die alte Regel („fünf Meter ins Ufer, bis 1,8 m hoch") gilt weiter in der Strecke; darunter zählt allein, ob man im Korridor steht. Das hält den Spieler aus dem offenen Gelände, ohne eine Wand zu bauen, und macht aus dem Hinuntergehen eine Strecke statt einer Fläche. Der Korridor ist knapp fünf Meter breit – schmal genug, dass er ein Weg bleibt, breit genug, dass man ihn gehen kann, ohne ständig nachzulenken. Der Fluss mäandert, also mäandert der Pfad mit; das stärkste Stück weicht 49° von der Falllinie ab (Kiesbank).

Zwei Zahlen mussten mit: Die Höhendecke der Kamera stand auf **1,2 m** – gerade unter dem Kiesplatz. Jetzt 1,9 m, für den Angler und für den zweiten Spieler. Den Mehrspieler kostet der Zugang sonst nichts: Positionen gehen als `Int16 × 100` über die Leitung, also bis ±327 m. Ein Parkplatz zwanzig Meter flussab passt da mühelos hinein.

### Kein Baum über dem Weg

Das ist der Fehler, der die meiste Arbeit gemacht hat. Die Kamera hängt 3,9 m hinter dem Angler; steht er unter einer Krone, blendet das Bild auf seine eigene Sicht um – sinnvoll im Gebüsch, aber beim Hinuntergehen wäre der Weg ein Tunnel gewesen. Beim ersten Versuch stand genau das im Bild: ein Stamm, formatfüllend, und vom Angler kein Pixel.

Ein fester Sicherheitsabstand löst es nicht. Die Ausweichkreise der Bäume sind verschieden groß – eine große Fichte hat **5,4 m** Schirm, ein kleiner Busch 1,2 m –, und ein Abstand, der für die Fichte reicht, schlägt einen fünfzehn Meter breiten Streifen in den Wald. Geprüft wird deshalb **mit dem Radius, mit dem die Kamera rechnet**, plus einem halben Meter Rand: Ein Baum darf stehen, solange sein eigener Schirm den Pfad nicht erreicht. Die Lichtung fällt dadurch unregelmäßig aus – Gras und Farn bis an den Kies, kleine Fichten dicht daneben, die großen zurückgesetzt.

Nachgemessen in allen 19 Revieren: **kein einziger Punkt des Pfades liegt in einem Ausweichkreis** (rund 1100 Stichproben, alle 30 cm). Vier Reviere – Wiesenstrecke, Kiesbank, Auwald, Eisrinne – wurden danach vom Auto bis ans Wasser abgelaufen, ohne Hängenbleiben und ohne eine einzige Umblendung.

### Was dort steht

Ein geladenes Modell und sonst Quader: **49 Netze, 1334 Dreiecke.** Ein geladenes Modell wäre der erste Fremdkörper in einer Welt, die sich sonst selbst ausrechnet – aber ein Kästen-Kombi liest sich nur dann als Kombi, wenn zwei Dinge stimmen.

**Erstens das Licht.** Die erste Fassung gab allen Requisiten dunkle Grundfarben: Lack `0x47564a`, Pfosten `0x7a6a52`. Dunkler Grundton mal Nächttönung (`0.70 / 0.76 / 0.95`) mal Mondlicht (Sonnenstärke 0,16) ergibt Schwarz. Nachts standen am Zaun keine Pfosten mehr, sondern Scherenschnitte, und der Zauntritt war ein schwarzer Käfig. Jetzt tragen alle Teile **helle Grundtöne, und die Textur trägt die Farbe** – dieselbe Regel, nach der Rinde und Fels im Revier schon immer gebaut waren (`0xd8cdbc` mit `bark_d`, `0xcfccc4` mit `cliff_d`). Der Draht ist der Sonderfall: `LineBasicMaterial` kennt kein Licht, also steht die Tageszeit als Faktor direkt in seiner Farbe. Ohne ihn war er nachts das Hellste im Bild – drei weiße Striche über einer schwarzen Wiese.

**Zweitens die Spiegelung.** Ein mattes Blech bleibt ein Kasten. Was ein Auto zum Auto macht, ist, dass sich der Himmel darin zeigt: Der Lack steht auf `roughness 0.34 / metalness 0.45`, die Felgen auf `0.4 / 0.75`. Die Szene setzt ohnehin eine Umgebungstextur aus dem Himmelsbild – die Materialien nehmen sie von selbst auf.

- **Das Auto** steht quer auf dem Kies, das Heck zum Weg – so stellt man es hin, wenn man am Kofferraum montiert. Es ist das einzige geladene Modell in der Welt außer dem Angler; wie es dorthin kam, steht gleich unten. Auf dem Dachträger liegt ein Rutenrohr – das Einzige daran, was verrät, wer damit fährt. Im Winter ist es beige statt grün. Die Kamera weicht ihm aus wie einem Baum.
- **Der Weidezaun** steht quer im Hang und sagt ohne ein Wort, dass die Wiese jemandem gehört. Drei Drähte folgen dem Boden in Halbmeterschritten, sonst hängen sie in der Luft oder im Hang. Wo der Pfad ihn kreuzt, ist eine **Lücke mit zwei stärkeren Torpfosten** – und sonst nichts. Dort stand erst ein Zauntritt, zwei Bretter übereinander. Das war richtig gedacht und falsch gebaut: Man **steigt** über einen Zauntritt, hier aber läuft man durch ihn hindurch, und der Angler stand mitten in einem Holzgestell. Ein Durchgang kann das nicht passieren.
- **Die Brücke** bei `z = 30`. Man kommt nicht hin, man sieht sie nur – und daran sieht man, dass das Revier nicht am Bildrand aufhört, sondern an einer Straße. Widerlager aus Beton (die Felstextur), Fahrbahn aus Bohlen (die Rindentextur, sechzehnfach wiederholt), Längsträger und Geländer aus Stahl. Beide Texturen liegen ohnehin schon im Speicher.

Gemessen kostet das fast nichts: Steht alles im Bild, liegen die Bildzeiten mit und ohne die Gruppe **0,25 ms** auseinander (16,85 gegen 16,6 ms). Der Durchspiel-Bot (20 Läufe) bestätigt, dass an der Fischerei nichts hängt – 0 Fehler, 20 von 20 spielen alles durch, 59 Aufgaben, keine fehlende Seite, Staffelenden 10,1 / 15,8 / 25,1 / 30,0 gegen 10,1 / 15,8 / 24,8 / 30,0 vorher.

### Das Auto ist geladen, nicht gebaut

Der erste Wagen war aus zehn Kästen gebaut und sah aus wie zehn Kästen. Jetzt lädt das Spiel ein Modell: **einen markenlosen Kombi, 358 Dreiecke, 52 kB**, aus dem Archiv von Google Poly („3 Dreams of Black“, Google Data Arts Team, **CC BY 3.0**, bezogen über [Poly Pizza](https://poly.pizza/m/kI1DWCUxVU)). Herkunft, Lizenz und Bedingungen stehen in [`assets/auto_LICENSE.md`](assets/auto_LICENSE.md).

**Warum kein BMW.** Ein Modell mit Niere oder Stern aus dem Netz ist praktisch immer die Nachbildung einer geschützten Marke und eines geschützten Designs, hochgeladen ohne Erlaubnis des Herstellers. Dass der Hochladende eine CC-Lizenz daraufschreibt, ändert daran nichts – er kann nicht lizenzieren, was ihm nicht gehört. Für ein Spiel, das offen auf GitHub Pages liegt, ist das kein gangbarer Weg. Ein Kombi ohne Marke ist ohnehin das Richtige: Genau damit fährt man an den Fluss.

**Was das Spiel daran ändert.** Drei Dinge, und alle drei sind nötig:

- **Die Maße.** Das Modell ist von 2010 und stilisiert – 2,42 m breit bei 1,44 m Höhe. Das ist kein Auto, das ist ein Brotlaib. Es wird deshalb **achsenweise** gezogen, nicht gleichmäßig: 1,90 m breit, 1,30 m hoch, 4,62 m lang. Die Werte kommen aus der gemessenen Hülle des geladenen Netzes, nicht aus einer Konstante – ein anderes Modell an derselben Stelle würde genauso eingepasst.
- **Die Räder.** Das Modell hat keine. Ohne sie liegt eine Karosserie im Gras. Die Karosserie kommt deshalb 22 cm hoch auf Achshöhe, und darunter setzt das Spiel vier Reifen mit Felgen – dazu Dachträger und Rutenrohr, denn ohne das Rohr ist es irgendein Auto und nicht das eines Anglers.
- **Die Farbe.** Die eingebettete Textur ist **grau**. Sie trägt Fenster, Leuchten und Zierteile; der Lack kommt über `material.color` aus dem Spiel. Darum ist derselbe Wagen im Winter beige und sonst grün, ohne eine zweite Datei.

**Der Kästen-Kombi ist nicht weg, er ist der Rückfall.** Das Modell kommt asynchron; bis es da ist – und falls es gar nicht kommt – stehen die 57 Kästen auf dem Platz. Nachgemessen durch einen erzwungenen Fehlschlag: 57 Teile statt des Netzes, und der Platz bleibt besetzt. Nach dem ersten Revier liegt das Modell im Speicher und ist in 0 ms da.

Dafür sind **`GLTFLoader.js` und `BufferGeometryUtils.js` aus three.js r160 (MIT)** dazugekommen, zusammen 140 kB in `js/vendor/`, mit demselben Handgriff eingepasst wie der schon vorhandene `FBXLoader` – der `three`-Import zeigt auf die mitgelieferte Datei. Geladen werden sie erst, wenn ein Revier aufgebaut wird (`import()`), nicht beim Start.

### Das Auto fährt

Es stand zwei Commits lang auf dem Kies herum. Jetzt kann man einsteigen: Wer näher als 3,8 m herankommt, bekommt den Knopf **Einsteigen**, und von da an führt der Stick nicht mehr die Beine, sondern Gas und Lenkung. Hoch und runter ist Gas und Bremse, seitlich wird gelenkt – und gelenkt wird nur, solange sich etwas dreht. **Ein stehendes Auto lenkt nicht.**

Kein Fahrzeugmodell mit Federung und Reifenschlupf: Beschleunigung, Rollwiderstand, Lenkung mit Griff, der mit der Geschwindigkeit kommt. Bremsen geht schneller als beschleunigen (9,5 gegen 6,2 m/s²), rückwärts bleibt langsam (4,2 gegen 12,5 m/s). Das reicht für einen Kombi auf einem Feldweg, und mehr soll es nicht sein. Die Neigung kommt aus dem Gelände: zwei Meter vor und hinter der Achse abgetastet, dazu quer – so legt sich der Wagen in die Böschung, statt wie ein Brett darauf zu liegen. Die Räder drehen sich mit der gefahrenen Strecke; ohne das rutscht er über den Kies, als hätte er Kufen.

#### Die Straße

Sie beginnt am Kiesplatz, läuft am Ufer hinunter, geht bei `z = 30` **über die Brücke** auf die andere Seite und verlässt das Revier bei `Z_RAND = 62`. Gemessen über alle 19 Reviere: 53 bis 66 m lang, nirgends steiler als 9 %, und an keiner Stelle unterbrochen.

Sie liegt wie der Pfad im Gelände selbst – **außer über dem Fluss.** Dort würde aus der Fahrbahn ein Damm quer durchs Wasser, denn das Bodengitter deckt auch das Flussbett ab. Die Brücke ist stattdessen ein eigenes Netz, und das Auto erfährt seine Höhe aus `strasseY`: über dem Wasser **ist** es das Deck, an Land der Boden. Brücke und Straße rechnen dabei mit derselben Zahl (`river.bruecke.y`) – vorher stand die Höhe zweimal da, einmal im Flussmodell und einmal beim Zeichnen.

Die Brücke wird **quer überfahren, nicht schräg.** Der erste Entwurf ließ die Straße diagonal hinüberlaufen; das Deck ist vier Meter breit, die Fahrbahn zwei, und der Wagen wäre nach drei Metern danebengefahren. Jetzt liegen die drei mittleren Knoten alle auf der z-Linie der Brücke.

**Gefahren wird nur auf der Straße und auf dem Platz.** Nicht aus Strenge: Querfeldein stehen Bäume, die Kamera landet im Laub, und nach zwanzig Metern steht man im Fluss – beim ersten Versuch genau so geschehen. Dafür darf man auf der Straße auch **zu Fuß** gehen. Wer unten aussteigt, muss zurückkommen können.

#### Was dabei kaputtging

**Die Kamera saß im Auto.** Sie hängt sonst 3,9 m hinter dem Angler und weicht Bäumen aus; steht er *in* einem Hindernis, blendet sie auf seine eigene Sicht um. Der Wagen steht aber selbst als Kreis in dieser Liste, damit sie nicht durchs Blech fährt – wer einsteigt, sitzt also per Definition in einem „Busch". Das Bild zeigte das eigene Dach. Am Steuer gilt die Ausweichregel jetzt nicht, der Arm wächst auf 8,4 m und die Kamera steigt auf 3,6 m.

**Und sie schaute in die falsche Richtung.** Der Kameraarm hängt an `S.yaw`, der Blickrichtung des Anglers – die zeigte beim Einsteigen irgendwohin, und man sah dem Auto beim Wegfahren zu. Jetzt folgt `S.yaw` der Fahrtrichtung weich nach.

**Der Motor** ist ein tiefes Rauschen, dessen Filter mit der Drehzahl aufmacht (170 bis 690 Hz). Mehr braucht ein Dieselkombi aus zwanzig Metern nicht – erkennbar ist er am Grollen, nicht an den Zylindern.

Am Talausgang fährt man weiter – in den Ort.

### Der Ort, und die Angelkarte

Am Ende jeder Talstraße liegt dasselbe Dorf: ein Kiesplatz, vier Häuser, ein Revierbrett, und der **Outfitter**. Dort löst man die Angelkarte für die nächste Strecke.

**Das ist der Grund, warum es den Ort gibt.** Vorher sprang das nächste Revier auf, sobald der letzte gefehlte Fisch im Kescher lag – mitten im Fangdialog, als Nebensatz zwischen Erfahrungspunkten. Jetzt ist die Strecke **durch**, und die Karte dafür holt man sich: Auto, Straße, Brücke, Dorf, Laden. Das ist ein Weg, und ein Weg ist eine Belohnung.

Technisch sind das zwei Zahlen statt einer:

| | |
|---|---|
| `save.frei` | was **verdient** ist – steigt am Wasser, sobald alle Aufgaben einer Strecke erfüllt sind |
| `save.unlocked` | was **befischbar** ist – steigt nur beim Outfitter |

Alles übrige im Spiel fragt weiter `save.unlocked`, also ändert sich an keiner anderen Stelle etwas. Alte Spielstände bekommen `frei = unlocked`: Wer eine Strecke schon offen hatte, soll sie nicht zurückbekommen.

#### Ein Dorf, das sich für ein Revier hält

Der Ort ist kein zwanzigstes Revier – es gibt kein Wasser, keine Fische, keinen Besatz. Aber hätte er gar nichts mit einem Revier gemein, müsste an hundert Stellen im Spiel „falls kein Fluss da ist" stehen: Wattiefe, Bodenhöhe, Scheuchradius, Klang, Kamera – alle fragen `river`.

`makeOrt()` liefert deshalb ein Modell **mit derselben Form wie `makeRiver`**: `heightAt`, `depthAt`, `off`, `cx`, `halfW`, `lies`, `rocks`. Das Wasser ist null tief, der Fluss unendlich weit weg, die Standplatzliste leer. Damit stimmt alles übrige von selbst, und der Ort braucht genau drei Sonderfälle: wo man gehen darf, wo man fahren darf, und was der Knopf tut.

**Was dort steht:** Angelladen, Gasthaus, zwei Wohnhäuser, Scheune. Ein Haus ist dabei **nicht ein Kasten mit Dach**: Es hat einen Sockel, der unten vorsteht, Fenster mit Laibung, Sprosse und Bank, einen Türrahmen mit Vordach, einen Dachüberstand und einen Schornstein. Erst diese Kanten machen aus einem Quader ein Gebäude – das Auge sucht sie, und wo sie fehlen, sieht es den Quader. Am Platz steht das **Revierbrett** mit kleinem Vordach, ringsum 260 Fichten.

#### In den Laden geht man hinein

Der Angelladen ist das einzige Haus mit einem Innen. Er besteht darum nicht aus einem Block, sondern aus **vier Wänden mit einer Tür**: Dielenboden, Decke, Tresen quer im Raum, ein Regal mit Schachteln, eine Lampe darunter. Die Kollision kennt den Unterschied – durch eine Wand geht man nicht, durch die Tür schon, und über den Tresen auch nicht.

**Dahinter steht der Outfitter, und er sieht aus wie du.** Es ist dieselbe Figur, dasselbe Hemd, derselbe Hut – das ist kein Sparen, sondern richtig: In so einem Tal sieht der hinter dem Tresen aus wie der davor. Technisch ist es ein Klon der geladenen Anglerfigur, mit zwei Eigenheiten:

- **Die Ruhelage muss zurückgeholt werden.** Geklont wird die Figur mitten in ihrer Haltung; ohne das stünde der Händler genau so da, wie der Spieler im Augenblick des Klonens stand.
- **Die Arme werden gezielt, nicht gedreht.** Der erste Versuch drehte sie um eine Weltachse – der Händler blieb in der T-Haltung stehen, weil die richtige Achse davon abhängt, wie die Figur steht. `boneAim` weiß das von selbst; es ist dieselbe Funktion, mit der auch der Spieler seine Arme führt.

**Er schaut einen auch an.** Die erste Fassung drehte ihn um 180 Grad - gedacht als "er steht hinter dem Tresen, also andersherum". Er redete mit dem Regal. Gemessen statt geraten: Die Figur schaut in ihrer Gruppe nach +z, der Kunde steht bei groesserem z, also ist die Drehung des Ladens die richtige und sonst nichts. Geprueft wird es jetzt mit dem Skalarprodukt zwischen seiner Blickrichtung und der Richtung zum Spieler - es ist 1,00.

**Und man steht auf den Dielen, nicht darin.** Der Laden hat einen Sockel: Drinnen liegt der Boden einen halben Meter ueber der Wiese. Das Gelaende wusste davon nichts und gab auch im Laden die Wiesenhoehe zurueck - man stand bis zu den Knien im Holz. Der Zuschlag gehoert aber *nicht* ins Gelaende: Aus `heightAt` wird die Bodenplatte gebaut und die Hoehe des Ladens selbst bestimmt, der Laden stuende damit einen halben Meter zu hoch und seine eigene Bodenplatte laege genau in den Dielen, Flaeche auf Flaeche. Er gehoert allein unter die Fuesse, und dort holt ihn `bodenPlus`. Vor der Tuer liegen zwei Stufen, deren Hoehen nicht geraten sind, sondern auf derselben Rampe liegen - sonst stuende man neben dem Stein in der Luft.

**Die Kamera musste mit.** Ihr Arm ist 3,9 m lang, der Laden 9 m tief – drinnen steckte sie in der Rückwand, und das Bild war braun. Im Laden rückt sie auf 1,75 m auf und tiefer, und der seitliche Versatz zur Flussmitte fällt weg: Es gibt dort keine, und der Händler stand dadurch am Bildrand statt vor einem.

**Wo man was tut:** Am Tresen im Laden erscheint der Knopf für den Outfitter, am Tresen in der Gaststube einer für Opas Seiten, am Brett am Platz einer für die Talstraße. Die Straße nach Süden führt wieder hinaus – und zwar ans eigene Wasser; wohin es sonst gehen soll, sagt man vorher am Brett.

### Das Tal, Stufe fuer Stufe

Die Richtung war: weniger Menue, mehr Weg. Man soll nicht aus einer Liste ein Revier waehlen, sondern hinfahren. Das ist in Stufen gebaut, und hier steht, wo sie stehen — damit die Liste nicht nur im Gespraech existiert.

| | | |
|---|---|---|
| **1** | Der Weg zum Wasser | **steht** — Parkplatz an der Strasse, Pfad ans Ufer, Zaun mit Durchlass, Bruecke |
| **2** | Das Auto faehrt | **steht** — Lenkung, Beschleunigung, Gelaendeneigung, Ein- und Aussteigen |
| **4** | Der Ort am Talausgang | **steht** — Strasse, Platz, Haeuser, zwei davon begehbar, Angelkarte und Geraet kosten Geld |
| **3** | Das Dorf ist bewohnt | **steht** — zwei Leute gehen ihre Wege ueber Platz und Strasse, einer liest am Brett, drei Gaeste sitzen in der Gaststube. An der Strecke bleibt es bewusst still: Das Wasser gehoert dem Spieler. |
| **5** | Die Zeit laeuft ueber den Tag hinaus | **offen** — bisher endet alles mit dem Abend. Im Gasthaus uebernachten, am naechsten Morgen anderes Wetter, Bedingungen, die sich ueber Tage drehen statt ueber Stunden. Der Gastraum steht jetzt dafuer bereit; das Bett fehlt. |

Kleiner, aber offen: Die drei uebrigen Haeuser am Platz sind Kulisse. Das obere Stockwerk des Gasthauses ist von aussen zu sehen und von innen nicht zu erreichen. Und die Fensterscheiben sind dunkle Flaechen ohne Spiegelung — von aussen sieht ein Fenster darum aus wie ein Loch.

#### Ein Bauplan, zweimal gebaut

Der Laden war das einzige Haus mit einem Innen, und sein Mauerwerk stand als ein langer Block Code mitten im Dorf. Als das Gasthaus dazukam, war die Frage nicht, ob man das kopiert, sondern wie man es *nicht* kopiert: Zwei Bauanleitungen für dasselbe Haus stimmen eine Weile überein und dann nicht mehr, und die Korrektur am Mauerwerk macht man beim zweiten Mal nicht.

Jetzt steht in `ORT.innen` eine Liste begehbarer Häuser, und `schale(L)` baut daraus Sockel, Stufen, Dielen, vier Wände mit einer Öffnung, Decke und Dach. Unterschiedlich ist nur, was darin steht.

**Die Tür sitzt bei jedem im örtlichen +z.** Das klingt nach Einschränkung, ist aber der Grund, warum es nur einen Bauplan gibt: Wohin die Tür in der Welt zeigt, entscheidet allein `ry`. Das Gasthaus steht eine Vierteldrehung weiter, und schon schaut seine Tür nach Westen zum Platz. Der erste Entwurf hatte dafür eine Angabe „Türseite" und in jeder Formel eine Fallunterscheidung — das waren zwei Baupläne, die sich nur zufällig ähnlich sahen.

**Und dabei fiel ein Fehler auf, der vorher nicht auffallen konnte.** Die Funktion, die Weltkoordinaten in Hauskoordinaten umrechnet, drehte mit dem *negativen* Winkel zurück statt mit demselben — sie war nicht die Umkehrung dessen, wie `world.js` zeichnet. Beim Laden merkte das niemand, weil er `ry = 0` hat und beide Formeln dann dasselbe liefern. Beim gedrehten Gasthaus lag der Tresen danach quer durch den Raum an einer Stelle, wo gar keiner steht, und man blieb mitten im Gastraum hängen.

#### Türen, die aufgehen

Eine aufgemalte Tür ist eine Lüge, die man beim ersten Versuch bemerkt. Beide Türen hängen jetzt an einer Laibung und schwingen nach innen auf, sobald jemand auf 2,8 m herankommt — ohne Knopf, denn eine Tür, die man erst anklicken muss, ist ein Schalter mit einem Türblatt davor. Der Winkel läuft über eine glatte Blende, sonst schnappt sie auf wie ein Brett, das umfällt. Den Häusern ohne Innen hat das die aufgemalten Türen genommen: Wer eine Tür sieht, will hindurch.

#### Die Gaststube

Tresen mit Flaschenregal, vier Tische mit Bänken, ein Kamin, und dahinter der Wirt. Es ist dieselbe Figur wie der Outfitter — in diesem Tal sieht der hinter dem Tresen eben aus wie der davor —, aber mit **braunem Hemd**: Zwei Leute im selben Dorf mit demselben Hemd hätte man für einen Fehler gehalten, und zu Recht. Umgefärbt wird nur die Körpertextur, nicht der Kopf, sonst bekäme er ein braunes Gesicht.

**Die Einrichtung steht in `ORT`, nicht in `world.js`** — in örtlichen Koordinaten, und Bau *und* Kollision lesen dieselbe Liste. Zwei Listen wären zwei Wahrheiten, die eine Weile übereinstimmen, und dann geht man durch den Tisch, den man sieht.

**Der Kamin war zuerst eine Steinplatte mit einem Feuer davor** — das sah aus wie ein Brett, an dem es brennt. Eine Feuerstelle ist eine Öffnung: zwei Wangen, ein Sturz darüber, hinten eine rußige Platte, das Feuer dazwischen und darüber der Rauchfang bis zur Decke.

Das Holz der Möbel bekam außerdem eine eigene Kachelung. Dieselbe Rindentextur über einen neun Meter langen Tresen gezogen ergibt Flecken von anderthalb Metern — das sieht aus wie Erde, nicht wie Holz.

#### Die Arme gehen mit

Der Angler hielt immer eine Rute — auch wenn gar keine im Bild war. Die zwei Arme werden nämlich von `setRig` geführt: die Rechte an den Griff, die Linke an die Schnur. Im Dorf und am Steuer blieb diese Haltung stehen, und über der Hüfte bewegte sich beim Gehen nichts. Das war das Unnatürlichste am ganzen Dorf.

Jetzt gilt: **Ist die Rute weggepackt, führt `poseAngler` die Arme, und `setRig` lässt sie in Ruhe.** Ohne diese zweite Hälfte wäre es wirkungslos gewesen — `setRig` läuft später im Bild und hätte die Arme jedes Mal wieder an die unsichtbare Rute gestellt.

Sie hängen dann und schwingen **gegengleich zum Bein derselben Seite** — rechter Arm vor, wenn das rechte Bein hinten ist. Das ist keine Schätzung: Gemessen über 40 Bilder beträgt die Korrelation zwischen rechter Hand und rechtem Fuß **−0,90**, die Hand legt dabei 55 cm zurück. Der Ausschlag hängt am selben Maß `A` wie die Beine, also steht auch der Arm still, wenn der Angler steht.

**Mit Rute in der Hand schwingt die freie Hand leicht mit** — 12 cm statt 55 —, aber nur, solange sie nichts zu tun hat. Führt sie die Schnur oder drillt sie einen Fisch, bleibt sie, wo sie hingehört. Die Rutenhand rührt sich ohnehin nicht vom Griff: gemessener Abstand zum Griffstück über 40 Bilder 0,125 bis 0,128 m.

#### Acht Leute statt zwei

Das Tal hatte zwei Menschen, und beide standen hinter einem Tresen. Das fiel nicht auf, solange man durchgefahren ist — und sofort, als man zum ersten Mal auf dem Platz stand. Ein Dorf, auf dessen Straße sich nichts rührt, ist eine Kulisse mit Türen.

**An der Strecke bleibt es still.** Das war die erste Entscheidung und sie fiel gegen das Naheliegende: Fremde Angler am Wasser wären die auffälligere Änderung gewesen. Aber das Wasser ist das, was der Spieler für sich hat; wer dort Gesellschaft bekommt, bekommt Konkurrenz, und darum ging es nicht. Belebt wird das Dorf.

Jetzt gehen zwei ihre Wege — einer über den Platz an beiden Türen vorbei, einer die Durchgangsstraße hinunter —, einer steht am Brett und liest, und in der Gaststube sitzen drei Gäste an den Tischen.

**Es ist dieselbe Figur wie der Angler**, geklont wie der Händler. Was ihr fehlte, war ein Weg und ein Schritt. Beides steht in `ORT`: `LEUTE` hält die Wege in Ortskoordinaten, `gaeste` die Plätze an den Tischen — in denselben örtlichen Koordinaten wie die Möbel, also sitzt niemand dort, wo keine Bank steht.

**Die Wege laufen im Kreis**, der letzte Punkt ist der erste. Ein Weg, der endet, zwingt die Figur zum Umdrehen, und eine Figur, die auf der Stelle kehrtmacht, sieht aus wie ein Fehler statt wie ein Spaziergang. An den Ecken dreht sie weich ein, aus demselben Grund.

**Wer dem Spieler in die Quere kommt, bleibt stehen.** Gemessen: Ausschlag 1,00 auf dem Weg, **0,002** mit dem Spieler davor, 0,000 m Weg in 1,2 Sekunden, und wieder 1,00, sobald er weggeht. Anhalten ist hier besser als eine Kollision — eine Figur, die einem die Gasse versperrt, ärgert mehr als eine, durch die man im Notfall hindurchgeht.

**Das Vorzeichen des Armschwungs war nicht zu erschließen.** Das rechte Bein läuft auf `ph + π`, der rechte Arm also scheinbar auf `ph` — gemessen kam dabei eine Korrelation von **+0,89** heraus: Arm und Bein schwangen gleichsinnig, der Gang sah aus wie Marschieren. Umgedreht ergibt sich **−0,89**, Fußweg 0,68 m, Handweg 0,32 m. Dieselbe Messung wie beim Spieler, und dasselbe Ergebnis.

**Ein Fehler fiel dabei nebenbei heraus.** Die Arme werden auf eine Richtung gezielt, und `boneAim` schreibt unterwegs in denselben Streuvektor `_v2`, in dem der Händler seine Blickrichtung hielt. Sein linker Arm klappte also herunter — und zielte dabei die Variable um, aus der danach sein rechter gerechnet wurde. Der rechte Arm zeigte seither dorthin, wo zuletzt der linke Unterarm hingezeigt hatte. Jetzt rettet `armeRunter` die Richtung in eigene Vektoren.

**Beide Vorzeichen der Beine waren falsch, und es fiel erst im Bild auf.** Bei `boneSwing` um die Rechte der Figur dreht ein positiver Winkel nach **hinten**. Das stand nirgends, und die Formel, von der ich abgeschrieben habe, nahm das Gegenteil an. Die Folge: Die Knie knickten nach hinten durch, und gebeugt wurde im Abstoß statt im Durchschwingen — es sah aus, als brächen sich die Leute beim Gehen die Knie.

Nachgemessen wird der **Abstand des Knies von der Linie Hüfte–Knöchel**, in Blickrichtung. Beim Menschen liegt das Knie vor dieser Linie; liegt es dahinter, knickt es verkehrt herum.

| | vorher | jetzt |
|---|---|---|
| Knie beim Gehen, über eine Schrittfolge | −0,160 bis −0,000 m | **+0,041 bis +0,204 m** |
| Fußweg | 0,67 m | 0,67 m |
| Handweg | 0,32 m | 0,32 m |
| Hand ↔ Fuß | −0,89 | −0,89 |

Dass die Zahlen für Hand und Fuß gleich blieben, ist kein Zufall: Mit den Beinen dreht sich auch die Phase des Armschwungs um, also mussten die Arme mit. Vorher hatte ich sie nach der Messung allein umgedreht — da waren beide falsch und zueinander richtig.

**Dieselbe Zeile steht beim zweiten Spieler.** Von dort habe ich sie abgeschrieben, und dort ist sie seit Monaten falsch: Dem Mitspieler knicken die Knie nach hinten durch, sobald er zu Fuß geht. Gesehen hat es niemand — er steht meistens zwanzig Meter weit weg und watet mehr, als er läuft. Jetzt stimmt es bei beiden.

**Und die Gäste saßen nicht, sie knieten rückwärts** — derselbe Fehler, dieselbe Achse. Dazu kam ein Rechenfehler: Die Hüfte einer stehenden Figur liegt 0,85 m über ihren Füßen, die Bank 0,52 m über den Dielen, macht 0,33 m zum Absetzen. Gemessen schwebten die Knöchel dabei 14 cm über dem Boden. Mit 0,39 m sitzt die Hüfte 1 cm in der Bank und der Knöchel 8 cm über den Dielen — also genau auf der Sohle. Der Oberschenkel liegt waagerecht, 40 cm vor der Hüfte; das Knie 0,22 m vor der Linie.

**Was es kostet:** acht Figuren, 57 000 Dreiecke. Gemessen mit `render()` + `gl.finish()`, vierzigmal, Median — einmal mit und einmal ohne die Figuren, im selben Bild:

| | ohne | mit |
|---|---|---|
| Gaststube (drei Gäste und der Wirt im Bild) | 1,5 ms | 2,2 ms |
| Dorfplatz | 1,4 ms | 1,4 ms |

Auf dem Platz ist es nicht zu messen, in der Gaststube kostet es ein gutes halbes Bild von sechzehn. Das Rauschen der Messung liegt bei etwa ±0,3 ms.

#### Ein Fenster sah aus wie ein Loch

Von außen war jede Scheibe im Dorf schwarz. Nicht dunkel — schwarz, ohne jede Spiegelung, wie ein Loch in der Wand. Der Grund war ein Denkfehler im Material: Das Glas stand als **Metall** in der Szene (`metalness 0.9`) mit einer fast schwarzen Grundfarbe.

Bei einem Metall färbt die Grundfarbe die Spiegelung. `0x1b242a` sind etwa zehn Prozent Grau, also kam vom Himmel ein Zehntel an — und ein Zehntel Himmel ist Schwarz. Glas ist aber kein Metall. Als Dielektrikum hat es eine feste Grundreflexion, die zum streifenden Blick hin zunimmt, und darunter liegt das dunkle Zimmer. Genau so sieht ein Fenster aus:

```js
const glas = mat(0x2b3a46, { ro: 0.06, me: 0, roh: true });
glas.envMapIntensity = 2.2;   // die Umgebung ist ein Himmelsbild; eine Scheibe darf sie zeigen
```

Die Umgebung war die ganze Zeit da — `scene.environment` ist eine PMREM-Aufbereitung desselben Himmelsbildes, das über dem Tal hängt. Sie kam nur nicht durch.

#### Durch den Giebel sah man hindurch

Über der Wandkrone spannten sich bisher nur die zwei Dachplatten, und das Dreieck darunter war offen: Von der Schmalseite sah man unter das Dach und durch das Haus hindurch. Ein Haus, durch das man durchsieht, ist kein Haus.

Das Giebelfeld ist das **einzige Teil im Dorf, das kein Quader ist** — ein Dreieck lässt sich aus Quadern nur stufig bauen, und eine Treppe im Giebel sieht man sofort. Es ist eine `Shape` mit drei Punkten, 22 cm tief extrudiert, zweimal gesetzt. Der Flächen-Scanner prüft nur Quader und sieht es darum nicht; dafür steht es frei vor der Wandkrone statt bündig darin.

#### Drei leere Wände je Haus

Fenster saßen nur in der örtlichen **+z**-Wand. Solange man an den Häusern vorbeifuhr, fiel das nicht auf. Seit man im Dorf zu Fuß geht, geht man um sie herum — und stand vor drei leeren Flächen.

Der Helfer rechnet ohnehin alles aus `ry`, also ist eine zweite Seite nur ein anderes `ry`: `ry + π` für die gegenüberliegende Giebelwand, `ry ± π/2` für die beiden Traufseiten, wo die Länge der Wand nicht `w`, sondern `d` ist. Vier Zeilen Tabelle statt eines Sonderfalls je Wand. Die Scheune behält ihre zwei Giebelfenster: In eine Scheune gehört Heu, nicht Aussicht.

Dazu kamen **Fensterläden**, aufgeklappt an der Wand, mit zwei Querriegeln. Sie bringen Farbe, und sie bringen eine zweite Tiefe — ohne sie ist die Fassade eine Fläche mit Löchern darin.

#### Dreimal dasselbe Haus

Die drei Kulissenhäuser standen im selben Grauweiß, mit derselben Dachneigung, in derselben Größenordnung. Sie sahen aus wie dreimal dasselbe Haus, und genau das waren sie auch. Jetzt steht in `ORT.haeuser` je eine Putzfarbe und eine Ladenfarbe:

| | Putz | Läden |
|---|---|---|
| Haus am Platz | warmer Ocker `0xdfc9a2` | Dunkelgrün `0x3f5a46` |
| Haus talauswärts | kühles Grau `0xccd3cf` | Ochsenblut `0x8a3f33` |
| Angelladen | heller Putz | Blaugrau `0x3d5566` |
| Scheune | Holz | keine |

Am Haus am Platz liegt außerdem ein **Holzstoß** an der Wand, achtzehn Scheiter unter einem Pultdach. Keine Tür — wer eine Tür sieht, will hindurch —, aber ein Zeichen, dass hier jemand wohnt, und es bricht die Kante des Kastens.

**Was es kostet:** 241 Teile und 2 868 Dreiecke mehr im Dorf (663 → 904 Netze, 272 014 → 274 882 Dreiecke). Gemessen auf dem Platz, `render()` + `gl.finish()`, 45-mal, Median: **1,3 ms vorher, 1,1 ms jetzt** — der Unterschied liegt unter dem Rauschen von etwa ±0,3 ms, weil die Teile klein sind und alles ohnehin dieselben paar Materialien teilt. Der Flächen-Scanner meldet im Dorf **0 Treffer** bei 571 geprüften Quadern.

#### Das Tor

An drei Stellen schlägt die Fahrt um: am Talausgang jedes Reviers, wo der Wagen ins Dorf abbiegt, und an den beiden Enden der Talstraße. Dort blendet das Bild ab, eine halbe Sekunde später steht man woanders — und dort stand bisher nichts. Jetzt steht dort ein Ring, und man fährt durch ihn hindurch, während es abblendet.

**Der Ring ist flach, kein Schlauch.** Außen ein Zylindermantel, innen einer, davor und dahinter je ein Kreisring. `TorusGeometry` wäre eine Zeile gewesen, hat aber einen runden Querschnitt — und genau daran erkennt man das falsche Tor. Außen 3,45 m, innen 2,45 m, 80 cm tief.

**Er steckt 55 cm im Boden.** Die Mitte liegt auf `Ri + 0,1`, nicht auf `Ro + 0,1`: Damit fängt die Öffnung knapp über der Fahrbahn an statt einen Meter darüber, und der Wagen fährt hindurch statt dagegen. Nachgesehen an allen drei Stellen — Straße ja, Abstand zum nächsten Haus über 30 m: Das Tor hat keine Kollision, es steht nur da.

**Die Chevrons sitzen auf beiden Seiten.** Die erste Fassung hatte sie nur vorn, und weil `ry` aus dem Straßenzug kommt, zeigte „vorn" ins Dorf: Beim Hinfahren sah man neun graue Klötze. Durch dieses Tor fährt man in beide Richtungen, also gibt es keine Rückseite. Aus demselben Grund steht das Licht **in** der Ringebene statt davor.

**Der Ereignishorizont ist ein Gitter, kein Kreis.** `CircleGeometry` hat den Mittelpunkt und den Rand und nichts dazwischen — nichts, was waben könnte. Stattdessen ein 28×28-Raster, dessen äußere Punkte auf den Radius gezogen werden: innen ein Netz, außen trotzdem rund. Gewabert wird aus drei Sinuswellen, einer von innen nach außen laufenden, einer um die Mitte kreisenden und einer kurzen schnellen darüber. Eine einzelne Welle sieht man als Welle; drei, deren Perioden sich nicht teilen, sieht man als Bewegung.

**Die Normalen werden absichtlich nicht nachgerechnet.** Das war die einzige Stelle, an der das Tor wirklich etwas kostete:

| | zwei Tore, je Bild |
|---|---|
| Verschieben **und** `computeVertexNormals()` | 0,398 ms |
| nur verschieben | **0,143 ms** |

Zwei Drittel der Rechenzeit für etwas, das man nicht sieht: Die Fläche leuchtet aus der Emissionskarte, und emittiertes Licht kennt keine Normale. Die Wellen zeigen sich im Umriss und im schrägen Blick, und dafür reicht die Verschiebung allein.

**Das Flimmern kommt aus einer Leinwand.** 220 helle Fetzen auf Spiralarmen, nach außen dünner werdend, einmal auf ein 256er-Canvas gezeichnet und als `map` **und** `emissiveMap` gelegt; gedreht wird die Textur mit 0,07 rad/s. Alle Tore teilen dieselbe — zwei stehen nie so nah beieinander, dass das auffiele.

**Was es kostet:** 4 904 Dreiecke für beide Tore des Dorfes, Rendern auf der Talstraße 0,8 ms ohne und 1,0 ms mit (Rauschen ±0,3 ms), dazu 0,143 ms Rechenzeit. Der Flächen-Scanner meldet im Dorf weiterhin **0 Treffer**, jetzt bei 625 Quadern.

#### Der Flug statt des Ladebalkens

Wer durch ein Tor fährt, soll keinen Fortschrittsbalken sehen. Statt des Ladebildschirms läuft jetzt der Flug durchs Wurmloch: ein Schwall aus der Mitte, dann zehn Ringe aus Lichtfetzen, die auf einen zukommen und über den Bildrand hinauswachsen. In der Mitte steht, wohin es geht.

**Alles ist `transform` und `opacity`, und das ist der ganze Trick.** Diese beiden Eigenschaften animiert der Browser auf dem Compositor, also im eigenen Faden. Der Hauptfaden steht beim Revierwechsel für ein paar hundert Millisekunden still — er baut Fluss, Ufer, Bewuchs und Fische neu —, und genau in dieser Zeit soll etwas zu sehen sein. Ein Canvas, auf das pro Bild gezeichnet wird, wäre eingefroren; eine CSS-Animation auf `transform` läuft weiter.

**Gestrichelt, nicht durchgezogen.** Die erste Fassung hatte geschlossene Ringe, und das sah aus wie Wellen in einem Teich. Der Ereignishorizont besteht aus Fetzen, die auf Kreisbahnen liegen — und genau das ist ein gestrichelter Rand. Ein Wort Unterschied, und aus dem Teich wird ein Tunnel.

**Die Drehung steckt im Bild, nicht in einer Regel je Ring.** Jeder Ring läuft dieselbe Animation, nur 0,11 s versetzt. Weil die Drehung Teil derselben Keyframes ist, stehen die Ringe dadurch auch verschieden weit gedreht: Der Versatz erledigt Tiefe und Drall auf einmal, ohne zehn Sonderfälle.

**Und es geht schnell auf und schnell zu.** Der Ladebildschirm blendet über 0,55 s über — die richtige Zeit für einen Ladebildschirm und die falsche für ein Wurmloch. Beim Tor sind es 0,18 s: Man fällt hinein, man blendet nicht hinüber.

**Dazu der Klang**, drei Schichten: ein weißes Rauschen, das aufreißt und zurückfällt, ein Sägezahn, der von 140 auf 38 Hz absackt, und darunter das stehende Summen des Horizonts. Ein einzelnes Rauschen klingt wie Wind, ein einzelner Ton wie ein Fehler.

**Nicht jede Reise geht durch ein Tor.** „Zurück am Einstieg" ist derselbe Fluss mit neu gesetzten Fischen — da fährt man nirgendwohin, und da bleibt der gewohnte Ladebildschirm.

#### Es ruckelte — und der Regler, der dagegen helfen sollte, konnte es nicht

Erst messen, dann bauen. Das Ergebnis der ersten Runde war eindeutig: Vom ganzen Bild steckten **7,8 von 8,6 ms in `world.update`**, und davon wieder **7,9 ms in `renderer.render`** — die Spielregeln selbst (Fische, Wurf, Haltung, Kamera) kosteten zusammen weniger als eine Millisekunde. `poseAngler` 0,2 ms, `setRig` 0,1 ms. Es lag am Zeichnen.

Gezählt wurden **12,8 Aufrufe von `render` je Bild**. Aufgeschlüsselt nach Aufrufstelle, mit `gl.finish()` nach jedem Durchgang, damit nicht nur die Befehle, sondern auch deren Ausführung gemessen wird:

| Durchgang | Größe | je Bild | Zeit |
|---|---|---|---|
| Hauptbild (mit Schattenkarte) | 1316×928 | 1× | 9,1 ms |
| Szene unter Wasser | 658×464 | 1× | 3,1 ms |
| Spiegelbild | 461×325 | jedes 2. | 2,8 ms |
| elf Nachbearbeitungs-Durchgänge | klein | 1× | zusammen < 0,2 ms |

**Die Nachbearbeitung war unschuldig.** Bloom, Strahlen, Verdeckung, Kantenglättung: elf bildfüllende Durchgänge, und alle zusammen unter 0,2 ms. Wer bei Rucklern zuerst den Bloom abschaltet, schaltet das Billigste ab.

**Und die Auflösung war es auch nicht.** Derselbe Unterwasser-Durchgang, nur in verschiedene Ziele gezeichnet: 658×464 kostete 3,4 ms, 96×68 noch 1,6 ms. Die Schattenkarte mit 1536, 1024 und 768 Pixeln Kantenlänge: kein messbarer Unterschied. Pixel waren nicht das Problem, **Geometrie war es** — und damit konnte der Auflösungsregler nichts ausrichten. Er senkte auf 0,9, merkte zu Recht, dass es nichts brachte, ging zurück und wartete. Die Notbremse dahinter — erst sparsame Nachbearbeitung, dann die Wasser-Durchgänge weg — war aber an einen Reglerstand von 0,77 geknüpft, den es auf so einem Rechner nie gibt. Sie löste nie aus. Jetzt merkt sich der Regler, dass Pixel nicht helfen, und gibt die Bremse frei.

#### Im Dorf wurde ein Fluss gespiegelt, den es dort nicht gibt

Der größte einzelne Fund, und er stand in einer fehlenden Zeile. `buildRevier` legt die Wasserfläche an und schreibt sie nach `this.water`; `buildOrt` räumt die Szene leer, setzt `this.grass = null` — und ließ `this.water` stehen. Der Zeiger verwies danach auf ein Netz, das längst aus der Szene entfernt war, und die Bedingung `fxWater && this.water && sceneRT` war trotzdem wahr. Also lief im Dorf **jedes Bild ein Unterwasser-Durchgang und jedes zweite ein Spiegeldurchgang** — zwei zusätzliche Darstellungen des ganzen Dorfes, für eine Fläche, die gar nicht da war.

Gemessen, abwechselnd hin und her, vier Runden: **6,2 ms je Bild vorher, 2,5 ms nachher.** Eine Zeile.

#### Ein Netz, viele Stücke

Gelände und Wasserfläche waren je ein einziges Netz — 64 976 und 64 000 Dreiecke — und liefen deshalb in **jedem** Durchgang vollständig mit: im Hauptbild, unter Wasser, im Spiegel und in der Schattenkarte. Auch die Hälfte hinter der Kamera, auch die vierzig Meter, die die Schattenkarte gar nicht abdeckt.

Jetzt zerlegt `gitterStuecke()` beide in Stücke (Gelände 4×8, Wasser 1×12). Der Trick ist, dass die Stücke sich **dieselben Puffer teilen**: Jedes bekommt nur einen eigenen Indexblock. Kein Byte mehr Speicher, und vor allem keine Naht — die Normalen stammen aus dem ganzen Netz, berechnet vor der Zerlegung, und die Schnitte laufen auf vorhandenen Gitterlinien.

**Eine Falle steckt darin:** `computeBoundingSphere()` läuft über alle Punkte des Puffers und nicht nur über die benutzten. Ohne eine von Hand gesetzte Hülle wäre jedes Stück so groß wie das ganze Netz gewesen, und der Sichtkegel hätte nichts wegwerfen können — die Zerlegung hätte genau nichts gebracht und 42 Zeichenaufrufe mehr gekostet.

| | vorher | nachher |
|---|---|---|
| Hauptbild, Zeichenaufrufe | 463 | **350** |
| Hauptbild, Dreiecke | 392 945 | **353 939** |
| Schattenkarte, Dreiecke | 197 221 | **165 702** |

#### Schattenkarte und Spiegelbild wechseln sich ab

Die Schattenkarte wurde in **jedem** Bild neu gezeichnet — gemessen 3,5 bis 5 ms, wenn die Grafik langsam war. Dabei bewegt sich darin fast nichts: Die Sonne wandert über Minuten, der Angler geht im Schritttempo. Dreißig Mal je Sekunde reicht.

Also: gerade Bilder zeichnen die Schattenkarte, ungerade das Spiegelbild. Beides lief vorher im selben Bild, und genau diese Bilder waren die langen — jetzt trägt kein Bild mehr beide Lasten auf einmal.

#### Ebene 1 ist nicht die halbe Welt

Der Unterwasser-Durchgang zeichnet „Ebene 1" — gedacht als Grund, Steine, Fische, Angler. Tatsächlich lag dort fast alles: **285 Netze von 285**, Bäume, Büsche, Häuser, die Berge am Horizont. Gesehen wird davon nur, was hinter der Wasserfläche liegt, also was unter die Wasserlinie reicht. Die Regel heißt jetzt: Hülle unterhalb von 0,5 m, sonst raus. 282 Netze werden geprüft, 101 bleiben.

**Eine zweite Regel sah richtig aus und war es nicht.** „Was weiter als zehn Meter neben der Flussmitte steht, fällt auch weg" — das nahm 45 Steine und 19 Uferbänke mit, und das Bild änderte sich auf der halben Fläche. Der Grund steht nicht im Bild, sondern in dessen Tiefenpuffer: Das Wasser berechnet seine Dicke aus `linZ(uDepthT) - fz`. Fehlt dort, was hinter dem Wasser liegt, wird die Dicke unendlich, die Durchsicht geht auf null, und das Wasser deckt zu.

Gemessen als Anteil geänderter Bildpunkte, bei einem Rauschen von 0,3 % (Schnee und Wellen bewegen sich auch ohne Zutun):

| Regel | geänderte Bildpunkte |
|---|---|
| Höhenregel allein | 0,8 % — **nicht vom Rauschen zu unterscheiden** |
| Abstandsregel dazu | 49 % |

Die Abstandsregel ist wieder draußen.

#### Was unter dem Strich herauskam

Abwechselnd gemessen, alter und neuer Stand im selben Durchlauf, ganzes `world.update` mit `gl.finish()`:

| | alt | neu |
|---|---|---|
| Revier (langsamer Zustand der Grafik) | 17,4 / 17,7 / 12,2 / 11,0 ms | **8,9 / 12,6 / 10,8 / 7,6 ms** |
| Dorf | 7,0 / 6,2 / 6,1 / 6,3 ms | **2,4 / 4,0 / 2,5 / 3,0 ms** |

Rund ein Drittel weniger am Wasser, rund 60 % weniger im Dorf. Und eine Erkenntnis fürs nächste Mal: Dieser Rechner schwankt zwischen zwei Zuständen um den Faktor fünf bis acht — dieselbe Szene kostete einmal 1,1 ms und eine Viertelstunde später 9,1 ms. Jede einzelne Messung ist darum wertlos; nur das direkte Hin und Her im selben Durchlauf sagt etwas.

#### Der Flächen-Scanner

Zwei Flächen auf derselben Ebene kann die Grafikkarte nicht auseinanderhalten: Sie sind gleich weit weg, und je nach Blickwinkel gewinnt mal die eine, mal die andere. Das Bild flimmert. Bisher habe ich solche Stellen gesucht, indem ich auf Screenshots gestarrt habe — das findet, was gerade im Bild ist, und sonst nichts.

`tools/flaechen.js` rechnet stattdessen. Es nimmt jeden sichtbaren Quader der Szene, bildet seine sechs Flächen und prüft jedes Paar auf parallel, gleiche Ebene, echte Überlappung. Zwei Verfeinerungen machen aus 188 Meldungen eine brauchbare Liste:

- **Zeigen die Normalen auseinander, ist es ein Stoß.** Wand an Wand, Boden an Wand, Decke auf der Wandkrone: Jede der beiden Flächen steckt im anderen Körper und ist gar nicht zu sehen. Gefährlich ist nur der gleichgerichtete Fall — zwei Oberflächen, die beide nach außen schauen.
- **Gleiches Material heißt unsichtbar.** Es flimmert dann zwischen zwei identischen Bildern. Gezählt, nicht gemeldet.

Beim ersten Lauf im Dorf: 332 Quader, 198 Stöße, 56 stille Paare — und **9 echte Treffer**. Darunter zwei Häuser, die einander einen Meter weit durchwuchsen, Türpfosten, die durch den Sockel in den Boden sanken, und ein Türsturz, der fünf Zentimeter in die Wandstücke daneben ragte. Nach den Korrekturen: **0**.

#### Was ein Bild kostet

Die Bildrate im Dorf war nie gemessen, weil das Browserfenster bei den Versuchen versteckt war und der Browser dann auf 15 Bilder pro Sekunde drosselt — jede Zahl daraus wäre die Drossel gewesen, nicht die Last. (Genau das kam auch diesmal heraus: 66,7 ms Medianabstand, auf die Zehntelmillisekunde regelmäßig.)

Gemessen wird darum, was ein Bild wirklich kostet: `render()` plus `gl.finish()`, vierzigmal, Median.

| | Median | p95 | Zeichenaufrufe | Dreiecke |
|---|---|---|---|---|
| Gaststube | 2,0 ms | 5,3 ms | 43 | 192 000 |
| Dorfplatz | 1,6 ms | 3,1 ms | 43 | 192 000 |
| Ortseingang | 0,5 ms | 0,8 ms | — | — |
| Revier (Vergleich) | 1,3 ms | 2,9 ms | 280 | 307 000 |

Das Dorf liegt also in derselben Größenordnung wie eine Flussstrecke und hat dabei ein Sechstel der Zeichenaufrufe. Es ist kein Leistungsproblem.

#### Die Kopfzeile und die Knöpfe gehören zum Ort

Im Laden stand oben weiter **„Die Rausche · glasklar"** – der Name der Strecke und die Farbe eines Wassers, das dort nicht ist. Jetzt steht dort *Das Dorf*, und von den Bedingungen bleiben nur die, die es auch im Dorf gibt: Licht, Wind, Regen. Keine Wasserfarbe, keine Insektenprobe.

Und die Knöpfe neben dem Stick hatten zwei Bauarten: Der Stein war ein Quadrat mit dem Wort unter dem Zeichen, Outfitter, Auto, Flinte und Zoom waren breite Pillen mit dem Wort daneben – sie hatten nur die Grundform geerbt, die eigene Regel gab es bloß für den Stein. Nebeneinander liest sich das wie zwei Spiele. Jetzt gilt eine Regel für alle sechs; 56 statt 54 Pixel, weil „Aussteigen" und „Angelkarte" sonst nicht unter das Zeichen passen (gemessen: 41 px in 52 px Innenbreite, nichts wird abgeschnitten).

#### Man steigt nicht aus, man fährt

Beim ersten Versuch stand man nach der Fahrt ins Dorf plötzlich neben dem Wagen auf der Dorfstraße, ohne ausgestiegen zu sein – als hätte einen jemand herausgehoben. Jetzt fährt man herein und wieder hinaus; der Wagen rollt mit 3,2 m/s in den Ort, und wer am Ortsausgang anhält, wählt sein Ziel, ohne die Tür zu öffnen. Am Steuer verschwindet auch die Montage aus dem Bild: Rute, Fliegenkästchen und Anhieb-Knopf hatten dort nichts verloren und blieben trotzdem stehen.

#### Was die Karte kostet

Die Angelkarte wird bezahlt. Dazu gibt es Geld, und das hat genau **zwei Quellen und eine Senke**:

| | |
|---|---|
| **Opas Erbe** | 25 € × Staffel je erfüllter Aufgabe. Es lag nicht auf einem Konto, es lag im Tagebuch – wer seine Einträge abarbeitet, bekommt etwas heraus. |
| **Bilder** | 1 € je Punkt, den ein Foto besser ist als das, wofür schon Geld geflossen ist. Verkauft wird beim Outfitter. |
| **Die Karte** | 55 / 110 / 170 / 230 €, je nach Staffel der neuen Strecke. |

**Die Zahlen hängen aneinander, und zwar absichtlich.** Eine Karte wird erst fällig, wenn alle Aufgaben der vorigen Strecke erfüllt sind – und dieselben Aufgaben haben sie gerade bezahlt. Ein Revier bringt drei Aufgaben, also 75 / 150 / 225 / 300 €; die Karte kostet rund zwei Drittel davon. Es bleibt etwas übrig, aber nicht viel.

**Dass daraus keine Sackgasse werden kann, wird nicht im Kopf nachgerechnet, sondern vom Bot bewiesen:** Er bezahlt jede Karte und meldet einen Fehler, wenn die Kasse nicht reicht. Über 20 Läufe × 18 Karten ist das nie vorgekommen; der niedrigste Kassenstand nach einem Kauf war **20 €** (gleich die erste Karte: 75 verdient, 55 bezahlt), der mittlere 205 €.

Die Bilder sind das Taschengeld obendrauf und absichtlich **kein** Teil dieser Rechnung – sonst müsste man fotografieren, um weiterzukommen. Sie geben der Kamera dafür zum ersten Mal einen Zweck über das Album hinaus. Bezahlt wird dabei nach derselben Regel wie bei den Punkten: nur, was ein Bild besser ist als das zuletzt verkaufte. Sonst verkauft man hundertmal dasselbe Reh.

#### Das Gerät kostet auch

Perlen, Vorfächer und Indikatoren hingen bisher allein an der Stufe: hoch genug, und man konnte sie wählen. Jetzt müssen sie auch gekauft werden – beim Outfitter, mit dem Geld, das man sich erfischt hat.

**Die Stufe und der Preis sagen verschiedene Dinge.** Die Stufe sagt, ab wann man etwas überhaupt führen kann; der Preis, ob man es sich gerade leisten will. Beides muss erfüllt sein, und im Rig steht entsprechend entweder „ab Stufe 12" oder „beim Outfitter – 60 €".

| | |
|---|---|
| Perle 3,5 / 4,0 mm | 30 / 55 € |
| Vorfach 0,18 / 0,12 / 0,10 mm | 30 / 35 / 60 € |
| Indikator Loon / Airlock / Oros / Thingamabobber | 40 / 60 / 80 / 100 € |
| Bindematerial | 10 Stück für 55 € |

**Das Anfangsgerät ist frei:** 2,5er- und 3er-Perle, 0,16er- und 0,14er-Spitze, Wolle und Klebeschaum. Damit kann man fischen. Alles Weitere ist eine Entscheidung – und das ist der Punkt: Vorher war das Rig eine Liste von Dingen, die irgendwann von selbst aufgingen.

**Der Bot kauft jetzt mit.** Braucht eine Aufgabe eine 3,5er-Perle, legt er sie hin, wenn die Kasse reicht, und fischt sonst weiter und kommt später wieder. Gemessen über 20 Läufe: alle vier bezahlten Teile werden in **jedem** Lauf angeschafft, und 48-mal reichte es zunächst nicht – ohne dass ein einziger Lauf stecken blieb. Genau das soll Geld tun: aufhalten, nicht aussperren. Der Kassenstand nach einem Kartenkauf ist dadurch von 205 € im Mittel auf **85 €** gefallen, im schlechtesten Fall auf 10 €.

**Alte Spielstände** rechnen ihre Kasse nach: für jede schon erledigte Aufgabe der Lohn, abzüglich der Karten, die sie dafür ohnehin schon haben. Gerät, das sie bisher frei wählen konnten, müssen sie allerdings einmal kaufen – das ist der Preis dafür, dass Geld jetzt etwas heißt.

Nachgemessen mit dem Durchspiel-Bot (20 Läufe), der die Fahrt zum Outfitter an der richtigen Stelle mitspielt und die Karte bezahlt: 0 Fehler, 20 von 20 spielen alles durch, **18 Angelkarten je Lauf** – genau eine je Streckenwechsel –, 59 Aufgaben, 21 Seiten, keine fehlende.

### Eine Tür, nicht zwei

Das Dorf, der Wagen, die Talstraße, der Laden mit der Angelkarte: ein Weg, über mehrere Abende gebaut, und er war die ganze Zeit **optional**. Denn im Tagebuch stand bei jedem freigefischten Revier ein Knopf „Hier fischen", und ein Tipp darauf setzte einen hin — jederzeit, von überall, in 600 ms Ladeschirm.

Zwei Wege zum selben Ziel sind kein Komfort. Der kürzere gewinnt immer, und der längere ist damit nicht etwa eine Alternative, sondern Kulisse: etwas, das man sich ansieht, wenn man gerade Lust hat, und nie wieder. Dafür war er zu teuer.

Jetzt gilt eine Regel: **Das Tagebuch sagt, was zu tun ist. Das Brett sagt, wohin es geht.**

| | vorher | jetzt |
|---|---|---|
| Tagebuch, Reviere & Aufgaben | 18 Karten, je ein Reiseknopf | dieselben Karten, **kein** Reiseknopf — „Du bist hier" / „Karte gelöst" |
| Tagebuchseite nach dem Freischalten | „Zum Revier wandern" / „Staffel beginnen" | „Weiter" |
| Brett am Dorfplatz | öffnete dasselbe Tagebuch wie der Knopf oben rechts | **die Talstraße**: wohin die Straße führt |
| Ortsausgang, in der Fahrt | Fenster „Wohin?", Wagen rollt dafür zurück | kein Fenster — die Straße nach Süden führt ans eigene Wasser |
| Gaststube | dasselbe Tagebuch, Reiterkarte „Reviere" | Opas Seiten |

**Das Brett ist ein Wegweiser, keine Liste.** Beim ersten Versuch standen alle achtzehn Strecken darauf, fünfzehn davon mit „Erfülle alle Aufgaben in …" — das ist die Aufgabenliste aus dem Tagebuch an der falschen Stelle, und sie hat die drei erreichbaren Ziele darin begraben. Jetzt stehen da: die Strecken mit Karte, die eine dahinter mit ihrem Grund, und eine Zeile „Weiter talauswärts liegen noch 15 Strecken."

**Am Ortsausgang fällt keine Entscheidung mehr.** Dort sprang ein Fenster auf, mitten in der Fahrt — an einer Stelle, an der nichts steht —, und der Wagen musste dafür sogar fünf Meter zurückrollen, damit es sich nicht sofort wieder öffnete. Gewählt wird am Brett; wer einfach nach Süden fährt, fährt heim.

### Was im Dorf gesagt wird, wenn es nicht weitergeht

Die Meldungen beim Anstoßen kannten nur den Fluss: `Z_MIN`, `Z_MAX`, `Z_RAND`, Wassertiefe, Abstand zur Flussmitte. Im Dorf fiel diese Kette bis zum letzten Zweig durch, und wer gegen die Ladenwand lief, bekam zu lesen: **„Weiter weg vom Wasser kommst du nicht an die Fische."** Eine falsche Auskunft ist schlimmer als gar keine — man sucht dann nach einem Wasser, das nie gemeint war.

Im Ort gibt es jetzt zwei Sätze, und **welcher kommt, entscheidet dieselbe Bedingung, die eben nein gesagt hat**, nicht ein zweites Maß. Der erste Versuch fragte den Hausabstand noch einmal ab; weil der Angler einen halben Meter vor der Wand stehen bleibt, lag der Prüfpunkt knapp davor, und an der Ladenwand stand „Aus dem Ort hinaus …". Geprüft über sechs Stellen — Ladenwand, Ortsausgang, Nordrand, Kreisrand, mitten in der Gaststube, am Brett — stimmt jetzt jeder.

Und zu Fuß endet der Ort dort, wo ihn die Straße verlässt. Vorher lief man 26 Meter über den Ortsausgang hinaus in leere Wiese und stieß dort lautlos an einen Kreis, den niemand sehen kann.

### Wann man den Weg geht

Nicht immer. Am Auto kommt an, wer ein Revier **neu betritt** – aus der Revierliste oder zu Spielbeginn. Wer die Strecke von vorn beginnt (`Zurück am Einstieg`) oder den Spielstand lädt, steht sofort am Wasser: Er war schon da, er geht den Weg nicht noch einmal. Für den ersten Besuch steht statt des Wurftipps ein anderer Satz da – ein Wurfhinweis nützt nichts, wenn man zwanzig Meter vom Wasser weg steht.

### Gehen, waten, laufen

Der Stick bewegte den Angler immer gleich schnell, egal wie weit man ihn schob – **langsames Waten war gar nicht möglich.** Das war mehr als ein fehlender Komfort: Der Scheuchradius hängt am Tempo (`1,5 + 1,3 × Tempo` im Wasser), die Regel stand also da und ließ sich nicht nutzen.

Jetzt entscheidet **am Finger der Ausschlag des Sticks** (0,32 bis 1,0) und **an der Tastatur Shift und Strg**: Shift macht 1,65-mal so schnell, Strg 0,4-mal. Dazu ein Knopf neben dem Joystick, der zwischen *Gehen* und *Laufen* umschaltet – am Finger gibt es keine Umschalttaste. Dasselbe Tempo geht in die Schrittweite, in die Gehbewegung und in den Scheuchradius; wer sich anschleicht, wird dadurch wirklich leiser.

## Wie weit man ins Ufer darf

Gemeint ist hier die **befischbare Strecke**, also `Z_MIN` bis `Z_MAX`. Unterhalb davon gilt stattdessen der Pfad, siehe [Der Weg zum Wasser](#der-weg-zum-wasser).

**Fünf Meter auf beiden Seiten** statt einem (`updateMove` in `js/main.js`). Damit das etwas bringt, musste die Höhengrenze mit: Auf fünf Metern steigt das Ufer meist über die alten 0,9 m, und dann hätte die Böschung den Spieler weiter nach einem Meter gestoppt. Jetzt 1,8 m – hoch genug für die Böschung, zu niedrig für die Felswand.

Nachgemessen kommt man in Wiesenstrecke, Moorbach und Nebelstrecke die vollen 5 m auf beide Seiten; am alten Wehr sind es 3,1 bzw. 2,5 m, dort steigt das Ufer früher über 1,8 m. Das ist die Höhengrenze bei der Arbeit, kein Fehler.

**Die Kamera war dafür nicht gebaut.** Am Wasser steht hinter dem Angler nichts; fünf Meter im Ufer steht dort Gebüsch, und der Kameraarm von 3,9 m landet mitten darin – gemessen war das Bild schwarz vor Laub. Drei Dinge zusammen lösen das:

- **Der Arm wird kürzer und die Kamera höher**, je weiter der Angler im Ufer steht (bis −1,1 m und +1,9 m bei fünf Metern).
- Die vorhandene Ausweichregel für Bäume und Büsche zieht die Kamera näher heran, wenn eines davon die Sichtlinie schneidet.
- **Steht der Angler selbst im Busch oder unter einer Krone**, hilft beides nicht mehr – dann steckt die Kamera mit ihm darin. In diesem Fall blendet das Bild weich auf die **Sicht des Anglers** um und ebenso weich zurück. Nachgemessen: bei 3 bis 4,6 m im Ufer voll umgeblendet, ab 1,5 m wieder Normalsicht, und der Arm fährt beim Zurückwaten von 1,2 über 1,7 auf 3,1 m aus.

Das ist nicht nur ein Notbehelf: Wer im Gebüsch steht, sieht eben Blätter und schaut zwischen ihnen hindurch aufs Wasser. Nur den eigenen Rücken von außerhalb des Busches zu sehen wäre falsch.

## Ufer und Wald

**Das Gras war zu hoch.** Die Büschel standen zwischen 0,49 m und 1,89 m – das ist kein Ufergras, das ist ein Schilfgürtel, und der Angler watete bis zur Brust hindurch. Jetzt stehen sie 0,18 bis 0,73 m, im Mittel gut 40 cm. Dafür die Hälfte mehr Büschel (7000 statt 4800), sonst liegt der Boden frei. Das Schilf am Wasserrand ist mitgegangen: 0,35 bis 1,1 m statt bis 1,5 m – höher als das Gras, wie es sich gehört, aber kein Kamm aus schwarzen Spitzen mehr.

**Drei Reviere stehen im Wald.** Sie heißen schon so, also sollen sie auch so aussehen:

| Revier | | Bäume |
|---|---|---|
| Der Mühlbach | „schmal und verwachsen" | `forest: 2.6` |
| Der Quellbach | Fichtenwald, fast nur Nadelholz | `forest: 2.3` |
| Der Auwald | Auwald heißt Wald | `forest: 2.4` |

`forest` vervielfacht Bäume, Büsche und Farne – aus 300 Bäumen werden 780. Aber Dichte allein macht noch keinen Wald: Entscheidend ist, wie nah sie ans Wasser reichen. Die Regel, die den Angler aus dem Geäst hält (`clearOf`), hält Bäume sonst 4 bis 6,8 m vom Ufer fern, und dazwischen bleibt ein offener Streifen stehen. In Waldrevieren kommen deshalb zwei Gürtel dazu:

- **Jungwuchs**, kleine Fichten mit halber Größe. Ein kleiner Baum hat eine kleine Krone, also lässt ihn dieselbe Regel von selbst dichter heran – mit kleinerem Rand (0,6 statt 1,2 m) stehen sie 2,1 bis 3,3 m vom Wasser.
- **Ufergehölz**, wo das Revier überhaupt Laubholz trägt. Weiden und Pappeln wurzeln im Ufer; ohne sie sieht ein Auwald aus wie eine Wiese mit Wald am Horizont. Genau so sah er in der ersten Fassung aus.

**Was es kostet:** 2236 Bauminstanzen statt 204, **1,38 Millionen gezeichnete Dreiecke statt 0,56**. Die Zeichenaufrufe bleiben dagegen fast gleich (466 statt 460), weil alle Bäume einer Art in einer einzigen `InstancedMesh` stecken – das ist der Grund, warum sich das überhaupt rechnet. Die CPU-Zeit je Bild steigt von 1,40 auf 1,67 ms, der Aufbau des Reviers von 150 auf 202 ms. Am Handy fällt der Wald auf 60 % aus; 1,3 Millionen Dreiecke trägt ein Telefon nicht in voller Dichte.

Was die GPU dazu sagt, steht noch offen: Die Messung lief in einem ausgeblendeten Fenster, und dort bremst der Browser die Bildrate auf 15 Hz herunter. Die Dreieckszahl und die Zeichenaufrufe sind davon unberührt, die Bildrate wäre es nicht – deshalb steht hier keine.

## Der Kormoran

Er ist das einzige Tier im Spiel, das etwas von dir will. Alle anderen sind Kulisse; er ist Konkurrenz.

**Was er tut.** Er kommt tief über dem Wasser den Fluss herauf, landet auf einem tiefen Zug und fischt: alle vier bis elf Sekunden ein Tauchgang, unter Wasser legt er zehn bis fünfzehn Meter zurück, taucht woanders wieder auf – mit oder ohne Fisch im Schnabel. Solange er da ist, steht im Umkreis von 8 m kein Fisch ruhig (`wary`). **Jeder erfolgreiche Tauchgang kostet dich einen Fisch**: Er wird aus dem Besatz genommen und mit 240 s in die Nachbesetzung gelegt – viermal so lange wie nach einem eigenen Fang. Die Fische im Umkreis von 3,5 m des Tauchgangs flüchten.

**Er sucht die Standplätze, nicht irgendein tiefes Wasser.** `_platz` greift auf `river.lies` zu, und unter Wasser schwimmt er zum nächsten Fisch im Umkreis von 25 m. Ohne beides landete er gemessen 35 m unterhalb des letzten Fisches und tauchte zweimal ins Leere – der Besatz steht auf seinen Plätzen, und die trifft man nicht aus Versehen.

**Wie viel er kostet:** gemessen über eine Stunde – 8 Besuche, 38 Tauchgänge, 9 Fische, also **null bis drei je Besuch**, meist einer. Die erste Fassung war deutlich schärfer: kürzere Pausen und eine höhere Quote, gemessen fünf Fische in anderthalb Minuten und damit gut ein Viertel des Besatzes auf einen Besuch. Das ist keine Konkurrenz mehr, das ist eine Abrissbirne.

**In allen 19 Revieren nachgemessen** – mit künstlich hochgesetzter Rate, damit in einer Viertelstunde genug Besuche zusammenkommen: Überall findet der Vogel einen Platz über den Standplätzen, landet, taucht und fängt; überall findet der Otter die Uferkante und frisst an Land (den Notfall „frisst im Wasser treibend" brauchte kein einziges Revier). Auch das engste Wasser – Mühlbach, Eisrinne – und das flachste – die Kiesbank – reichen dafür.

**Im Anschlag liegt die Rute beiseite** – Blank, Griff, Ringe, Schnur, Sighter, Fliege und Indikator zusammen. Sie stand sonst quer durch das Korn, und auf einem Foto hat Opas Rute ohnehin nichts verloren. Beim Zurückkommen kommt nur zurück, was vorher montiert war.

Kommst du auf 12 m heran, fliegt er von selbst ab. Das ist der Ausweg ohne Schuss – er kommt nur in ein paar Minuten wieder.

### Wie oft er kommt – und warum er viel zu oft kam

**In der ersten Staffel kommt er gar nicht.** Weder er noch der Otter. Das ist kein Feinschliff an einer Zahl, sondern eine Entscheidung: Die erste Staffel bringt einem das Fischen bei. Wer gerade lernt, wo ein Fisch steht, soll nicht zusehen, wie ein Vogel ihn holt. Ab der zweiten Staffel ist das Revier geteilt – und dann hat es Gewicht.

Ab Staffel 2 bestimmt das Revier die Häufigkeit (`kormoran` / `otter` in `js/data.js`, sonst aus der Staffel). Der Wert teilt alle Wartezeiten:

| Staffel | Kormoran | Otter | frühestens nach |
|---|---|---|---|
| 1 | **0** | **0** | nie |
| 2 | 0,09 | 0,12 | 28 / 31 min |
| 3 | 0,11 | 0,14 | 23 / 26 min |
| 4 | 0,15 | 0,18 | 17 / 20 min |

#### Zwei Fehler, nicht einer

**Der erste: die erste Wartezeit.** Sie stand auf 20 bis 70 Sekunden, geteilt durch den Reviersatz – und sie ist die wichtigste Zahl am ganzen Tier. Diese Uhr wird bei **jedem Revierwechsel neu gestellt**. Wer oft wechselt, zündet also jedes Mal eine kurze Lunte an, und die langen Pausen danach kommen nie zum Zuge. Selbst bei 0,06 – dem seltensten Wert, den es gab – lag der erste Kormoran so nach fünf bis neunzehn Minuten auf der Strecke.

Jetzt ist sie ein **Mindestabstand plus eine gedächtnislose Verteilung**: `min - ln(1-zufall) × mittel`, geteilt durch den Reviersatz. Gleichverteilt wäre falsch – dann gäbe es ein Fenster, in dem garantiert nichts kommt, und gleich dahinter eines, in dem garantiert etwas kommt. So ist die Chance in jeder Minute dieselbe, und vor dem Mindestabstand ist Ruhe. Was das für einen Besuch heißt:

| Chance, dass er überhaupt auftaucht | 20 min | 30 min | 45 min | 60 min |
|---|---|---|---|---|
| Staffel 2 · Kormoran / Otter | 0 % / 0 % | 3 % / 0 % | 20 % / 18 % | 34 % / 33 % |
| Staffel 3 · Kormoran / Otter | 0 % / 0 % | 11 % / 6 % | 30 % / 26 % | 44 % / 42 % |
| Staffel 4 · Kormoran / Otter | 7 % / 0 % | 25 % / 18 % | 46 % / 40 % | 61 % / 56 % |

**Der zweite: der Zufall war keiner.** Die Wartezeit wurde mit `rnd` gezogen – dem Zufall des Reviers, aus dem Seed gespeist, damit Steine, Bäume und Standplätze bei jedem Besuch an derselben Stelle liegen. Wer damit auch die Ankunftszeit zieht, bekommt sie ebenfalls jedes Mal gleich: **Der Kormoran kam an derselben Strecke immer zur selben Minute.** Aufgefallen ist es beim Messen – sechzehn Stunden am Auwald ergaben sechzehnmal exakt dasselbe Ergebnis, auf die Nachkommastelle. Jetzt ziehen die Raubtierzeiten aus `Math.random`. Der eine `rnd()`-Aufruf bleibt trotzdem stehen, damit der Strom für alles, was danach gesetzt wird – Büsche, Gras, Farne – unverändert weiterläuft und die Reviere gleich aussehen wie vorher.

#### Was dabei herauskommt

Gemessen über 86 Spielstunden, alle 19 Reviere, nur die beiden Raubtiere simuliert:

| Staffel | vorher | jetzt |
|---|---|---|
| 1 | 4,4 Besuche/h, 8,3 von 60 min | **0, nie** |
| 2 | 7,3 Besuche/h, 15,5 min | 0,6 Besuche/h, 1,1 min |
| 3 | 12,0 Besuche/h, 22,0 min | 1,0 Besuche/h, 2,0 min |
| 4 | 14,3 Besuche/h, 21,4 min | 1,8 Besuche/h, 2,9 min |

An der Mündung im Winter war vorher alle vier Minuten eine Störung und ein Drittel der Zeit ein Tier auf der Strecke. Jetzt ist es knapp zwei Besuche in der Stunde und drei Minuten von sechzig. Ein Raubtier soll ein Ereignis sein, kein Dauerzustand.

Die Pause nach einem Abschuss ist länger (240 bis 480 s, ebenfalls geteilt). Dass der Vogel im Winter am Unterlauf am häufigsten ist, ist nicht gewürfelte Abwechslung, sondern das echte Muster – Kormorane ziehen im Winter ins Binnenland, wenn die Seen zufrieren.

Noch früher war dieser Wert überhaupt nur ein Ein-Aus-Schalter: Er stand in den Daten, wurde aber bloß auf „größer als null" geprüft. Der Vogel kam am sommerlichen Quellbach genauso oft wie im Winterzug. Drei Anläufe hat diese eine Zahl also gebraucht.

Das Korn liegt dabei `position: fixed` und damit in der Mitte des **Bildes**, nicht in der Mitte seines Elternteils. In der Kopfzeile stand es auf halber Höhe der Kopfzeile – also ganz oben am Rand, Zentimeter neben dem Punkt, auf den der Schuss tatsächlich geht. Nachgemessen decken sich Korn, Fenstermitte und Leinwandmitte jetzt auf den Bildpunkt genau.

**Am Rechner führt die Maus.** Der Anschlag fängt den Mauszeiger ein (`requestPointerLock`): Die Maus bewegt dann das Bild, ohne dass man ziehen muss, und der **linke Knopf ist der Abzug**. Die waagrechte Achse läuft dabei mit Minus, wie beim Ziehen auch (dort steht `sg` auf −1); mit Plus wanderte das Korn nach rechts, wenn man die Maus nach links schob. Das gilt nur im Anschlag – beim Fischen bleibt alles, wie es war. Am Finger gibt es keinen Zeiger zum Einfangen, dort wird weiter gezogen und über SCHUSS ausgelöst. Wird der Zeiger freigegeben – durch Escape, einen Fensterwechsel oder den Browser von sich aus –, **bleibt der Anschlag stehen**: Ziehen führt den Blick genauso, und der nächste Klick aufs Bild fängt den Zeiger wieder ein. Vorher endete damit der ganze Anschlag, und zwar ohne sichtbaren Grund. Aus demselben Grund schließt auch der **Rechtsklick** den Anschlag nicht mehr – er ist im ganzen Spiel die Blicksteuerung, und wer damit das Korn führte, flog heraus, ohne etwas falsch gemacht zu haben. Hinaus geht es über den Knopf und über Escape.

**Vergrößerung: 1×, 3×, 5×, dann wieder von vorn.** Auf einen Vogel auf dreißig Meter ist einfach zu wenig, um Kopf und Rücken zu unterscheiden – und genau das braucht man, um zu wissen, worauf man hält.

Gerechnet wird über den **Tangens des halben Winkels**, nicht über den Winkel: Nur so ist dreifach wirklich dreifach. Den Winkel zu dritteln vergrößert in der Bildmitte stärker als am Rand. Nachgemessen 64° → 23,5° → 14,2°, also genau Faktor 3 und 5.

Bedient wird er über den Knopf, über das **Mausrad** und über **Z** – denn solange der Zeiger eingefangen ist, lässt sich gar kein Knopf mehr anklicken.

Zwei Dinge mussten dabei mitwandern:

- **Die Mausempfindlichkeit sinkt mit der Vergrößerung.** Bei fünffach bewegt derselbe Mausweg sonst das Fünffache, und das Korn springt über das Ziel hinweg.
- **Die Streuung wächst mit der Vergrößerung.** Derselbe Winkelfehler landet bei dreifach dreimal so weit von der Bildmitte; ohne diese Korrektur würde Zoomen das Treffen rechnerisch schwerer machen. Gezielt wird trotzdem genauer – aber weil man besser *sieht*, nicht weil die Rechnung nachgibt.

**Heraus kommt man mit demselben Knopf** – er heißt im Anschlag „Zurück" und trägt ein ↩ – oder mit Escape, oder mit einem Rechtsklick. Zuerst gab es nur den Knopf, und den sah man nicht: `#hud:not([data-mode=idle]) #leftBtns .col { display: none }` blendet die linke Spalte in jedem Zustand außer „Leerlauf" aus, und im Anschlag heißt der Zustand `gun`. Damit verschwand mit der Spalte der einzige Rückweg – der Modus war eine Falle. Jetzt bleibt die Spalte im Anschlag stehen, aber nur mit der Flinte darin; Stein, Rutenwechsel und Rig-Anzeige haben dort nichts zu suchen.

**Die Flinte.** Der Knopf erscheint nur, solange ein Kormoran zu sehen ist; niemand watet mit der Flinte in der Hand durch den Fluss. Ein Druck darauf wechselt in den Anschlag: Die Sicht springt in die des Anglers (ohne das kann man nicht zielen), in der Bildmitte steht ein Korn, und der große Knopf rechts heißt jetzt SCHUSS. Gezielt wird durch Ziehen auf dem Bild, im Anschlag auch steil nach oben – der Vogel fliegt ja.

**Treffen ist Winkelarbeit, kein Würfel.** Der Vogel wird in die Bildebene gerechnet; der Abstand zur Bildmitte entscheidet:

| | |
|---|---|
| bis 22 m | voller Streukegel, grobes Halten reicht |
| 22 bis 35 m | der erlaubte Fehler schrumpft auf 45 % |
| über 35 m | Fehlschuss, egal wie genau |

Über 35 m trägt eine Flinte nicht. Einen angeschossenen Vogel gibt es hier nicht – getroffen oder daneben, nichts dazwischen.

Vorhalt braucht es übrigens **nicht**, und das ist ehrlicher als es täuschend einzubauen: Schrot ist auf dreißig Meter in vier Hundertstelsekunden da. Die Schwierigkeit ist, einen schlagenden Vogel überhaupt in der Mitte zu halten.

**Der Schuss kostet dich den Nachmittag.** Der Knall gilt dem ganzen Zug, ob getroffen oder nicht: Alles im Umkreis von 16 m flüchtet, alles bis 25 m wird für 45 s misstrauisch. Gemessen an einem Revier mit 20 Fischen flohen 4 und weitere 4 duckten sich – die eigene Strecke ist für eine Weile tot, der Rest des Reviers nicht. **Das ist die Entscheidung:** Du rettest den Zug für den nächsten Besuch und opferst den jetzigen. Ohne diesen Preis drückt man einfach immer ab.

Ein Fehlschuss kostet genauso viel und vergrämt obendrein den Vogel – du hast den Zug geopfert und nichts dafür bekommen.

**Gebaut ist er in zwei Hälften.** Körper und Bewegung stehen in `js/fauna.js` wie bei allen Tieren, die Wirkung aufs Spiel in `js/main.js`, das jedes Bild `world.fauna.korm` abfragt. `Fauna` kennt die Fische nicht und soll sie nicht kennen; nach außen gibt es nur `scareKormoran()` und `killKormoran()`.

Am Modell tragen zwei Dinge die ganze Erkennbarkeit: der **Hals in zwei Gliedern** – beim Schwimmen geknickt aufrecht, beim Tauchen und im Flug gestreckt nach vorn – und dass er **tief im Wasser liegt**, der Rücken knapp heraus. Dazu der Hakenschnabel; ohne ihn könnte es auch eine Gans sein. Fliegen tut er mit gleichmäßigen schnellen Schlägen und gestrecktem Hals, er gleitet fast nie – daran erkennt man ihn am Himmel. Taucht er mit Beute auf, blitzt ein silbriger Splitter im Schnabel. Das ist der Moment, in dem man begreift, was der Vogel hier tut.

**Der Schuss klingt** aus `js/audio.js` wie alles andere: ein harter weißer Knall, darunter der tiefe Schlag der Ladung, dann zweimal das Echo vom Hang – erst links, dann schwächer von der anderen Seite. Ohne das Echo klingt ein Schuss im Tal wie ein Türschlag; der Nachhall ist die halbe Wucht.

## Der Fischotter

Der Kormoran nimmt, was am nächsten steht. **Der Otter nimmt den größten Fisch im Zug** – genau den, auf den du es abgesehen hattest. Das ist der ganze Unterschied, und er ist der Grund, warum es ihn gibt.

> In Wirklichkeit ist der Fischotter EU-weit streng geschützt, strenger als der Kormoran; ein Abschuss ist praktisch überall verboten. Im Spiel kann man ihn schießen, weil es so gewünscht war – hier steht es trotzdem, wie alles andere auch.

**Was er tut.** Er zieht schwimmend die Uferkante entlang, nicht die Strommitte. Alle sechs bis fünfzehn Sekunden ein Tauchgang, acht bis achtzehn Sekunden unter Wasser, dabei schwimmt er zum **größten** Fisch im Umkreis von 18 m. Knapp jeder dritte Tauchgang geht auf. Ein erbeuteter Fisch ist 300 s weg – länger als beim Kormoran, denn es war der beste.

Wo er jagt, steht im Umkreis von **12 m** kein Fisch ruhig (beim Kormoran sind es 8 m) und alles im Umkreis von 4,5 m eines Tauchgangs flüchtet. Ein Otter räumt den Zug auf, nicht nur die Stelle.

**Gemessen** über eine Stunde: 5 Besuche, 21 Tauchgänge, 4 Fische – **ein bis drei je Besuch**, und immer die größten in Reichweite. Er kommt dafür viel seltener als der Vogel.

**Er ist scheuer:** auf 15 m ist er weg (Kormoran 12 m).

**Zu treffen ist er fast nur beim Fressen.** Im Wasser schauen von ihm Kopf, ein Stück Rücken und die Schwanzspitze heraus – der erlaubte Fehler halbiert sich, und die Reichweite liegt bei 28 m statt 35. Mit Beute zieht er ans Ufer, legt sich den Fisch zwischen die Vorderpfoten und frisst: **rund 22 s je Besuch**, in denen er ganz zu sehen ist und stillhält. Das ist das Zeitfenster. Findet sich kein flacher Uferplatz, frisst er auf dem Rücken treibend im Wasser – dann ist er zu drei Vierteln zu treffen.

Auf einen Schuss unter Wasser sagt das Spiel es dir, statt ihn als Fehlschuss zu werten.

**Drei Fehler steckten in der ersten Fassung**, alle erst durch Messen gefunden:

- **Er kam nie ans Ufer.** Der Fressplatz wurde mit `_tränke` gesucht, und das sucht um den *Angler* herum. Gemessen schwamm er 37 s auf einen Platz zu, den er nie erreichte – das Zeitfenster zum Schießen ging in 25 Minuten kein einziges Mal auf. Jetzt sucht `_otterUfer` die Kante in seiner eigenen Reichweite.
- **Er vergrämte sich selbst.** Unter Wasser schwamm er auf seine Beute zu, geriet dabei unter die eigene Fluchtgrenze von 15 m und brach ab. Jetzt kommen nur Fische in Frage, die mindestens 18 m vom Angler entfernt stehen – beim Kormoran 15 m.
- **Der Fisch war schon beim Abtauchen weg.** Wer das Tier mitten im Tauchgang vergrämte, verlor ihn trotzdem; gemessen kamen mehr gefressene Fische heraus als Tauchgänge. Jetzt ist er erst weg, wenn das Tier damit hochkommt. Dieselbe Korrektur hat auch der Kormoran bekommen.

Dazu endet ein Besuch jetzt nur noch *zwischen* zwei Tauchgängen – die Besuchsuhr schnitt sonst laufende Tauchgänge ab, und von sechs kam nur einer durch.

**Am Modell** tragen drei Dinge die Erkennbarkeit: der **walzenförmige Körper**, der **dicke Schwanz**, der sich zur Spitze auf ein Viertel verjüngt, und dass im Wasser nur Kopf, ein Stück Rücken und die Schwanzspitze herausschauen – diese drei Punkte in einer Linie. Ein ganz sichtbarer Körper wäre ein Biber, ein spitzer Kopf ein Marder.

**Wie oft er kommt**, steht in `otter` (sonst aus der Staffel) und folgt derselben Regel wie beim Kormoran, siehe [Wie oft er kommt](#wie-oft-er-kommt--und-warum-er-viel-zu-oft-kam): in Staffel 1 **nie**, danach 0,12 / 0,14 / 0,18. Flacher gestuft als der Vogel, denn der Otter ist überall und das ganze Jahr da – er ist nur selten zu sehen, weil er in der Dämmerung und nachts jagt. Er kommt später als der Kormoran (Mindestabstand 220 s statt 150 s, geteilt), dafür bleibt er länger.

## Die Kamera

Das Gegenstück zur Flinte, und sie benutzt dieselbe Mechanik: Anschlag, eingefangener Zeiger, Vergrößerung, Bildmitte. Der Unterschied liegt darin, was verlangt wird. **Ein Schuss braucht nur die Richtung, ein Bild braucht das Tier groß und mittig** – also nah. Und nah ist genau das, was einen Kormoran auf 12 m und einen Otter auf 15 m vertreibt. Das beste Foto steht damit dicht an der Grenze, hinter der das Motiv verschwindet.

Der Knopf **📷** steht oben rechts bei den anderen Modusknöpfen – unten links stand er am Handy im Weg, zwischen Watstick und Rutenknopf, wo der Daumen ohnehin arbeitet. Er steht im Leerlauf immer da, nicht nur wenn gerade ein Tier zu sehen ist: Man geht damit auch auf die Suche, und die Vergrößerung taugt dabei als Fernglas. Ausgelöst wird mit dem großen Knopf (FOTO), am Rechner mit der linken Maustaste. Heraus kommt man wie aus dem Anschlag: Knopf, Escape oder Rechtsklick.

**Sechs Tiere** stehen im Album – Kormoran, Fischotter, Katze, Eichhörnchen, Singvogel, Greifvogel. Jedes zählt einmal, und zwar mit dem **besten** Bild, das man davon hat.

### Wie ein Bild bewertet wird

Zwei Größen, und beide sieht man im Sucher:

- **Wie groß das Tier im Bild steht.** Gerechnet wird der Sehwinkel – Körperlänge geteilt durch Abstand – im Verhältnis zum Bildwinkel der Kamera. Ein Drittel der Bildhöhe gibt die volle Punktzahl; die Vergrößerung geht voll ein, weil sie den Bildwinkel verkleinert.
- **Wie mittig es steht.** Gemessen in Vielfachen der halben Sucherbreite und -höhe, 1 ist genau der Rahmen. Außerhalb des Rahmens zählt das Tier nicht mehr.

`Punkte = 100 × Größe × (0,6 + 0,4 × Mitte)`. Die Größe trägt das Bild, die Mitte ist nur ein Abzug darauf – bis zu 40 %. Addiert man beides stattdessen, bekommt ein mittiger Punkt am Horizont allein fürs Zielen schon ein Viertel der Punkte, und das ist kein Bild.

**Gemessen**, jeweils genau mittig gehalten:

| | 1× | 3× | 5× |
|---|---|---|---|
| Kormoran auf 13 m | 17 | 46 | **76** |
| Kormoran auf 35 m | 6 | 17 | 28 |
| Otter auf 16 m | 12 | 33 | 55 |
| Eichhörnchen auf 5 m | 16 | 44 | 72 |
| Greifvogel auf 25 m | 14 | 38 | 63 |

Danebenhalten kostet: Kormoran auf 13 m bei fünffacher Vergrößerung – mittig 76, einen halben Meter daneben 65, einen Meter 54, anderthalb Meter 46. Senkrecht kostet es mehr als waagrecht, weil der Sucher breiter ist als hoch.

### Punkte und Album

XP gibt es nur für das, **was über dem bisher besten Bild liegt**: `(neue Punkte − alte Punkte) × Wert der Art`. So lohnt jedes bessere Bild, und hundert Aufnahmen desselben Tiers bringen trotzdem nichts. Die Werte: Singvogel 0,6 · Eichhörnchen 1,0 · Katze 1,2 · Kormoran 1,4 · Greifvogel 2,0 · Otter 2,4. Wer alle sechs mit 80 Punkten im Album hat, hat dafür knapp 700 XP bekommen – über das ganze Spiel verteilt etwa ein guter Fisch pro Art.

Gespeichert wird **das Bild selbst**, 360 Bildpunkte breit als JPEG, rund 18 kB. Es steht im Tagebuch unter *Album*, mit Punktzahl, Revier und Datum; ein Tier, das man noch nie fotografiert hat, bleibt ein leeres Fach mit einem Hinweis, wo es zu finden ist.

Das Bild muss im selben Arbeitsschritt genommen werden wie das Zeichnen: Ohne `preserveDrawingBuffer` gibt der Browser den Zeichenpuffer nach dem Bild wieder frei, und eine Aufnahme aus einem späteren Ereignis – einem Klick etwa – liefert nur noch Schwarz. Deshalb löst der Auslöser nicht selbst aus, sondern setzt eine Fahne, die die Hauptschleife unmittelbar nach `world.update()` abräumt.

Geht das Speichern schief, liegt es fast immer am Platz, und den brauchen die Bilder, nicht der Spielstand. Dann werden die Bilder weggelassen und alles andere gerettet: Punkte, Fundort und Datum bleiben. Ein stumm fehlgeschlagenes Speichern wäre der schlimmere Fall – man merkt es erst beim nächsten Laden.

## Tiere am Fluss

Vögel in der Luft, Eichhörnchen am Ufer – in `js/fauna.js`. Was ein Tier lebendig macht, ist nicht seine Form, sondern seine Bewegung: Aus zehn Metern sieht man von einem Vogel ohnehin nur die Silhouette. Darum steckt dort wenig Geometrie und viel Verhalten.

**Kleinvögel fliegen in Wellen.** Sie schlagen nur, solange sie steigen, und legen die Flügel beim Sinken an – daher der Auf-und-ab-Flug jedes Spatzen. Genau so ist es gebaut: Eine Phase läuft durch, ihr Kosinus entscheidet, ob gerade gestiegen wird; beim Steigen schlagen die Flügel mit 27 rad/s, beim Sinken stehen sie angelegt und nach hinten geschwungen, der Schwanz fächert auf. Ein Vogel, der gleichmäßig durch die Luft schlägt, sieht aus wie ein Spielzeug.

Dazu legen sie sich in die Kurve: Die Rolllage folgt der Drehrate um die Hochachse, begrenzt auf ±0,9 rad. Ein Schwarm von neun Vögeln sitzt in den Baumkronen, fliegt nach drei bis zwölf Sekunden auf, wechselt den Baum und setzt sich wieder. Gemessen über zwanzig Sekunden: zwei Drittel der Zeit sitzend, ein Drittel fliegend.

**Der Greifvogel schlägt fast nie.** Er kreist auf dem Aufwind in 24 bis 40 m Höhe, legt sich mit 0,34 rad in die Kurve und schlägt nur alle sechs bis zweiundzwanzig Sekunden ein paar Mal nach. Der Kreismittelpunkt folgt dem Angler, aber nur weiträumig – sonst würde der Vogel mitwandern, und das fiele auf.

**Eichhörnchen gehen nicht, sie springen.** Beide Hinterbeine zugleich, der Rücken macht dabei einen Buckel; jeder Sprung dauert 0,3 s und trägt bis 0,5 m. Dazwischen sitzen sie aufrecht, zucken mit dem Schwanz und drehen den Kopf ruckartig – ein Eichhörnchen schaut nicht, es zuckt hin. Das Sitzen ist ein gutes Drittel der Zeit; ein durchgehend laufendes Eichhörnchen wirkt falsch, auch wenn niemand sagen kann, warum.

Beim Aufrichten dreht sich **nicht der Rumpf, sondern die Hüfte**. Rücken, Bauch, Kopf und Schwanz hängen an einer Gruppe, deren Drehpunkt bei den Hinterbeinen liegt; nur die Hinterbeine bleiben am Boden. Die erste Fassung kippte die Rumpfkugel um ihre eigene Mitte – der Bauch blieb stehen, und das Tier fiel sichtbar auseinander.

**Sie wohnen im Baum.** Ein Eichhörnchen setzt sich an den Fuß eines Baumes in Sichtweite und bleibt in dessen Nähe (höchstens 4,5 m), und in über der Hälfte der Pausen läuft es den Stamm hinauf, verharrt oben kurz und kommt kopfüber wieder herunter. Das ist nicht nur richtiger, es ist auch das Einzige, was man sieht: Im Ufergras von einem Meter Höhe verschwindet ein 22 cm langes Tier vollständig. Die erste Fassung setzte sie irgendwo ans Ufer, und sie waren dort unsichtbar.

Wo die Bäume stehen, wird beim Bau des Reviers mitgeschrieben – Vögel setzen sich hinein, Eichhörnchen klettern daran hoch. Ein Tier, das an einem Baum hochläuft, der nicht da ist, wäre schlimmer als gar keines.

**Was es kostet:** 14 Tiere, 79 Meshes, 4178 Dreiecke, **0,01 ms Rechenzeit je Bild**. Schnabel, Nase und Ohren bewegen sich nie für sich und sind deshalb in Kopf und Schädel hineingelegt – das spart 22 Zeichenaufrufe. Am Handy ist alles auf 55 % heruntergesetzt, im Winter ebenso: Krähen fliegen auch dann, und Eichhörnchen graben ihre Verstecke aus, nur die Schwärme sind kleiner.

Nachgemessen über zwanzig Sekunden: kein Eichhörnchen im Wasser, keines schwebt (höchstens 0,098 m über dem Boden, und das ist der Sprungbogen).

**Eine Katze kommt ans Wasser, trinkt und geht wieder.** Sie ist nicht immer da: Zwischen zwei Besuchen vergeht eine gute Minute. Ein Tier, das dauernd herumsteht, ist Kulisse; eines, das man manchmal erwischt, ist ein Ereignis. Sie kommt aus dem Baumsaum neun Meter landeinwärts, geht mit 0,85 m/s ans Wasser, trinkt sieben bis sechzehn Sekunden und geht mit 1,35 m/s zurück – auf dem Rückweg hat sie es eiliger.

Im Gehen hält eine Katze den Rücken waagrecht und den Kopf ruhig; daran erkennt man sie noch auf dreißig Meter. Der Körper hebt und senkt sich um 6 mm, mehr nicht. Die Beine schwingen über Kreuz – vorn links mit hinten rechts. Wer alle vier gleich schwingen lässt, baut ein Schaukelpferd.

**Die Trinkstelle wird gesucht, nicht geraten.** Das Ufer fällt in jedem Revier anders ab, also halbiert `_tränke` das Intervall zwischen „noch im Wasser" und „schon trocken", bis die Kante auf wenige Zentimeter feststeht. Liegt der Boden dort höher als 12 cm, wird der Platz verworfen: Auf einer Kante von 20 cm trinkt die Katze Luft. Am Ziel tritt sie genau auf den geprüften Punkt – ein paar Zentimeter daneben steht sie schon wieder auf der Böschung.

Beim Trinken bleibt sie auf den Beinen und senkt nur Brust und Hals; eine trinkende Katze legt sich nicht hin. Alle zweieinhalb bis fünfeinhalb Sekunden hebt sie den Kopf und schaut – länger als zehn Sekunden säuft keine Katze am Stück.

Zwei Dinge haben beim Bauen nicht gestimmt, beide an derselben Stelle: Der Kopf saß zunächst **im** Halsgelenk, und eine Drehung des Halses bewegte ihn deshalb gar nicht; und das Vorzeichen dieser Drehung war verkehrt, sodass sich der Kopf hob statt senkte. Beides zusammen ergab eine Katze, die 38 cm über dem Wasser andächtig in die Luft schaute. Nachgemessen steht sie jetzt 5 cm vom Wasserrand auf 2 cm Höhe, und die Nasenunterkante liegt bei **−0,014 m** – also knapp unter der Oberfläche.

**Gesamtkosten aller Tiere:** 15 Stück, 92 Meshes, 5626 Dreiecke, **0,009 ms Rechenzeit je Bild**.

### Licht

Die Szene wurde bisher von zwei Lampen beleuchtet: einer gerichteten Sonne und einem Halbkugellicht, das den ganzen Himmel mit zwei Farben nachstellte. Ein `scene.environment` gab es nicht – obwohl die Himmelsbilder als Kugelprojektion ohnehin schon geladen werden.

**Jetzt beleuchtet der Himmel die Szene selbst.** `PMREMGenerator` macht aus dem Himmelsbild eine vorgefilterte Umgebung (einmal je Lichtstimmung, danach behalten). Das Halbkugellicht ist auf den Anteil zurückgefahren, den die Umgebung nicht kennt – das Licht, das vom **Boden** zurückkommt. Dessen Farbe hängt jetzt davon ab, was dort liegt: Schnee wirft hell und kühl zurück, Herbstlaub warm, eine Wiese grün. In three r160 gibt es `scene.environmentIntensity` noch nicht, die Stärke setzt `World.setEnvK` deshalb je Material.

Die **Belichtung** folgt der Lichtstimmung statt einem festen Wert für alles:

| Licht | Sonne | Halbkugel | Belichtung |
|---|---|---|---|
| Mittagssonne | 3,56 | 0,78 | 0,98 |
| Morgennebel | 2,79 | 0,75 | 1,06 |
| Abendlicht | 2,79 | 0,75 | 1,06 |
| bedeckt | 0,80 | 1,10 | 1,12 |
| Nacht | 0,52 | 0,13 | 1,50 |

**Ehrlich zum Ergebnis:** Der Sprung ist kleiner, als er sein müsste, und der Grund steht im Code – fast alles hat `roughness: 1`. Bei vollständig matten Flächen liefert eine Umgebungskarte kaum mehr als das Halbkugellicht, das sie ersetzt. Sichtbar wird sie dort, wo etwas glänzt. Deshalb kamen zwei Dinge dazu, die mehr bringen als die Umgebungskarte selbst:

- **Nasser Saum an den Steinen.** Was gerade aus dem Wasser ragt (bis 34 cm darüber), ist dunkler und glänzt (`roughness` 0,16 statt 0,95); darüber bleibt der Fels matt. Vorher war ein Stein über und unter der Wasserlinie gleich stumpf – das ließ das ganze Ufer tot aussehen und gab der Umgebungskarte nichts zu spiegeln.
- **Verschattung am Fuß des Bodenbewuchses.** Zwischen den Halmen kommt unten kaum Licht an. Ohne das sitzt jeder Grasbüschel wie aufgeklebt auf dem Boden. Stärke in `World.aoU`, zum Abstimmen zur Laufzeit.

Gemessen kostet die ganze Umarbeitung nichts Messbares: bei 4,18 Megapixeln 38,0 statt 37,9 Bilder je Sekunde, bei 7,06 Megapixeln 27,6 statt 27,7.

#### Umgebungsverdeckung

Wo Dinge aneinanderstoßen, kommt weniger Licht an: am Fuß der Steine, wo das Ufer ins Wasser läuft, unter dem Angler. Ohne das steht alles mit gleicher Helligkeit nebeneinander, als wäre es aufgeklebt.

Gerechnet wird aus der **Tiefe des Hauptbildes** (`AO_FS`), die es dafür erst geben musste – lesbar war bisher nur die Tiefe des Unterwasserbildes. Einen Normalenpuffer gibt es nicht, die Normale entsteht deshalb aus der Ableitung der wiedergewonnenen Position. Um jeden Punkt liegen zwölf Proben auf einer Spirale im goldenen Winkel; liegt eine näher an der Kamera als die dort gemessene Tiefe, verdeckt sie. Der Durchgang läuft auf **halber Kantenlänge** und wird danach zweimal weichgezeichnet – Verdeckung ist großflächig, Rauschen fiele sonst auf. Ab 28 m blendet sie aus, weil die Tiefe dort zu grob wird und es sonst flimmert.

Eingerechnet wird sie **vor** Bloom und Sonnenstrahlen: Licht darf eine Ecke überstrahlen, aber eine Ecke darf das Licht nicht schlucken.

Sie hat einen **eigenen Schalter** in den Einstellungen und ist ab Werk aus. Sie hängt bewusst nicht an der Grafikstufe: Sie ist der einzige Posten im ganzen Spiel, der spürbar Leistung kostet, und ob einem das Bild das wert ist, entscheidet man selbst. Solange sie an ist, entfällt MSAA – die Tiefe ließe sich sonst nicht lesen, und ein Schalter, der in kleinen Fenstern stumm bleibt, wäre schlimmer als kein Schalter.

| Auflösung | aus | an | Kosten je Bild |
|---|---|---|---|
| 2,05 MP | 59,4 fps | 57,2 fps | 0,65 ms |
| 4,18 MP | 39,0 fps | 37,9 fps | 0,71 ms |
| 7,06 MP | 28,6 fps | 27,5 fps | 1,46 ms |

### Licht unter Wasser

Die bewegte Oberfläche bündelt das Sonnenlicht zu einem hellen Netz, das über den Grund wandert (Kaustiken). Gerechnet wird es aus zwei gegenläufig verschobenen Abgriffen derselben Rauschtextur, die auch die Wellen formt: Wo beide Abgriffe gleich hell sind, liegt ein Strahl – `pow(1 - |c1 - c2| * 3.4, 7)` macht daraus scharfe Linien statt weicher Flecken.

Das Flussbett hat das im eigenen Shader. `World.caustic()` legt dasselbe Muster auf alles andere unter Wasser: Steine, Treibholz, Fische und die Beine des Anglers. Gerechnet wird in Weltkoordinaten – anders als das Bett sind diese Dinge verschoben und gedreht, bei Instanzen kommt die Instanzmatrix dazu. Weil das Muster aus derselben Formel an derselben Weltposition entsteht, läuft es durch: ein Stein im Flussbett trägt genau die Strahlen weiter, die neben ihm auf dem Kies liegen.

Unterschiedlich sind nur zwei Werte je Material. Der Grundwert sagt, wie hell die Fläche ohne Strahl steht: Steine, Holz und Wathose stehen wie der Grund etwas dunkler (0,84 bis 0,88), **Fische auf 1,0** – sie bekommen nur Licht dazu, nie weniger. Einen Fisch zu entdecken ist Spielinhalt, und der Grund um ihn herum steht schon auf 0,8; ein Fisch darf davor nicht absaufen. Bei bedecktem Himmel fällt die Stärke auf 0,3, weil die Oberfläche dann kaum noch etwas zu bündeln hat.

### Klang

Es gibt keine Sounddateien; alles entsteht in WebAudio (`js/audio.js`). Vier Stimmen laufen durchgehend und werden achtmal je Sekunde nachgeführt – in Lautstärke, Filter und **Seite**:

| Stimme | Was sie ist | Woran sie hängt |
|---|---|---|
| Nahfeld | das Wasser um die Beine | Wassertiefe am Angler und Strömung des Reviers |
| Rausche | gebrochenes Wasser an den Steinen | jeder Stein ist eine Quelle, gewichtet nach Größe und Strömung |
| Wasserfall | die Stufen ober- und unterhalb | `world.fallSpots`, Reichweite 20 m |
| Wind | Grundzug mit langsamen Böen | zwei ineinandergeschobene Schwingungen |

Richtung entsteht über `StereoPanner`. Die Kamera blickt in Richtung `(-sin yaw, -cos yaw)`, rechts von ihr liegt `(cos yaw, -sin yaw)`; das Skalarprodukt aus dieser Rechtsachse und der Richtung zur Quelle ergibt die Seite. Die Lautstärke fällt mit dem Quadrat des Abstands. Dreht man sich an der Rausche um 90°, wandert ein Wasserfall von der Mitte auf 0,96 nach rechts.

Mehrere Quellen derselben Art werden zu einer Stimme zusammengefasst – ihr Schwerpunkt bestimmt die Seite. Steht man genau zwischen zwei Wasserfällen, heben sie sich dabei teilweise auf; das ist der Preis dafür, dass auch ein Steinfeld mit 46 Steinen nur eine Stimme kostet. Weil sich in so einem Feld schnell ein Dutzend Quellen summieren, sättigt die Kennlinie (`g / (g + k)`), sonst klebt die Rausche am Anschlag und reagiert auf nichts mehr.

Ereignisse klingen dort, wo sie geschehen: der Ring eines steigenden Fischs (bis gut 30 m hörbar – man hört, wo er steht, bevor man ihn sieht), das Aufsetzen der Fliege, Platscher im Drill, der Sprung. Schritte kommen alle 0,75 m **wirklich zurückgelegter** Strecke; im Wasser schwappt es, am Ufer knirscht der Kies, und weil man im tiefen Wasser langsamer vorankommt, kommen die Schritte dort von selbst seltener.

Die Rollenbremse ist eine Klickschleife: 20 Klicks je Sekunde liegen im Puffer, die Abspielrate macht daraus 3 bis 60 und hebt dabei die Tonhöhe mit – wie eine echte Bremse. Die Rate folgt der Geschwindigkeit, mit der `F.dist` wächst: läuft Schnur ab, kreischt sie; kurbelst du ein, klickt es langsam.

Vogelstimmen richten sich nach dem Licht: Morgennebel alle 3,5 s, Abendlicht 4,5 s, Mittagssonne 11 s, bedeckt 16 s. Nachts schweigen sie; statt ihrer ruft alle 14 bis 40 s ein Kauz in zwei Silben (430 bis 520 Hz, die zweite Silbe 0,62 s später und etwas tiefer) oder dreimal kurz eine Unke.

Alle vier Dauerstimmen hängen an einem gemeinsamen Regler (`AMB` in `js/audio.js`, steht auf 0,2). Die Zahlen in `setField` beschreiben nur das Verhältnis untereinander – wie laut der Fluss insgesamt steht, hängt allein an dieser einen Zahl. Sie steht bewusst tief: ein Fluss rauscht sonst lauter als alles, was man hören will. Zum Abstimmen geht in der Konsole `__nm.sfx.setAmb(0.3)` ohne Neuladen.

Gemessen kostet der ganze Klang nichts: 60,3 Bilder je Sekunde mit Ton, 60,1 ohne.

### Leistung

Die Bildzeit hängt fast genau an der Pixelzahl, nicht an der Rechenlast – deshalb wird dort gespart, wo Pixel entstehen:

- **Kantenglättung:** FXAA im Abschluss-Durchgang (`FINAL_FS`) statt vierfachem MSAA auf dem Halbgleitkomma-Ziel. Gemessen kostete MSAA bei 2,9 Megapixeln rund 11 ms pro Bild, FXAA unter 0,5 ms. MSAA bleibt nur unter 0,9 Megapixeln, wo es billig ist und die Kanten sauberer trennt.
- **Auflösungsdeckel nach Fläche** statt nach Gerätedichte (`World.maxPixels`): höchstens 2,3 Megapixel am Rechner, 1,2 mobil. Ein 4K-Schirm ergäbe sonst acht Megapixel; gerendert wird dann in vollem HD und hochskaliert.
- **Auflösungsregler** (`World._autoScale`): in der Stufe „Automatisch" führt das Spiel die Renderskala selbst nach, zwischen 75 % und 100 %. Gezählt wird, wie viele Bilder in einem Fenster von 45 Bildern wirklich ankommen – nach zwei Fenstern unter 54 je Sekunde geht es eine Stufe hinunter, über 58 nach zwei ruhigen Fenstern wieder hinauf. Bringt eine Absenkung keine drei Bilder je Sekunde, liegt es nicht an den Pixeln (anderes Fenster im Vordergrund, Rechenlast): dann geht die Skala zurück und der Regler hält 15 Sekunden still. Ohne diese Prüfung frisst er sich bis zum Anschlag hinunter und das Bild wird weich, ohne schneller zu werden. Das HUD bleibt in jedem Fall scharf, weil es HTML ist.
- **Nachschärfen:** liegt die Renderauflösung unter der des Schirms, schärft der Abschluss-Durchgang mit vier Abgriffen nach, bevor das Bild hochskaliert wird.
- **Grafikstufen** im Menü: Automatisch (Regler), Hoch (immer volle Auflösung), Mittel (fest 75 %), Niedrig (ohne Schatten, Gras und Spiegelung, 65 %).
- **Sparmodus** (`_cheap`): Bloom und Sonnenstrahlen fallen weg, die Kantenglättung bleibt. Er greift erst, wenn der Regler am Anschlag ist; danach geht das Spiegelbild im Wasser, zuletzt die ganze Nachbearbeitung.
- **Wasser-Durchgänge:** das Unterwasserbild läuft mit halber, das Spiegelbild mit 35 % der Kantenlänge, beide zusätzlich auf 1,1 Megapixel gedeckelt. Beides wird ohnehin gebrochen oder auf bewegtem Wasser verzerrt; im Bildvergleich ist kein Unterschied zu sehen. Das Spiegelbild wird weiterhin nur jedes zweite Bild erneuert.
- **Himmel zuletzt** statt zuerst (`renderOrder`): der Himmels-Shader läuft nur noch über die frei gebliebenen Pixel, nicht über den ganzen Schirm, der danach übermalt wird.
- **Schatten:** Schattenkamera von 52 auf 40 m zusammengezogen, Karte von 2048² auf 1536², einfaches PCF statt weichem. Die Texeldichte steigt dabei leicht, im Bildvergleich bei Mittagssonne sind die Kanten minimal härter.
- **Ufersteine als Instanzen:** die 110 reinen Ziersteine am Ufer waren einzelne Netze und standen in drei Durchgängen; als sechs `InstancedMesh` sinken die Zeichenaufrufe je Bild von rund 1850 auf 1470. Die Steine im Fluss bleiben einzeln, weil Schnur und Fliege per Strahl auf ihnen aufliegen.

`tools/perf.js` misst das nach: in der Konsole des laufenden Spiels `await (await import('./tools/perf.js')).run()` – gleiches Revier, gleiche Kamera, Bildrate über mehrere Auflösungen.
