import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import heroDog from '../../assets/home/hero-dog.jpg'
import heroCat from '../../assets/home/hero-cat.jpg'

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="7.2" />
      <path d="m16 16 5 5" />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  )
}

export function HeroSection() {
  const [city, setCity] = useState('')
  const [type, setType] = useState('')
  const [species, setSpecies] = useState('')
  const navigate = useNavigate()

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const params = new URLSearchParams()
    if (city.trim()) params.set('city', city.trim())
    if (type) params.set('type', type)
    if (species) params.set('species', species)

    navigate({ pathname: '/posts', search: params.toString() })
  }

  return (
    <div className="paw-home-hero-frame">
      <section className="paw-home-wrap paw-home-hero" aria-labelledby="paw-home-hero-title">
        <div className="paw-home-hero-copy">
          <h1 id="paw-home-hero-title">
            Ο δρόμος για<br />
            το σπίτι, ξεκινά<br />
            <span>από εδώ.</span>
          </h1>

          <p className="paw-home-hero-description">
            Έχασες το κατοικίδιό σου ή βρήκες κάποιο;<br />
            Μοιράσου μια αγγελία. Βοήθησε μια πατούσα
            <br className="paw-home-desktop-break" /> να βρει τον άνθρωπό της.
          </p>

          <div className="paw-home-search-block">
            <h2 id="paw-home-search-title">Βρες το κατοικίδιο που ψάχνεις</h2>

            <form
              className="paw-home-search-form"
              aria-labelledby="paw-home-search-title"
              onSubmit={handleSearch}
            >
              <div className="paw-home-search-grid">
                <label className="paw-home-search-field" htmlFor="paw-home-region">
                  <span>Περιοχή</span>
                  <span className="paw-home-search-input">
                    <PinIcon />
                    <input
                      id="paw-home-region"
                      type="search"
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      placeholder="Πόλη ή περιοχή"
                      autoComplete="address-level2"
                    />
                  </span>
                </label>

                <label className="paw-home-search-field" htmlFor="paw-home-category">
                  <span>Κατηγορία</span>
                  <span className="paw-home-select-wrap">
                    <select
                      id="paw-home-category"
                      value={type}
                      onChange={(event) => setType(event.target.value)}
                    >
                      <option value="">Όλες</option>
                      <option value="LOST">Χάθηκαν</option>
                      <option value="FOUND">Βρέθηκαν</option>
                    </select>
                    <span aria-hidden="true">⌄</span>
                  </span>
                </label>

                <label className="paw-home-search-field" htmlFor="paw-home-animal">
                  <span>Είδος ζώου</span>
                  <span className="paw-home-select-wrap">
                    <select
                      id="paw-home-animal"
                      value={species}
                      onChange={(event) => setSpecies(event.target.value)}
                    >
                      <option value="">Όλα</option>
                      <option value="DOG">Σκύλος</option>
                      <option value="CAT">Γάτα</option>
                      <option value="OTHER">Άλλο</option>
                    </select>
                    <span aria-hidden="true">⌄</span>
                  </span>
                </label>

                <button className="paw-home-button paw-home-search-submit" type="submit">
                  <SearchIcon />
                  Αναζήτηση
                </button>
              </div>
            </form>

            <p className="paw-home-report-prompt">
              Έχεις πληροφορίες για κάποιο κατοικίδιο;{' '}
              <Link to="/posts/create">Δημιούργησε αγγελία</Link>
            </p>
          </div>
        </div>

        <div className="paw-home-hero-media">
          <div className="paw-home-photo-halo" />

          <figure className="paw-home-hero-photo paw-home-hero-photo-primary">
            <img
              src={heroDog}
              alt="Golden Retriever με ένα κίτρινο λουλούδι στο στόμα"
              fetchPriority="high"
            />
            <figcaption>
              <strong>Κάποιος το ψάχνει.</strong>
              <span>Εσύ μπορείς να βοηθήσεις.</span>
            </figcaption>
          </figure>

          <figure className="paw-home-hero-photo paw-home-hero-photo-secondary">
            <img
              src={heroCat}
              alt="Πορτοκαλί γάτα που κοιτάζει προς τα επάνω"
              fetchPriority="high"
            />
          </figure>

          <span className="paw-home-photo-sticker">
            <HeartIcon />
            Κάθε πατούσα μετράει.
          </span>
        </div>
      </section>
    </div>
  )
}
