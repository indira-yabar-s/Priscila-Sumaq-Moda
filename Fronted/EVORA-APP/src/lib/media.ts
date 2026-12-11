import { API_URL } from '../api/client'

/**
 * Las fotos subidas desde el panel vienen como "/api/media/15" (viven en el backend).
 * Las del catalogo vienen como "/prendas/..." (viven en el frontend, en public/prendas).
 * Esta funcion arma la URL correcta para cada caso.
 */
export function mediaSrc(url: string | null | undefined): string {
  if (!url) return '/marca/logo.png'
  if (url.startsWith('/api/')) {
    const origin = API_URL.replace(/\/api\/?$/, '') // http://localhost:8080
    return origin + url
  }
  return url
}

/** ¿Es un archivo de video? (subido o enlace directo) */
export function isVideoUrl(url: string | null | undefined): boolean {
  return !!url && /\.(mp4|webm|mov)(\?.*)?$/i.test(url)
}

export function isTikTok(url: string | null | undefined): boolean {
  return !!url && /tiktok\.com/i.test(url)
}
