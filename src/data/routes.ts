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

export const CURATED_ROUTES: CuratedRoute[] = [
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
    },
    waypoints: [
      { lat: 45.9835, lon: 7.7848 },
      { lat: 45.9844, lon: 7.7724 },
      { lat: 45.9838, lon: 7.7634 },
      { lat: 45.9849, lon: 7.7582 },
      { lat: 45.9912, lon: 7.7568 },
    ],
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
    },
    waypoints: [
      { lat: 46.6606, lon: 8.0558 },
      { lat: 46.6634, lon: 8.0462 },
      { lat: 46.6672, lon: 8.0345 },
      { lat: 46.6694, lon: 8.0241 },
    ],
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
    },
    waypoints: [
      { lat: 46.4981, lon: 7.7107 },
      { lat: 46.5015, lon: 7.7185 },
      { lat: 46.5042, lon: 7.7274 },
      { lat: 46.5018, lon: 7.7346 },
      { lat: 46.4979, lon: 7.7294 },
    ],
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
    },
    waypoints: [
      { lat: 46.9794, lon: 8.2557 },
      { lat: 46.9776, lon: 8.2484 },
      { lat: 46.9756, lon: 8.2414 },
      { lat: 46.9742, lon: 8.2367 },
    ],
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
    },
    waypoints: [
      { lat: 46.9357, lon: 6.7235 },
      { lat: 46.9341, lon: 6.7289 },
      { lat: 46.9317, lon: 6.7332 },
      { lat: 46.9296, lon: 6.7356 },
      { lat: 46.9288, lon: 6.7284 },
    ],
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
    },
    waypoints: [
      { lat: 47.2837, lon: 9.4126 },
      { lat: 47.2825, lon: 9.4106 },
      { lat: 47.2784, lon: 9.4084 },
      { lat: 47.2725, lon: 9.4024 },
      { lat: 47.2692, lon: 9.3991 },
    ],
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
    },
    waypoints: [
      { lat: 46.5218, lon: 9.9036 },
      { lat: 46.5194, lon: 9.9145 },
      { lat: 46.5152, lon: 9.9212 },
      { lat: 46.5082, lon: 9.9175 },
    ],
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
    },
    waypoints: [
      { lat: 46.7945, lon: 8.3958 },
      { lat: 46.7889, lon: 8.4046 },
      { lat: 46.7824, lon: 8.4148 },
      { lat: 46.7776, lon: 8.4224 },
    ],
  },
];
