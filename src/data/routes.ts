import type { LngLat } from '../lib/geo';

export interface CuratedRoute {
  id: string;
  name: string;
  region: string;
  canton: string;
  difficulty: 'T1' | 'T2' | 'T3' | 'T4';
  durationLabel: string;
  summary: {
    en: string;
    tr: string;
    de?: string;
    fr?: string;
    it?: string;
  };
  waypoints: LngLat[];
}

const META = [
  {
    id: 'gornergrat-riffelsee',
    name: 'Gornergrat — Riffelsee',
    region: 'Zermatt',
    canton: 'VS',
    difficulty: 'T2',
    durationLabel: '1h 30m',
    summary: {
      en: 'High-alpine ridge descent past the classic Matterhorn reflection at Riffelsee.',
      tr: 'Riffelsee gölündeki klasik Matterhorn yansımasından geçen yüksek alp sırt rotası.',
      de: 'Hochalpiner Abstieg vorbei an der klassischen Matterhorn-Spiegelung am Riffelsee.',
      fr: 'Descente alpine passant par le reflet classique du Cervin au Riffelsee.',
      it: 'Discesa alpina lungo il classico riflesso del Cervino al Riffelsee.',
    },
    fallback: [{ lat: 45.9835, lon: 7.7848 }, { lat: 45.9844, lon: 7.7724 }, { lat: 45.9838, lon: 7.7634 }, { lat: 45.9912, lon: 7.7568 }],
  },
  {
    id: 'first-bachalpsee',
    name: 'First — Bachalpsee',
    region: 'Grindelwald',
    canton: 'BE',
    difficulty: 'T1',
    durationLabel: '1h 50m',
    summary: {
      en: 'Panorama alpine trail facing the Schreckhorn and Wetterhorn massif.',
      tr: 'Schreckhorn ve Wetterhorn kütlesine karşı panoramik yüksek alp yürüyüşü.',
      de: 'Panorama-Wanderweg mit Blick auf Schreckhorn und Wetterhorn.',
      fr: 'Sentier panoramique face au Schreckhorn et au Wetterhorn.',
      it: 'Sentiero panoramico di fronte al Schreckhorn e al Wetterhorn.',
    },
    fallback: [{ lat: 46.6606, lon: 8.0558 }, { lat: 46.6634, lon: 8.0462 }, { lat: 46.6672, lon: 8.0345 }, { lat: 46.6694, lon: 8.0241 }],
  },
  {
    id: 'oeschinensee-loop',
    name: 'Oeschinensee Panorama',
    region: 'Kandersteg',
    canton: 'BE',
    difficulty: 'T2',
    durationLabel: '2h 45m',
    summary: {
      en: 'Turquoise glacial lake overlook high above the Kander valley cliffs.',
      tr: 'Kander vadisi kayalıklarının yukarısındaki turkuaz buzul gölü seyir rotası.',
      de: 'Aussichtsroute über dem türkisfarbenen Gletschersee im Kandertal.',
      fr: 'Itinéraire panoramique surplombant le lac glaciaire turquoise.',
      it: 'Percorso panoramico sopra il lago glaciale turchese della Kander.',
    },
    fallback: [{ lat: 46.4981, lon: 7.7107 }, { lat: 46.5015, lon: 7.7185 }, { lat: 46.5042, lon: 7.7274 }, { lat: 46.4979, lon: 7.7294 }],
  },
  {
    id: 'pilatus-tomlishorn',
    name: 'Pilatus — Tomlishorn',
    region: 'Lucerne',
    canton: 'OW',
    difficulty: 'T2',
    durationLabel: '1h 15m',
    summary: {
      en: 'Exposed ridge walk from Pilatus Kulm to its highest summit above Lake Lucerne.',
      tr: 'Pilatus Kulm istasyonundan Luzern Gölü üzerindeki en yüksek zirveye sırt yürüyüşü.',
      de: 'Gratwanderung von Pilatus Kulm zum höchsten Gipfel über dem Vierwaldstättersee.',
      fr: 'Randonnée de crête entre Pilatus Kulm et le point culminant du massif.',
      it: 'Escursione di cresta da Pilatus Kulm alla vetta più alta sopra il lago dei Quattro Cantoni.',
    },
    fallback: [{ lat: 46.9794, lon: 8.2557 }, { lat: 46.9776, lon: 8.2484 }, { lat: 46.9756, lon: 8.2414 }, { lat: 46.9742, lon: 8.2367 }],
  },
  {
    id: 'creux-du-van',
    name: 'Creux du Van Rim',
    region: 'Val-de-Travers',
    canton: 'NE',
    difficulty: 'T2',
    durationLabel: '2h 15m',
    summary: {
      en: 'Dramatic limestone amphitheatre across the Jura ridge line.',
      tr: 'Jura sırt hattı boyunca uzanan etkileyici kireçtaşı amfitiyatro rotası.',
      de: 'Spektakuläres Fels-Amphitheater entlang der Jurakrete.',
      fr: 'Cirque rocheux spectaculaire sur la crête du Jura.',
      it: 'Spettacolare anfiteatro roccioso lungo la cresta del Giura.',
    },
    fallback: [{ lat: 46.9357, lon: 6.7235 }, { lat: 46.9341, lon: 6.7289 }, { lat: 46.9317, lon: 6.7332 }, { lat: 46.9288, lon: 6.7284 }],
  },
  {
    id: 'seealpsee-ebenalp',
    name: 'Ebenalp — Seealpsee',
    region: 'Appenzell',
    canton: 'AI',
    difficulty: 'T2',
    durationLabel: '2h 20m',
    summary: {
      en: 'Steep Alpstein descent past Wildkirchli cliff cave to glacial Seealpsee.',
      tr: 'Wildkirchli mağarasından Seealpsee buzul gölüne inen Alpstein rotası.',
      de: 'Steiler Alpstein-Abstieg vorbei am Wildkirchli zum Seealpsee.',
      fr: "Descente raide dans l'Alpstein via Wildkirchli jusqu'au Seealpsee.",
      it: "Ripida discesa nell'Alpstein passando per Wildkirchli verso il Seealpsee.",
    },
    fallback: [{ lat: 47.2837, lon: 9.4126 }, { lat: 47.2825, lon: 9.4106 }, { lat: 47.2784, lon: 9.4084 }, { lat: 47.2725, lon: 9.4024 }, { lat: 47.2692, lon: 9.3991 }],
  },
  {
    id: 'st-moritz-muottas',
    name: 'Muottas Muragl — Segantini',
    region: 'Engadin',
    canton: 'GR',
    difficulty: 'T3',
    durationLabel: '2h 30m',
    summary: {
      en: 'Classic Engadin panorama overlooking the Upper Engadin lake chain.',
      tr: 'Yukarı Engadin göller zincirine bakan klasik Engadin sırt parkuru.',
      de: 'Klassische Engadiner Panorama-Wanderung über der Oberengadiner Seenplatte.',
      fr: "Panorama classique de l'Engadine dominant les lacs de Haute-Engadine.",
      it: "Classico percorso panoramico sopra i laghi dell'Alta Engadina.",
    },
    fallback: [{ lat: 46.5218, lon: 9.9036 }, { lat: 46.5194, lon: 9.9145 }, { lat: 46.5152, lon: 9.9212 }, { lat: 46.5082, lon: 9.9175 }],
  },
  {
    id: 'titlis-trubsee',
    name: 'Trübsee — Stand',
    region: 'Engelberg',
    canton: 'OW',
    difficulty: 'T2',
    durationLabel: '2h 00m',
    summary: {
      en: 'Alpine ascent from the calm Trübsee basin toward Titlis glacier slopes.',
      tr: 'Trübsee göl çanağından Titlis buzul yamaçlarına çıkan alp rotası.',
      de: 'Alpiner Aufstieg vom Trübsee Richtung Titlis-Gletscher.',
      fr: 'Montée alpine du bassin de Trübsee vers les pentes du glacier du Titlis.',
      it: 'Salita alpina dal bacino del Trübsee verso il ghiacciaio del Titlis.',
    },
    fallback: [{ lat: 46.7945, lon: 8.3958 }, { lat: 46.7889, lon: 8.4046 }, { lat: 46.7824, lon: 8.4148 }, { lat: 46.7776, lon: 8.4224 }],
  },
] as const;

const TRAIL_GEOMETRIES: Record<string, LngLat[]> = {
  "gornergrat-riffelsee": [
    {
      "lat": 45.98288,
      "lon": 7.78015
    },
    {
      "lat": 45.98303,
      "lon": 7.77974
    },
    {
      "lat": 45.98321,
      "lon": 7.77904
    },
    {
      "lat": 45.98442,
      "lon": 7.7772
    },
    {
      "lat": 45.98501,
      "lon": 7.77637
    },
    {
      "lat": 45.98537,
      "lon": 7.7745
    },
    {
      "lat": 45.98549,
      "lon": 7.77384
    },
    {
      "lat": 45.98571,
      "lon": 7.77307
    },
    {
      "lat": 45.9857,
      "lon": 7.77221
    },
    {
      "lat": 45.98566,
      "lon": 7.77157
    },
    {
      "lat": 45.98521,
      "lon": 7.77018
    },
    {
      "lat": 45.98463,
      "lon": 7.76782
    },
    {
      "lat": 45.98475,
      "lon": 7.76698
    },
    {
      "lat": 45.98482,
      "lon": 7.76586
    },
    {
      "lat": 45.98464,
      "lon": 7.76558
    },
    {
      "lat": 45.98484,
      "lon": 7.76531
    },
    {
      "lat": 45.98504,
      "lon": 7.76527
    },
    {
      "lat": 45.98509,
      "lon": 7.76508
    },
    {
      "lat": 45.98484,
      "lon": 7.76506
    },
    {
      "lat": 45.98455,
      "lon": 7.76477
    },
    {
      "lat": 45.98414,
      "lon": 7.76521
    },
    {
      "lat": 45.98403,
      "lon": 7.76524
    },
    {
      "lat": 45.98381,
      "lon": 7.76491
    },
    {
      "lat": 45.98374,
      "lon": 7.76472
    },
    {
      "lat": 45.98357,
      "lon": 7.76433
    },
    {
      "lat": 45.98385,
      "lon": 7.76363
    },
    {
      "lat": 45.98389,
      "lon": 7.76345
    },
    {
      "lat": 45.98388,
      "lon": 7.76353
    },
    {
      "lat": 45.98364,
      "lon": 7.76408
    },
    {
      "lat": 45.98363,
      "lon": 7.76454
    },
    {
      "lat": 45.98378,
      "lon": 7.76483
    },
    {
      "lat": 45.98389,
      "lon": 7.76492
    },
    {
      "lat": 45.98406,
      "lon": 7.76533
    },
    {
      "lat": 45.98437,
      "lon": 7.76507
    },
    {
      "lat": 45.98479,
      "lon": 7.76505
    },
    {
      "lat": 45.98504,
      "lon": 7.76502
    },
    {
      "lat": 45.98517,
      "lon": 7.76454
    },
    {
      "lat": 45.986,
      "lon": 7.76313
    },
    {
      "lat": 45.98683,
      "lon": 7.76223
    },
    {
      "lat": 45.98692,
      "lon": 7.7621
    },
    {
      "lat": 45.98703,
      "lon": 7.76196
    },
    {
      "lat": 45.98719,
      "lon": 7.76213
    },
    {
      "lat": 45.98731,
      "lon": 7.76198
    },
    {
      "lat": 45.98734,
      "lon": 7.76167
    },
    {
      "lat": 45.9876,
      "lon": 7.7613
    },
    {
      "lat": 45.98764,
      "lon": 7.76109
    },
    {
      "lat": 45.98766,
      "lon": 7.76093
    },
    {
      "lat": 45.98776,
      "lon": 7.76079
    },
    {
      "lat": 45.98781,
      "lon": 7.76067
    },
    {
      "lat": 45.98785,
      "lon": 7.7606
    },
    {
      "lat": 45.98784,
      "lon": 7.76047
    },
    {
      "lat": 45.98808,
      "lon": 7.76054
    },
    {
      "lat": 45.9883,
      "lon": 7.76013
    },
    {
      "lat": 45.98927,
      "lon": 7.75853
    },
    {
      "lat": 45.98986,
      "lon": 7.75771
    },
    {
      "lat": 45.99065,
      "lon": 7.75615
    }
  ],
  "first-bachalpsee": [
    {
      "lat": 46.66069,
      "lon": 8.05568
    },
    {
      "lat": 46.66072,
      "lon": 8.05555
    },
    {
      "lat": 46.66073,
      "lon": 8.05543
    },
    {
      "lat": 46.66071,
      "lon": 8.05526
    },
    {
      "lat": 46.66063,
      "lon": 8.05482
    },
    {
      "lat": 46.66037,
      "lon": 8.05431
    },
    {
      "lat": 46.66011,
      "lon": 8.05388
    },
    {
      "lat": 46.6603,
      "lon": 8.05385
    },
    {
      "lat": 46.66037,
      "lon": 8.05384
    },
    {
      "lat": 46.66053,
      "lon": 8.05368
    },
    {
      "lat": 46.66064,
      "lon": 8.05349
    },
    {
      "lat": 46.66079,
      "lon": 8.05318
    },
    {
      "lat": 46.66097,
      "lon": 8.05298
    },
    {
      "lat": 46.66148,
      "lon": 8.05236
    },
    {
      "lat": 46.6616,
      "lon": 8.05219
    },
    {
      "lat": 46.66184,
      "lon": 8.05185
    },
    {
      "lat": 46.6624,
      "lon": 8.05136
    },
    {
      "lat": 46.66259,
      "lon": 8.05081
    },
    {
      "lat": 46.66313,
      "lon": 8.04912
    },
    {
      "lat": 46.66356,
      "lon": 8.04828
    },
    {
      "lat": 46.66389,
      "lon": 8.04787
    },
    {
      "lat": 46.664,
      "lon": 8.04719
    },
    {
      "lat": 46.6642,
      "lon": 8.04649
    },
    {
      "lat": 46.66459,
      "lon": 8.04667
    },
    {
      "lat": 46.66524,
      "lon": 8.0469
    },
    {
      "lat": 46.66554,
      "lon": 8.04664
    },
    {
      "lat": 46.66577,
      "lon": 8.04638
    },
    {
      "lat": 46.6662,
      "lon": 8.04575
    },
    {
      "lat": 46.66694,
      "lon": 8.04559
    },
    {
      "lat": 46.66734,
      "lon": 8.0453
    },
    {
      "lat": 46.66726,
      "lon": 8.04502
    },
    {
      "lat": 46.66685,
      "lon": 8.04378
    },
    {
      "lat": 46.6671,
      "lon": 8.0428
    },
    {
      "lat": 46.66708,
      "lon": 8.04228
    },
    {
      "lat": 46.66689,
      "lon": 8.04149
    },
    {
      "lat": 46.66706,
      "lon": 8.03974
    },
    {
      "lat": 46.66722,
      "lon": 8.03879
    },
    {
      "lat": 46.66743,
      "lon": 8.03779
    },
    {
      "lat": 46.66759,
      "lon": 8.03653
    },
    {
      "lat": 46.66782,
      "lon": 8.03551
    },
    {
      "lat": 46.66796,
      "lon": 8.03476
    },
    {
      "lat": 46.66812,
      "lon": 8.03384
    },
    {
      "lat": 46.66833,
      "lon": 8.033
    },
    {
      "lat": 46.66852,
      "lon": 8.03185
    },
    {
      "lat": 46.66852,
      "lon": 8.03098
    },
    {
      "lat": 46.66866,
      "lon": 8.03015
    },
    {
      "lat": 46.66865,
      "lon": 8.02941
    },
    {
      "lat": 46.6684,
      "lon": 8.02881
    },
    {
      "lat": 46.66817,
      "lon": 8.02816
    },
    {
      "lat": 46.66805,
      "lon": 8.02692
    },
    {
      "lat": 46.66832,
      "lon": 8.02614
    },
    {
      "lat": 46.66842,
      "lon": 8.02553
    },
    {
      "lat": 46.66844,
      "lon": 8.02476
    },
    {
      "lat": 46.66875,
      "lon": 8.02442
    },
    {
      "lat": 46.66919,
      "lon": 8.02416
    },
    {
      "lat": 46.66937,
      "lon": 8.02409
    }
  ],
  "oeschinensee-loop": [
    {
      "lat": 46.49805,
      "lon": 7.7106
    },
    {
      "lat": 46.4979,
      "lon": 7.71075
    },
    {
      "lat": 46.4977,
      "lon": 7.71098
    },
    {
      "lat": 46.49765,
      "lon": 7.71101
    },
    {
      "lat": 46.49757,
      "lon": 7.71115
    },
    {
      "lat": 46.49756,
      "lon": 7.71145
    },
    {
      "lat": 46.49751,
      "lon": 7.71183
    },
    {
      "lat": 46.4973,
      "lon": 7.71246
    },
    {
      "lat": 46.49728,
      "lon": 7.71327
    },
    {
      "lat": 46.49728,
      "lon": 7.71362
    },
    {
      "lat": 46.49726,
      "lon": 7.71399
    },
    {
      "lat": 46.49727,
      "lon": 7.71414
    },
    {
      "lat": 46.49733,
      "lon": 7.71422
    },
    {
      "lat": 46.49751,
      "lon": 7.71449
    },
    {
      "lat": 46.49753,
      "lon": 7.71469
    },
    {
      "lat": 46.49753,
      "lon": 7.71487
    },
    {
      "lat": 46.49784,
      "lon": 7.71529
    },
    {
      "lat": 46.49801,
      "lon": 7.71541
    },
    {
      "lat": 46.49827,
      "lon": 7.71562
    },
    {
      "lat": 46.49836,
      "lon": 7.71577
    },
    {
      "lat": 46.49843,
      "lon": 7.71606
    },
    {
      "lat": 46.49849,
      "lon": 7.7165
    },
    {
      "lat": 46.49854,
      "lon": 7.71671
    },
    {
      "lat": 46.49866,
      "lon": 7.71695
    },
    {
      "lat": 46.49884,
      "lon": 7.71718
    },
    {
      "lat": 46.49899,
      "lon": 7.71726
    },
    {
      "lat": 46.49915,
      "lon": 7.71727
    },
    {
      "lat": 46.4993,
      "lon": 7.71722
    },
    {
      "lat": 46.49954,
      "lon": 7.71703
    },
    {
      "lat": 46.49986,
      "lon": 7.71666
    },
    {
      "lat": 46.5002,
      "lon": 7.71633
    },
    {
      "lat": 46.50045,
      "lon": 7.71627
    },
    {
      "lat": 46.50064,
      "lon": 7.7163
    },
    {
      "lat": 46.50077,
      "lon": 7.71634
    },
    {
      "lat": 46.50093,
      "lon": 7.71627
    },
    {
      "lat": 46.5012,
      "lon": 7.71622
    },
    {
      "lat": 46.50129,
      "lon": 7.71637
    },
    {
      "lat": 46.50151,
      "lon": 7.71682
    },
    {
      "lat": 46.50169,
      "lon": 7.71698
    },
    {
      "lat": 46.50184,
      "lon": 7.71729
    },
    {
      "lat": 46.50196,
      "lon": 7.71742
    },
    {
      "lat": 46.50184,
      "lon": 7.71729
    },
    {
      "lat": 46.50169,
      "lon": 7.71698
    },
    {
      "lat": 46.50151,
      "lon": 7.71682
    },
    {
      "lat": 46.50129,
      "lon": 7.71637
    },
    {
      "lat": 46.5012,
      "lon": 7.71622
    },
    {
      "lat": 46.50097,
      "lon": 7.71626
    },
    {
      "lat": 46.50086,
      "lon": 7.71629
    },
    {
      "lat": 46.5007,
      "lon": 7.71633
    },
    {
      "lat": 46.50045,
      "lon": 7.71627
    },
    {
      "lat": 46.5002,
      "lon": 7.71633
    },
    {
      "lat": 46.49986,
      "lon": 7.71666
    },
    {
      "lat": 46.49954,
      "lon": 7.71703
    },
    {
      "lat": 46.4993,
      "lon": 7.71722
    },
    {
      "lat": 46.49915,
      "lon": 7.71727
    },
    {
      "lat": 46.49899,
      "lon": 7.71726
    }
  ],
  "pilatus-tomlishorn": [
    {
      "lat": 46.97936,
      "lon": 8.25572
    },
    {
      "lat": 46.97937,
      "lon": 8.25551
    },
    {
      "lat": 46.9795,
      "lon": 8.2554
    },
    {
      "lat": 46.97959,
      "lon": 8.25507
    },
    {
      "lat": 46.97966,
      "lon": 8.25457
    },
    {
      "lat": 46.97944,
      "lon": 8.25369
    },
    {
      "lat": 46.97937,
      "lon": 8.2534
    },
    {
      "lat": 46.97925,
      "lon": 8.25311
    },
    {
      "lat": 46.97912,
      "lon": 8.25293
    },
    {
      "lat": 46.979,
      "lon": 8.25275
    },
    {
      "lat": 46.97885,
      "lon": 8.25272
    },
    {
      "lat": 46.97875,
      "lon": 8.25257
    },
    {
      "lat": 46.97847,
      "lon": 8.2522
    },
    {
      "lat": 46.97824,
      "lon": 8.25193
    },
    {
      "lat": 46.978,
      "lon": 8.25156
    },
    {
      "lat": 46.97794,
      "lon": 8.25122
    },
    {
      "lat": 46.9778,
      "lon": 8.25107
    },
    {
      "lat": 46.97773,
      "lon": 8.25101
    },
    {
      "lat": 46.97769,
      "lon": 8.25082
    },
    {
      "lat": 46.97752,
      "lon": 8.25062
    },
    {
      "lat": 46.97731,
      "lon": 8.25026
    },
    {
      "lat": 46.9773,
      "lon": 8.25013
    },
    {
      "lat": 46.97717,
      "lon": 8.24992
    },
    {
      "lat": 46.9769,
      "lon": 8.24969
    },
    {
      "lat": 46.97676,
      "lon": 8.24945
    },
    {
      "lat": 46.97653,
      "lon": 8.24913
    },
    {
      "lat": 46.97642,
      "lon": 8.24891
    },
    {
      "lat": 46.97634,
      "lon": 8.24879
    },
    {
      "lat": 46.97619,
      "lon": 8.24861
    },
    {
      "lat": 46.97617,
      "lon": 8.24843
    },
    {
      "lat": 46.97605,
      "lon": 8.24843
    },
    {
      "lat": 46.97585,
      "lon": 8.2482
    },
    {
      "lat": 46.97581,
      "lon": 8.248
    },
    {
      "lat": 46.97578,
      "lon": 8.24767
    },
    {
      "lat": 46.97563,
      "lon": 8.24752
    },
    {
      "lat": 46.97555,
      "lon": 8.24733
    },
    {
      "lat": 46.97541,
      "lon": 8.24712
    },
    {
      "lat": 46.97528,
      "lon": 8.24675
    },
    {
      "lat": 46.97524,
      "lon": 8.24651
    },
    {
      "lat": 46.97512,
      "lon": 8.24633
    },
    {
      "lat": 46.975,
      "lon": 8.24605
    },
    {
      "lat": 46.97494,
      "lon": 8.24579
    },
    {
      "lat": 46.97494,
      "lon": 8.24543
    },
    {
      "lat": 46.97485,
      "lon": 8.24528
    },
    {
      "lat": 46.97484,
      "lon": 8.24515
    },
    {
      "lat": 46.97467,
      "lon": 8.24477
    },
    {
      "lat": 46.97451,
      "lon": 8.24466
    },
    {
      "lat": 46.97446,
      "lon": 8.24441
    },
    {
      "lat": 46.97431,
      "lon": 8.244
    },
    {
      "lat": 46.97423,
      "lon": 8.24369
    },
    {
      "lat": 46.97417,
      "lon": 8.24351
    },
    {
      "lat": 46.97403,
      "lon": 8.24272
    },
    {
      "lat": 46.9738,
      "lon": 8.2424
    },
    {
      "lat": 46.97362,
      "lon": 8.24189
    },
    {
      "lat": 46.97345,
      "lon": 8.24127
    },
    {
      "lat": 46.97335,
      "lon": 8.24097
    }
  ],
  "creux-du-van": [
    {
      "lat": 46.9357,
      "lon": 6.72312
    },
    {
      "lat": 46.9361,
      "lon": 6.72369
    },
    {
      "lat": 46.93627,
      "lon": 6.72473
    },
    {
      "lat": 46.93628,
      "lon": 6.72558
    },
    {
      "lat": 46.93624,
      "lon": 6.72661
    },
    {
      "lat": 46.93623,
      "lon": 6.72766
    },
    {
      "lat": 46.93661,
      "lon": 6.72833
    },
    {
      "lat": 46.93672,
      "lon": 6.72912
    },
    {
      "lat": 46.93725,
      "lon": 6.73043
    },
    {
      "lat": 46.93773,
      "lon": 6.73117
    },
    {
      "lat": 46.9384,
      "lon": 6.73231
    },
    {
      "lat": 46.93887,
      "lon": 6.73356
    },
    {
      "lat": 46.93892,
      "lon": 6.73436
    },
    {
      "lat": 46.93879,
      "lon": 6.73532
    },
    {
      "lat": 46.93859,
      "lon": 6.73632
    },
    {
      "lat": 46.93887,
      "lon": 6.73714
    },
    {
      "lat": 46.93901,
      "lon": 6.73792
    },
    {
      "lat": 46.93896,
      "lon": 6.73863
    },
    {
      "lat": 46.93931,
      "lon": 6.74036
    },
    {
      "lat": 46.9396,
      "lon": 6.74133
    },
    {
      "lat": 46.94014,
      "lon": 6.74259
    },
    {
      "lat": 46.94037,
      "lon": 6.74314
    },
    {
      "lat": 46.94079,
      "lon": 6.74413
    },
    {
      "lat": 46.94101,
      "lon": 6.74524
    },
    {
      "lat": 46.94107,
      "lon": 6.74608
    },
    {
      "lat": 46.94066,
      "lon": 6.74703
    },
    {
      "lat": 46.94046,
      "lon": 6.74851
    },
    {
      "lat": 46.94,
      "lon": 6.74922
    },
    {
      "lat": 46.93964,
      "lon": 6.75002
    },
    {
      "lat": 46.93912,
      "lon": 6.75146
    },
    {
      "lat": 46.93868,
      "lon": 6.75231
    },
    {
      "lat": 46.93797,
      "lon": 6.75254
    },
    {
      "lat": 46.93761,
      "lon": 6.75311
    },
    {
      "lat": 46.93744,
      "lon": 6.75166
    },
    {
      "lat": 46.93731,
      "lon": 6.74967
    },
    {
      "lat": 46.93723,
      "lon": 6.749
    },
    {
      "lat": 46.93715,
      "lon": 6.74836
    },
    {
      "lat": 46.93641,
      "lon": 6.7473
    },
    {
      "lat": 46.93628,
      "lon": 6.74608
    },
    {
      "lat": 46.93603,
      "lon": 6.74549
    },
    {
      "lat": 46.93559,
      "lon": 6.74437
    },
    {
      "lat": 46.93505,
      "lon": 6.74303
    },
    {
      "lat": 46.93398,
      "lon": 6.74121
    },
    {
      "lat": 46.93408,
      "lon": 6.74033
    },
    {
      "lat": 46.93412,
      "lon": 6.73945
    },
    {
      "lat": 46.93407,
      "lon": 6.73813
    },
    {
      "lat": 46.93399,
      "lon": 6.73709
    },
    {
      "lat": 46.93393,
      "lon": 6.73596
    },
    {
      "lat": 46.93382,
      "lon": 6.73506
    },
    {
      "lat": 46.93318,
      "lon": 6.73443
    },
    {
      "lat": 46.93247,
      "lon": 6.73382
    },
    {
      "lat": 46.93228,
      "lon": 6.73283
    },
    {
      "lat": 46.93216,
      "lon": 6.73123
    },
    {
      "lat": 46.93118,
      "lon": 6.73003
    },
    {
      "lat": 46.93053,
      "lon": 6.72946
    },
    {
      "lat": 46.92979,
      "lon": 6.72762
    }
  ],
  "st-moritz-muottas": [
    {
      "lat": 46.52176,
      "lon": 9.90357
    },
    {
      "lat": 46.52172,
      "lon": 9.90367
    },
    {
      "lat": 46.52171,
      "lon": 9.90373
    },
    {
      "lat": 46.52171,
      "lon": 9.9038
    },
    {
      "lat": 46.52174,
      "lon": 9.9039
    },
    {
      "lat": 46.52165,
      "lon": 9.90404
    },
    {
      "lat": 46.52161,
      "lon": 9.90406
    },
    {
      "lat": 46.52161,
      "lon": 9.90411
    },
    {
      "lat": 46.52161,
      "lon": 9.90416
    },
    {
      "lat": 46.52165,
      "lon": 9.90438
    },
    {
      "lat": 46.52172,
      "lon": 9.90442
    },
    {
      "lat": 46.52186,
      "lon": 9.90435
    },
    {
      "lat": 46.52197,
      "lon": 9.90429
    },
    {
      "lat": 46.52211,
      "lon": 9.90418
    },
    {
      "lat": 46.52215,
      "lon": 9.90424
    },
    {
      "lat": 46.52215,
      "lon": 9.90431
    },
    {
      "lat": 46.52211,
      "lon": 9.90458
    },
    {
      "lat": 46.52204,
      "lon": 9.90491
    },
    {
      "lat": 46.52198,
      "lon": 9.90528
    },
    {
      "lat": 46.52189,
      "lon": 9.90567
    },
    {
      "lat": 46.52183,
      "lon": 9.90614
    },
    {
      "lat": 46.52173,
      "lon": 9.90649
    },
    {
      "lat": 46.52168,
      "lon": 9.90662
    },
    {
      "lat": 46.52161,
      "lon": 9.90671
    },
    {
      "lat": 46.52138,
      "lon": 9.90696
    },
    {
      "lat": 46.52124,
      "lon": 9.90708
    },
    {
      "lat": 46.52121,
      "lon": 9.90713
    },
    {
      "lat": 46.52121,
      "lon": 9.9072
    },
    {
      "lat": 46.52121,
      "lon": 9.90732
    },
    {
      "lat": 46.52127,
      "lon": 9.90767
    },
    {
      "lat": 46.5213,
      "lon": 9.9078
    },
    {
      "lat": 46.52129,
      "lon": 9.90817
    },
    {
      "lat": 46.52129,
      "lon": 9.90834
    },
    {
      "lat": 46.52128,
      "lon": 9.9085
    },
    {
      "lat": 46.52122,
      "lon": 9.90881
    },
    {
      "lat": 46.52118,
      "lon": 9.9091
    },
    {
      "lat": 46.52113,
      "lon": 9.90939
    },
    {
      "lat": 46.5211,
      "lon": 9.90971
    },
    {
      "lat": 46.52105,
      "lon": 9.90971
    },
    {
      "lat": 46.5193,
      "lon": 9.91238
    },
    {
      "lat": 46.51764,
      "lon": 9.91462
    },
    {
      "lat": 46.51705,
      "lon": 9.91547
    },
    {
      "lat": 46.51696,
      "lon": 9.91568
    },
    {
      "lat": 46.51634,
      "lon": 9.91645
    },
    {
      "lat": 46.5153,
      "lon": 9.91827
    },
    {
      "lat": 46.51217,
      "lon": 9.92346
    },
    {
      "lat": 46.51117,
      "lon": 9.92436
    },
    {
      "lat": 46.51117,
      "lon": 9.92436
    }
  ],
  "titlis-trubsee": [
    {
      "lat": 46.79334,
      "lon": 8.39538
    },
    {
      "lat": 46.79324,
      "lon": 8.39559
    },
    {
      "lat": 46.79312,
      "lon": 8.396
    },
    {
      "lat": 46.79326,
      "lon": 8.39653
    },
    {
      "lat": 46.79398,
      "lon": 8.39795
    },
    {
      "lat": 46.79389,
      "lon": 8.39837
    },
    {
      "lat": 46.79327,
      "lon": 8.39931
    },
    {
      "lat": 46.793,
      "lon": 8.40023
    },
    {
      "lat": 46.79391,
      "lon": 8.40298
    },
    {
      "lat": 46.79266,
      "lon": 8.40175
    },
    {
      "lat": 46.79221,
      "lon": 8.40206
    },
    {
      "lat": 46.79154,
      "lon": 8.40266
    },
    {
      "lat": 46.79136,
      "lon": 8.40306
    },
    {
      "lat": 46.79149,
      "lon": 8.40337
    },
    {
      "lat": 46.79145,
      "lon": 8.40389
    },
    {
      "lat": 46.79123,
      "lon": 8.4038
    },
    {
      "lat": 46.79104,
      "lon": 8.40398
    },
    {
      "lat": 46.79116,
      "lon": 8.4046
    },
    {
      "lat": 46.79084,
      "lon": 8.40459
    },
    {
      "lat": 46.79074,
      "lon": 8.40493
    },
    {
      "lat": 46.79066,
      "lon": 8.40534
    },
    {
      "lat": 46.79037,
      "lon": 8.40537
    },
    {
      "lat": 46.78982,
      "lon": 8.40567
    },
    {
      "lat": 46.78964,
      "lon": 8.40626
    },
    {
      "lat": 46.78939,
      "lon": 8.40653
    },
    {
      "lat": 46.78941,
      "lon": 8.40694
    },
    {
      "lat": 46.78893,
      "lon": 8.40777
    },
    {
      "lat": 46.78806,
      "lon": 8.40785
    },
    {
      "lat": 46.78798,
      "lon": 8.40809
    },
    {
      "lat": 46.78817,
      "lon": 8.40841
    },
    {
      "lat": 46.78805,
      "lon": 8.40893
    },
    {
      "lat": 46.78768,
      "lon": 8.40908
    },
    {
      "lat": 46.78722,
      "lon": 8.40954
    },
    {
      "lat": 46.78703,
      "lon": 8.4099
    },
    {
      "lat": 46.78708,
      "lon": 8.41046
    },
    {
      "lat": 46.7872,
      "lon": 8.41084
    },
    {
      "lat": 46.78698,
      "lon": 8.41155
    },
    {
      "lat": 46.7866,
      "lon": 8.41236
    },
    {
      "lat": 46.7861,
      "lon": 8.41277
    },
    {
      "lat": 46.7858,
      "lon": 8.41276
    },
    {
      "lat": 46.7857,
      "lon": 8.41373
    },
    {
      "lat": 46.7856,
      "lon": 8.41407
    },
    {
      "lat": 46.7853,
      "lon": 8.41483
    },
    {
      "lat": 46.78505,
      "lon": 8.41553
    },
    {
      "lat": 46.78476,
      "lon": 8.41611
    },
    {
      "lat": 46.78509,
      "lon": 8.41653
    },
    {
      "lat": 46.78514,
      "lon": 8.41735
    },
    {
      "lat": 46.78433,
      "lon": 8.41725
    },
    {
      "lat": 46.78381,
      "lon": 8.4175
    },
    {
      "lat": 46.78377,
      "lon": 8.41787
    },
    {
      "lat": 46.78376,
      "lon": 8.41826
    },
    {
      "lat": 46.78361,
      "lon": 8.41866
    },
    {
      "lat": 46.7832,
      "lon": 8.41832
    },
    {
      "lat": 46.78305,
      "lon": 8.41822
    },
    {
      "lat": 46.78292,
      "lon": 8.41894
    },
    {
      "lat": 46.78272,
      "lon": 8.41903
    }
  ]
};

export const CURATED_ROUTES: CuratedRoute[] = META.map((r) => ({
  id: r.id,
  name: r.name,
  region: r.region,
  canton: r.canton,
  difficulty: r.difficulty,
  durationLabel: r.durationLabel,
  summary: { ...r.summary },
  waypoints: TRAIL_GEOMETRIES[r.id] ?? [...r.fallback],
}));
