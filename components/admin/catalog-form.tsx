'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ArrowLeft, Loader2, Save } from 'lucide-react'
import { saveExperience, type SaveState } from '@/app/admin/catalogo/actions'
import { categories, destinations } from '@/lib/data'
import {
  fromLines,
  galleryToText,
  itineraryToText,
  type CatalogInput,
} from '@/lib/admin/catalog-form'
import type { ExperienceDetails } from '@/lib/experience-details'

/**
 * Ficha de una experiencia en el panel.
 *
 * Dos bloques: lo que se ve en la tarjeta y en la portada (obligatorio) y
 * la ficha larga (opcional: itinerario, qué incluye, punto de encuentro).
 * Una experiencia se puede publicar solo con el primero.
 *
 * Las listas se escriben UNA POR LÍNEA. Es lo que ya hace cualquiera en un
 * bloc de notas y permite pegar de un correo sin reescribir nada. El
 * itinerario y la galería llevan los campos separados por una barra.
 *
 * `useActionState` guarda en el servidor sin recargar: si algo está mal, el
 * aviso sale arriba y lo escrito SIGUE AHÍ. Es un formulario largo; perderlo
 * por un precio mal puesto sería intolerable.
 */

const WEEKDAYS = [
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mié' },
  { value: 4, label: 'Jue' },
  { value: 5, label: 'Vie' },
  { value: 6, label: 'Sáb' },
  { value: 0, label: 'Dom' },
]

const label = 'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted'
const control =
  'w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-medium text-brand outline-none transition focus:border-brand'

function Field({
  name,
  title,
  hint,
  children,
}: {
  name: string
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={name} className={label}>
        {title}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  )
}

function Text({
  name,
  title,
  defaultValue,
  hint,
  type = 'text',
  required,
  ...rest
}: {
  name: string
  title: string
  defaultValue?: string | number | null
  hint?: string
  type?: string
  required?: boolean
  min?: number
  max?: number
  placeholder?: string
}) {
  return (
    <Field name={name} title={title} hint={hint}>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ''}
        required={required}
        className={control}
        {...rest}
      />
    </Field>
  )
}

function Area({
  name,
  title,
  defaultValue,
  hint,
  rows = 4,
}: {
  name: string
  title: string
  defaultValue?: string
  hint?: string
  rows?: number
}) {
  return (
    <Field name={name} title={title} hint={hint}>
      <textarea id={name} name={name} defaultValue={defaultValue ?? ''} rows={rows} className={`${control} font-normal`} />
    </Field>
  )
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-card md:p-7">
      <h2 className="text-lg font-semibold tracking-tight text-brand">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5 grid gap-5">{children}</div>
    </section>
  )
}

export function CatalogForm({
  values,
  details,
  mode,
}: {
  values: CatalogInput
  details: ExperienceDetails | null
  mode: 'create' | 'edit'
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveExperience, {})
  const creating = mode === 'create'

  return (
    <form action={action} className="grid gap-6 pb-24">
      <input type="hidden" name="mode" value={mode} />
      {!creating && <input type="hidden" name="id" value={values.id} />}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/catalogo" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand">
            <ArrowLeft size={15} />
            Catálogo
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-brand">
            {creating ? 'Nueva experiencia' : values.title}
          </h1>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white transition hover:bg-accent-dark disabled:opacity-60"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Guardar
        </button>
      </header>

      {state.error && (
        <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent-deep">
          {state.error}
        </p>
      )}

      <Section
        title="Lo básico"
        description="Lo que aparece en la tarjeta del catálogo y en la cabecera de su página."
      >
        {creating && (
          <Text
            name="id"
            title="Identificador (va en la URL)"
            defaultValue={values.id}
            required
            placeholder="cascadas-tamanique"
            hint="Minúsculas y guiones. No se puede cambiar después: es la dirección pública y la clave de las reservas."
          />
        )}

        <Text
          name="title"
          title="Nombre canónico (español)"
          defaultValue={values.title}
          required
          hint="El que se guarda en la reserva y en el panel. No cambia con el idioma."
        />

        <div className="grid gap-5 md:grid-cols-2">
          <Text name="nameEs" title="Nombre visible · español" defaultValue={values.nameEs} required />
          <Text name="nameEn" title="Nombre visible · inglés" defaultValue={values.nameEn} required />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Field name="destination" title="Destino">
            <select id="destination" name="destination" defaultValue={values.destination} className={control}>
              {destinations.map((destination) => (
                <option key={destination.id} value={destination.name}>
                  {destination.name}
                </option>
              ))}
            </select>
          </Field>

          <Field name="category" title="Categoría">
            <select id="category" name="category" defaultValue={values.category} className={control}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label.ES}
                </option>
              ))}
            </select>
          </Field>

          <Field name="position" title="Orden">
            <input id="position" name="position" type="number" min={0} max={999} defaultValue={values.position} className={control} />
          </Field>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Area name="descriptionEs" title="Descripción · español" defaultValue={values.descriptionEs} rows={5} />
          <Area name="descriptionEn" title="Descripción · inglés" defaultValue={values.descriptionEn} rows={5} />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Area
            name="highlightsEs"
            title="Destacados · español"
            defaultValue={fromLines(values.highlightsEs)}
            rows={3}
            hint="Uno por línea, máximo seis."
          />
          <Area name="highlightsEn" title="Destacados · inglés" defaultValue={fromLines(values.highlightsEn)} rows={3} />
        </div>
      </Section>

      <Section title="Venta" description="Cómo se contrata y cuánto cuesta.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field name="booking" title="Cómo se reserva">
            <select id="booking" name="booking" defaultValue={values.booking} className={control}>
              <option value="quote">A cotizar (WhatsApp o correo)</option>
              <option value="online">En línea (calendario y pago con tarjeta)</option>
            </select>
          </Field>

          <Text
            name="priceUsd"
            title="Precio por persona (USD)"
            type="number"
            min={1}
            max={5000}
            defaultValue={values.priceUsd}
            hint="Vacío = «precio a consultar». Obligatorio si se reserva en línea."
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Text name="durationHours" title="Duración (horas)" type="number" min={1} max={24} defaultValue={values.durationHours} required />
          <Text name="maxPeople" title="Cupo por salida" type="number" min={1} max={60} defaultValue={values.maxPeople} required />
        </div>

        <Field name="weekdays" title="Días de salida">
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((day) => (
              <label
                key={day.value}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-bold text-brand has-[:checked]:border-brand has-[:checked]:bg-brand has-[:checked]:text-white"
              >
                <input
                  type="checkbox"
                  name="weekdays"
                  value={day.value}
                  defaultChecked={values.weekdays.includes(day.value)}
                  className="sr-only"
                />
                {day.label}
              </label>
            ))}
          </div>
        </Field>

        <div className="grid gap-3">
          <label className="flex items-center gap-3 text-sm font-semibold text-brand">
            <input type="checkbox" name="transportIncluded" defaultChecked={values.transportIncluded} className="h-4 w-4" />
            Transporte privado incluido (recogida en hotel)
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold text-brand">
            <input type="checkbox" name="hidden" defaultChecked={values.hidden} className="h-4 w-4" />
            Retirada del catálogo público
          </label>
          <Text
            name="replacedBy"
            title="Si está retirada, a qué experiencia lleva su enlace antiguo"
            defaultValue={values.replacedBy}
            placeholder="amanecer-volcan-santa-ana"
            hint="Opcional. Evita que un enlace de Google o de WhatsApp acabe en un 404."
          />
        </div>
      </Section>

      <Section title="Foto principal" description="La de la tarjeta y la cabecera. Sube el archivo a /public/img y pega su ruta.">
        <Text name="image" title="Ruta de la foto" defaultValue={values.image} required placeholder="/img/experiences/cascadas-tamanique.jpg" />
        <div className="grid gap-5 md:grid-cols-2">
          <Text name="imageAltEs" title="Descripción de la foto · español" defaultValue={values.imageAltEs} required />
          <Text name="imageAltEn" title="Descripción de la foto · inglés" defaultValue={values.imageAltEn} required />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Text name="tagEs" title="Etiqueta sobre la foto · español" defaultValue={values.tagEs} placeholder="Favorito local" />
          <Text name="tagEn" title="Etiqueta sobre la foto · inglés" defaultValue={values.tagEn} placeholder="Local favorite" />
        </div>
      </Section>

      <Section
        title="Ficha larga"
        description="Opcional, pero es lo que más preguntas ahorra por WhatsApp. Sin punto de encuentro no se guarda ninguna de estas secciones."
      >
        <div className="grid gap-5 md:grid-cols-3">
          <Text name="meetingNameEs" title="Punto de encuentro · español" defaultValue={details?.meetingPoint.name.ES} />
          <Text name="meetingNameEn" title="Punto de encuentro · inglés" defaultValue={details?.meetingPoint.name.EN} />
          <Text
            name="mapQuery"
            title="Búsqueda en Google Maps"
            defaultValue={details?.meetingPoint.mapQuery}
            hint="Lo que se escribiría en el buscador de Maps."
          />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Field name="difficulty" title="Dificultad">
            <select id="difficulty" name="difficulty" defaultValue={details?.difficulty ?? 'moderate'} className={control}>
              <option value="easy">Fácil</option>
              <option value="moderate">Moderada</option>
              <option value="challenging">Exigente</option>
            </select>
          </Field>
          <Text name="minAge" title="Edad mínima" type="number" min={0} max={99} defaultValue={details?.minAge ?? 0} hint="0 = para todas las edades." />
          <Field name="languages" title="Idiomas del guía">
            <div className="flex gap-2">
              {(['ES', 'EN'] as const).map((code) => (
                <label
                  key={code}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-bold text-brand has-[:checked]:border-brand has-[:checked]:bg-brand has-[:checked]:text-white"
                >
                  <input
                    type="checkbox"
                    name="languages"
                    value={code}
                    defaultChecked={details?.languages.includes(code) ?? code === 'ES'}
                    className="sr-only"
                  />
                  {code === 'ES' ? 'Español' : 'Inglés'}
                </label>
              ))}
            </div>
          </Field>
        </div>

        <Area
          name="itinerary"
          title="Itinerario"
          defaultValue={itineraryToText(details?.itinerary)}
          rows={6}
          hint="Una parada por línea: hora | texto en español | texto en inglés. Ejemplo: 05:45 | Amanecer en el cráter | Sunrise at the crater"
        />

        <div className="grid gap-5 md:grid-cols-2">
          <Area name="includesEs" title="Incluye · español" defaultValue={fromLines(details?.includes.ES)} hint="Uno por línea." />
          <Area name="includesEn" title="Incluye · inglés" defaultValue={fromLines(details?.includes.EN)} />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Area name="excludesEs" title="No incluye · español" defaultValue={fromLines(details?.excludes.ES)} />
          <Area name="excludesEn" title="No incluye · inglés" defaultValue={fromLines(details?.excludes.EN)} />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Area name="bringEs" title="Qué llevar · español" defaultValue={fromLines(details?.bring.ES)} />
          <Area name="bringEn" title="Qué llevar · inglés" defaultValue={fromLines(details?.bring.EN)} />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Area name="notesEs" title="Avisos · español" defaultValue={fromLines(details?.notes?.ES)} rows={3} />
          <Area name="notesEn" title="Avisos · inglés" defaultValue={fromLines(details?.notes?.EN)} rows={3} />
        </div>

        <Area
          name="gallery"
          title="Galería"
          defaultValue={galleryToText(details?.gallery)}
          rows={4}
          hint="Una foto por línea: ruta | descripción en español | descripción en inglés."
        />
      </Section>
    </form>
  )
}
