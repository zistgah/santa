/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Comprehensive To-Scale Solar System Catalog for CHAKRA 3D Sky & User-View Craft:
   1 AU = 149,597,870.7 km, 1 c = 299,792.458 km/s.
   76 Selectable Worlds at true 1:1 physical scale:
   - 1 Star: Sun (Sūrya)
   - 8 Planets: Mercury..Neptune (heliocentric state driven by window.Chakra.ELEM)
   - 5 IAU Dwarf Planets: Ceres, Pluto, Haumea, Makemake, Eris
   - 9 Major Asteroids & Centaurs: Vesta, Pallas, Hygiea, Psyche, Ida, Chiron, Eros, Ryugu, Bennu
   - 53 Moons across Earth, Mars, Jupiter, Saturn (incl. Encke ring-gap moon Pan), Uranus, Neptune,
     Pluto (all 5), Haumea (2), Eris (Dysnomia), and 243 Ida (Dactyl)
   Plus 5,000 Main Belt + Jupiter L4/L5 Trojan asteroids, 1,500 Kuiper Belt bodies, and exact CHAKRA CONST_FIGS. */
(function(global) {
  'use strict';

  var AU_KM = 149597870.7;
  var C_KMS = 299792.458;

  // 1 Star + 8 Major Planets (9) — heliocentric positions computed via window.Chakra
  var PLANETS = [
    { id: 'Sun',     name: 'Sun (Sūrya)',                  group: 'Star',    glyph: '☉', radiusKm: 696340, color: '#fde047', atmo: '#f59e0b', emissive: true },
    { id: 'Mercury', name: 'Mercury (Budha)',              group: 'Planets', glyph: '☿', radiusKm: 2439.7, color: '#9fb0c0' },
    { id: 'Venus',   name: 'Venus (Śukra)',                group: 'Planets', glyph: '♀', radiusKm: 6051.8, color: '#eab308', atmo: '#fef08a' },
    { id: 'Earth',   name: 'Earth · Asli Zistgah (AZ)',    group: 'Planets', glyph: '⊕', radiusKm: 6371.0, color: '#38bdf8', atmo: '#60a5fa', tiltDeg: 23.44 },
    { id: 'Mars',    name: 'Mars · Zistgah-e-Bahram (ZB)', group: 'Planets', glyph: '♂', radiusKm: 3389.5, color: '#ea580c', atmo: '#fb923c', tiltDeg: 25.19 },
    { id: 'Jupiter', name: 'Jupiter (Bṛhaspati)',          group: 'Planets', glyph: '♃', radiusKm: 69911,  color: '#d97706', banded: true, tiltDeg: 3.13 },
    { id: 'Saturn',  name: 'Saturn (Śani)',                group: 'Planets', glyph: '♄', radiusKm: 58232,  color: '#fde68a', banded: true, rings: { innerKm: 74500, outerKm: 140220, color: '#fef08a' }, tiltDeg: 26.73 },
    { id: 'Uranus',  name: 'Uranus',                       group: 'Planets', glyph: '♅', radiusKm: 25362,  color: '#67e8f9', rings: { innerKm: 38000, outerKm: 51150, color: '#94a3b8' }, tiltDeg: 97.77 },
    { id: 'Neptune', name: 'Neptune',                      group: 'Planets', glyph: '♆', radiusKm: 24622,  color: '#3b82f6', tiltDeg: 28.32 }
  ];

  // 5 IAU Dwarf Planets + 9 Major Named Asteroids & Centaurs (14)
  // J2000 Keplerian elements: a in AU, e, i, N, w, M0 deg at J2000, n deg/day
  var MINOR_BODIES = [
    { id: 'Ceres',    name: '1 Ceres (Dwarf Planet)',        group: 'Dwarf Planets',        glyph: '⚳', radiusKm: 469.7,  color: '#cbd5e1', a: 2.7675, e: 0.0758, i: 10.59, N: 80.31,  w: 73.60,  M0: 95.99,  n: 0.2141 },
    { id: 'Pluto',    name: '134340 Pluto',                  group: 'Dwarf Planets',        glyph: '♇', radiusKm: 1188.3, color: '#d6bcfa', a: 39.482, e: 0.2488, i: 17.16, N: 110.30, w: 113.76, M0: 14.53,  n: 0.00397 },
    { id: 'Haumea',   name: '136108 Haumea',                 group: 'Dwarf Planets',        glyph: '◈', radiusKm: 780.0,  color: '#e2e8f0', a: 43.13,  e: 0.1912, i: 28.19, N: 121.79, w: 239.04, M0: 205.7,  n: 0.00348 },
    { id: 'Makemake', name: '136472 Makemake',               group: 'Dwarf Planets',        glyph: '◈', radiusKm: 715.0,  color: '#fca5a5', a: 45.79,  e: 0.1590, i: 29.01, N: 79.36,  w: 294.83, M0: 165.5,  n: 0.00318 },
    { id: 'Eris',     name: '136199 Eris',                   group: 'Dwarf Planets',        glyph: '◈', radiusKm: 1163.0, color: '#f8fafc', a: 67.78,  e: 0.4407, i: 44.04, N: 35.95,  w: 151.64, M0: 205.9,  n: 0.00177 },
    { id: 'Vesta',    name: '4 Vesta (Asteroid)',            group: 'Asteroids & Centaurs', glyph: '⚶', radiusKm: 262.7,  color: '#d6d3d1', a: 2.3618, e: 0.0887, i: 7.14,  N: 103.85, w: 151.20, M0: 20.86,  n: 0.2715 },
    { id: 'Pallas',   name: '2 Pallas (Asteroid)',           group: 'Asteroids & Centaurs', glyph: '⚴', radiusKm: 256.0,  color: '#a8a29e', a: 2.7725, e: 0.2313, i: 34.84, N: 173.09, w: 310.05, M0: 78.23,  n: 0.2135 },
    { id: 'Hygiea',   name: '10 Hygiea (Asteroid)',          group: 'Asteroids & Centaurs', glyph: '•', radiusKm: 217.0,  color: '#94a3b8', a: 3.1415, e: 0.1125, i: 3.83,  N: 283.20, w: 312.32, M0: 156.4,  n: 0.1770 },
    { id: 'Psyche',   name: '16 Psyche (Metal Asteroid)',    group: 'Asteroids & Centaurs', glyph: '•', radiusKm: 113.0,  color: '#e2e8f0', a: 2.923,  e: 0.1340, i: 3.10,  N: 150.0,  w: 229.6,  M0: 245.0,  n: 0.1972 },
    { id: 'Ida',      name: '243 Ida (Koronis Belt)',        group: 'Asteroids & Centaurs', glyph: '•', radiusKm: 15.7,   color: '#d6d3d1', a: 2.862,  e: 0.0414, i: 1.13,  N: 324.0,  w: 110.5,  M0: 185.2,  n: 0.2035 },
    { id: 'Chiron',   name: '2060 Chiron (Centaur)',         group: 'Asteroids & Centaurs', glyph: '⚷', radiusKm: 108.0,  color: '#93c5fd', a: 13.69,  e: 0.3790, i: 6.93,  N: 209.3,  w: 339.6,  M0: 34.6,   n: 0.01946 },
    { id: 'Eros',     name: '433 Eros (Near-Earth)',         group: 'Asteroids & Centaurs', glyph: '•', radiusKm: 8.42,   color: '#fbbf24', a: 1.458,  e: 0.2226, i: 10.83, N: 304.3,  w: 178.9,  M0: 320.3,  n: 0.5598 },
    { id: 'Ryugu',    name: '162173 Ryugu (Near-Earth)',     group: 'Asteroids & Centaurs', glyph: '•', radiusKm: 0.448,  color: '#94a3b8', a: 1.1896, e: 0.1903, i: 5.88,  N: 251.6,  w: 211.4,  M0: 119.5,  n: 0.7600 },
    { id: 'Bennu',    name: '101955 Bennu (Near-Earth)',     group: 'Asteroids & Centaurs', glyph: '•', radiusKm: 0.245,  color: '#64748b', a: 1.126,  e: 0.2037, i: 6.03,  N: 2.06,   w: 66.22,  M0: 101.7,  n: 0.8245 }
  ];

  // 53 Real Moons across Earth, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto, Haumea, Eris & 243 Ida
  // aKm = true physical semi-major axis in km, periodDays = orbital period (negative = retrograde), incDeg = inclination
  var MOONS = [
    // Earth (1) — uses exact Chakra.moonLon & Chakra.moonLatf
    { id: 'Moon',       name: 'Moon · Zistgah-e-Mahtab (Mah)', parent: 'Earth',   group: 'Earth Moon',    glyph: '☾', radiusKm: 1737.4, aKm: 384400,   periodDays: 27.32166,  incDeg: 5.145,  color: '#cbd5e1', useChakraMoon: true },

    // Mars (2 — all known moons)
    { id: 'Phobos',     name: 'Phobos (Mars I)',               parent: 'Mars',    group: 'Mars Moons',    glyph: '·', radiusKm: 11.27,  aKm: 9376,     periodDays: 0.31891,   incDeg: 26.04,  color: '#d6d3d1', phase0: 15 },
    { id: 'Deimos',     name: 'Deimos (Mars II)',              parent: 'Mars',    group: 'Mars Moons',    glyph: '·', radiusKm: 6.20,   aKm: 23463,    periodDays: 1.26244,   incDeg: 27.58,  color: '#a8a29e', phase0: 140 },

    // Jupiter (12 — 4 inner regular + 4 Galilean + 4 major outer prograde/retrograde)
    { id: 'Metis',      name: 'Metis (Jupiter XVI)',           parent: 'Jupiter', group: 'Jupiter Moons', glyph: '·', radiusKm: 21.5,   aKm: 128000,   periodDays: 0.29478,   incDeg: 3.13,   color: '#cbd5e1', phase0: 10 },
    { id: 'Amalthea',   name: 'Amalthea (Jupiter V)',          parent: 'Jupiter', group: 'Jupiter Moons', glyph: '·', radiusKm: 83.5,   aKm: 181366,   periodDays: 0.49818,   incDeg: 3.50,   color: '#f87171', phase0: 75 },
    { id: 'Thebe',      name: 'Thebe (Jupiter XIV)',           parent: 'Jupiter', group: 'Jupiter Moons', glyph: '·', radiusKm: 49.3,   aKm: 221889,   periodDays: 0.67450,   incDeg: 4.20,   color: '#cbd5e1', phase0: 195 },
    { id: 'Adrastea',   name: 'Adrastea (Jupiter XV)',         parent: 'Jupiter', group: 'Jupiter Moons', glyph: '·', radiusKm: 8.2,    aKm: 129000,   periodDays: 0.29826,   incDeg: 3.13,   color: '#e2e8f0', phase0: 260 },
    { id: 'Io',         name: 'Io (Jupiter I)',                parent: 'Jupiter', group: 'Jupiter Moons', glyph: '•', radiusKm: 1821.6, aKm: 421700,   periodDays: 1.76914,   incDeg: 3.17,   color: '#facc15', phase0: 42 },
    { id: 'Europa',     name: 'Europa (Jupiter II)',           parent: 'Jupiter', group: 'Jupiter Moons', glyph: '•', radiusKm: 1560.8, aKm: 671034,   periodDays: 3.55118,   incDeg: 3.60,   color: '#e0f2fe', phase0: 128 },
    { id: 'Ganymede',   name: 'Ganymede (Jupiter III)',        parent: 'Jupiter', group: 'Jupiter Moons', glyph: '•', radiusKm: 2634.1, aKm: 1070412,  periodDays: 7.15455,   incDeg: 3.33,   color: '#d6d3d1', phase0: 215 },
    { id: 'Callisto',   name: 'Callisto (Jupiter IV)',         parent: 'Jupiter', group: 'Jupiter Moons', glyph: '•', radiusKm: 2410.3, aKm: 1882709,  periodDays: 16.6890,   incDeg: 3.41,   color: '#94a3b8', phase0: 304 },
    { id: 'Himalia',    name: 'Himalia (Jupiter VI)',          parent: 'Jupiter', group: 'Jupiter Moons', glyph: '·', radiusKm: 85.0,   aKm: 11461000, periodDays: 250.56,    incDeg: 27.50,  color: '#9ca3af', phase0: 88 },
    { id: 'Elara',      name: 'Elara (Jupiter VII)',           parent: 'Jupiter', group: 'Jupiter Moons', glyph: '·', radiusKm: 43.0,   aKm: 11741000, periodDays: 259.64,    incDeg: 26.63,  color: '#94a3b8', phase0: 165 },
    { id: 'Pasiphae',   name: 'Pasiphae (Jupiter VIII · Retro)',parent: 'Jupiter',group: 'Jupiter Moons', glyph: '·', radiusKm: 30.0,   aKm: 23624000, periodDays: -743.63,   incDeg: 151.4,  color: '#64748b', phase0: 232 },
    { id: 'Carme',      name: 'Carme (Jupiter XI · Retro)',    parent: 'Jupiter', group: 'Jupiter Moons', glyph: '·', radiusKm: 23.0,   aKm: 23404000, periodDays: -734.17,   incDeg: 164.9,  color: '#94a3b8', phase0: 318 },

    // Saturn (15 — ring-gap/shepherd moons + all major moons)
    { id: 'Pan',        name: 'Pan (Saturn XVIII · Encke Gap)',parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 14.1,   aKm: 133584,   periodDays: 0.57505,   incDeg: 26.73,  color: '#fef08a', phase0: 12 },
    { id: 'Atlas',      name: 'Atlas (Saturn XV · A-Ring)',    parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 15.1,   aKm: 137670,   periodDays: 0.60169,   incDeg: 26.73,  color: '#fde68a', phase0: 84 },
    { id: 'Prometheus', name: 'Prometheus (Saturn XVI · F-Ring)',parent: 'Saturn',group: 'Saturn Moons',  glyph: '·', radiusKm: 43.1,   aKm: 139380,   periodDays: 0.61299,   incDeg: 26.73,  color: '#e2e8f0', phase0: 152 },
    { id: 'Pandora',    name: 'Pandora (Saturn XVII · F-Ring)',parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 40.7,   aKm: 141720,   periodDays: 0.62850,   incDeg: 26.73,  color: '#cbd5e1', phase0: 210 },
    { id: 'Epimetheus', name: 'Epimetheus (Saturn XI)',        parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 58.1,   aKm: 151410,   periodDays: 0.69433,   incDeg: 26.73,  color: '#d6d3d1', phase0: 275 },
    { id: 'Janus',      name: 'Janus (Saturn X)',              parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 89.5,   aKm: 151460,   periodDays: 0.69466,   incDeg: 26.73,  color: '#e2e8f0', phase0: 95 },
    { id: 'Mimas',      name: 'Mimas (Saturn I)',              parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 198.2,  aKm: 185539,   periodDays: 0.94242,   incDeg: 26.73,  color: '#e2e8f0', phase0: 30 },
    { id: 'Enceladus',  name: 'Enceladus (Saturn II)',         parent: 'Saturn',  group: 'Saturn Moons',  glyph: '•', radiusKm: 252.1,  aKm: 237948,   periodDays: 1.37022,   incDeg: 26.73,  color: '#f8fafc', phase0: 110 },
    { id: 'Tethys',     name: 'Tethys (Saturn III)',           parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 531.1,  aKm: 294619,   periodDays: 1.88780,   incDeg: 26.73,  color: '#e2e8f0', phase0: 175 },
    { id: 'Dione',      name: 'Dione (Saturn IV)',             parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 561.4,  aKm: 377396,   periodDays: 2.73692,   incDeg: 26.73,  color: '#cbd5e1', phase0: 240 },
    { id: 'Rhea',       name: 'Rhea (Saturn V)',               parent: 'Saturn',  group: 'Saturn Moons',  glyph: '•', radiusKm: 763.8,  aKm: 527108,   periodDays: 4.51821,   incDeg: 26.73,  color: '#cbd5e1', phase0: 310 },
    { id: 'Titan',      name: 'Titan (Saturn VI)',             parent: 'Saturn',  group: 'Saturn Moons',  glyph: '•', radiusKm: 2574.7, aKm: 1221870,  periodDays: 15.9454,   incDeg: 27.06,  color: '#f59e0b', atmo: '#fbbf24', phase0: 64 },
    { id: 'Hyperion',   name: 'Hyperion (Saturn VII)',         parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 135.0,  aKm: 1481009,  periodDays: 21.2766,   incDeg: 27.16,  color: '#d6d3d1', phase0: 148 },
    { id: 'Iapetus',    name: 'Iapetus (Saturn VIII)',         parent: 'Saturn',  group: 'Saturn Moons',  glyph: '•', radiusKm: 734.5,  aKm: 3560820,  periodDays: 79.3215,   incDeg: 15.47,  color: '#a8a29e', phase0: 272 },
    { id: 'Phoebe',     name: 'Phoebe (Saturn IX · Retro)',    parent: 'Saturn',  group: 'Saturn Moons',  glyph: '·', radiusKm: 106.5,  aKm: 12955759, periodDays: -550.56,   incDeg: 173.0,  color: '#64748b', phase0: 19 },

    // Uranus (7)
    { id: 'Portia',     name: 'Portia (Uranus XII)',           parent: 'Uranus',  group: 'Uranus Moons',  glyph: '·', radiusKm: 67.6,   aKm: 66097,    periodDays: 0.51320,   incDeg: 97.77,  color: '#94a3b8', phase0: 25 },
    { id: 'Puck',       name: 'Puck (Uranus XV)',              parent: 'Uranus',  group: 'Uranus Moons',  glyph: '·', radiusKm: 81.0,   aKm: 86004,    periodDays: 0.76183,   incDeg: 97.77,  color: '#cbd5e1', phase0: 145 },
    { id: 'Miranda',    name: 'Miranda (Uranus V)',            parent: 'Uranus',  group: 'Uranus Moons',  glyph: '·', radiusKm: 235.8,  aKm: 129390,   periodDays: 1.41348,   incDeg: 97.77,  color: '#cbd5e1', phase0: 50 },
    { id: 'Ariel',      name: 'Ariel (Uranus I)',              parent: 'Uranus',  group: 'Uranus Moons',  glyph: '•', radiusKm: 578.9,  aKm: 191020,   periodDays: 2.52038,   incDeg: 97.77,  color: '#e2e8f0', phase0: 120 },
    { id: 'Umbriel',    name: 'Umbriel (Uranus II)',           parent: 'Uranus',  group: 'Uranus Moons',  glyph: '·', radiusKm: 584.7,  aKm: 266000,   periodDays: 4.14418,   incDeg: 97.77,  color: '#94a3b8', phase0: 200 },
    { id: 'Titania',    name: 'Titania (Uranus III)',          parent: 'Uranus',  group: 'Uranus Moons',  glyph: '•', radiusKm: 788.4,  aKm: 435910,   periodDays: 8.70623,   incDeg: 97.77,  color: '#cbd5e1', phase0: 280 },
    { id: 'Oberon',     name: 'Oberon (Uranus IV)',            parent: 'Uranus',  group: 'Uranus Moons',  glyph: '•', radiusKm: 761.4,  aKm: 583520,   periodDays: 13.4632,   incDeg: 97.77,  color: '#a8a29e', phase0: 345 },

    // Neptune (7)
    { id: 'Naiad',      name: 'Naiad (Neptune III)',           parent: 'Neptune', group: 'Neptune Moons', glyph: '·', radiusKm: 33.0,   aKm: 48224,    periodDays: 0.29440,   incDeg: 28.32,  color: '#94a3b8', phase0: 18 },
    { id: 'Despina',    name: 'Despina (Neptune V)',           parent: 'Neptune', group: 'Neptune Moons', glyph: '·', radiusKm: 78.0,   aKm: 52526,    periodDays: 0.33465,   incDeg: 28.32,  color: '#94a3b8', phase0: 102 },
    { id: 'Galatea',    name: 'Galatea (Neptune VI)',          parent: 'Neptune', group: 'Neptune Moons', glyph: '·', radiusKm: 87.4,   aKm: 61953,    periodDays: 0.42874,   incDeg: 28.32,  color: '#cbd5e1', phase0: 196 },
    { id: 'Larissa',    name: 'Larissa (Neptune VII)',         parent: 'Neptune', group: 'Neptune Moons', glyph: '·', radiusKm: 97.0,   aKm: 73548,    periodDays: 0.55465,   incDeg: 28.32,  color: '#cbd5e1', phase0: 274 },
    { id: 'Proteus',    name: 'Proteus (Neptune VIII)',        parent: 'Neptune', group: 'Neptune Moons', glyph: '·', radiusKm: 210.0,  aKm: 117647,   periodDays: 1.12231,   incDeg: 28.32,  color: '#94a3b8', phase0: 95 },
    { id: 'Triton',     name: 'Triton (Neptune I · Retro)',    parent: 'Neptune', group: 'Neptune Moons', glyph: '•', radiusKm: 1353.4, aKm: 354759,   periodDays: -5.87685,  incDeg: 156.86, color: '#bae6fd', phase0: 184 },
    { id: 'Nereid',     name: 'Nereid (Neptune II)',           parent: 'Neptune', group: 'Neptune Moons', glyph: '·', radiusKm: 170.0,  aKm: 5513818,  periodDays: 360.13,    incDeg: 7.23,   color: '#94a3b8', phase0: 260 },

    // Pluto (5 — all 5 known moons)
    { id: 'Charon',     name: 'Charon (Pluto I)',              parent: 'Pluto',   group: 'Pluto Moons',   glyph: '•', radiusKm: 606.0,  aKm: 19591,    periodDays: 6.38723,   incDeg: 119.59, color: '#cbd5e1', phase0: 0 },
    { id: 'Styx',       name: 'Styx (Pluto V)',                parent: 'Pluto',   group: 'Pluto Moons',   glyph: '·', radiusKm: 8.0,    aKm: 42656,    periodDays: 20.1615,   incDeg: 119.59, color: '#94a3b8', phase0: 72 },
    { id: 'Nix',        name: 'Nix (Pluto II)',                parent: 'Pluto',   group: 'Pluto Moons',   glyph: '·', radiusKm: 19.0,   aKm: 48694,    periodDays: 24.8546,   incDeg: 119.59, color: '#e2e8f0', phase0: 144 },
    { id: 'Kerberos',   name: 'Kerberos (Pluto IV)',           parent: 'Pluto',   group: 'Pluto Moons',   glyph: '·', radiusKm: 9.5,    aKm: 57783,    periodDays: 32.1675,   incDeg: 119.59, color: '#94a3b8', phase0: 216 },
    { id: 'Hydra',      name: 'Hydra (Pluto III)',             parent: 'Pluto',   group: 'Pluto Moons',   glyph: '·', radiusKm: 25.5,   aKm: 64738,    periodDays: 38.2018,   incDeg: 119.59, color: '#e2e8f0', phase0: 288 },

    // Dwarf Planet & Asteroid Moons (4)
    { id: 'Hiiaka',     name: 'Hiʻiaka (Haumea I)',            parent: 'Haumea',  group: 'Dwarf & Asteroid Moons', glyph: '·', radiusKm: 160.0, aKm: 49880, periodDays: 49.12,  incDeg: 126.3, color: '#e2e8f0', phase0: 40 },
    { id: 'Namaka',     name: 'Namaka (Haumea II)',            parent: 'Haumea',  group: 'Dwarf & Asteroid Moons', glyph: '·', radiusKm: 85.0,  aKm: 25657, periodDays: 18.278, incDeg: 113.0, color: '#cbd5e1', phase0: 190 },
    { id: 'Dysnomia',   name: 'Dysnomia (Eris I)',             parent: 'Eris',    group: 'Dwarf & Asteroid Moons', glyph: '·', radiusKm: 350.0, aKm: 37273, periodDays: 15.786, incDeg: 45.5,  color: '#cbd5e1', phase0: 115 },
    { id: 'Dactyl',     name: 'Dactyl (243 Ida I · Asteroid Moon)', parent: 'Ida', group: 'Dwarf & Asteroid Moons', glyph: '·', radiusKm: 0.7,  aKm: 90,    periodDays: 1.54,   incDeg: 8.0,   color: '#fde68a', phase0: 60 }
  ];

  // Exact CHAKRA CONST_FIGS from project-ilm/chakra src/chakra-ui.js (all stars present in vendor/chakra-core.js)
  var CONST_FIGS = [
    { nm: 'Orion',      l: [['Betelgeuse', 'Alnitak', 'Alnilam', 'Mintaka', 'Bellatrix', 'Betelgeuse'], ['Mintaka', 'Rigel'], ['Alnitak', 'Saiph'], ['Betelgeuse', 'Meissa', 'Bellatrix']] },
    { nm: 'Ursa Major', l: [['Dubhe', 'Merak', 'Phecda', 'Megrez', 'Dubhe'], ['Megrez', 'Alioth', 'Mizar', 'Alkaid']] },
    { nm: 'Cassiopeia', l: [['Caph', 'Schedar', 'γ Cas', 'Ruchbah', 'Segin']] },
    { nm: 'Scorpius',   l: [['Dschubba', 'Antares', 'ε Sco', 'Sargas', 'Shaula']] },
    { nm: 'Crux',       l: [['Acrux', 'Gacrux'], ['Mimosa', 'δ Cru']] },
    { nm: 'Cygnus',     l: [['Deneb', 'Sadr', 'Albireo']] },
    { nm: 'Gemini',     l: [['Castor', 'Pollux', 'Alhena']] },
    { nm: 'Leo',        l: [['Regulus', 'Algieba', 'Zosma', 'Denebola']] },
    { nm: 'Taurus',     l: [['Aldebaran', 'Alcyone']] }
  ];

  // Speed presets for the user's first-person craft view (from orbital km/s up to 500 c!)
  var SPEED_PRESETS = [
    { label: '50 km/s',  cFrac: 50 / C_KMS },
    { label: '0.1 c',    cFrac: 0.1 },
    { label: '1 c',      cFrac: 1.0 },
    { label: '10 c',     cFrac: 10.0 },
    { label: '100 c',    cFrac: 100.0 },
    { label: '500 c',    cFrac: 500.0 }
  ];

  global.ZistgahSolarCatalog = {
    AU_KM: AU_KM,
    C_KMS: C_KMS,
    PLANETS: PLANETS,
    MINOR_BODIES: MINOR_BODIES,
    MOONS: MOONS,
    CONST_FIGS: CONST_FIGS,
    SPEED_PRESETS: SPEED_PRESETS
  };
})(window);
