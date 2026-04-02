import type { PanelSpec } from '@/types'

export const panels: PanelSpec[] = [
  // Jinko
  { brand: 'Jinko', model: 'Tiger Neo 400W', wattage: 400, voc: 37.24, vmp: 31.12, isc: 13.87, imp: 12.86, efficiency: 20.7 },
  { brand: 'Jinko', model: 'Tiger Neo 450W', wattage: 450, voc: 41.58, vmp: 34.64, isc: 13.98, imp: 12.99, efficiency: 21.3 },
  { brand: 'Jinko', model: 'Tiger Neo 550W', wattage: 550, voc: 49.62, vmp: 41.48, isc: 14.03, imp: 13.26, efficiency: 21.3 },
  { brand: 'Jinko', model: 'Tiger Neo 600W', wattage: 600, voc: 53.46, vmp: 44.60, isc: 14.35, imp: 13.45, efficiency: 22.3 },
  { brand: 'Jinko', model: 'Tiger Neo 580W Bifacial', wattage: 580, voc: 51.90, vmp: 43.36, isc: 14.28, imp: 13.38, efficiency: 22.0 },

  // Canadian Solar
  { brand: 'Canadian Solar', model: 'HiKu6 450W', wattage: 450, voc: 41.30, vmp: 34.40, isc: 14.01, imp: 13.08, efficiency: 20.8 },
  { brand: 'Canadian Solar', model: 'HiKu7 545W', wattage: 545, voc: 49.90, vmp: 41.70, isc: 13.98, imp: 13.07, efficiency: 21.1 },
  { brand: 'Canadian Solar', model: 'HiKu7 600W', wattage: 600, voc: 53.50, vmp: 44.80, isc: 14.30, imp: 13.39, efficiency: 22.0 },

  // LONGi
  { brand: 'LONGi', model: 'Hi-MO 5 450W', wattage: 450, voc: 41.65, vmp: 34.60, isc: 13.90, imp: 13.01, efficiency: 20.7 },
  { brand: 'LONGi', model: 'Hi-MO 6 550W', wattage: 550, voc: 49.50, vmp: 41.30, isc: 14.10, imp: 13.32, efficiency: 21.5 },
  { brand: 'LONGi', model: 'Hi-MO 6 600W', wattage: 600, voc: 53.30, vmp: 44.50, isc: 14.40, imp: 13.48, efficiency: 22.2 },

  // Trina
  { brand: 'Trina', model: 'Vertex S 450W', wattage: 450, voc: 41.40, vmp: 34.50, isc: 13.95, imp: 13.04, efficiency: 20.9 },
  { brand: 'Trina', model: 'Vertex 550W', wattage: 550, voc: 49.55, vmp: 41.35, isc: 14.05, imp: 13.28, efficiency: 21.2 },
  { brand: 'Trina', model: 'Vertex 600W', wattage: 600, voc: 53.40, vmp: 44.70, isc: 14.32, imp: 13.42, efficiency: 22.1 },
]
