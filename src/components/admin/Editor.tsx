'use client'

import { useEffect, useState } from 'react'

import Form from '@/components/admin/Form'
import { save } from '@/lib/admin-actions'
import { blank, sections, type Values } from '@/lib/fields'
import type { Section } from '@/lib/types'

export default function Editor({ section, initial }: { section: Section; initial: Values | Values[] }) {
  const def = sections[section]
  const [saved, setSaved] = useState(initial)
  const [data, setData] = useState(initial)
  const [at, setAt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const dirty = data !== saved
  const list = Array.isArray(data) ? data : null
  const item = list ? list[at] : (data as Values)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()

    window.addEventListener('beforeunload', warn)

    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function change(next: Values | Values[]) {
    setNote(null)
    setData(next)
  }

  function move(d: number) {
    if (!list || !list[at + d]) return
    const next = [...list]

    ;[next[at], next[at + d]] = [next[at + d], next[at]]
    change(next)
    setAt(at + d)
  }

  async function onSave() {
    setBusy(true)

    try {
      const res = await save(section, data)

      if (res.ok) {
        setData(res.data)
        setSaved(res.data)
      }

      setNote(res.ok ? { ok: true, text: 'Saved. The website is updated.' } : { ok: false, text: res.error })
    } catch {
      setNote({ ok: false, text: 'Could not reach the server. Your changes are still here, so try again.' })
    }

    setBusy(false)
  }

  return (
    <>
      <div className='bar'>
        <h1>{def.label}</h1>
        <p role='status' className={note && !note.ok ? 'bad' : ''}>
          {note?.text ?? (dirty ? 'Not saved yet' : '')}
        </p>
        {dirty && (
          <button
            onClick={() => {
              change(saved)
              setAt(0)
            }}
          >
            Undo changes
          </button>
        )}
        <button className='btn' disabled={!dirty || busy} onClick={onSave}>
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
      <div className={list ? 'two' : 'one'}>
        {list && (
          <div className='items'>
            <button
              className='add'
              onClick={() => {
                change([{ ...blank(def.fields), title: '' }, ...list])
                setAt(0)
              }}
            >
              Add {def.item}
            </button>
            <ul>
              {list.map((v, i) => (
                <li key={i}>
                  <button aria-current={i === at} onClick={() => setAt(i)}>
                    <span>{String(v.title) || `New ${def.item}`}</span>
                    {!v.published && <small>Hidden</small>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {item ? (
          <div className='edit'>
            {list && (
              <div className='tools'>
                <button disabled={at === 0} onClick={() => move(-1)}>
                  Move up
                </button>
                <button disabled={at === list.length - 1} onClick={() => move(1)}>
                  Move down
                </button>
                <button
                  className='bad'
                  onClick={() => {
                    change(list.filter((_, i) => i !== at))
                    setAt(Math.max(0, at - 1))
                  }}
                >
                  Delete {def.item}
                </button>
              </div>
            )}
            <Form
              key={list ? `${at}-${String(item.id ?? '')}` : 'page'}
              fields={def.fields}
              value={item}
              onChange={v => change(list ? list.map((x, i) => (i === at ? v : x)) : v)}
            />
          </div>
        ) : (
          <p className='empty'>Nothing here yet. Add the first {def.item}.</p>
        )}
      </div>
    </>
  )
}
