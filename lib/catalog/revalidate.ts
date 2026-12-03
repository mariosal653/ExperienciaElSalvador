import { revalidateTag } from 'next/cache'
import { CATALOG_TAG } from './source'

/**
 * Vuelve a generar todo lo que depende del catálogo.
 *
 * Se llama desde las acciones del panel después de cada escritura. Es la
 * pieza que convierte «editar un tour» en algo que se ve en el sitio en
 * segundos, sin desplegar.
 */
export function revalidateCatalog() {
  // Dos argumentos: la forma de un solo argumento está obsoleta en Next 16.
  // «max» = no se sirve contenido viejo más de lo imprescindible, que es lo
  // que se quiere al cambiar un precio.
  revalidateTag(CATALOG_TAG, 'max')
}
