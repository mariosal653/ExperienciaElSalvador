import type { Locale } from './data'
import { VEHICLE_SEATS } from './services'

/**
 * Traslados privados desde el Aeropuerto Internacional de El Salvador.
 *
 * Decisiones del cliente (diciembre de 2026):
 *   - Los destinos más comunes, con «Precio a consultar» hasta que haya
 *     tarifas: no se publica ninguna cifra inventada.
 *   - El precio es POR VEHÍCULO (traslado privado de 1 a 7 personas).
 *   - Condiciones: cancelación gratis hasta 24 h antes, espera sin costo si
 *     el vuelo se retrasa y servicio 24/7.
 *
 * `priceUsd` queda preparado: cuando el cliente pase un precio, basta con
 * escribirlo aquí y la tarjeta muestra «Desde $X por vehículo».
 *
 * Los tiempos de viaje son APROXIMADOS, sin tráfico; el texto lo dice.
 */

type Text = Record<Locale, string>

export type TransferRoute = {
  id: string
  /** Nombre del destino tal como lo busca un viajero. */
  destination: Text
  /** Zona o departamento, en pequeño bajo el nombre. */
  area: Text
  /** Tiempo aproximado de viaje desde el aeropuerto. */
  driveTime: Text
  /** Precio por vehículo en USD; null = «a consultar». */
  priceUsd: number | null
}

export const AIRPORT_NAME: Text = {
  ES: 'Aeropuerto Internacional de El Salvador',
  EN: 'El Salvador International Airport',
}

export const TRANSFER_MAX_PEOPLE = VEHICLE_SEATS

/** Horas antes del traslado hasta las que se cancela gratis. */
export const TRANSFER_FREE_CANCELLATION_HOURS = 24

export const transferRoutes: TransferRoute[] = [
  {
    id: 'el-tunco',
    destination: { ES: 'El Tunco y El Sunzal', EN: 'El Tunco & El Sunzal' },
    area: { ES: 'Surf City, La Libertad', EN: 'Surf City, La Libertad' },
    driveTime: { ES: 'unos 40 min', EN: 'about 40 min' },
    priceUsd: null,
  },
  {
    id: 'el-zonte',
    destination: { ES: 'El Zonte y Palmarcito', EN: 'El Zonte & Palmarcito' },
    area: { ES: 'Surf City, La Libertad', EN: 'Surf City, La Libertad' },
    driveTime: { ES: 'unos 50 min', EN: 'about 50 min' },
    priceUsd: null,
  },
  {
    id: 'san-salvador',
    destination: { ES: 'San Salvador', EN: 'San Salvador' },
    area: { ES: 'Hoteles de la capital', EN: 'Hotels in the capital' },
    driveTime: { ES: 'unos 50 min', EN: 'about 50 min' },
    priceUsd: null,
  },
  {
    id: 'lago-de-coatepeque',
    destination: { ES: 'Lago de Coatepeque', EN: 'Lake Coatepeque' },
    area: { ES: 'Santa Ana', EN: 'Santa Ana' },
    driveTime: { ES: 'unas 2 h', EN: 'about 2 h' },
    priceUsd: null,
  },
  {
    id: 'ruta-de-las-flores',
    destination: { ES: 'Ataco y Juayúa', EN: 'Ataco & Juayúa' },
    area: { ES: 'Ruta de las Flores', EN: 'Ruta de las Flores' },
    driveTime: { ES: 'unas 2 h 15 min', EN: 'about 2 h 15 min' },
    priceUsd: null,
  },
  {
    id: 'playa-las-flores',
    destination: { ES: 'Playa Las Flores', EN: 'Las Flores Beach' },
    area: { ES: 'Oriente, San Miguel', EN: 'Eastern El Salvador, San Miguel' },
    driveTime: { ES: 'unas 2 h 30 min', EN: 'about 2 h 30 min' },
    priceUsd: null,
  },
]

/** Texto que viaja en el mensaje de WhatsApp o en el correo al cotizar un trayecto. */
export function transferQuoteDetails(route: TransferRoute | null, lang: Locale): string {
  const es = lang === 'ES'
  const leg = route
    ? `${AIRPORT_NAME[lang]} → ${route.destination[lang]}`
    : es ? `${AIRPORT_NAME.ES} → (mi destino)` : `${AIRPORT_NAME.EN} → (my destination)`
  return [
    `${es ? 'Trayecto' : 'Route'}: ${leg}`,
    es ? 'Llegada o salida:' : 'Arrival or departure:',
    es ? 'Fecha y número de vuelo:' : 'Date and flight number:',
    es ? 'Número de pasajeros:' : 'Number of passengers:',
  ].join('\n')
}
