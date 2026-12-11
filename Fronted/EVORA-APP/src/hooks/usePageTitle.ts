import { useEffect } from 'react'
import { STORE } from '../config/store'

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${STORE.name}` : `${STORE.name} · Ropa americana seleccionada`
  }, [title])
}
