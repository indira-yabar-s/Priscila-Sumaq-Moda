import { useEffect, useState, type FormEvent } from 'react'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { ErrorBox, Spinner } from '../../components/Feedback'
import FormField from '../../components/FormField'
import type { Category } from '../../types'

const slugify = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export default function AdminCategories() {
  const [list, setList] = useState<Category[] | null>(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Category | 'new' | null>(null)
  const load = () => adminApi.categories().then(setList).catch((e) => setError(getApiError(e).message))
  useEffect(() => { load() }, [])

  const parents = list?.filter((c) => c.parentId === null) ?? []

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[34px] font-semibold">Categorías</h1>
        <button onClick={() => setEditing('new')} className="btn-primary">Nueva categoría</button>
      </div>
      {editing && list && <CategoryForm cat={editing === 'new' ? null : editing} parents={parents} onDone={() => { setEditing(null); load() }} />}
      {error && <ErrorBox message={error} />}
      {!list && !error && <Spinner />}
      <div className="mt-6 space-y-4">
        {parents.map((p) => (
          <div key={p.id} className="panel">
            <Row c={p} onEdit={setEditing} strong />
            <ul className="mt-2 space-y-1 border-l-2 border-arena pl-4">
              {list!.filter((c) => c.parentId === p.id).map((c) => <li key={c.id}><Row c={c} onEdit={setEditing} /></li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function Row({ c, onEdit, strong = false }: { c: Category; onEdit: (c: Category) => void; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className={strong ? 'font-semibold' : ''}>{c.name} <span className="text-[13px] text-tinta-suave">({c.productCount}){!c.active ? ', oculta' : ''}</span></span>
      <button onClick={() => onEdit(c)} className="btn-sm bg-salvia">Editar</button>
    </div>
  )
}

function CategoryForm({ cat, parents, onDone }: { cat: Category | null; parents: Category[]; onDone: () => void }) {
  const [name, setName] = useState(cat?.name ?? '')
  const [slug, setSlug] = useState(cat?.slug ?? '')
  const [parentId, setParentId] = useState<number | ''>(cat?.parentId ?? '')
  const [sortOrder, setSortOrder] = useState(String(cat?.sortOrder ?? 0))
  const [active, setActive] = useState(cat?.active ?? true)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const data = { name: name.trim(), slug: slug || slugify(name), parentId: parentId || null, sortOrder: Number(sortOrder) || 0, active, imageUrl: cat?.imageUrl, description: cat?.description }
    try {
      if (cat) await adminApi.updateCategory(cat.id, data)
      else await adminApi.createCategory(data)
      onDone()
    } catch (err) {
      const apiErr = getApiError(err)
      setError(apiErr.fields ? Object.values(apiErr.fields)[0] : apiErr.message)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="panel mt-6 grid gap-4 sm:grid-cols-2">
      <FormField label="Nombre" htmlFor="c-name"><input id="c-name" className="input" value={name} onChange={(e) => { setName(e.target.value); if (!cat) setSlug(slugify(e.target.value)) }} /></FormField>
      <FormField label="Para la dirección web" htmlFor="c-slug" hint={`priscilasumaqmoda.pe/catalogo/${slug || '...'}`}><input id="c-slug" className="input" value={slug} onChange={(e) => setSlug(slugify(e.target.value))} /></FormField>
      <FormField label="Dentro de" htmlFor="c-parent">
        <select id="c-parent" className="input" value={parentId} onChange={(e) => setParentId(e.target.value ? Number(e.target.value) : '')}>
          <option value="">Es principal (Mujer, Hombre…)</option>
          {parents.filter((p) => p.id !== cat?.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </FormField>
      <FormField label="Orden" htmlFor="c-order"><input id="c-order" className="input" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} /></FormField>
      <label className="flex items-center gap-2"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-5 w-5 accent-oliva" /> Visible</label>
      {error && <p className="text-terracota sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-primary">Guardar</button>
        <button type="button" onClick={onDone} className="btn-outline">Cancelar</button>
      </div>
    </form>
  )
}
