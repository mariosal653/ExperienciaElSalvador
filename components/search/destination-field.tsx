'use client'

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import { Compass, MapPin, X } from 'lucide-react'
import { usePopover } from '@/hooks/use-popover'
import { experienceName, type Locale } from '@/lib/data'
import { withLocale } from '@/lib/i18n'
import { searchCatalog } from '@/lib/search'
import { useCatalog } from '@/components/catalog/catalog-provider'

type Props = {
  value: string | null
  onChange: (value: string | null) => void
  lang: Locale
}

/** Una opción de la lista, ya aplanada para poder recorrerla con el teclado. */
type Option =
  | { kind: 'destination'; id: string; label: string; hint: string }
  | { kind: 'experience'; id: string; label: string; hint: string }

/**
 * Campo «¿A dónde?».
 *
 * Busca DOS cosas, como promete su marcador: destinos, que filtran el
 * catálogo, y experiencias, que llevan directamente a su ficha. Antes solo
 * miraba la lista de destinos, así que «surf» encontraba Surf City pero no
 * las clases de surf de El Zonte, y «playa» no encontraba nada en un sitio
 * que vende cinco tours de playa. La búsqueda entiende sinónimos en los dos
 * idiomas: ver lib/search.ts.
 */
export function DestinationField({ value, onChange, lang }: Props) {
  const { open, setOpen, close, containerRef } = usePopover<HTMLDivElement>()
  const [term, setTerm] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const listId = 'destination-options'
  const es = lang === 'ES'

  const { experiences: catalog } = useCatalog()
  const suggestions = useMemo(() => searchCatalog(term, catalog), [term, catalog])

  /** Lista plana: primero destinos, después experiencias. Es el orden del teclado. */
  const options = useMemo<Option[]>(
    () => [
      ...suggestions.destinations.map((destination) => ({
        kind: 'destination' as const,
        id: destination.id,
        label: destination.name,
        hint: destination.region[lang],
      })),
      ...suggestions.experiences.map((experience) => ({
        kind: 'experience' as const,
        id: experience.id,
        label: experienceName(experience, lang),
        hint: `${experience.destination} · ${experience.durationHours} h`,
      })),
    ],
    [suggestions, lang],
  )

  // Al abrir se limpia el filtro para que se vea la lista completa.
  useEffect(() => {
    if (open) {
      setTerm('')
      setHighlighted(0)
      inputRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    setHighlighted(0)
  }, [term])

  function choose(option: Option) {
    if (option.kind === 'destination') {
      onChange(option.label)
      setTerm('')
      close()
      return
    }
    // Una experiencia no es un filtro: es la página que se estaba buscando.
    close()
    router.push(withLocale(`/experiences/${option.id}`, lang))
  }

  function clear(event: ReactMouseEvent) {
    event.stopPropagation()
    onChange(null)
    setTerm('')
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setHighlighted((index) => Math.min(options.length - 1, index + 1))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((index) => Math.max(0, index - 1))
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const option = options[highlighted]
      if (option) choose(option)
    }
  }

  // Con el desplegable abierto el campo muestra lo que se va escribiendo,
  // así que el destino ya elegido pasa al placeholder para no perderlo de vista.
  const placeholder = open && value ? value : es ? 'Destino o experiencia' : 'Destination or experience'

  const row = (option: Option, index: number) => (
    <li key={`${option.kind}-${option.id}`} role="option" aria-selected={option.kind === 'destination' && value === option.label}>
      <button
        type="button"
        onMouseEnter={() => setHighlighted(index)}
        onClick={() => choose(option)}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
          index === highlighted ? 'bg-surface-mint' : 'hover:bg-surface-soft'
        }`}
      >
        {option.kind === 'destination' ? (
          <MapPin className="shrink-0 text-accent" size={16} aria-hidden="true" />
        ) : (
          <Compass className="shrink-0 text-brand" size={16} aria-hidden="true" />
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-brand">{option.label}</span>
          <span className="block truncate text-xs text-muted">{option.hint}</span>
        </span>
      </button>
    </li>
  )

  const destinationCount = suggestions.destinations.length

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-3 rounded-xl px-4 py-3.5" onClick={() => setOpen(true)}>
        <MapPin className="shrink-0 text-accent" size={20} aria-hidden="true" />
        <span className="flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
            {es ? '¿A dónde?' : 'Where to?'}
          </span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-label={es ? 'Buscar destino o experiencia' : 'Search destination or experience'}
            value={open ? term : (value ?? '')}
            onChange={(event) => {
              setTerm(event.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent text-sm font-semibold text-brand outline-none placeholder:text-muted"
          />
        </span>

        {value && !open && (
          <button
            type="button"
            onClick={clear}
            aria-label={es ? 'Quitar destino' : 'Clear destination'}
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-faint transition hover:bg-surface-mint hover:text-brand"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* El z-30 de este panel es LOCAL: solo compite con sus hermanos.
          Quien decide que tape a la tira de categorias es la capa 30 del
          contenido del heroe. Escala completa en app/globals.css. */}
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+.5rem)] z-30 max-h-80 overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-2xl md:min-w-[21rem]">
          <ul id={listId} role="listbox">
            {destinationCount > 0 && (
              <li aria-hidden="true" className="px-3 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-wider text-muted">
                {es ? 'Destinos en El Salvador' : 'Destinations in El Salvador'}
              </li>
            )}
            {options.slice(0, destinationCount).map((option, index) => row(option, index))}

            {suggestions.experiences.length > 0 && (
              <li aria-hidden="true" className="px-3 pb-1.5 pt-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                {es ? 'Experiencias' : 'Experiences'}
              </li>
            )}
            {options.slice(destinationCount).map((option, index) => row(option, destinationCount + index))}
          </ul>

          {options.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted">
              {es
                ? 'Nada con ese nombre. Prueba «volcán», «playa», «surf» o «cascadas».'
                : 'Nothing with that name. Try “volcano”, “beach”, “surf” or “waterfalls”.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
