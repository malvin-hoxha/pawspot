import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

export function PostsFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const cityFromUrl = searchParams.get('city') ?? ''
  const searchFromUrl = searchParams.get('search') ?? ''
  const [cityInput, setCityInput] = useState(cityFromUrl)
  const [searchInput, setSearchInput] = useState(searchFromUrl)

  useEffect(() => setSearchInput(searchFromUrl), [searchFromUrl])
  useEffect(() => setCityInput(cityFromUrl), [cityFromUrl])

  function updateFilter(key: string, value: string) {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous)
      if (value) next.set(key, value)
      else next.delete(key)
      next.delete('page')
      return next
    })
  }

  return (
    <form
      className="paw-listings-filters"
      aria-label="Φίλτρα αγγελιών"
      onSubmit={event => {
        event.preventDefault()
        setSearchParams(previous => {
          const next = new URLSearchParams(previous)
          const city = cityInput.trim()
          const search = searchInput.trim()

          if (city) next.set('city', city)
          else next.delete('city')
          if (search) next.set('search', search)
          else next.delete('search')
          next.delete('page')
          return next
        })
      }}
    >
      <label className="paw-page-field">
        <span>Αναζήτηση</span>
        <input
          type="search"
          value={searchInput}
          onChange={event => setSearchInput(event.target.value)}
          placeholder="Τίτλος ή περιγραφή"
        />
      </label>

      <label className="paw-page-field">
        <span>Κατηγορία</span>
        <select
          value={searchParams.get('type') ?? ''}
          onChange={event => updateFilter('type', event.target.value)}
        >
          <option value="">Όλες</option>
          <option value="LOST">Χάθηκαν</option>
          <option value="FOUND">Βρέθηκαν</option>
        </select>
      </label>

      <label className="paw-page-field">
        <span>Είδος ζώου</span>
        <select
          value={searchParams.get('species') ?? ''}
          onChange={event => updateFilter('species', event.target.value)}
        >
          <option value="">Όλα</option>
          <option value="DOG">Σκύλος</option>
          <option value="CAT">Γάτα</option>
          <option value="OTHER">Άλλο</option>
        </select>
      </label>

      <label className="paw-page-field">
        <span>Πόλη</span>
        <input
          type="text"
          value={cityInput}
          onChange={event => setCityInput(event.target.value)}
          placeholder="π.χ. Θεσσαλονίκη"
        />
      </label>

      <button className="paw-page-button paw-listings-filter-submit" type="submit">
        Εφαρμογή φίλτρων
      </button>
    </form>
  )
}
