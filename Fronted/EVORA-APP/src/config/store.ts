// Datos de la tienda que cambian poco. Edita aqui (no hace falta tocar el resto del codigo).
export const STORE = {
  name: 'EVORA',
  tagline: 'Ropa americana elegida prenda por prenda',
  // Para el Libro de Reclamaciones: nombre o razon social y RUC del dueño del negocio
  legalName: 'Nombre del titular, RUC 10XXXXXXXXX (completar)',
  // El puesto del mercado (confianza: "puedes venir a verla")
  stall: {
    name: 'Nuestro puesto',
    market: 'Mercado de Av. Universitaria (completa el nombre)',
    address: 'Av. Universitaria, Comas, Lima (completa el número de puesto)',
    hours: 'Lunes a domingo, 9:00 a. m. a 7:00 p. m.',
    mapsUrl: 'https://maps.google.com/?q=Av.+Universitaria+Comas+Lima',
    image: '/placeholders/puesto.svg',
  },
  whatsapp: '51999999999', // solo para consultas
  tiktok: 'https://www.tiktok.com/@evora.pe',
  instagram: 'https://www.instagram.com/evora.pe',
  heroImage: '/placeholders/vestido-1.svg',
  announcements: [
    'Cada prenda es única: cuando se vende, no vuelve',
    'Aparta tu prenda 30 minutos y paga con Yape o Plin',
    'Recojo gratis en el puesto, delivery en Lima y envíos a provincia',
  ],
}

export function whatsappLink(text: string): string {
  return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`
}
