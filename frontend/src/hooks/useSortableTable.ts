import { useMemo, useState } from 'react'

export type SortDirection = 'asc' | 'desc'

export function useSortableTable<T, K extends string>(
  data: T[] | undefined,
  accessor: (item: T, key: K) => string | number | null | undefined,
  defaultKey: K,
  defaultDirection: SortDirection = 'asc',
  secondaryAccessor?: (item: T) => string | number | null | undefined
) {
  const [sortKey, setSortKey] = useState<K>(defaultKey)
  const [direction, setDirection] = useState<SortDirection>(defaultDirection)

  const sorted = useMemo(() => {
    const items = [...(data ?? [])]
    items.sort((a, b) => {
      const av = accessor(a, sortKey)
      const bv = accessor(b, sortKey)
      let primary: number
      if (av == null && bv == null) primary = 0
      else if (av == null) primary = 1
      else if (bv == null) primary = -1
      else if (typeof av === 'number' && typeof bv === 'number') {
        primary = direction === 'asc' ? av - bv : bv - av
      } else {
        const cmp = String(av).localeCompare(String(bv), 'pl')
        primary = direction === 'asc' ? cmp : -cmp
      }
      if (primary !== 0 || !secondaryAccessor) return primary

      const asv = secondaryAccessor(a)
      const bsv = secondaryAccessor(b)
      if (asv == null && bsv == null) return 0
      if (asv == null) return 1
      if (bsv == null) return -1
      if (typeof asv === 'number' && typeof bsv === 'number') return asv - bsv
      return String(asv).localeCompare(String(bsv), 'pl')
    })
    return items
  }, [data, sortKey, direction, secondaryAccessor])

  const toggleSort = (key: K) => {
    if (key === sortKey) {
      setDirection((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setDirection('asc')
    }
  }

  return { sorted, sortKey, direction, toggleSort }
}
