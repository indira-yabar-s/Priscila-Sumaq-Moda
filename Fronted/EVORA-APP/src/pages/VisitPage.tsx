import { STORE, whatsappLink } from '../config/store'
import { ClockIcon, PinIcon, WhatsappIcon } from '../components/Icons'
import { useStore } from '../context/StoreContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatPriceShort } from '../lib/format'

/** El puesto, las zonas de delivery con precios y como funcionan los envios. */
export default function VisitPage() {
  usePageTitle('Visítanos y envíos')
  const { info } = useStore()
  return (
    <div className="mx-auto max-w-4xl px-4 pb-10 pt-8">
      <h1 className="font-display text-[40px] font-semibold">Visítanos y envíos</h1>

      <section className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="flex aspect-[3/2] w-full items-center justify-center rounded-md bg-salvia">
          <img src="/marca/logo.png" alt={STORE.name} className="h-3/4 w-auto" />
        </div>
        <div className="space-y-3">
          <h2 className="font-display text-[28px] font-semibold">{STORE.stall.name}</h2>
          <p className="flex gap-3"><PinIcon className="mt-1 h-5 w-5 shrink-0 text-terracota" />{STORE.stall.address}</p>
          <p className="flex gap-3"><ClockIcon className="mt-1 h-5 w-5 shrink-0 text-terracota" />{STORE.stall.hours}</p>
          <p className="text-tinta-suave">Aparta en la web y pruébate la prenda en el puesto. El recojo es gratis.</p>
          <a href={STORE.stall.mapsUrl} target="_blank" rel="noreferrer" className="btn-primary">Cómo llegar</a>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-[28px] font-semibold">Delivery en Lima</h2>
        <p className="mt-1 text-tinta-suave">
          El precio depende de tu zona.{info?.freeShippingFrom ? ` Gratis en compras desde ${formatPriceShort(Number(info.freeShippingFrom))}.` : ''}
        </p>
        <div className="mt-5 overflow-hidden rounded-lg border border-arena bg-white">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-salvia">
              <tr><th className="px-4 py-3 font-semibold">Zona</th><th className="px-4 py-3 font-semibold">Distritos</th><th className="px-4 py-3 text-right font-semibold">Precio</th></tr>
            </thead>
            <tbody className="divide-y divide-arena">
              {info?.zones.map((z) => (
                <tr key={z.id}>
                  <td className="px-4 py-3 font-medium">{z.name}</td>
                  <td className="px-4 py-3 text-tinta-suave">{z.districts}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPriceShort(Number(z.price))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <div className="panel">
          <h2 className="font-display text-[24px] font-semibold">Envíos a provincia</h2>
          <p className="mt-2 text-tinta-suave">Enviamos por agencia (Shalom, Olva y otras). Pagas el envío cuando recoges en la agencia de tu ciudad, con el DNI que nos diste.</p>
        </div>
        <div className="panel">
          <h2 className="font-display text-[24px] font-semibold">¿Algún problema con tu prenda?</h2>
          <p className="mt-2 text-tinta-suave">Revísala al recibirla. Si algo no está bien, escríbenos y lo vemos contigo.</p>
          <a href={whatsappLink('Hola, tengo un problema con mi prenda')} target="_blank" rel="noreferrer" className="btn-outline mt-4"><WhatsappIcon /> Escribir por WhatsApp</a>
        </div>
      </section>
    </div>
  )
}
