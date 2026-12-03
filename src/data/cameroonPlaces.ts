// Cameroon towns for address lookup and the city picker (tracker: towns fix). Source: GeoNames
// (https://www.geonames.org, CC BY 4.0), populated places with 5,000+ people plus every
// administrative seat. Coordinates are town-centre level. DOM-free. Kept apart from routingHubs.ts
// on purpose: tracking routes of existing shipments must not change.
export const CAMEROON_REGIONS = ['Adamawa', 'Centre', 'East', 'Far North', 'Littoral', 'North', 'North-West', 'South', 'South-West', 'West'] as const;
export type CameroonRegion = typeof CAMEROON_REGIONS[number];
export interface CameroonPlace { name: string; ascii: string; region: CameroonRegion; lat: number; lng: number }

// [name, ascii name, region, lat, lng], largest first.
const RAW: [string, string, CameroonRegion, number, number][] = [
  ["Douala", "Douala", "Littoral", 4.04827, 9.70428],
  ["Yaoundé", "Yaounde", "Centre", 3.86667, 11.51667],
  ["Bamenda", "Bamenda", "North-West", 5.9597, 10.14597],
  ["Bafoussam", "Bafoussam", "West", 5.47775, 10.41759],
  ["Maroua", "Maroua", "Far North", 10.59095, 14.31593],
  ["Ngaoundéré", "Ngaoundere", "Adamawa", 7.32765, 13.58472],
  ["Kumba", "Kumba", "South-West", 4.6363, 9.4469],
  ["Nkongsamba", "Nkongsamba", "Littoral", 4.9547, 9.9404],
  ["Buea", "Buea", "South-West", 4.15342, 9.24231],
  ["Kousséri", "Kousseri", "Far North", 12.07689, 15.03063],
  ["Bertoua", "Bertoua", "East", 4.57728, 13.68459],
  ["Limbe", "Limbe", "South-West", 4.02356, 9.20607],
  ["Foumban", "Foumban", "West", 5.72662, 10.89865],
  ["Kumbo", "Kumbo", "North-West", 6.2, 10.66667],
  ["Edéa", "Edea", "Littoral", 3.8, 10.13333],
  ["Ébolowa", "Ebolowa", "South", 2.9, 11.15],
  ["Dschang", "Dschang", "West", 5.44397, 10.05332],
  ["Tiko", "Tiko", "South-West", 4.075, 9.36005],
  ["Kribi", "Kribi", "South", 2.93725, 9.90765],
  ["Mbalmayo", "Mbalmayo", "Centre", 3.51667, 11.5],
  ["Guider", "Guider", "North", 9.9333, 13.94671],
  ["Sangmélima", "Sangmelima", "South", 2.93333, 11.98333],
  ["Melong", "Melong", "Littoral", 5.12181, 9.96143],
  ["Foumbot", "Foumbot", "West", 5.50803, 10.6325],
  ["Bafia", "Bafia", "Centre", 4.75, 11.23333],
  ["Mbouda", "Mbouda", "West", 5.62611, 10.25421],
  ["Mutengene", "Mutengene", "South-West", 4.0913, 9.3144],
  ["Mora", "Mora", "Far North", 11.04611, 14.14011],
  ["Meïganga", "Meiganga", "Adamawa", 6.51667, 14.3],
  ["Yagoua", "Yagoua", "Far North", 10.34107, 15.23288],
  ["Loum", "Loum", "Littoral", 4.7182, 9.7351],
  ["Bafang", "Bafang", "West", 5.15705, 10.1771],
  ["Mokolo", "Mokolo", "Far North", 10.74244, 13.80227],
  ["Batouri", "Batouri", "East", 4.43333, 14.36667],
  ["Banyo", "Banyo", "Adamawa", 6.75, 11.81667],
  ["Garoua Boulaï", "Garoua Boulai", "East", 5.88333, 14.55],
  ["Obala", "Obala", "Centre", 4.16667, 11.53333],
  ["Oku", "Oku", "North-West", 6.25, 10.43333],
  ["Mbanga", "Mbanga", "Littoral", 4.5016, 9.5671],
  ["Muyuka", "Muyuka", "South-West", 4.2898, 9.4103],
  ["Bangangté", "Bangangte", "West", 5.14079, 10.52535],
  ["Fundong", "Fundong", "North-West", 6.28, 10.283],
  ["Fontem", "Fontem", "South-West", 5.4685, 9.8818],
  ["Wum", "Wum", "North-West", 6.38333, 10.06667],
  ["Manjo", "Manjo", "Littoral", 4.8428, 9.8217],
  ["Ngaoundal", "Ngaoundal", "Adamawa", 6.5, 13.26667],
  ["Ndop", "Ndop", "North-West", 5.98843, 10.43859],
  ["Tibati", "Tibati", "Adamawa", 6.46504, 12.62843],
  ["Tchéboa", "Tcheboa", "North", 9.02871, 13.1848],
  ["Garoua", "Garoua", "North", 9.30143, 13.39771],
  ["Pitoa", "Pitoa", "North", 9.3839, 13.50231],
  ["Lagdo", "Lagdo", "North", 9.05828, 13.66605],
  ["Yokadouma", "Yokadouma", "East", 3.51667, 15.05],
  ["Kaélé", "Kaele", "Far North", 10.10917, 14.45083],
  ["Bogo", "Bogo", "Far North", 10.7336, 14.60928],
  ["Bandjoun", "Bandjoun", "West", 5.37568, 10.41326],
  ["Figuil", "Figuil", "North", 9.75574, 13.9647],
  ["Magba", "Magba", "West", 5.95, 11.21667],
  ["Akonolinga", "Akonolinga", "Centre", 3.76667, 12.25],
  ["Mbandjok", "Mbandjok", "Centre", 4.45, 11.9],
  ["Makak", "Makak", "Centre", 3.55, 11.03333],
  ["Touboro", "Touboro", "North", 7.7708, 15.3568],
  ["Nanga Eboko", "Nanga Eboko", "Centre", 4.68333, 12.36667],
  ["Eséka", "Eseka", "Centre", 3.65, 10.76667],
  ["Nkoteng", "Nkoteng", "Centre", 4.51667, 12.03333],
  ["Bali", "Bali", "North-West", 5.88737, 10.01176],
  ["Blangwa", "Blangwa", "Far North", 12.77515, 14.55328],
  ["Njombé", "Njombe", "Littoral", 4.58056, 9.66472],
  ["Kekem", "Kekem", "West", 5.15689, 10.01996],
  ["Nkambe", "Nkambe", "North-West", 6.63333, 10.66667],
  ["Bafut", "Bafut", "North-West", 6.08333, 10.1],
  ["Ambam", "Ambam", "South", 2.38333, 11.28333],
  ["Souza Gare", "Souza Gare", "Littoral", 4.2344, 9.6164],
  ["Bamusso", "Bamusso", "South-West", 4.4591, 8.9027],
  ["Guidiguis", "Guidiguis", "Far North", 10.13366, 14.70748],
  ["Maga", "Maga", "Far North", 10.8434, 14.93962],
  ["Abong Mbang", "Abong Mbang", "East", 3.98333, 13.18333],
  ["Tombel", "Tombel", "South-West", 4.7466, 9.6705],
  ["Bélabo", "Belabo", "East", 4.93333, 13.3],
  ["Okoa", "Okoa", "Centre", 3.98333, 11.6],
  ["Ekondo Titi", "Ekondo Titi", "South-West", 4.603, 9.0404],
  ["Tcholliré", "Tchollire", "North", 8.4022, 14.1698],
  ["Lolodorf", "Lolodorf", "South", 3.23333, 10.73333],
  ["Penja", "Penja", "Littoral", 4.63911, 9.67987],
  ["Mamfe", "Mamfe", "South-West", 5.75132, 9.3137],
  ["Dizangué", "Dizangue", "Littoral", 3.76667, 9.98333],
  ["Tonga", "Tonga", "West", 4.96667, 10.7],
  ["Bazou", "Bazou", "West", 5.06001, 10.46751],
  ["Mundemba", "Mundemba", "South-West", 4.9479, 8.8724],
  ["Bétaré Oya", "Betare Oya", "East", 5.6, 14.08333],
  ["Rey Bouba", "Rey Bouba", "North", 8.6724, 14.1786],
  ["Oshie", "Oshie", "North-West", 6.1273, 9.8681],
  ["Mindif", "Mindif", "Far North", 10.39812, 14.43635],
  ["Babanki", "Babanki", "North-West", 6.11667, 10.25],
  ["Mbengwi", "Mbengwi", "North-West", 6.01667, 10],
  ["Akom II", "Akom II", "South", 2.78333, 10.56667],
  ["Batibo", "Batibo", "North-West", 5.8358, 9.8553],
  ["Belo", "Belo", "North-West", 6.175, 10.346],
  ["Olamzé", "Olamze", "South", 2.21667, 11.08333],
  ["Dimako", "Dimako", "East", 4.38333, 13.56667],
  ["Njinikom", "Njinikom", "North-West", 6.23333, 10.28333],
  ["Ndikiniméki", "Ndikinimeki", "Centre", 4.76667, 10.83333],
  ["Bonabéri", "Bonaberi", "Littoral", 4.07142, 9.68177],
  ["Kontcha", "Kontcha", "Adamawa", 7.96667, 12.23333],
  ["Yabassi", "Yabassi", "Littoral", 4.45697, 9.96822],
  ["Bansoa", "Bansoa", "West", 5.44836, 10.31355],
  ["Ngou", "Ngou", "West", 5.19685, 10.38595],
  ["Makary", "Makary", "Far North", 12.57535, 14.45483],
  ["Bekondo", "Bekondo", "South-West", 4.6819, 9.3214],
  ["Bélel", "Belel", "Adamawa", 7.05, 14.43333],
  ["Bamendjou", "Bamendjou", "West", 5.38988, 10.33014],
  ["Ngambé", "Ngambe", "Littoral", 4.23343, 10.61532],
  ["Ntui", "Ntui", "Centre", 4.45, 11.63333],
  ["Mme-Bafumen", "Mme-Bafumen", "North-West", 6.33333, 10.23333],
  ["Saa", "Saa", "Centre", 4.36667, 11.45],
  ["Poli", "Poli", "North", 8.4756, 13.24097],
  ["Bankim", "Bankim", "Adamawa", 6.08303, 11.4905],
  ["Bana", "Bana", "West", 5.14655, 10.27545],
  ["Doumé", "Doume", "East", 4.23333, 13.45],
  ["Nguti", "Nguti", "South-West", 5.3299, 9.4185],
  ["Ndom", "Ndom", "Littoral", 4.4978, 9.5628],
  ["Okola", "Okola", "Centre", 4.01667, 11.38333],
  ["Yoko", "Yoko", "Centre", 5.53333, 12.31667],
  ["Jakiri", "Jakiri", "North-West", 6.1, 10.65],
  ["Ndelele", "Ndelele", "East", 4.04065, 14.92501],
];

export const CAMEROON_PLACES: CameroonPlace[] = RAW.map(([name, ascii, region, lat, lng]) => ({ name, ascii, region, lat, lng }));

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/**
 * Towns matching what the user typed, accent-insensitive: names that start with the text first,
 * then names that contain it. Empty text lists the largest towns. Largest first within each group.
 */
export function searchCameroonPlaces(query: string, limit = 8): CameroonPlace[] {
  const q = fold(query);
  if (!q) return CAMEROON_PLACES.slice(0, limit);
  const starts: CameroonPlace[] = [];
  const contains: CameroonPlace[] = [];
  for (const p of CAMEROON_PLACES) {
    const n = fold(p.ascii);
    const m = fold(p.name);
    if (n.startsWith(q) || m.startsWith(q)) starts.push(p);
    else if (n.includes(q) || m.includes(q)) contains.push(p);
  }
  return [...starts, ...contains].slice(0, limit);
}
