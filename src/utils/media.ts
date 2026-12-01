import type { Product } from '@/types'

const PLACEHOLDER = '/img/hero/radiator-full.webp'

/**
 * Cloudinary: se pide el tamaño justo con una transformación en la URL.
 * Estáticos locales (/products/CODE.webp): existe una variante -sm para miniaturas.
 */
export function imageUrl(url: string | undefined, width: number): string {
  if (!url) return PLACEHOLDER
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', `/upload/c_limit,w_${width},f_auto,q_auto/`)
  }
  if (width <= 600 && /^\/products\/[^/]+\.webp$/.test(url) && !url.endsWith('-sm.webp')) {
    return url.replace(/\.webp$/, '-sm.webp')
  }
  return url
}

export const productImage = (product: Pick<Product, 'images'>, width = 1100) =>
  imageUrl(product.images?.[0]?.url, width)

// El back corre en Vercel, que corta los envíos de más de 4.5 MB: las fotos grandes se achican aquí antes de subir.
const MAX_BYTES = 3.5 * 1024 * 1024
const MAX_SIDE = 2400

export async function shrinkImage(file: File): Promise<File> {
  if (file.size <= MAX_BYTES) return file
  try {
    const bitmap = await createImageBitmap(file)
    const k = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * k)
    canvas.height = Math.round(bitmap.height * k)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/webp', 0.9))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' })
  } catch {
    return file // formato que el navegador no sabe abrir (p. ej. HEIC en Chrome): se manda tal cual
  }
}
