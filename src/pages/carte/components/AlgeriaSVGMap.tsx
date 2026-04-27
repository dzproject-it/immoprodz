import { useMemo, useState, useCallback } from "react";
import { Projet } from "@/mocks/projets";
import { wilayas } from "@/mocks/wilayas";

function geoToSVG(lat: number, lng: number): [number, number] {
  const x = ((lng - (-8.67)) / (11.99 - (-8.67))) * 940 + 20;
  const y = ((37.09 - lat) / (37.09 - 18.97)) * 860 + 20;
  return [x, y];
}

function buildAlgeriaOutline(): string {
  const pts: [number, number][] = [
    [35.72,-2.18],[35.85,-1.90],[36.00,-1.75],[36.10,-1.45],[36.39,-1.25],
    [36.55,-0.80],[36.72,-0.50],[36.80,-0.10],[36.73,0.10],[36.86,0.60],
    [37.09,0.96],[37.05,1.30],[36.97,1.65],[36.92,2.10],[36.80,2.44],
    [36.62,2.96],[36.74,3.09],[36.73,3.50],[36.75,3.76],[36.77,4.04],
    [36.75,4.62],[36.78,5.09],[37.02,5.45],[37.06,5.65],[36.89,6.24],
    [36.85,6.60],[36.95,6.91],[36.90,7.15],[36.90,7.51],[36.96,7.76],
    [36.94,8.22],[36.79,8.48],[36.56,8.46],[36.46,8.30],
    [36.30,8.22],[35.93,8.30],[35.61,8.35],[34.88,8.29],[34.40,8.13],
    [33.88,7.84],[33.25,7.57],[32.64,6.96],[32.22,6.55],[31.92,6.28],
    [31.62,6.03],[30.60,5.96],[30.00,5.90],[29.50,5.87],[28.57,5.92],[27.93,5.99],
    [26.92,8.57],[26.12,9.43],[25.68,9.49],[25.18,10.14],
    [24.00,10.00],[23.05,10.60],[22.46,10.73],[21.34,10.73],
    [20.43,10.35],[19.57,10.09],
    [19.00,5.85],[19.44,4.22],[20.22,3.04],[20.60,1.90],[20.45,0.85],
    [20.23,-0.28],[20.20,-2.00],[20.40,-3.20],[21.15,-4.80],[21.34,-5.81],
    [21.34,-6.10],[21.34,-8.15],[22.00,-8.61],[23.47,-8.67],[25.13,-8.67],
    [26.56,-8.67],[27.67,-8.15],[28.10,-8.15],[28.72,-7.85],[29.50,-7.00],
    [30.50,-6.00],[31.60,-4.80],[32.05,-3.61],[32.51,-2.83],[33.27,-2.52],
    [33.92,-1.75],[34.40,-1.85],[34.68,-1.79],[35.10,-1.73],[35.33,-1.87],[35.72,-2.18],
  ];
  return pts.map(([lat, lng], i) => {
    const [x, y] = geoToSVG(lat, lng);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ") + " Z";
}

function buildPath(pts: [number, number][]): string {
  return pts.map(([lat, lng], i) => {
    const [x, y] = geoToSVG(lat, lng);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ") + " Z";
}

function buildLinePath(pts: [number, number][]): string {
  return pts.map(([lat, lng], i) => {
    const [x, y] = geoToSVG(lat, lng);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

// ── Zones géo ────────────────────────────────────────────────────────────────
const TELL_PTS: [number, number][] = [
  [37.09,0.96],[37.05,1.30],[36.97,1.65],[36.92,2.10],[36.80,2.44],[36.62,2.96],
  [36.74,3.09],[36.73,3.50],[36.75,4.62],[36.78,5.09],[37.02,5.45],[37.06,5.65],
  [36.89,6.24],[36.85,6.60],[36.95,6.91],[36.90,7.15],[36.90,7.51],[36.96,7.76],
  [36.94,8.22],[36.79,8.48],[36.56,8.46],[36.30,8.22],[35.61,8.35],[34.88,8.29],
  [33.88,7.84],[33.25,7.57],[32.64,6.96],[32.50,5.50],[33.00,4.80],[33.20,3.80],
  [33.30,2.50],[33.20,1.00],[33.20,-0.50],[33.50,-1.00],[34.10,-1.80],[34.40,-1.85],
  [34.68,-1.79],[35.10,-1.73],[35.72,-2.18],[36.39,-2.31],[36.72,-2.22],
  [36.72,-1.80],[36.80,-1.30],[36.93,-0.81],[36.93,-0.45],[36.79,-0.10],
  [36.73,0.10],[36.86,0.60],[37.09,0.96],
];
const ATLAS_PTS: [number, number][] = [
  [33.20,-0.50],[33.20,1.00],[33.30,2.50],[33.20,3.80],[33.00,4.80],[32.50,5.50],
  [32.64,6.96],[31.92,6.28],[31.62,6.03],[31.00,5.00],[30.50,4.50],[30.00,3.50],
  [29.50,2.00],[29.50,0.50],[29.50,-0.50],[30.00,-1.50],[30.50,-2.00],[31.00,-2.80],
  [32.00,-3.50],[33.27,-2.52],[33.92,-1.75],[34.10,-1.80],[33.50,-1.00],[33.20,-0.50],
];
const ERG_OCCID_PTS: [number, number][] = [
  [29.50,-0.50],[29.50,0.50],[29.50,2.00],[28.50,2.00],[27.50,1.50],[27.00,0.50],
  [26.50,-0.50],[26.00,-1.50],[26.00,-3.00],[27.00,-3.50],[28.00,-3.00],[29.00,-2.00],[29.50,-0.50],
];
const ERG_ORIENT_PTS: [number, number][] = [
  [30.50,4.50],[31.00,5.00],[31.62,6.03],[30.60,5.96],[30.00,5.90],[29.50,5.87],
  [28.57,5.92],[28.00,5.50],[27.50,5.00],[27.00,4.50],[27.50,3.80],[28.00,3.20],
  [29.00,3.00],[30.00,3.50],[30.50,4.50],
];
const HOGGAR_PTS: [number, number][] = [
  [24.50,4.50],[25.00,5.50],[25.50,6.50],[25.00,7.50],[24.00,8.00],[23.00,7.50],
  [22.00,7.00],[21.50,6.00],[21.50,5.00],[22.00,4.00],[23.00,3.50],[24.00,3.80],[24.50,4.50],
];
const TASSILI_PTS: [number, number][] = [
  [25.00,7.50],[25.50,8.50],[26.00,9.50],[26.92,8.57],[27.00,7.50],[26.50,6.80],[26.00,6.50],[25.00,7.50],
];
const ERG_IGUIDI_PTS: [number, number][] = [
  [26.50,-3.00],[27.00,-3.50],[28.00,-3.00],[28.00,-5.00],[27.50,-5.50],[26.50,-5.00],[26.00,-4.00],[26.50,-3.00],
];
const ERG_CHECH_PTS: [number, number][] = [
  [24.00,0.00],[25.00,0.50],[26.00,0.00],[26.50,-0.50],[26.00,-1.50],[25.00,-2.00],[24.00,-1.50],[23.50,-0.50],[24.00,0.00],
];

// ── Routes principales ────────────────────────────────────────────────────────
// Autoroute Est-Ouest A1
const AUTOROUTE_EO: [number, number][] = [
  [34.88,-1.32],[35.69,-0.64],[36.17,1.33],[36.47,2.83],[36.74,3.09],
  [36.76,3.48],[36.19,5.41],[36.37,6.61],[36.90,7.75],
];
// RN1 Transsaharienne
const ROUTE_N1: [number, number][] = [
  [36.74,3.09],[36.47,2.83],[36.26,2.75],[35.70,3.00],[34.67,3.26],
  [33.80,3.10],[32.49,3.67],[31.95,3.50],[30.55,2.82],[28.05,2.87],
  [27.20,2.47],[24.80,3.20],[22.79,5.52],
];
// RN3 Alger–Constantine–Annaba
const ROUTE_N3: [number, number][] = [
  [36.74,3.09],[36.72,4.04],[36.75,5.08],[36.19,5.41],[36.37,6.61],[36.90,7.75],
];
// RN4 Alger–Oran
const ROUTE_N4: [number, number][] = [
  [36.74,3.09],[36.47,2.83],[36.17,1.33],[35.93,0.09],[35.69,-0.64],
];
// RN6 Alger–Tlemcen
const ROUTE_N6: [number, number][] = [
  [36.74,3.09],[36.26,2.75],[35.37,1.32],[35.19,-0.63],[34.88,-1.32],
];
// RN16 Batna–El Oued
const ROUTE_N16: [number, number][] = [
  [35.56,6.17],[34.85,5.73],[33.10,6.07],[33.37,6.86],
];
// RN49 Béchar–Adrar
const ROUTE_N49: [number, number][] = [
  [31.62,-2.22],[30.13,-2.17],[29.26,0.24],[27.87,-0.29],[26.72,0.17],
];
// Transsaharienne vers Mali
const TRANS_SAHARA: [number, number][] = [
  [22.79,5.52],[21.34,5.50],[19.90,7.80],
];

// ── Wilayas ──────────────────────────────────────────────────────────────────
const WILAYA_CENTERS: Record<string, [number, number]> = {
  "01":[27.87,-0.29],"02":[36.17,1.33],"03":[33.80,2.87],"04":[35.92,7.11],
  "05":[35.56,6.17],"06":[36.75,5.08],"07":[34.85,5.73],"08":[31.62,-2.22],
  "09":[36.47,2.83],"10":[36.38,3.90],"11":[22.79,5.52],"12":[35.40,8.12],
  "13":[34.88,-1.32],"14":[35.37,1.32],"15":[36.72,4.04],"16":[36.74,3.09],
  "17":[34.67,3.26],"18":[36.82,5.77],"19":[36.19,5.41],"20":[34.84,0.15],
  "21":[36.88,6.91],"22":[35.19,-0.63],"23":[36.90,7.75],"24":[36.46,7.43],
  "25":[36.37,6.61],"26":[36.26,2.75],"27":[35.93,0.09],"28":[35.71,4.54],
  "29":[35.40,0.14],"30":[31.95,5.33],"31":[35.69,-0.64],"32":[33.68,1.01],
  "33":[26.51,8.48],"34":[36.07,4.76],"35":[36.76,3.48],"36":[36.77,8.31],
  "37":[27.67,-8.15],"38":[35.61,1.81],"39":[33.37,6.86],"40":[35.43,7.14],
  "41":[36.29,7.94],"42":[36.59,2.45],"43":[36.45,6.27],"44":[36.26,1.97],
  "45":[33.27,-0.32],"46":[35.30,-1.14],"47":[32.49,3.67],"48":[35.74,0.56],
  "49":[29.26,0.24],"50":[21.33,0.95],"51":[34.42,5.07],"52":[30.13,-2.17],
  "53":[27.20,2.47],"54":[19.57,5.77],"55":[33.10,6.07],"56":[24.56,9.48],
  "57":[33.95,5.92],"58":[30.55,2.82],
};
const WILAYA_POLYGONS: Record<string, [number, number][]> = {
  "16":[[36.57,2.65],[36.97,2.65],[36.97,3.52],[36.57,3.52]],
  "09":[[36.27,2.45],[36.57,2.45],[36.57,3.15],[36.27,3.15]],
  "42":[[36.40,2.15],[36.70,2.15],[36.70,2.65],[36.40,2.65]],
  "35":[[36.57,3.52],[36.97,3.52],[36.97,3.90],[36.57,3.90]],
  "15":[[36.47,3.52],[36.97,3.52],[36.97,4.52],[36.47,4.52]],
  "10":[[36.07,3.52],[36.47,3.52],[36.47,4.35],[36.07,4.35]],
  "06":[[36.47,4.52],[36.97,4.52],[36.97,5.52],[36.47,5.52]],
  "18":[[36.47,5.52],[36.97,5.52],[36.97,6.22],[36.47,6.22]],
  "21":[[36.47,6.22],[36.97,6.22],[36.97,7.30],[36.47,7.30]],
  "23":[[36.47,7.30],[36.97,7.30],[36.97,8.00],[36.47,8.00]],
  "36":[[36.47,8.00],[36.97,8.00],[36.97,8.65],[36.47,8.65]],
  "41":[[35.87,7.50],[36.47,7.50],[36.47,8.30],[35.87,8.30]],
  "24":[[35.87,7.00],[36.47,7.00],[36.47,7.50],[35.87,7.50]],
  "25":[[35.87,6.22],[36.47,6.22],[36.47,7.00],[35.87,7.00]],
  "43":[[36.07,5.87],[36.47,5.87],[36.47,6.55],[36.07,6.55]],
  "04":[[35.37,6.67],[35.87,6.67],[35.87,7.50],[35.37,7.50]],
  "12":[[34.87,7.50],[35.87,7.50],[35.87,8.65],[34.87,8.65]],
  "40":[[35.07,6.67],[35.87,6.67],[35.87,7.50],[35.07,7.50]],
  "05":[[35.07,5.67],[35.87,5.67],[35.87,6.67],[35.07,6.67]],
  "07":[[34.07,5.17],[35.07,5.17],[35.07,6.17],[34.07,6.17]],
  "19":[[35.57,4.87],[36.07,4.87],[36.07,5.87],[35.57,5.87]],
  "34":[[35.57,4.35],[36.07,4.35],[36.07,4.87],[35.57,4.87]],
  "28":[[34.87,3.87],[35.87,3.87],[35.87,4.87],[34.87,4.87]],
  "26":[[35.87,2.15],[36.27,2.15],[36.27,3.15],[35.87,3.15]],
  "44":[[36.07,1.67],[36.47,1.67],[36.47,2.45],[36.07,2.45]],
  "02":[[35.87,0.87],[36.47,0.87],[36.47,1.67],[35.87,1.67]],
  "38":[[35.07,1.37],[35.87,1.37],[35.87,2.17],[35.07,2.17]],
  "48":[[35.37,0.07],[35.87,0.07],[35.87,0.87],[35.37,0.87]],
  "27":[[35.57,-0.41],[36.17,-0.41],[36.17,0.57],[35.57,0.57]],
  "29":[[34.87,-0.36],[35.57,-0.36],[35.57,0.57],[34.87,0.57]],
  "14":[[34.87,0.57],[35.87,0.57],[35.87,1.67],[34.87,1.67]],
  "31":[[35.37,-1.13],[36.07,-1.13],[36.07,-0.41],[35.37,-0.41]],
  "46":[[35.07,-1.57],[35.47,-1.57],[35.47,-0.91],[35.07,-0.91]],
  "22":[[34.57,-0.97],[35.57,-0.97],[35.57,-0.41],[34.57,-0.41]],
  "13":[[34.07,-1.97],[35.07,-1.97],[35.07,-0.97],[34.07,-0.97]],
  "20":[[34.07,0.07],[34.87,0.07],[34.87,0.67],[34.07,0.67]],
  "45":[[32.67,-1.67],[34.07,-1.67],[34.07,0.17],[32.67,0.17]],
  "32":[[32.67,0.17],[34.07,0.17],[34.07,1.87],[32.67,1.87]],
  "17":[[33.17,1.87],[34.87,1.87],[34.87,4.17],[33.17,4.17]],
  "03":[[32.67,1.87],[33.17,1.87],[33.17,4.17],[32.67,4.17]],
  "51":[[33.17,4.17],[34.07,4.17],[34.07,5.87],[33.17,5.87]],
  "08":[[29.17,-5.17],[32.67,-5.17],[32.67,-1.67],[29.17,-1.67]],
  "52":[[28.67,-3.67],[30.17,-3.67],[30.17,-1.67],[28.67,-1.67]],
  "37":[[26.17,-8.67],[28.67,-8.67],[28.67,-5.17],[26.17,-5.17]],
  "01":[[25.17,-2.67],[29.17,-2.67],[29.17,1.17],[25.17,1.17]],
  "49":[[27.67,0.17],[29.17,0.17],[29.17,2.17],[27.67,2.17]],
  "58":[[29.17,1.17],[31.17,1.17],[31.17,3.67],[29.17,3.67]],
  "47":[[31.17,2.17],[32.67,2.17],[32.67,4.17],[31.17,4.17]],
  "53":[[24.17,0.17],[27.67,0.17],[27.67,3.67],[24.17,3.67]],
  "50":[[19.97,-2.67],[24.17,-2.67],[24.17,2.17],[19.97,2.17]],
  "54":[[18.97,4.17],[21.67,4.17],[21.67,7.17],[18.97,7.17]],
  "11":[[21.17,3.17],[25.17,3.17],[25.17,8.17],[21.17,8.17]],
  "30":[[30.17,4.17],[32.67,4.17],[32.67,7.17],[30.17,7.17]],
  "39":[[32.17,5.17],[33.17,5.17],[33.17,8.67],[32.17,8.67]],
  "57":[[33.17,5.17],[34.07,5.17],[34.07,6.67],[33.17,6.67]],
  "55":[[32.67,5.17],[33.17,5.17],[33.17,7.17],[32.67,7.17]],
  "33":[[24.17,7.17],[27.67,7.17],[27.67,9.87],[24.17,9.87]],
  "56":[[22.17,8.17],[24.67,8.17],[24.67,10.17],[22.17,10.17]],
};

const REGION_COLORS: Record<string, { bg: string; border: string; label: string; active: string }> = {
  "Centre": { bg: "#4a9b6e", border: "#2d7a50", label: "#1a5c38", active: "#2d7a50" },
  "Nord":   { bg: "#5b8fcc", border: "#3a6fa8", label: "#1e4a7a", active: "#3a6fa8" },
  "Est":    { bg: "#c47a3a", border: "#9e5a1e", label: "#7a3e10", active: "#9e5a1e" },
  "Ouest":  { bg: "#9b5fc0", border: "#7a3fa0", label: "#5a2080", active: "#7a3fa0" },
  "Sud":    { bg: "#c4a832", border: "#9e8510", label: "#7a6500", active: "#9e8510" },
};

function getWilayaRegion(code: string): string {
  return wilayas.find((x) => x.code === code)?.region ?? "Sud";
}

const VILLES: { nom: string; lat: number; lng: number; capital?: boolean; grande?: boolean; airport?: boolean }[] = [
  { nom: "ALGER", lat: 36.737, lng: 3.086, capital: true, airport: true },
  { nom: "Oran", lat: 35.691, lng: -0.641, grande: true, airport: true },
  { nom: "Constantine", lat: 36.365, lng: 6.615, grande: true, airport: true },
  { nom: "Annaba", lat: 36.901, lng: 7.754, grande: true, airport: true },
  { nom: "Sétif", lat: 36.191, lng: 5.410, grande: true },
  { nom: "Batna", lat: 35.556, lng: 6.174, grande: true },
  { nom: "Béjaïa", lat: 36.755, lng: 5.083 },
  { nom: "Tizi Ouzou", lat: 36.717, lng: 4.043 },
  { nom: "Blida", lat: 36.470, lng: 2.828 },
  { nom: "Mostaganem", lat: 35.930, lng: 0.090 },
  { nom: "Ech-Cheliff", lat: 36.17, lng: 1.33 },
  { nom: "Médéa", lat: 36.26, lng: 2.75 },
  { nom: "Skikda", lat: 36.88, lng: 6.91 },
  { nom: "Jijel", lat: 36.82, lng: 5.77 },
  { nom: "Tébessa", lat: 35.40, lng: 8.12 },
  { nom: "Tlemcen", lat: 34.880, lng: -1.316, grande: true },
  { nom: "Sidi Bel Abbès", lat: 35.19, lng: -0.63 },
  { nom: "Tiaret", lat: 35.37, lng: 1.32 },
  { nom: "Djelfa", lat: 34.67, lng: 3.26 },
  { nom: "Biskra", lat: 34.85, lng: 5.73 },
  { nom: "Laghouat", lat: 33.80, lng: 2.87 },
  { nom: "Ghardaïa", lat: 32.490, lng: 3.674, grande: true },
  { nom: "Ouargla", lat: 31.949, lng: 5.326 },
  { nom: "El Oued", lat: 33.367, lng: 6.863 },
  { nom: "Béchar", lat: 31.617, lng: -2.217 },
  { nom: "Timimoun", lat: 29.26, lng: 0.24 },
  { nom: "Adrar", lat: 27.872, lng: -0.290 },
  { nom: "In Salah", lat: 27.199, lng: 2.472 },
  { nom: "Tamanrasset", lat: 22.785, lng: 5.523, grande: true },
  { nom: "Djanet", lat: 24.556, lng: 9.482 },
  { nom: "Tindouf", lat: 27.673, lng: -8.149 },
];

const GEO_LABELS = [
  { label: "Atlas tellien", lat: 35.60, lng: 2.80, angle: -15, size: 9, color: "#5a4010", italic: true },
  { label: "Atlas saharien", lat: 33.80, lng: 1.20, angle: -12, size: 9, color: "#5a4010", italic: true },
  { label: "Grand Erg Occidental", lat: 30.00, lng: -0.50, angle: 0, size: 8.5, color: "#7a5a20", italic: true },
  { label: "Grand Erg Oriental", lat: 30.50, lng: 6.00, angle: 0, size: 8.5, color: "#7a5a20", italic: true },
  { label: "Plateau du Tademait", lat: 28.30, lng: 2.50, angle: 0, size: 8, color: "#7a5a20", italic: true },
  { label: "Hamada du Draa", lat: 28.50, lng: -4.80, angle: -20, size: 7.5, color: "#7a5a20", italic: true },
  { label: "Erg Iguidi", lat: 26.80, lng: -4.00, angle: -30, size: 8, color: "#7a5a20", italic: true },
  { label: "Erg Chech", lat: 24.80, lng: -0.50, angle: -30, size: 8, color: "#7a5a20", italic: true },
  { label: "Tanezrouft", lat: 23.00, lng: 1.50, angle: 0, size: 8, color: "#7a5a20", italic: true },
  { label: "Hoggar", lat: 23.50, lng: 5.80, angle: 0, size: 9, color: "#6a4818", italic: true },
  { label: "Tassili des Ajjer", lat: 26.00, lng: 8.80, angle: -40, size: 8, color: "#7a5a20", italic: true },
  { label: "S  a  h  a  r  a", lat: 24.00, lng: 3.00, angle: 0, size: 22, color: "#c4a060", italic: false },
];

const PAYS_VOISINS = [
  { nom: "MAROC", lat: 32.0, lng: -5.5 },
  { nom: "TUNISIE", lat: 34.0, lng: 10.2 },
  { nom: "LIBYE", lat: 28.0, lng: 12.0 },
  { nom: "MALI", lat: 19.5, lng: 2.0 },
  { nom: "NIGER", lat: 19.0, lng: 9.5 },
  { nom: "MAURITANIE", lat: 22.5, lng: -9.8 },
  { nom: "ESPAGNE", lat: 37.5, lng: -2.0 },
];

const REGIONS = ["Toutes", "Centre", "Est", "Ouest", "Sud"] as const;
type RegionFilter = typeof REGIONS[number];
const REGION_ZONE_LABELS: Record<string, [number, number]> = {
  "Centre": [36.30, 2.80],
  "Est":    [36.60, 6.80],
  "Ouest":  [35.80, -0.90],
  "Sud":    [25.50, 3.00],
};

type MapMode = "carte" | "satellite" | "terrain";
const MAP_MODES: { key: MapMode; label: string; icon: string }[] = [
  { key: "carte", label: "Carte", icon: "ri-map-2-line" },
  { key: "satellite", label: "Satellite", icon: "ri-earth-line" },
  { key: "terrain", label: "Terrain", icon: "ri-landscape-line" },
];

export type { MapMode };
export { type RegionFilter, REGIONS, MAP_MODES };

interface AlgeriaSVGMapProps {
  projets: Projet[];
  selectedProjet: Projet | null;
  onProjetSelect: (p: Projet) => void;
  regionFilter?: RegionFilter;
  onRegionFilter?: (r: RegionFilter) => void;
  mapMode?: MapMode;
  onMapModeChange?: (m: MapMode) => void;
}

interface ClusterGroup { wilaya: string; lat: number; lng: number; projets: Projet[]; }

export default function AlgeriaSVGMap({
  projets: filteredProjets,
  selectedProjet,
  onProjetSelect,
  regionFilter = "Toutes",
  onRegionFilter,
  mapMode = "carte",
  onMapModeChange,
}: AlgeriaSVGMapProps) {
  const [hoveredCluster, setHoveredCluster] = useState<string | null>(null);
  const [hoveredWilaya, setHoveredWilaya] = useState<string | null>(null);
  const [showRoutes, setShowRoutes] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);

  const algeriaPath = useMemo(() => buildAlgeriaOutline(), []);

  const clusters = useMemo<ClusterGroup[]>(() => {
    const map: Record<string, ClusterGroup> = {};
    filteredProjets.forEach((p) => {
      if (!map[p.wilaya]) map[p.wilaya] = { wilaya: p.wilaya, lat: p.lat, lng: p.lng, projets: [] };
      map[p.wilaya].projets.push(p);
    });
    return Object.values(map);
  }, [filteredProjets]);

  const wilayasWithProjets = useMemo(() => {
    const set = new Set<string>();
    filteredProjets.forEach((p) => { const w = wilayas.find((x) => x.nom === p.wilaya); if (w) set.add(w.code); });
    return set;
  }, [filteredProjets]);

  const zoom = useMemo(() => {
    if (!selectedProjet) return null;
    const [cx, cy] = geoToSVG(selectedProjet.lat, selectedProjet.lng);
    return `${Math.max(0, cx - 100)},${Math.max(0, cy - 90)},200,180`;
  }, [selectedProjet]);

  const handleRegionClick = (region: string) => {
    if (!onRegionFilter) return;
    const r = region as RegionFilter;
    onRegionFilter(regionFilter === r ? "Toutes" : r);
  };

  const handlePrint = useCallback(() => {
    setIsPrinting(true);
    setTimeout(() => { window.print(); setIsPrinting(false); }, 350);
  }, []);

  const iframeCenter = selectedProjet ? `${selectedProjet.lat},${selectedProjet.lng}` : "28,2.5";

  // ── Satellite / terrain ───────────────────────────────────────────────────
  if (mapMode !== "carte") {
    return (
      <div className="w-full h-full relative overflow-hidden">
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-white/90 rounded-2xl px-3 py-2" style={{ boxShadow: "0 2px 16px rgba(10,35,66,0.12)" }}>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mr-1">Vue</span>
          {MAP_MODES.map((m) => (
            <button key={m.key} onClick={() => onMapModeChange && onMapModeChange(m.key)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
              style={{ background: mapMode === m.key ? "#0A2342" : "transparent", color: mapMode === m.key ? "#C9A227" : "#555", border: `1.5px solid ${mapMode === m.key ? "#0A2342" : "transparent"}` }}
            ><i className={m.icon} />{m.label}</button>
          ))}
        </div>
        <iframe title={`Carte ${mapMode} Algérie`}
          src={`https://www.openstreetmap.org/export/embed.html?bbox=-8.67,18.97,11.99,37.09&layer=${mapMode === "satellite" ? "hot" : "cyclemap"}&marker=${iframeCenter}`}
          className="w-full h-full border-0" style={{ filter: mapMode === "satellite" ? "saturate(1.1)" : "none" }} loading="lazy" />
        <div className="absolute bottom-4 left-4 bg-white/95 rounded-xl px-3 py-2 text-[9px] text-gray-400 z-10">
          <p className="font-semibold text-gray-500">Source : {mapMode === "satellite" ? "Esri World Imagery" : "OpenTopoMap"}</p>
          <p>Données © OpenStreetMap contributors</p>
        </div>
        <div className="absolute top-16 right-4 bg-white/95 rounded-xl px-3 py-3 z-10 max-h-96 overflow-y-auto" style={{ boxShadow: "0 2px 16px rgba(10,35,66,0.12)", width: "200px" }}>
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-2">{filteredProjets.length} projet{filteredProjets.length !== 1 ? "s" : ""}</p>
          <div className="space-y-1.5">
            {filteredProjets.map((p) => (
              <button key={p.id} onClick={() => onProjetSelect(p)}
                className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${selectedProjet?.id === p.id ? "bg-[#0A2342] text-white" : "hover:bg-gray-50"}`}>
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${p.disponibilite === "Disponible" ? "bg-emerald-500" : p.disponibilite === "Réservé" ? "bg-amber-400" : "bg-rose-500"}`} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate text-[10px]">{p.nom}</p>
                  <p className="text-[9px] opacity-60 truncate">{p.commune}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Carte SVG ─────────────────────────────────────────────────────────────
  return (
    <div className="w-full h-full relative overflow-hidden" style={{ background: "#c8dff0" }}>

      {/* Filtre région */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-white/92 rounded-2xl px-3 py-2 print:hidden" style={{ boxShadow: "0 2px 12px rgba(10,35,66,0.15)" }}>
        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mr-1">Région</span>
        {REGIONS.map((r) => {
          const isActive = regionFilter === r;
          const color = r !== "Toutes" ? REGION_COLORS[r] : null;
          return (
            <button key={r} onClick={() => onRegionFilter && onRegionFilter(r)}
              className="px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
              style={{ background: isActive ? (color ? color.bg : "#0A2342") : "transparent", color: isActive ? "#fff" : (color ? color.label : "#555"), border: `1.5px solid ${isActive ? (color ? color.border : "#0A2342") : "transparent"}` }}
            >{r}</button>
          );
        })}
      </div>

      {/* Boutons Routes + Impression */}
      <div className="absolute top-3 left-4 z-20 flex gap-2 print:hidden">
        <button onClick={() => setShowRoutes((v) => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${showRoutes ? "bg-[#0A2342] text-[#C9A227]" : "bg-white/90 text-gray-500"}`}
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
          <i className="ri-road-map-line text-xs" /> Routes
        </button>
        <button onClick={handlePrint} disabled={isPrinting}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/90 text-gray-600 hover:bg-[#0A2342] hover:text-white transition-all cursor-pointer whitespace-nowrap"
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
          <i className="ri-printer-line text-xs" />
          {isPrinting ? "Préparation..." : "Imprimer PDF"}
        </button>
      </div>

      <svg viewBox={zoom || "0 0 980 900"} className="w-full h-full" style={{ transition: "all 0.5s ease" }}>
        <defs>
          <linearGradient id="merGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a8cfe0" /><stop offset="100%" stopColor="#c8dff0" />
          </linearGradient>
          <linearGradient id="saharaGrad" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0%" stopColor="#ddc48a" /><stop offset="40%" stopColor="#c8a85c" /><stop offset="100%" stopColor="#b8943c" />
          </linearGradient>
          <linearGradient id="tellGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b8c87a" /><stop offset="100%" stopColor="#9aaa5e" />
          </linearGradient>
          <linearGradient id="atlasGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8b87a" /><stop offset="100%" stopColor="#b0a058" />
          </linearGradient>
          <linearGradient id="ergGrad" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#d4a840" /><stop offset="100%" stopColor="#c09030" />
          </linearGradient>
          <linearGradient id="hoggarGrad" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#9a7040" /><stop offset="50%" stopColor="#7a5028" /><stop offset="100%" stopColor="#6a4018" />
          </linearGradient>
          <linearGradient id="tassiliGrad" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#b89060" /><stop offset="100%" stopColor="#9a7040" />
          </linearGradient>
          <filter id="countryShadow">
            <feDropShadow dx="3" dy="4" stdDeviation="5" floodColor="#00000040" />
          </filter>
        </defs>

        {/* Fond mer */}
        <rect x="0" y="0" width="980" height="900" fill="url(#merGrad)" />

        {/* Pays voisins */}
        <path d={buildPath([[37.5,-8.67],[37.5,-1.80],[35.72,-2.18],[35.10,-1.73],[34.68,-1.79],[34.40,-1.85],[33.92,-1.75],[33.27,-2.52],[32.51,-2.83],[32.05,-3.61],[31.60,-4.80],[30.50,-6.00],[29.50,-7.00],[28.72,-7.85],[28.10,-8.15],[27.67,-8.15],[26.56,-8.67],[25.13,-8.67],[23.47,-8.67],[22.00,-8.61],[21.34,-8.15],[21.34,-8.67],[18.97,-8.67],[18.97,38.00],[37.5,-8.67]])} fill="#c8d8a0" stroke="#8a9a60" strokeWidth="0.5" opacity="0.6" />
        <path d={buildPath([[37.5,8.30],[37.5,11.99],[30.00,11.99],[31.62,6.03],[32.22,6.55],[32.64,6.96],[33.25,7.57],[33.88,7.84],[34.40,8.13],[34.88,8.29],[35.61,8.35],[35.93,8.30],[36.30,8.22],[36.46,8.30],[36.56,8.46],[36.79,8.48],[36.94,8.22],[36.96,7.76],[37.5,8.30]])} fill="#c8d8a0" stroke="#8a9a60" strokeWidth="0.5" opacity="0.6" />
        <path d={buildPath([[30.00,11.99],[18.97,11.99],[18.97,7.00],[19.57,10.09],[20.43,10.35],[21.34,10.73],[22.46,10.73],[23.05,10.60],[24.00,10.00],[25.18,10.14],[25.68,9.49],[26.12,9.43],[26.92,8.57],[27.93,5.99],[28.57,5.92],[29.50,5.87],[30.00,5.90],[30.60,5.96],[31.62,6.03],[30.00,10.00],[30.00,11.99]])} fill="#c8d8a0" stroke="#8a9a60" strokeWidth="0.5" opacity="0.6" />
        <path d={buildPath([[18.97,-8.67],[18.97,5.00],[19.00,5.85],[20.45,0.85],[20.60,1.90],[20.22,3.04],[19.44,4.22],[19.00,5.85],[18.97,5.00],[18.97,-8.67]])} fill="#c8d8a0" stroke="#8a9a60" strokeWidth="0.5" opacity="0.6" />

        {/* Algérie fond */}
        <path d={algeriaPath} fill="url(#saharaGrad)" stroke="#8a7040" strokeWidth="1.8" filter="url(#countryShadow)" />
        <path d={buildPath(TELL_PTS)} fill="url(#tellGrad)" opacity="0.88" />
        <path d={buildPath(ATLAS_PTS)} fill="url(#atlasGrad)" opacity="0.75" />
        <path d={buildPath(ERG_OCCID_PTS)} fill="url(#ergGrad)" opacity="0.65" />
        <path d={buildPath(ERG_ORIENT_PTS)} fill="url(#ergGrad)" opacity="0.55" />
        <path d={buildPath(ERG_IGUIDI_PTS)} fill="#c09030" opacity="0.45" />
        <path d={buildPath(ERG_CHECH_PTS)} fill="#c09030" opacity="0.40" />
        <path d={buildPath(TASSILI_PTS)} fill="url(#tassiliGrad)" opacity="0.70" />
        <path d={buildPath(HOGGAR_PTS)} fill="url(#hoggarGrad)" opacity="0.80" />
        <path d={algeriaPath} fill="none" stroke="#6a5030" strokeWidth="2.2" />

        {/* ── RÉSEAU ROUTIER ── */}
        {showRoutes && (
          <g>
            {/* Autoroute A1 (double trait rouge) */}
            <path d={buildLinePath(AUTOROUTE_EO)} fill="none" stroke="#c03030" strokeWidth="4" opacity="0.80" strokeLinecap="round" strokeLinejoin="round" />
            <path d={buildLinePath(AUTOROUTE_EO)} fill="none" stroke="#ff9090" strokeWidth="1.8" opacity="0.50" strokeLinecap="round" strokeLinejoin="round" />
            {(() => { const [x,y] = geoToSVG(36.47,0.50); return (<g><rect x={x-9} y={y-7} width={18} height={13} rx={2} fill="#c03030"/><text x={x} y={y+4} textAnchor="middle" fontSize="8" fill="white" fontWeight="bold" fontFamily="Arial,sans-serif">A1</text></g>); })()}

            {/* RN1 Transsaharienne (orange épais) */}
            <path d={buildLinePath(ROUTE_N1)} fill="none" stroke="#e06010" strokeWidth="2.5" opacity="0.88" strokeLinecap="round" strokeLinejoin="round" />
            {(() => { const [x,y] = geoToSVG(30.55,2.82); return (<g><rect x={x-9} y={y-7} width={18} height={13} rx={2} fill="#e06010"/><text x={x} y={y+4} textAnchor="middle" fontSize="8" fill="white" fontWeight="bold" fontFamily="Arial,sans-serif">N1</text></g>); })()}

            {/* RN3 Alger–Annaba */}
            <path d={buildLinePath(ROUTE_N3)} fill="none" stroke="#c87010" strokeWidth="2.2" opacity="0.82" strokeLinecap="round" strokeLinejoin="round" />
            {(() => { const [x,y] = geoToSVG(36.37,5.80); return (<g><rect x={x-9} y={y-7} width={18} height={13} rx={2} fill="#c87010"/><text x={x} y={y+4} textAnchor="middle" fontSize="8" fill="white" fontWeight="bold" fontFamily="Arial,sans-serif">N3</text></g>); })()}

            {/* RN4 Alger–Oran */}
            <path d={buildLinePath(ROUTE_N4)} fill="none" stroke="#c07020" strokeWidth="2.0" opacity="0.78" strokeLinecap="round" strokeLinejoin="round" />
            {(() => { const [x,y] = geoToSVG(36.17,0.40); return (<g><rect x={x-9} y={y-7} width={18} height={13} rx={2} fill="#c07020"/><text x={x} y={y+4} textAnchor="middle" fontSize="8" fill="white" fontWeight="bold" fontFamily="Arial,sans-serif">N4</text></g>); })()}

            {/* RN6 Alger–Tlemcen */}
            <path d={buildLinePath(ROUTE_N6)} fill="none" stroke="#b06820" strokeWidth="1.8" opacity="0.75" strokeLinecap="round" strokeLinejoin="round" />

            {/* RN16 Batna–El Oued */}
            <path d={buildLinePath(ROUTE_N16)} fill="none" stroke="#b06820" strokeWidth="1.8" opacity="0.72" strokeLinecap="round" strokeLinejoin="round" />

            {/* RN49 Béchar–Adrar (pointillé) */}
            <path d={buildLinePath(ROUTE_N49)} fill="none" stroke="#e06010" strokeWidth="1.8" opacity="0.78" strokeLinecap="round" strokeDasharray="8,4" />
            {(() => { const [x,y] = geoToSVG(28.80,-0.50); return (<g><rect x={x-11} y={y-7} width={22} height={13} rx={2} fill="#e06010"/><text x={x} y={y+4} textAnchor="middle" fontSize="7.5" fill="white" fontWeight="bold" fontFamily="Arial,sans-serif">N49</text></g>); })()}

            {/* Transsaharienne Mali (piste pointillée) */}
            <path d={buildLinePath(TRANS_SAHARA)} fill="none" stroke="#8a5020" strokeWidth="1.5" opacity="0.60" strokeLinecap="round" strokeDasharray="5,5" />
            {(() => { const [x,y] = geoToSVG(21.00,6.50); return (<text x={x} y={y} textAnchor="middle" fontSize="7" fill="#8a5020" fontStyle="italic" fontFamily="Arial,sans-serif" opacity="0.75" transform={`rotate(-70,${x},${y})`}>Transsaharienne</text>); })()}
          </g>
        )}

        {/* Wilayas */}
        {Object.entries(WILAYA_POLYGONS).map(([code, pts]) => {
          const region = getWilayaRegion(code);
          const colors = REGION_COLORS[region] ?? REGION_COLORS["Sud"];
          const hasProjets = wilayasWithProjets.has(code);
          const isHovered = hoveredWilaya === code;
          const isRegionActive = regionFilter !== "Toutes" && getWilayaRegion(code) === regionFilter;
          const isRegionDimmed = regionFilter !== "Toutes" && getWilayaRegion(code) !== regionFilter;
          const wilayaName = wilayas.find((w) => w.code === code)?.nom ?? "";
          return (
            <g key={`w-${code}`}>
              <path d={buildPath(pts)}
                fill={isRegionActive ? colors.bg : (hasProjets ? colors.bg : "transparent")}
                fillOpacity={isRegionDimmed ? 0.06 : isHovered ? 0.55 : isRegionActive ? 0.40 : hasProjets ? 0.28 : 0}
                stroke={isRegionDimmed ? "#bbb" : colors.border}
                strokeWidth={isHovered || isRegionActive ? 1.6 : 0.7}
                strokeOpacity={isRegionDimmed ? 0.20 : 0.60}
                style={{ cursor: hasProjets ? "pointer" : "default", transition: "all 0.2s" }}
                onMouseEnter={() => setHoveredWilaya(code)}
                onMouseLeave={() => setHoveredWilaya(null)}
                onClick={() => {
                  if (hasProjets) {
                    const cluster = clusters.find((c) => { const w = wilayas.find((x) => x.nom === c.wilaya); return w?.code === code; });
                    if (cluster) onProjetSelect(cluster.projets[0]);
                  } else { handleRegionClick(region); }
                }}
              />
              {isHovered && (() => {
                const center = WILAYA_CENTERS[code];
                if (!center) return null;
                const [cx, cy] = geoToSVG(center[0], center[1]);
                const projCount = clusters.find((c) => { const w = wilayas.find((x) => x.nom === c.wilaya); return w?.code === code; })?.projets.length ?? 0;
                return (
                  <g>
                    <rect x={cx-44} y={cy-34} width={88} height={projCount > 0 ? 30 : 22} rx={5} fill="#0A2342" opacity="0.93" />
                    <text x={cx} y={cy-20} textAnchor="middle" fontSize="9" fill="#C9A227" fontWeight="bold" fontFamily="Arial,sans-serif">{wilayaName}</text>
                    {projCount > 0 && <text x={cx} y={cy-8} textAnchor="middle" fontSize="8" fill="white" fontFamily="Arial,sans-serif">{projCount} projet{projCount > 1 ? "s" : ""}</text>}
                  </g>
                );
              })()}
              {!zoom && (() => {
                const center = WILAYA_CENTERS[code];
                if (!center) return null;
                const [cx, cy] = geoToSVG(center[0], center[1]);
                if (cx < 20 || cx > 960 || cy < 20 || cy > 880) return null;
                return <text x={cx} y={cy+3} textAnchor="middle" fontSize="6.5" fill={isRegionDimmed ? "#ccc" : colors.label} fontFamily="Arial,sans-serif" fontWeight="bold" opacity={isRegionDimmed ? 0.3 : 0.65} style={{ pointerEvents: "none" }}>{code}</text>;
              })()}
            </g>
          );
        })}

        {/* Grille */}
        {[20, 25, 30, 35].map((lat) => {
          const [, y] = geoToSVG(lat, 0); const [x1] = geoToSVG(lat, -8.67); const [x2] = geoToSVG(lat, 11.99);
          return (<g key={`lat${lat}`}><line x1={x1} y1={y} x2={x2} y2={y} stroke="#7a6040" strokeWidth="0.5" opacity="0.4" strokeDasharray="4,6" /><text x="8" y={y+3} fontSize="7.5" fill="#7a6040" opacity="0.55" fontFamily="Arial,sans-serif">{lat}°</text></g>);
        })}
        {[-5, 0, 5, 10].map((lng) => {
          const [x] = geoToSVG(19, lng); const [, y1] = geoToSVG(37.5, lng); const [, y2] = geoToSVG(19, lng);
          return (<g key={`lng${lng}`}><line x1={x} y1={y1} x2={x} y2={y2} stroke="#7a6040" strokeWidth="0.5" opacity="0.4" strokeDasharray="4,6" /><text x={x-6} y="892" fontSize="7.5" fill="#7a6040" opacity="0.55" fontFamily="Arial,sans-serif">{lng}°</text></g>);
        })}

        {/* Labels géo */}
        {GEO_LABELS.map((gl) => {
          const [x, y] = geoToSVG(gl.lat, gl.lng);
          return (<text key={gl.label} x={x} y={y} textAnchor="middle" fontSize={gl.size} fill={gl.color} fontStyle={gl.italic ? "italic" : "normal"} fontFamily="Georgia,Times New Roman,serif" opacity={gl.size >= 20 ? 0.22 : 0.70} letterSpacing={gl.size >= 20 ? "6" : "0.3"} fontWeight={gl.size >= 20 ? "bold" : "normal"} transform={gl.angle !== 0 ? `rotate(${gl.angle},${x},${y})` : undefined} style={{ pointerEvents: "none" }}>{gl.label}</text>);
        })}

        {/* Étiquettes région */}
        {Object.entries(REGION_ZONE_LABELS).map(([region, [lat, lng]]) => {
          const [x, y] = geoToSVG(lat, lng); const colors = REGION_COLORS[region]; const isActive = regionFilter === region;
          return (<g key={`rl-${region}`} style={{ cursor: "pointer" }} onClick={() => handleRegionClick(region)}><rect x={x-28} y={y-10} width={56} height={18} rx={4} fill={isActive ? colors.bg : "white"} fillOpacity={isActive ? 0.92 : 0.75} stroke={colors.border} strokeWidth="1" /><text x={x} y={y+4} textAnchor="middle" fontSize="9" fill={isActive ? "white" : colors.label} fontWeight="bold" fontFamily="Arial,sans-serif" opacity="0.97">{region}</text></g>);
        })}

        {/* Pays voisins */}
        {PAYS_VOISINS.map((p) => {
          const [x, y] = geoToSVG(p.lat, p.lng);
          if (x < -30 || x > 1010 || y < -20 || y > 920) return null;
          return (<text key={p.nom} x={x} y={y} textAnchor="middle" fontSize="12" fill="#cc2222" fontWeight="bold" fontFamily="Arial,sans-serif" letterSpacing="2" opacity="0.85" style={{ pointerEvents: "none" }}>{p.nom}</text>);
        })}

        {/* Mer Méditerranée */}
        {(() => { const [x, y] = geoToSVG(37.55, 4.0); return <text x={x} y={y} textAnchor="middle" fontSize="12" fill="#2a5a8a" fontStyle="italic" fontFamily="Georgia,serif" letterSpacing="1" opacity="0.85">MER MÉDITERRANÉE</text>; })()}

        {/* Villes */}
        {VILLES.map((v) => {
          const [x, y] = geoToSVG(v.lat, v.lng);
          if (x < 5 || x > 975 || y < 5 || y > 895) return null;
          return (
            <g key={v.nom}>
              {v.capital ? (<><rect x={x-5} y={y-5} width={10} height={10} fill="#cc1111" transform={`rotate(45,${x},${y})`} stroke="white" strokeWidth="1" />{v.airport && <text x={x+13} y={y-5} fontSize="9" fill="#333">✈</text>}<text x={x+13} y={y+5} fontSize="11" fill="#cc1111" fontWeight="bold" fontFamily="Arial,sans-serif">{v.nom}</text></>)
              : v.grande ? (<><rect x={x-5} y={y-5} width={10} height={10} fill="#f0d040" stroke="#888820" strokeWidth="1" />{v.airport && <text x={x+13} y={y-4} fontSize="8" fill="#444">✈</text>}<text x={x+13} y={y+5} fontSize="9.5" fill="#111" fontWeight="bold" fontFamily="Arial,sans-serif">{v.nom}</text></>)
              : (<><circle cx={x} cy={y} r={2.5} fill="#e8e8b0" stroke="#6a6020" strokeWidth="0.8" /><text x={x+6} y={y+4} fontSize="7.5" fill="#222" fontFamily="Arial,sans-serif" opacity="0.85">{v.nom}</text></>)}
            </g>
          );
        })}

        {/* Clusters projets */}
        {clusters.map((c) => {
          const [cx, cy] = geoToSVG(c.lat, c.lng);
          const isHov = hoveredCluster === c.wilaya;
          const allDispo = c.projets.every((p) => p.disponibilite === "Disponible");
          const hasDispo = c.projets.some((p) => p.disponibilite === "Disponible");
          const color = allDispo ? "#10b981" : hasDispo ? "#C9A227" : "#0A2342";
          const textColor = hasDispo && !allDispo ? "#0A2342" : "#fff";
          const size = c.projets.length >= 3 ? 22 : c.projets.length >= 2 ? 18 : 14;
          if (cx < 5 || cx > 975 || cy < 5 || cy > 895) return null;
          return (
            <g key={c.wilaya} style={{ cursor: "pointer" }} onMouseEnter={() => setHoveredCluster(c.wilaya)} onMouseLeave={() => setHoveredCluster(null)} onClick={() => onProjetSelect(c.projets[0])} transform={isHov ? `translate(${cx},${cy}) scale(1.3) translate(${-cx},${-cy})` : ""}>
              <circle cx={cx+1} cy={cy+1} r={size} fill="rgba(0,0,0,0.2)" />
              <circle cx={cx} cy={cy} r={size} fill={color} stroke="white" strokeWidth="2" />
              <text x={cx} y={cy+4} textAnchor="middle" fontSize={size > 18 ? 12 : 10} fill={textColor} fontWeight="bold" fontFamily="sans-serif">{c.projets.length}</text>
              {isHov && (<g><rect x={cx-60} y={cy-size-46} width={120} height={40} rx={6} fill="#0A2342" /><polygon points={`${cx-6},${cy-size-6} ${cx+6},${cy-size-6} ${cx},${cy-size}`} fill="#0A2342" /><text x={cx} y={cy-size-30} textAnchor="middle" fontSize="10" fill="#C9A227" fontWeight="bold" fontFamily="sans-serif">{c.wilaya}</text><text x={cx} y={cy-size-15} textAnchor="middle" fontSize="9" fill="white" fontFamily="sans-serif">{c.projets.length} projet{c.projets.length > 1 ? "s" : ""}</text></g>)}
            </g>
          );
        })}

        {/* Projet sélectionné */}
        {selectedProjet && (() => {
          const [cx, cy] = geoToSVG(selectedProjet.lat, selectedProjet.lng);
          return (<g><circle cx={cx} cy={cy} r="28" fill="#C9A227" opacity="0.25"><animate attributeName="r" values="20;32;20" dur="2s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite" /></circle><circle cx={cx} cy={cy} r="14" fill="#C9A227" stroke="white" strokeWidth="3" /><text x={cx} y={cy+5} textAnchor="middle" fontSize="12" fill="#0A2342" fontWeight="bold" fontFamily="sans-serif">★</text></g>);
        })()}

        {/* Échelle */}
        {(() => {
          const [x1, y] = geoToSVG(19.5, -3.5); const [x2] = geoToSVG(19.5, 0.5); const xm = (x1 + x2) / 2;
          if (x1 < 0 || x2 > 980) return null;
          return (<g><rect x={x1-2} y={y-6} width={x2-x1+4} height={14} rx={3} fill="white" fillOpacity="0.75" /><line x1={x1} y1={y} x2={x2} y2={y} stroke="#333" strokeWidth="2" /><line x1={x1} y1={y-4} x2={x1} y2={y+4} stroke="#333" strokeWidth="1.5" /><line x1={x2} y1={y-4} x2={x2} y2={y+4} stroke="#333" strokeWidth="1.5" /><line x1={xm} y1={y-3} x2={xm} y2={y+3} stroke="#333" strokeWidth="1" /><text x={x1} y={y+12} fontSize="8" fill="#333" fontFamily="Arial,sans-serif" textAnchor="middle">0</text><text x={xm} y={y+12} fontSize="8" fill="#333" fontFamily="Arial,sans-serif" textAnchor="middle">200</text><text x={x2} y={y+12} fontSize="8" fill="#333" fontFamily="Arial,sans-serif" textAnchor="middle">400 km</text></g>);
        })()}
      </svg>

      {/* Boussole */}
      <div className="absolute top-16 right-4 w-10 h-10 flex items-center justify-center bg-white/90 rounded-full print:hidden" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
        <div className="relative w-6 h-6">
          <div className="absolute inset-0 flex flex-col items-center">
            <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-b-[10px] border-l-transparent border-r-transparent border-b-red-600" />
            <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[10px] border-l-transparent border-r-transparent border-t-gray-400" />
          </div>
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-gray-600">N</span>
        </div>
      </div>

      {/* Légende + modes */}
      <div className="absolute bottom-4 right-4 bg-white/95 rounded-xl px-3 py-3 text-xs z-10 print:hidden" style={{ boxShadow: "0 2px 16px rgba(10,35,66,0.12)" }}>
        {onMapModeChange && (
          <div className="mb-3 pb-2 border-b border-gray-100">
            <p className="font-bold text-gray-400 uppercase tracking-wider mb-2 text-[9px]">Fond de carte</p>
            <div className="flex flex-col gap-1">
              {MAP_MODES.map((m) => (
                <button key={m.key} onClick={() => onMapModeChange(m.key)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer w-full text-left"
                  style={{ background: mapMode === m.key ? "#0A2342" : "transparent", color: mapMode === m.key ? "#C9A227" : "#555" }}>
                  <i className={`${m.icon} text-xs`} />{m.label}
                  {mapMode === m.key && <span className="ml-auto text-[8px]">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="font-bold text-gray-400 uppercase tracking-wider mb-2 text-[9px]">Relief</p>
        {[
          { color: "#aab86a", label: "Tell (vert)" },
          { color: "#baa858", label: "Atlas/Hauts Plateaux" },
          { color: "#c89030", label: "Ergs (Sable)" },
          { color: "#7a5028", label: "Hoggar/Tassili" },
        ].map((l) => (<div key={l.label} className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: l.color }} /><span className="text-gray-500 text-[9px]">{l.label}</span></div>))}
        {showRoutes && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1.5 text-[9px]">Routes</p>
            {[
              { color: "#c03030", label: "Autoroute A1", dash: false },
              { color: "#e06010", label: "RN1 Transsaharienne", dash: false },
              { color: "#c07020", label: "Routes nationales", dash: false },
              { color: "#8a5020", label: "Pistes sahariennes", dash: true },
            ].map((r) => (<div key={r.label} className="flex items-center gap-2 mb-1"><div className="w-6 h-0" style={{ borderTop: r.dash ? `2px dashed ${r.color}` : `2px solid ${r.color}` }} /><span className="text-gray-500 text-[9px]">{r.label}</span></div>))}
          </div>
        )}
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="font-bold text-gray-400 uppercase tracking-wider mb-1.5 text-[9px]">Projets</p>
          {[{ color: "bg-emerald-500", label: "Tous disponibles" }, { color: "bg-[#C9A227]", label: "Partiellement dispo." }, { color: "bg-[#0A2342]", label: "Réservés / Vendus" }].map((l) => (<div key={l.label} className="flex items-center gap-2 mb-1"><div className={`w-3 h-3 rounded-full ${l.color}`} /><span className="text-gray-500 text-[9px]">{l.label}</span></div>))}
        </div>
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="font-bold text-gray-400 uppercase tracking-wider mb-1.5 text-[9px]">Régions</p>
          {Object.entries(REGION_COLORS).map(([region, colors]) => (
            <button key={region} onClick={() => handleRegionClick(region)} className="flex items-center gap-2 mb-1.5 cursor-pointer group w-full text-left">
              <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: colors.bg, border: `1px solid ${colors.border}` }} />
              <span className={`text-gray-600 group-hover:text-gray-900 transition-colors text-[10px] ${regionFilter === region ? "font-bold text-gray-900" : ""}`}>{region}</span>
              {regionFilter === region && <span className="ml-auto text-[8px] text-gray-400">✓</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
