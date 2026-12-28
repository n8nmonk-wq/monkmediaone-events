'use client'

import { useActionState } from 'react'

import { login } from '@/lib/auth-actions'

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined)

  return (
    <form action={action}>
      <label>
        Email
        <input name='email' type='email' autoComplete='username' key={state?.email} defaultValue={state?.email} required autoFocus />
      </label>
      <label>
        Password
        <input name='password' type='password' autoComplete='current-password' required />
      </label>
      {state?.error && (
        <p className='bad' role='alert'>
          {state.error}
        </p>
      )}
      <button className='btn' disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
