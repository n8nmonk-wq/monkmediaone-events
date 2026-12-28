'use client'

import { useId, useState } from 'react'

import { upload } from '@/lib/admin-actions'
import { blank, type Field, type Values } from '@/lib/fields'

export default function Form({ fields, value, onChange }: { fields: Field[]; value: Values; onChange: (v: Values) => void }) {
  return (
    <div className='form'>
      {fields.map(f => (
        <Input key={f.key} field={f} value={value[f.key]} onChange={v => onChange({ ...value, [f.key]: v })} />
      ))}
    </div>
  )
}

type InputProps = { field: Field; value: Values[string] | undefined; onChange: (v: Values[string]) => void }

function Input({ field: f, value, onChange }: InputProps) {
  const id = useId()
  const hint = f.hint && <small id={`${id}-h`}>{f.hint}</small>
  const described = f.hint ? `${id}-h` : undefined

  if (f.type === 'list') return <List field={f} value={(value as Values[]) ?? []} onChange={onChange} />

  if (f.type === 'toggle')
    return (
      <div className='toggle'>
        <input id={id} type='checkbox' role='switch' checked={value === true} aria-describedby={described} onChange={e => onChange(e.target.checked)} />
        <label htmlFor={id}>{f.label}</label>
        {hint}
      </div>
    )

  const text = String(value ?? '')

  return (
    <div className='field'>
      <label htmlFor={id}>{f.label}</label>
      {f.type === 'choice' ? (
        <select id={id} value={text} onChange={e => onChange(e.target.value)}>
          {f.options.map(o => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === 'area' ? (
        <textarea id={id} rows={3} value={text} aria-describedby={described} onChange={e => onChange(e.target.value)} />
      ) : f.type === 'image' ? (
        <Picture id={id} value={text} onChange={onChange} />
      ) : (
        <input id={id} value={text} required={f.required} aria-describedby={described} onChange={e => onChange(e.target.value)} />
      )}
      {f.type === 'clip' && text && <video key={text} src={text} muted controls playsInline preload='metadata' />}
      {hint}
    </div>
  )
}

/** Shrinks the picture in the browser first, so uploads are quick and storage stays small. */
async function shrink(file: File) {
  const pic = await createImageBitmap(file)
  const k = Math.min(1, 1800 / Math.max(pic.width, pic.height))
  const c = document.createElement('canvas')

  c.width = Math.round(pic.width * k)
  c.height = Math.round(pic.height * k)
  c.getContext('2d')!.drawImage(pic, 0, 0, c.width, c.height)
  const make = (type: string) => new Promise<Blob | null>(done => c.toBlob(done, type, 0.84))
  const webp = await make('image/webp')

  // Browsers that cannot write WebP hand back a PNG; use JPG there instead.
  return webp?.type === 'image/webp' ? webp : make('image/jpeg')
}

function Picture({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [state, setState] = useState('')

  async function pick(file?: File) {
    if (!file) return
    setState('Uploading…')

    try {
      const small = await shrink(file)

      if (!small) throw new Error()
      const form = new FormData()

      form.set('file', small)
      const res = await upload(form)

      if (res.ok) onChange(res.data)
      setState(res.ok ? '' : res.error)
    } catch {
      setState('That picture could not be read. Try a JPG or PNG.')
    }
  }

  return (
    <div className='picture'>
      {value && <img src={value} alt='' />}
      <div>
        <input id={id} type='file' accept='image/*' onChange={e => pick(e.target.files?.[0])} />
        {value && <button onClick={() => onChange('')}>Remove photo</button>}
        {state && <small role='status'>{state}</small>}
      </div>
    </div>
  )
}

function List({ field: f, value, onChange }: { field: Extract<Field, { type: 'list' }>; value: Values[]; onChange: (v: Values[]) => void }) {
  const [open, setOpen] = useState(-1)
  const swap = (i: number, d: number) => {
    const next = [...value]

    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
    setOpen(i + d)
  }

  return (
    <fieldset>
      <legend>{f.label}</legend>
      {f.hint && <small>{f.hint}</small>}
      <ul>
        {value.map((v, i) => (
          <li key={i}>
            <button className='line' aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              {thumb(v) && <img src={thumb(v)} alt='' />}
              <span>{name(f, v) || `New ${f.item}`}</span>
              {v.published === false && <small>Hidden</small>}
            </button>
            {open === i && (
              <div className='inner'>
                <Form fields={f.fields} value={v} onChange={n => onChange(value.map((x, j) => (j === i ? n : x)))} />
                <div className='tools'>
                  <button disabled={i === 0} onClick={() => swap(i, -1)}>
                    Move up
                  </button>
                  <button disabled={i === value.length - 1} onClick={() => swap(i, 1)}>
                    Move down
                  </button>
                  <button
                    className='bad'
                    onClick={() => {
                      onChange(value.filter((_, j) => j !== i))
                      setOpen(-1)
                    }}
                  >
                    Delete {f.item}
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      <button
        className='add'
        onClick={() => {
          onChange([...value, { ...blank(f.fields), ...(f.fields.some(x => x.key === 'published') ? { published: true } : {}) }])
          setOpen(value.length)
        }}
      >
        Add {f.item}
      </button>
    </fieldset>
  )
}

const thumb = (v: Values) => String(v.src || v.image || '')
const name = (f: Extract<Field, { type: 'list' }>, v: Values) => (f.item === 'number' ? `${v.value} ${v.label}`.trim() : String(v[f.title] ?? ''))
