#set document(title: "Wenn Einstein fehlt, versagt GPS: Relativistische Uhrkorrekturen in GNSS-Systemen")

// Hinweisboxen: false setzen, bevor du Seiten zählst oder abgibst
#let hinweise = true
#let hinweis(body) = if hinweise {
  block(width: 100%, inset: 8pt, fill: rgb("#fff4ce"), radius: 3pt,
    text(size: 10pt, lang: "en", body))
}

// Formale Vorgaben (Teilnahmebedingungen 6.5.2)
#set page(paper: "a4", margin: (left: 2.5cm, right: 2.5cm, top: 2.5cm, bottom: 2cm))
#set text(font: ("Times New Roman", "TeX Gyre Termes", "Liberation Serif"), size: 11pt, lang: "de",
  top-edge: 0.8em, bottom-edge: -0.2em)
#set par(leading: 0.75em, spacing: 1.2em, justify: true)
#set heading(numbering: (..n) => if n.pos().len() > 1 { let i = n.pos().last(); if i < 10 [0#i.] else [#i.] })
#show heading: set block(above: 1.4em, below: 1em)

// ---------- Deckblatt (zählt nicht) ----------
#align(center + horizon)[
  #text(size: 21pt, weight: "bold")[
    Wenn Einstein fehlt, versagt GPS: Relativistische Uhrkorrekturen in GNSS-Systemen
  ]
  #v(1em)
  #text(size: 15pt)[Ein Projekt von Urvish Lanje (2027)]
  // Optional: Grafik wie letztes Jahr, Schule, Fachgebiet
]
#pagebreak()

// ---------- Projektüberblick (zählt nicht) ----------
#heading(numbering: none, outlined: false)[Projektüberblick]

#hinweis[One page at most, written last, for someone with no physics background: problem, what you did, main numbers, what it means.]
#pagebreak()

#[
  #set par(leading: 0.4em)
  #set block(spacing: 0.5em)
  #outline(title: [Inhaltsverzeichnis], depth: 2, indent: 1em)
]
#pagebreak()

// ========== Ab hier zählen die 15 Seiten ==========
#set page(numbering: "1")
#counter(page).update(1)

= Einleitung

== Kurzfassung

In diesem Projekt untersuche ich, warum Uhrkorrekturen in GNSS-Systemen, die durch Einsteins Relativitätstheorie entstehen, notwendig sind und welche Folgen ein Verzicht auf diese Korrekturen hätte.
Für die Vorgehensweise und Visualisierung habe ich verschiedene Methoden verwendet, unter anderem:

- Python-Simulationen mithilfe von `matplotlib` und `ffmpeg`
- physikalisch-mathematische Methoden, wie z. B. die Newton-Raphson-Iteration und die Taylorreihenentwicklung
- numerische Datenanalyse und Berechnungen auf Basis öffentlicher Daten zu GNSS-Systemen

Mithilfe dieser Methoden konnte ich die Nullpunkt-Höhe für mein Modell vorhersagen sowie verifizieren und die einzelnen relativistischen Effekte systematisch nach ihrer Art einordnen. Darüber hinaus habe ich sowohl die Wirkungen dieser begrenzten Effekte als auch die durch Zeitdilatationseffekte entstehenden Entfernungsfehler berechnet und visualisiert.

== Ideenfindung

Das Projekt wurde in der "Jugend-Forscht-AG" am Kippenberg-Gymnasium konzipiert. Auf der Suche nach physikorientierte Projektideen stieß ich auf ein Interview mit dem bekanntem Physiker Neil deGrasse Tyson im Jahr 2012, wo er seine Vorliebe zu Apple-Geräten erklärte.

Einer seiner Gründe war, dass iPhones die empfangene GPS-Zeit mit der Addition von Schaltsekunden korrigierte, wobei Android-Smartphones damals dies nicht taten.

Daher habe ich die Frage gestellt, woher diese Schaltsekunden kommen und was für eine Wirkung sie haben. Obwohl Schaltsekunden aufgrund der Irregularität der Erdrotation auftreten, habe ich auch bei meine Recherche über die Effekte der Zeitdilation bei GPS-Satelliten erfahren. So bin ich auf die aktuelle Forschungsfrage für das Projekt gekommen.

== Fragestellung und Zielsetzung

Die Forschungsfrage für das Projekt lautet: Wie groß sind die relativistischen Uhrkorrekturen in GPS, Galileo, GLONASS und BeiDou, welche Höhe hebt SR (der Effekt der speziellen Relativität) und GR (der Effekt der allgemeinen Relativität) auf, und wie groß sind die periodischen Restfehler?

Ziel des Projekts ist es also, diese Uhrkorrekturen mathematisch abzuleiten und zu berechnen, die sogenannte "Nullpunkthöhe" -- wo sich SR und GR gegenseitig aufheben -- zu finden und die periodischen Restfehler von den anderen Effekten zu unterscheiden. Die Visualisierung dieser Effekte und Ergebnisse ist ebenfalls wichtig und wird später im Projekt erläutert.

= Hintergrund und theoretische Grundlagen

#hinweis[About 5 pages in total. Only what the reader needs to follow your results.]
== Wie GPS die Position bestimmt

Jeder GNSS-Satellit besitzt Atomuhren und sendet ein Signal aus, was mit der Übertragungszeit $t_s$ und der Umlaufbahnposition des Satellits gekennzeichnet ist. Die Ankunftszeit $t_r$ dieses Signals wird von dem Empfänger auf der Erde gespeichert. Nun wird $t_s$ von $t_r$ subtrahiert um die Reisezeit näherungsweise zu bestimmen und die Differenz mit der Lichtgeschwindigkeit multipliziert.

Da Distanz und Zeit mit der Lichtgeschwindigkeit über

$ Delta d = c dot.op Delta t $

verknüpft sind, wird ein Zeitfehler zu ein Entfernungsfehler. Bei einem Zeitfehler von $1 mu$s entsteht ein Entfernungsfehler von ca. 300 m.

Dabei muss man jedoch auch den Pseudorange berücksichtigen, welches die rohe, scheinbare Entfernung ist, bevor der Uhrfehler ausgeglichen wird. Handys und andere alltägliche Empfänger verwenden billige Quartzoszillatoren statt Atomuhren, also verschiebt ihr Zeitabweichung $delta t_r$ die Messdaten jedes Satellitens um ungefähr denselben Betrag:

$ rho_i = d_i + c dot.op delta t_r + "Abweichungen"_i $

Hier ist $d_i$ die tatsächliche geometrische Entfernung zum Satelliten $i$, und die zusätzlichen Abweichungen entstehen, unter anderem wegen atmosphärischen Verzögerungen, Fehler bei Satellitenuhren und Ephemeriden sowie Mehrwegreflexionen. Da $delta t_r$ neben den drei Koordinaten ($x$, $y$, $z$) eine weitere Unbekannte darstellt, benötigt man mindestens vier Satelliten, um gleichzeitig sowohl den Standort als auch die Zeitabweichung zu bestimmen.

== Spezielle Relativität

Um die spezielle relativistische Zeitdilatation für eine GPS-Satelliten bis auf den täglichen Versatz genau abzuleiten, habe ich ein Gedankenexperiment entworfen, bei dem ein einzelnes Photon zwischen zwei parallelen, idealen Spiegeln im Abstand $L$ hin- und herreflektiert wird.

Im Ruhesystem des Satellitens legt das Photon für einen vollständigen Hin- und Rückweg senkrecht zwischen den Spiegeln die Strecke $2L$ zurück. Mit der konstanten Lichtgeschwindigkeit $c$ ergibt sich die Eigenzeit $t_0 = frac(2L, c)$.

Aus Sicht eines Beobachters auf der Erde bewegt sich der Satellit jedoch mit der Geschwindigkeit $v$ weiter, sodass das Photon einer diagonalen Bahnkurve folgt. Betrachten man den halben Weg bis zum oberen Spiegel, bilden der Spiegelabstand $L$, die horizontale Bewegungen des Satelliten $frac(v t, 2)$ und der schräge Lichtweg $frac(c t, 2)$ ein rechtwinkliges Dreieck, welches sich mithilfe des Satzes des Pythagoras als

$ L^2 + (frac(v t, 2))^2 = (frac(c t, 2))^2 $

formulieren lässt.

Löst man die Gleichung nun nach auf der Erde gemessener Zeit $t$ auf, ergibt sich:

$ t = frac(2L, sqrt(c^2 - v^2)) = t_0 dot.op gamma $

wobei der Lorenzfaktor $gamma$ definiert ist durch:

$ gamma = frac(1, sqrt(1 - frac(v^2, c^2))) $

Da für GPS-Satelliten $frac(v^2, c^2) << 1$ gilt, lässt sich der Lorenzfaktor $gamma$ mithilfe der Taylor-Reihenentwicklung annähern:

$ gamma approx 1 + frac(v^2, 2 c^2) $

Setzt man diese Näherung in den Zusammenhang für die Eigenzeit $t_0 = frac(t, gamma)$ ein, zeigt sich direkt, dass die Uhr an Bord des Satelliten im Vergleich zu einer Uhr auf der Erde langsamer läuft:

$ t_0 approx t(1 - frac(v^2, 2 c^2)) $

Multipliziert man also die relative Zeitabweichung $-frac(v^2, 2 c^2)$ mit der Anzahl der Sekunden eines Tages (86400 s), erhält man die tägliche speziell-relativistische Zeitdilatation $Delta t_"SR"$:

$ Delta t_"SR" = -frac(v^2, 2 c^2) dot.op 86400 "s" $

Setzt man für GPS-Satelliten eine typische Bahngeschwindigkeit von $v approx 3873 "m/s"$ sowie die Lichtgeschwindigkeit $c = 2,998 dot.op 10^8 "m/s"$ ein, ergibt sich:

$ Delta t_"SR" approx -7,2 mu"s/Tag" $

Das Minuszeichen verdeutlicht hierbei, dass die Satellitenuhr aus Sicht der Erde nachgeht. Ohne eine entsprechende Korrektur würde allein dieser Effekt nach der oben gezeigten Beziehung $Delta d = c dot.op Delta t$ bereits zu einem Positionsfehler von über $2"km"$ pro Tag führen.

== Allgemeine Relativität

Neben der hohen Bahngeschwindigkeit beeinflusst auch das Gravitationsfeld der Erde den Gang der Satellituhren. Da sich die Satelliten in einer Höhe von rund 20200$"km"$ in einem deutlich schwächeren Gravitationspotenzial befinden als ein Empfänger auf der Erdoberfläche, vergeht die Zeit dort schneller.

Ausgangspunkt für die Beschreibung dieses Effekts ist die Zeitkomponente der Schwarzschild-Metrik für eine kugelsymmetrische Erde aus der Allgemeinen Relativitätstheorie:

$ g_"tt" = 1 - frac(r_s, r) quad"mit"quad r_s = frac(2G M, c^2) $

Hiermit beschreibt $r_s$ den Schwarzschild-Radius der Erde, $G$ die Gravitationskonstante und $M$ die Erdmasse. Eine ruhende Uhr im Abstand $r$ vom Erdmittelpunkt misst im Vergleich zur Koordinatenzeit $d t$ die Eigenzeit $d tau = sqrt(1 - frac(r_s, r))d t$. Da der Schwarzschild-Radius der Erde mit $r_s approx 8,87"mm"$ extrem klein im Vergleich zu dem Erdradius ist ($r_s << r$), lässt sich die Wurzel durch eine Taylor-Entwicklung erster Ordnung annähern:

$ sqrt(1 - frac(r_s, r)) approx 1 - frac(r_s, 2r) $

Um den Unterschied zwischen einer Uhr im Orbit ($r_"orbit"$) und einer Uhr auf der Erdoberfläche ($R_E$) zu bestimmen, setzt man ihre jeweiligen Eigenzeitraten ins Verhältnis:

$ frac(d tau_"sat", d tau_"ground") = frac(sqrt(1 - frac(r_s, r_"orbit")), sqrt(1 - frac(r_s, R_E))) $

Wendet man hierauf die oben gefundene Näherung sowie die algebraische Vereinfachung $frac(1 - x, 1- y) approx 1 - x + y$ für kleine $x, y$ an, erhält man eine lineare Näherungsformel:

$ frac(d tau_"sat", d tau_"ground") approx 1 + frac(r_s, 2)(frac(1, R_E) - frac(1, r_"orbit")) $

Zieht man von diesem Verhältnis den Wert $1$ ab, bleibt der relative Gangunterschied übrig. Multipliziert mit der Sekundenzahl eines Tages ($86400 "s"$) ergibt sich die tägliche allgemein-relativistische Zeitabweichung $Delta t_"GR"$:

$ Delta t_"GR" = frac(r_s, 2)(frac(1, R_E) - frac(1, r_"orbit")) dot.op 86400"s" $

Setzt man die entsprechenden Werte für die Erde und die GPS-Umlaufbahn ein ($r_s = 8,87 dot.op 10^(-3) "m", R_E = 6,371 dot.op 10^6 "m"$ und $r_"orbit" = 26,57 dot.op 10^6 "m"$), folgt:

$ Delta t_"GR" approx +45,7 mu"s/Tag" $

Das positive Vorzeichen zeigt, dass die Satellitenuhr aufgrund der geringeren Gravitation im Orbit schneller läuft als eine Vergleichsuhr am Boden.

== Nettokorrektur und Nullpunkt-Höhe

#hinweis[Add SR and GR. Derive r = 3R_E/2 and name its assumptions (ground clock at rest, spherical Earth).]
Betrachtet man nun beide relativistischen Effekte gemeinsam, überwiegt der Einfluss der Allgemeinen Relativitätstheorie deutlich. Aus der Summe der geschwindigkeitsbedingten Verlangsamung ($Delta t_"SR" approx -7,2 mu"s/Tag"$) und der gravitativen Beschleunigung ($Delta t_"GR" approx +45,7 mu"s/Tag"$) ergibt sich eine gesamte tägliche Zeitabweichung von:

$ Delta t_"gesamt" = Delta t_"SR" + Delta t_"GR" approx +38,5 mu"s/Tag" $

Ohne eine gezielte Anpassung der Uhrenfrequenz vor dem Start der Satelliten würde dieser Nettoeffekt jeden Tag zu einem wachsenden Positionsfehler von rund $11"km"$ führen.

Da Spezielle und Allgemeine Relativitätstheorie jedoch in entgegengesetzte Richtungen wirken, lässt sich inm vereinfachten sphärischen Schwachfeldmodell ein kritischer Bahnradius $r$ bestimmen, bei dem sich beide Effekte exakt aufheben ($Delta t_"SR" + Delta t_"GR" = 0$). Setzt man für eine Kreisbahn die Orbitalgeschwindigkeit $v^2 = frac(G M, r)$ sowie den Schwarzschild-Radius $r_s = frac(2G M, c^2)$ in die beiden Schwachfeld-Näherungen ein, ergibt sich der Gleichgewichtspunkt wie folgt hergeleitet:

$
  Delta t_"SR" + Delta t_"GR" = 0 \
  -frac(v^2, 2 c^2) + frac(r_S, 2)(frac(1, R_E) - frac(1, r)) = 0 \
  -frac(G M, 2 c^2 r) + frac(G M, c^2)(frac(1, R_E) - frac(1, r)) = 0 \
  -frac(1, 2r) - frac(1, r) + frac(1, R_E) = 0 \
  frac(1, R_E) = frac(3, 2r) \
  r = frac(3 R_E, 2) approx frac(3 dot.op 6371 "km", 2) approx 9557 "km"
$

Zieht man davon den Erdradius $R_E$ ab, ergibt sich eine kritische Bahnhöhe über der Erdoberfläche von:

$ h = r - R_E approx 9557 "km" - 6371 "km" = 3186 "km" $

Diese sogenannte Nullpunkt-Höhe stellt keinen geplanten Orbit dar, sondern dient als anschauliche Schwelle für das Vorzeichen des Nettoeffekts. Eine Satellitenuhr in $h approx 3186"km"$ Höhe läuft in erster Näherung genauso schnell wie eine Referenzuhr auf der Erde. Darunter bewegt sich der Satellit so schnell, dass die geschwindigkeitsbedingte Verlangsamung überwiegt ($Delta t_"gesamt" < 0$), während darüber die gravitative Zeitdilatation dominiert ($Delta t_"gesamt" > 0$). Da GPS-Satelliten mit $h approx 20200"km"$ deutlich oberhalb dieser Schwelle fliegen, gehen ihre Atomuhren nicht langsamer, sondern schneller als Uhren auf der Erde.

Dabei ist dieser Wert von $3186"km"$ bewusst eine Näherung erster Ordnung und kein exakter Messwert. Er beruht auf drei vereinfachenden Annahmen:
- die Bodenuhr wird als ruhend in einem nicht rotierenden Bezugssystem angenommen
- die Erde wird als ideale Kugel mit Radius $R_E$ ohne Abplattung und Quadrupolmoment modelliert
- es werden nur Terme erster Ordnung in $frac(G M, c^2 r)$ berücksichtigt

Auf diese Modellgrenzen wird in der Ergebnisdiskussion erneut eingegangen.

== Orbitalradius bei wahrer Anomalie

#hinweis[Add an intro sentence and say what e and nu are.]

$ r(nu) = frac(a(1 - e^2), 1 + e cos(nu)) $

wobei $a$ die *große Halbachse* ist. Für fast kreisförmige Umlaufbahnen (wie GPS) gilt $a approx r_"orbit"$ (der mittlere Orbitalradius).

Minimaler Abstand (Perigäum): $r_"perigee" = a(1 - e)$
Maximaler Abstand (Apogäum): $r_"apogee" = a(1 + e)$

== Orbitalgeschwindigkeit (Vis-Viva-Gleichung)

Die Geschwindigkeit des Satelliten an einem beliebigen Punkt in der Umlaufbahn wird durch die *Vis-Viva-Gleichung* gegeben:

$ v(nu) = sqrt(G M (frac(2, r(nu)) - frac(1, a))) $

Im Perigäum (nächster Punkt, $r = a(1 - e)$): Geschwindigkeit ist maximal
Im Apogäum (fernster Punkt, $r = a(1 + e)$): Geschwindigkeit ist minimal

Für GPS gibt die Näherung für kreisförmige Umlaufbahnen $v_"circ" = sqrt(G M / r) approx 3873$ m/s.

== Orbitalperiode

Die Zeit für eine vollständige Umlaufbahn ist:

$ T = 2 pi sqrt(frac(a^3, G M)) $

Dies ist *Keplers drittes Gesetz*. Für GPS ($a approx 26.57 times 10^6$ m):

$ T approx 43200 text(" s") approx 12 text(" Stunden") $

== Mittlere Anomalie aus Zeit

#hinweis[Add the Kepler equation and your Newton-Raphson solver here (your Kurzfassung mentions it).]

Die mittlere Anomalie ändert sich proportional zur Zeit:

$ M(t) = M_0 + frac(2 pi t, T) $

wobei $M_0$ die mittlere Anomalie zur Epochenzeit $t_0$ ist. Für die Simulationen setzt man $M_0 = 0$ bei $t = 0$.

== Exzentrizitäts-Effekt

#hinweis[Short version of your derivation of the sin(E) term.]

Die oszillierende Zeitdilatationskorrektur aufgrund der Exzentrizität hat in erster Ordnung die Amplitude:

$ A_"ecc" approx frac(2 e sqrt(G M a), c^2) $

$ A_"ecc" = frac(e, pi) frac(v_"circ"^2, c^2) T $

Dabei ist $a$ die große Halbachse, $v_"circ" = sqrt(G M / a)$ und
$T = 2 pi sqrt(a^3 / (G M))$. Beide Formen haben die Dimension einer Zeit:
$sqrt(G M a) / c^2$ ist eine Zeit. Der Faktor $1 / pi$ ist erforderlich, wenn
die Amplitude mit $v_"circ"^2 T$ ausgedrückt wird.


== Sagnac-Effekt

#hinweis[Why Earth rotation during the signal travel time matters, then your formula.]

Die Sagnac-Fenster-Korrektur basiert auf dem Kreuzprodukt aus dem Rotationsvektor der Erde und der Satellitenposition im ECEF, welches skalar mit dem Positionsvektor des Empfängers im selben ECEF-System multipliziert wird:

$ Delta t_"Sagnac" = frac((bold(Omega)_E times bold(r)_"sat") dot bold(r)_"receiver", c^2) $

wobei $bold(Omega)_E = [0, 0, 7.2921150 times 10^(-5)]$ rad/s (IERS-Standard).

Diese Korrektur ändert sich mit der Satellitenposition. Für Bremen in diesem Modell beträgt der Maximalbetrag etwa $83$ ns (GPS), $92$ ns (Galileo), $79$ ns (GLONASS) und $87$ ns (BeiDou), jeweils $Omega rho_"sat" rho_"receiver" / c^2$.


= Vorgehensweise, Materialien und Methoden

#hinweis[About 2.5 pages.]
== Theorie-Ansatz

#hinweis[Order of your work: derive by hand, compute, code, compare with literature.]

== Modell und Annahmen

#hinweis[Constants with values (table). Circular orbits for the secular part, spherical Earth, equatorial orbits for the bounded part.]

Die vier GNSS-Systeme sind in unterschiedlichen Höhen und auf verschiedenen Umlaufbahnen. Die folgende Tabelle enthält die Modellparameter dieser Simulation. Sie ist keine Auswertung eines bestimmten Broadcast-Ephemeriden-Tages.

#figure(
  table(
  columns: (1.2fr, 0.9fr, 0.8fr, 1.0fr, 1.0fr, 1.2fr),
  [*System*], [*Höhe (km)*], [*e*], [*Periode (h)*], [*Geschw. (m/s)*], [*$Delta t_"ges"$ (µs/d)*],
  [GPS], [20.200], [0.015], [12.0], [3.873], [+38.5],
  [Galileo], [23.222], [0.000394], [14.1], [3.670], [+40.7],
  [GLONASS], [19.100], [0.0015], [11.2], [3.954], [+37.6],
  [BeiDou], [21.528], [0.006801], [12.9], [3.780], [+39.5],
),
  caption: [Modellparameter der vier GNSS-Systeme],
)

Die Exzentrizitäten in der Tabelle sind Modellwerte dieser Simulation, keine Auswertung von Broadcast-Ephemeriden. Reale Werte unterscheiden sich von Satellit zu Satellit. Da die Amplitude proportional zu $e$ ist (siehe unten), ändert sich nur die Größe der begrenzten Effekte, nicht die säkulare Korrektur.

== Code-Simulationen

#hinweis[Which script produces which result, libraries used. A link to your own runnable program is allowed.]

Anstatt die Orbitalmechanik und Korrektionen während der Animation in Echtzeit zu berechnen, berechnet man alle 240 Frames (24-Stunden-Simulation, 0,1 Stunde pro Frame) beim Start vor. Die Erde dreht sich dabei vereinfacht einmal in 24 Stunden (real: 23 h 56 min). Dieser Ansatz sorgt für:

+ Sanfte, flackerfreie Animation (kein Rechenaufwand während der Wiedergabe)
+ Reproduzierbare Ergebnisse
+ Effiziente Nutzung von Ressourcen, da die Berechnungen einmalig durchgeführt werden

Für jeden Frame $i$ im Bereich $[0, 239]$:

$ t_i = i times Delta t = i times frac(24 text(" Stunden"), 240) $

Alle numerischen Berechnungen verwenden die folgenden Genauigkeitsvorgaben:

+ *Kepler-Solver-Konvergenz:* $|E_(n+1) - E_n| < 10^(-12)$ Radiant
+ *Gleitkomma-Arithmetik:* IEEE 754 doppelte Genauigkeit (64-Bit)
+ *Zeitberechnung:* Frame-weise in festen Schritten (kein komplexer Gleichungslöser für Kreis- oder Ellipsenbahnen nötig)

Der Kepler-Solver konvergiert bis zur Genauigkeitsgrenze der Maschine in 3–5 Iterationen für alle GPS-ähnlichen Exzentrizitäten ($e < 0.02$).

== Bodenstation und Koordinaten

Für die Animation der begrenzten Effekte verwenden wir Bremen (in Deutschland) als Bodenstation:

#figure(
  table(
  columns: (1.5fr, 1fr),
  [*Parameter*], [*Wert*],
  [Breitengrad], [53.1° N],
  [Längengrad], [8.8° O],
  [Höhe (über Ellipsoid)], [10 m],
),
  caption: [Position der Bodenstation Bremen im Modell],
)

Die WGS84-Umwandlung ergibt ECEF-Koordinaten:
$ x approx 3.793 times 10^6 text(" m") $
$ y approx 0.587 times 10^6 text(" m") $
$ z approx 5.077 times 10^6 text(" m") $

Entfernung vom Erdmittelpunkt: $approx 6.365 times 10^6$ m (wie erwartet für ~53°N Breitengrad).

Zur Visualisierung projizieren wir Orbits in die Äquatorebene (vereinfacht, aber geometrisch genau für Animation). Für einen Satelliten bei wahrer Anomalie $nu$ und Orbitalradius $r$:

$ x = r cos(nu) $
$ y = r sin(nu) $
$ z = 0 text(" (vereinfachte äquatoriale Umlaufbahn)") $

Für diese Visualisierung wird die Bahn weiterhin als äquatorial dargestellt; die realen GNSS-Bahnneigungen von ungefähr 55–65° werden nicht simuliert. Für die Sagnac-Berechnung wird die inertiale Satellitenphase jedoch um den Erdrotationswinkel in das vereinfachte ECEF-Modell gedreht. Bremen wird in der inertialen Darstellung mit der Erde mitgedreht.

== Einstein-Maps

#hinweis[A few sentences and one screenshot. Say clearly that the time scale (600) and the 45 degree drift direction are chosen for display, not physics.]

== Rechenkomplexität

#hinweis[Candidate to cut. It adds little to your research question.]

Für die komplette Simulationssuite mit 7 Outputs:

+ Outputs 1–5 (lineare Effekte): $O("Frames" times "Konstellationen")$
+ Outputs 6–7 (begrenzte Effekte): $O("Frames" times "Konstellationen")$ mit Kepler-Solver
+ Animation-Rendering: abhängig von Hardware, FFmpeg-Version, Auflösung und Bitrate; keine Laufzeitmessung liegt vor.

Alle Vorberechnungen laufen beim Start; die Animation wird in Echtzeit bei 10 fps wiedergegeben.


= Ergebnisse

#hinweis[About 3.5 pages. Report what came out; judge it in the next chapter. Every figure needs a numbered caption and a mention in the text.]
== Säkulare Uhrkorrektur für GPS

#hinweis[SR, GR, net, per day. A small table.]

== Vergleich der vier GNSS-Systeme

#hinweis[Chart plus 3 or 4 sentences on why the values differ.]

// #figure(image("../plots/gnss_comparison_chart.png", width: 90%), caption: [...])

== Korrektur in Abhängigkeit von der Höhe

#hinweis[Curve, null altitude, ISS against GPS.]

// #figure(image("../plots/altitude_vs_correction.png", width: 90%), caption: [...])

== Begrenzte Effekte

#hinweis[Amplitudes and the 24 h time series.]

Berechnete Amplituden:

#figure(
  table(
  columns: (1fr, 1fr, 1fr),
  [*System*], [*Exzentrizität*], [*Amplitude (ns)*],
  [GPS], [0.015], [±34],
  [Galileo], [0.000394], [±0.95],
  [GLONASS], [0.0015], [±3.4],
  [BeiDou], [0.006801], [±15.9],
),
  caption: [Amplituden des Exzentrizitätseffekts],
)

// #figure(image("../outputs/bounded_effects_timeseries.png", width: 100%), caption: [...])

== Entfernungsfehler ohne Korrektur

#hinweis[Say "Entfernungsfehler (Pseudorange)", which is not the same as the final position error.]

Ohne relativistische Korrektionen wächst der Entfernungsfehler linear:

$ Delta x(t) = c times Delta t_"net" times t = 11.5 text(" km/Tag") times t $

Bei $t = 1$ Tag: Fehler = 11,5 km
Bei $t = 7$ Tagen: Fehler = 80,5 km
Bei $t = 30$ Tagen: Fehler = 345 km

Wird nur die säkulare Korrektur angewendet, verbleibt durch die begrenzten Effekte ein Restfehler von höchstens etwa $plus.minus 83$ bis $plus.minus 117$ ns ($approx 25$ bis $35$ Meter), je nach System. Das ist die Summe der Maxima von Exzentrizität und Sagnac-Effekt für Bremen im Modell.


= Ergebnisdiskussion

#hinweis[About 1.5 pages.]
== Vergleich mit Ashby (2003)

Ashby berichtet in *Relativity in the Global Positioning System* (Living Reviews in Relativity 6, 1 (2003), DOI: 10.12942/lrr-2003-1) eine mittlere Frequenzverschiebung der Satellitenuhren von $446.47 times 10^(-12)$, das sind $38.57$ μs/Tag. Unsere Rechnung mit $c = 299 792 458$ m/s ergibt $-7.21 + 45.72 = 38.51$ μs/Tag. Die Abweichung von etwa $0.2 %$ entsteht, weil unser Kugelmodell das Quadrupolmoment der Erde und die Rotation der Bodenuhr nicht berücksichtigt.

Für den periodischen Effekt nennt Ashby bei $e = 0.01$ eine maximale Größe von etwa $23$ ns. Unsere Formel liefert dafür $2 e sqrt(G M a) / c^2 = 22.9$ ns. Für einen unabhängigen Test mit dem NTS-2-Satelliten nennt er eine gemessene Frequenzabweichung von $+442.5 times 10^(-12)$ gegenüber einer Vorhersage der Allgemeinen Relativität von $+446.5 times 10^(-12)$.

== Vereinfachungen und Grenzen

#hinweis[What the model leaves out and roughly how much each item matters.]

== Ergebnisrelevanz

#hinweis[What happens in real receivers: a common clock error is partly absorbed by the receiver clock solution, so 11.5 km/day is a pseudorange figure. Expect this question from the jury.]


= Fazit und Ausblick

#hinweis[About 0.7 page.]
== Fazit

#hinweis[Answer each goal from the Einleitung with a number.]

== Ausblick

#hinweis[2 or 3 concrete next steps, for example real broadcast ephemerides.]


// ========== Zählt nicht mehr zu den 15 Seiten ==========
#pagebreak()
#heading(numbering: none)[Literaturverzeichnis]

+ Ashby, Neil: „Relativity in the Global Positioning System“. Living Reviews in Relativity 6, 1 (2003). https://doi.org/10.12942/lrr-2003-1
+ IS-GPS-200N: NAVSTAR GPS Space Segment/Navigation User Segment Interfaces. https://www.gps.gov/technical/icwg/IS-GPS-200N.pdf

#hinweis[Add the Tyson interview, the sources for the constellation data, and map services and libraries used.]

#heading(numbering: none)[Unterstützungsleistungen]

#hinweis[Required: every person, institution and tool, with what each did. This includes the Jugend-forscht-AG, your supervisor, and AI. Describe Claude's part honestly (code, document editing, review, this outline, and anything else). Jugend forscht also asks for this in the upload form.]

/* Nicht mehr verwendet (Anhänge sind nicht erlaubt):

Dieses Dokument enthält:

+ *Anhang B:* Die mathematische Grundlage für Orbitalmechanik-Code (Kepler-Solver, Vis-Viva, Orbitalradius)
+ *Anhang C:* Modellparameter, Exzentrizitäts-Amplituden und Vergleich mit Ashby (2003)
+ *Anhang D:* Simulationsmethoden, numerische Toleranzen und Fehlergrenzen
*/
