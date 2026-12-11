import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { Spinner } from '../../components/Feedback'
import FormField from '../../components/FormField'
import { CameraIcon, ChevronIcon, CloseIcon } from '../../components/Icons'
import Media from '../../components/Media'
import { CONDITION_LABEL, STYLES } from '../../lib/format'
import { compressImage } from '../../lib/image'
import { loadJson, saveJson } from '../../lib/storage'
import type { Category, Drop, GarmentCondition, GarmentStyle, Product, ProductRequest } from '../../types'

const LETTER_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única']
const NUMBER_SIZES = ['26', '28', '30', '32', '34', '36', '35', '36.5', '37', '38', '39', '40', '41', '42', '43']
const QUICK_PRICES = [15, 19, 25, 29, 35, 39, 45, 49, 59, 69, 89]
const CONDITIONS = Object.keys(CONDITION_LABEL) as GarmentCondition[]
// Lo que se recuerda entre una carga y otra (para cargar en serie sin repetir)
const STICKY_KEY = 'evora-admin-sticky'
interface Sticky { categoryId: number | null; dropId: number | null; condition: GarmentCondition }

/**
 * Carga rapida de prendas (pensada para el celular, parado en el puesto):
 * fotos -> categoria -> talla -> precio -> guardar y cargar otra.
 * Tambien sirve para editar una prenda existente (/admin/prendas/:id).
 */
export default function AdminProductForm() {
  const { id } = useParams()
  const editing = id !== undefined && id !== 'nueva'
  const navigate = useNavigate()
  const sticky = loadJson<Sticky>(STICKY_KEY, { categoryId: null, dropId: null, condition: 'NEW_WITH_TAGS' })

  const [categories, setCategories] = useState<Category[]>([])
  const [drops, setDrops] = useState<Drop[]>([])
  const [loaded, setLoaded] = useState(!editing)
  const [product, setProduct] = useState<Product | null>(null)

  const [media, setMedia] = useState<string[]>([])
  const [uploading, setUploading] = useState(0)
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState<number | null>(sticky.categoryId)
  const [size, setSize] = useState('')
  const [price, setPrice] = useState('')
  const [condition, setCondition] = useState<GarmentCondition>(sticky.condition)
  const [style, setStyle] = useState<GarmentStyle | null>(null)
  const [details, setDetails] = useState('')
  const [detailsPhoto, setDetailsPhoto] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [chest, setChest] = useState('')
  const [waist, setWaist] = useState('')
  const [length, setLength] = useState('')
  const [description, setDescription] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [dropId, setDropId] = useState<number | null>(sticky.dropId)
  const [active, setActive] = useState(true)
  const [showMore, setShowMore] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedCount, setSavedCount] = useState(0)
  const photoInput = useRef<HTMLInputElement>(null)
  const videoInput = useRef<HTMLInputElement>(null)
  const detailsInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    adminApi.categories().then(setCategories).catch(() => {})
    adminApi.drops().then(setDrops).catch(() => {})
    if (!editing) return
    adminApi.product(Number(id)).then((p) => {
      setProduct(p)
      setMedia(p.mediaUrls)
      setName(p.name)
      setCategoryId(p.categoryId)
      setSize(p.size)
      setPrice(String(Number(p.price)))
      setCondition(p.garmentCondition)
      setStyle(p.style)
      setDetails(p.details ?? '')
      setDetailsPhoto(p.detailsPhotoUrl ?? '')
      setBrand(p.brand ?? '')
      setModel(p.model ?? '')
      setChest(p.chestCm ? String(p.chestCm) : '')
      setWaist(p.waistCm ? String(p.waistCm) : '')
      setLength(p.lengthCm ? String(p.lengthCm) : '')
      setDescription(p.description ?? '')
      setVideoUrl(p.videoUrl ?? '')
      setDropId(p.dropId)
      setActive(p.active)
      setShowMore(Boolean(p.chestCm || p.waistCm || p.lengthCm || p.description || p.videoUrl || p.model))
      setLoaded(true)
    }).catch((e) => setError(getApiError(e).message))
  }, [editing, id])

  const parents = categories.filter((c) => c.parentId === null)
  const selected = categories.find((c) => c.id === categoryId)
  const isShoes = selected?.slug.includes('zapatilla') || categories.find((c) => c.id === selected?.parentId)?.slug.includes('zapatilla')

  const uploadFiles = async (files: FileList | null, kind: 'photo' | 'video' | 'detail') => {
    if (!files?.length) return
    setError('')
    setUploading((n) => n + files.length)
    for (const file of Array.from(files)) {
      try {
        const ready = kind === 'video' ? file : await compressImage(file)
        const res = await adminApi.upload(ready)
        if (kind === 'photo') setMedia((m) => [...m, res.url])
        else if (kind === 'detail') setDetailsPhoto(res.url)
        else setVideoUrl(res.url)
      } catch (e) {
        setError(getApiError(e).message)
      } finally {
        setUploading((n) => n - 1)
      }
    }
  }

  const moveFirst = (i: number) => setMedia((m) => [m[i], ...m.filter((_, j) => j !== i)])
  const removeMedia = (i: number) => setMedia((m) => m.filter((_, j) => j !== i))

  const resetForNext = () => {
    setMedia([]); setName(''); setSize(''); setPrice(''); setBrand(''); setModel('')
    setChest(''); setWaist(''); setLength(''); setDescription(''); setVideoUrl('')
    setStyle(null); setDetails(''); setDetailsPhoto('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const save = async (e: { preventDefault(): void }, next: boolean) => {
    e.preventDefault()
    const missing = !media.length ? 'Sube al menos una foto'
      : !name.trim() ? 'Escribe un nombre'
      : !categoryId ? 'Elige la categoría'
      : !size.trim() ? 'Elige la talla'
      : !(Number(price) > 0) ? 'Escribe el precio' : ''
    if (missing) { setError(missing); return }
    const toInt = (v: string) => (v.trim() ? Math.round(Number(v)) : null)
    const req: ProductRequest = {
      name: name.trim(), description: description.trim() || undefined, price: Number(price), size: size.trim(),
      garmentCondition: condition, brand: brand.trim() || undefined, model: model.trim() || undefined,
      chestCm: toInt(chest), waistCm: toInt(waist), lengthCm: toInt(length),
      mediaUrls: media, videoUrl: videoUrl.trim() || undefined, categoryId: categoryId!, dropId, active,
      style, details: details.trim() || undefined, detailsPhotoUrl: detailsPhoto || undefined,
    }
    setSaving(true)
    setError('')
    try {
      if (editing) {
        await adminApi.updateProduct(Number(id), req)
        navigate('/admin/prendas')
        return
      }
      await adminApi.createProduct(req)
      saveJson(STICKY_KEY, { categoryId, dropId, condition })
      setSavedCount((n) => n + 1)
      if (next) resetForNext()
      else navigate('/admin/prendas')
    } catch (err) {
      const apiErr = getApiError(err)
      setError(apiErr.fields ? Object.values(apiErr.fields)[0] : apiErr.message)
    } finally {
      setSaving(false)
    }
  }

  if (!loaded) return error ? <p className="text-terracota">{error}</p> : <Spinner />

  return (
    <form onSubmit={(e) => save(e, !editing)} noValidate className="mx-auto max-w-2xl space-y-5 pb-28">
      <div className="flex items-center gap-2">
        <Link to="/admin/prendas" className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-salvia" aria-label="Volver"><ChevronIcon dir="left" /></Link>
        <h1 className="font-display text-[30px] font-semibold">{editing ? 'Editar prenda' : 'Cargar prenda'}</h1>
      </div>
      {!editing && savedCount > 0 && (
        <p className="rounded-xl bg-salvia p-3 text-[15px] text-oliva">Guardaste {savedCount} {savedCount === 1 ? 'prenda' : 'prendas'} en esta sesión. Sigue con la próxima.</p>
      )}
      {product && product.status !== 'AVAILABLE' && (
        <p className="rounded-xl bg-terracota-claro p-3 text-[15px]">Esta prenda está {product.status === 'SOLD' ? 'vendida' : 'apartada'}.</p>
      )}

      {/* 1. Fotos */}
      <Block title="Fotos" note="La primera es la portada. Toca una foto para ponerla primero.">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {media.map((url, i) => (
            <div key={url} className="relative">
              <button type="button" onClick={() => moveFirst(i)} className="block w-full" aria-label="Usar como portada">
                <Media url={url} alt="" className={`aspect-[4/5] w-full rounded-lg object-cover ${i === 0 ? 'ring-2 ring-oliva ring-offset-2' : ''}`} />
              </button>
              <button type="button" onClick={() => removeMedia(i)} className="absolute right-1 top-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90" aria-label="Quitar foto">
                <CloseIcon className="h-4 w-4" />
              </button>
              {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-oliva px-1.5 text-[11px] text-algodon">Portada</span>}
            </div>
          ))}
          <button type="button" onClick={() => photoInput.current?.click()} className="flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-oliva/40 text-oliva">
            <CameraIcon className="h-8 w-8" />
            <span className="text-[13px] font-semibold">{uploading > 0 ? 'Subiendo…' : 'Agregar'}</span>
          </button>
        </div>
        <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={(e) => { uploadFiles(e.target.files, 'photo'); e.target.value = '' }} />
      </Block>

      {/* 2. Categoria */}
      <Block title="Categoría">
        {parents.map((parent) => {
          const kids = categories.filter((c) => c.parentId === parent.id)
          const options = kids.length ? kids : [parent]
          return (
            <div key={parent.id} className="mb-3">
              {kids.length > 0 && <p className="mb-1.5 text-[13px] text-tinta-suave">{parent.name}</p>}
              <div className="flex flex-wrap gap-2">
                {options.map((c) => (
                  <button key={c.id} type="button" onClick={() => { setCategoryId(c.id); if (!name) setName(c.name.replace(/s$/, '').replace(/ y .*/, '')) }}
                    className={`chip ${categoryId === c.id ? 'chip-on' : ''}`}>{c.name}</button>
                ))}
              </div>
            </div>
          )
        })}
      </Block>

      {/* 3. Nombre */}
      <Block title="Nombre">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Vestido floral de lino" />
      </Block>

      {/* 4. Talla */}
      <Block title="Talla">
        <div className="flex flex-wrap gap-2">
          {(isShoes ? NUMBER_SIZES.slice(6) : [...LETTER_SIZES, ...NUMBER_SIZES.slice(0, 6)]).map((s) => (
            <button key={s} type="button" onClick={() => setSize(s)} className={`chip min-w-12 justify-center ${size === s ? 'chip-on' : ''}`}>{s}</button>
          ))}
        </div>
        <input className="input mt-3" value={size} onChange={(e) => setSize(e.target.value)} placeholder="Otra talla (escríbela)" />
      </Block>

      {/* 5. Precio */}
      <Block title="Precio (S/)">
        <input className="input text-[20px] font-semibold" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(',', '.'))} placeholder="0" />
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_PRICES.map((p) => (
            <button key={p} type="button" onClick={() => setPrice(String(p))} className={`chip ${Number(price) === p ? 'chip-on' : ''}`}>{p}</button>
          ))}
        </div>
      </Block>

      {/* 6. Estado */}
      <Block title="Estado">
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <button key={c} type="button" onClick={() => setCondition(c)} className={`chip ${condition === c ? 'chip-on' : ''}`}>{CONDITION_LABEL[c]}</button>
          ))}
        </div>
        <input className="input mt-3" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Marca (opcional): Nike, Old Navy, H&M…" />
      </Block>

      {/* 7. Estilo */}
      <Block title="Estilo (opcional)" note="Sirve para el filtro del catálogo y las secciones del inicio. Toca otra vez para quitarlo.">
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button key={s.key} type="button" onClick={() => setStyle(style === s.key ? null : s.key)} aria-pressed={style === s.key} className={`chip ${style === s.key ? 'chip-on' : ''}`}>{s.label}</button>
          ))}
        </div>
      </Block>

      {/* 8. Detalles */}
      <Block title="Detalles (opcional)" note="Si tiene alguna imperfección (mancha, hilo suelto, botón distinto), avísala aquí. Se ve en la ficha de la prenda.">
        <textarea className="input min-h-24 py-3" maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Ej. Tiene una pequeña marca en el puño izquierdo" aria-label="Detalles de la prenda" />
        {detailsPhoto && <Media url={detailsPhoto} alt="Foto del detalle" className="mt-3 aspect-square w-32 rounded-xl object-cover" />}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => detailsInput.current?.click()} className="btn-sm border border-arena bg-white">
            <CameraIcon className="h-4 w-4" /> {detailsPhoto ? 'Cambiar foto' : 'Subir foto del detalle'}
          </button>
          {detailsPhoto && <button type="button" onClick={() => setDetailsPhoto('')} className="btn-sm text-terracota">Quitar foto</button>}
        </div>
        <input ref={detailsInput} type="file" accept="image/*" hidden onChange={(e) => { uploadFiles(e.target.files, 'detail'); e.target.value = '' }} />
      </Block>

      {/* 9. Ingreso */}
      <Block title="¿Cuándo aparece en la tienda?">
        <select className="input" value={dropId ?? ''} onChange={(e) => setDropId(e.target.value ? Number(e.target.value) : null)}>
          <option value="">Ya mismo (sin ingreso)</option>
          {drops.map((d) => (
            <option key={d.id} value={d.id}>{d.title}{d.released ? ' (ya publicado)' : ` (sale el ${new Date(d.releaseAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })})`}</option>
          ))}
        </select>
        <p className="mt-1.5 text-[13px] text-tinta-suave">Si eliges un ingreso futuro, la prenda se publica sola en esa fecha.</p>
      </Block>

      {/* Mas opciones (opcionales) */}
      <button type="button" onClick={() => setShowMore((v) => !v)} className="flex w-full items-center justify-between rounded-xl border border-arena bg-white px-4 py-3 font-semibold">
        Medidas, video y descripción (opcional)
        <ChevronIcon dir={showMore ? 'up' : 'down'} />
      </button>
      {showMore && (
        <div className="space-y-5">
          <Block title="Medidas en cm" note="Con la prenda extendida sobre una mesa. Solo las que valgan la pena.">
            <div className="grid grid-cols-3 gap-3">
              <FormField label="Pecho" htmlFor="m-chest"><input id="m-chest" className="input" inputMode="numeric" value={chest} onChange={(e) => setChest(e.target.value.replace(/\D/g, ''))} /></FormField>
              <FormField label="Cintura" htmlFor="m-waist"><input id="m-waist" className="input" inputMode="numeric" value={waist} onChange={(e) => setWaist(e.target.value.replace(/\D/g, ''))} /></FormField>
              <FormField label="Largo" htmlFor="m-length"><input id="m-length" className="input" inputMode="numeric" value={length} onChange={(e) => setLength(e.target.value.replace(/\D/g, ''))} /></FormField>
            </div>
          </Block>
          {isShoes && (
            <Block title="Modelo de zapatilla">
              <input className="input" value={model} onChange={(e) => setModel(e.target.value)} placeholder="Ej. Air Force 1" />
            </Block>
          )}
          <Block title="Video corto" note="Sube un video de hasta 15 MB o pega el enlace de TikTok.">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => videoInput.current?.click()} className="btn-sm border border-arena bg-white">Subir video</button>
              {videoUrl && <button type="button" onClick={() => setVideoUrl('')} className="btn-sm text-terracota">Quitar video</button>}
            </div>
            <input ref={videoInput} type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={(e) => { uploadFiles(e.target.files, 'video'); e.target.value = '' }} />
            <input className="input mt-3" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.tiktok.com/@…" />
          </Block>
          <Block title="Descripción">
            <textarea className="input min-h-24 py-3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tela, detalles, cómo queda…" />
          </Block>
          <label className="flex items-center gap-3 rounded-xl border border-arena bg-white p-4">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-5 w-5 accent-oliva" />
            <span>Visible en la tienda <span className="text-tinta-suave">(desmarca para ocultarla)</span></span>
          </label>
        </div>
      )}

      {/* Botones fijos abajo, al alcance del pulgar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-arena bg-white/95 px-4 py-3 backdrop-blur md:left-60">
        <div className="mx-auto max-w-2xl">
          {error && <p className="mb-2 text-[15px] text-terracota" role="alert">{error}</p>}
          <div className="flex gap-2">
            {editing ? (
              <button type="submit" disabled={saving || uploading > 0} className="btn-primary flex-1">{saving ? 'Guardando…' : 'Guardar cambios'}</button>
            ) : (
              <>
                <button type="button" onClick={(e) => save(e, false)} disabled={saving || uploading > 0} className="btn-outline">Guardar</button>
                <button type="submit" disabled={saving || uploading > 0} className="btn-primary flex-1">{saving ? 'Guardando…' : 'Guardar y cargar otra'}</button>
              </>
            )}
          </div>
        </div>
      </div>
    </form>
  )
}

function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2 className="font-semibold">{title}</h2>
      {note && <p className="mb-3 mt-0.5 text-[13px] text-tinta-suave">{note}</p>}
      <div className={note ? '' : 'mt-3'}>{children}</div>
    </section>
  )
}
