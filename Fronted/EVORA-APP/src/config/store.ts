// Datos de la tienda que cambian poco. Edita aqui (no hace falta tocar el resto del codigo).
export const STORE = {
  name: 'Priscila Sumaq Moda',
  tagline: 'Ropa americana seleccionada para ti',
  // Para el Libro de Reclamaciones: razon social / titular y RUC (completar cuando los tengas)
  legalName: 'Priscila Sumaq Moda',
  // El puesto del mercado (confianza: "puedes venir a verla")
  stall: {
    name: 'Nuestro puesto',
    address: 'Av. Universitaria, Comas, Lima',
    hours: 'Lunes a domingo, 9:00 a. m. a 7:00 p. m.',
    mapsUrl: 'https://maps.google.com/?q=Av.+Universitaria+Comas+Lima',
  },
  whatsapp: '51999999999', // solo para consultas (cambia por el numero real)
  // Redes: deja '' si aun no existe la cuenta (el enlace se oculta solo)
  tiktok: '',
  instagram: '',
  // Foto de la portada (una de las prendas reales)
  heroImage: '/prendas/01-vestido-verde-floral/01.jpg',
  announcements: [
    'De cada modelo llega una sola pieza',
    'Aparta tu prenda 30 minutos y paga con Yape o Plin',
    'Recojo gratis en el puesto, delivery en Lima y envíos a provincia',
  ],
}

export function whatsappLink(text: string): string {
  return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`
}
