import { useEffect } from 'react'

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title ? `${title} · EVORA` : 'EVORA · Ropa americana, piezas únicas'
  }, [title])
}
