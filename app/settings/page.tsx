'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

export default function SettingsPage() {
  const { session, loading: authLoading }: any = useAuth()
  const router = useRouter()

  const [username, setUsername] = useState('')
  const [petName, setPetName] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (authLoading) return

    if (!session) {
      router.replace('/login')
      return
    }

    let cancelled = false

    async function loadProfile() {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, pet_name')
        .eq('id', session.user.id)
        .maybeSingle()

      if (cancelled) return

      if (error) {
        setMessage(`Couldn't load settings: ${error.message}`)
      } else if (data) {
        setUsername(data.username || '')
        setPetName(data.pet_name || '')
      } else {
        setMessage('No profile was found for this account.')
      }

      setLoadingProfile(false)
    }

    void loadProfile()

    return () => {
      cancelled = true
    }
  }, [session, authLoading, router])

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session) return

    const cleanUsername = username.trim()
    const cleanPetName = petName.trim()

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
      setMessage('Username must be 3–20 characters: letters, numbers, or underscores.')
      return
    }

    if (cleanPetName.length < 1 || cleanPetName.length > 24) {
      setMessage('Pet name must be between 1 and 24 characters.')
      return
    }

    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('profiles')
      .update({
        username: cleanUsername,
        pet_name: cleanPetName,
      })
      .eq('id', session.user.id)

    setSaving(false)

    if (error) {
      setMessage(`Couldn't save settings: ${error.message}`)
      return
    }

    setUsername(cleanUsername)
    setPetName(cleanPetName)
    setMessage('Settings saved!')
  }

  function clearLocalCalendar() {
    if (!session) return

    const confirmed = window.confirm(
      'Clear this browser’s calendar history? This will not change your Supabase total or logs.',
    )

    if (!confirmed) return

    localStorage.removeItem(`nut-activity:${session.user.id}`)
    setMessage('Local calendar history cleared in this browser.')
  }

  async function signOut() {
    setSigningOut(true)
    const { error } = await supabase.auth.signOut()

    if (error) {
      setMessage(`Couldn't sign out: ${error.message}`)
      setSigningOut(false)
      return
    }

    router.replace('/login')
  }

  if (authLoading || loadingProfile) {
    return <main style={{ padding: 24 }}>Loading settings…</main>
  }

  if (!session) return null

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: '32px 16px 56px',
        background: '#f4f4f4',
        color: '#111',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <section
        style={{
          maxWidth: 560,
          margin: '20px auto',
          padding: 24,
          background: '#fff',
          border: '1px solid #ddd',
          borderRadius: 16,
        }}
      >
        <a href="/dashboard" style={{ color: '#111', fontWeight: 700 }}>
          ← Dashboard
        </a>

        <p style={{ color: '#666', fontSize: 13, letterSpacing: 2, marginTop: 24 }}>
          YOUR ACCOUNT
        </p>
        <h1 style={{ marginTop: 0 }}>Settings</h1>
        <p style={{ color: '#666' }}>Personalize your profile and account.</p>

        <div
          style={{
            padding: 14,
            background: '#f4f4f4',
            borderRadius: 10,
            margin: '20px 0',
          }}
        >
          <span style={{ color: '#666', fontSize: 13 }}>SIGNED IN AS</span>
          <div style={{ fontWeight: 700, marginTop: 5 }}>
            {session.user.email || 'Email unavailable'}
          </div>
          <small style={{ color: '#666' }}>
            Your email is managed through your sign-in account.
          </small>
        </div>

        <form onSubmit={saveSettings}>
          <div style={{ marginBottom: 18 }}>
            <label
              htmlFor="username"
              style={{ display: 'block', marginBottom: 7, fontWeight: 700 }}
            >
              Username
            </label>
            <input
              id="username"
              value={username}
              onChange={event => setUsername(event.target.value)}
              minLength={3}
              maxLength={20}
              autoComplete="nickname"
              required
              style={{
                boxSizing: 'border-box',
                width: '100%',
                padding: 12,
                border: '1px solid #aaa',
                borderRadius: 9,
                fontSize: 16,
              }}
            />
            <small style={{ color: '#666' }}>
              Shown to other players. Use 3–20 letters, numbers, or underscores.
            </small>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label
              htmlFor="petName"
              style={{ display: 'block', marginBottom: 7, fontWeight: 700 }}
            >
              Pet name
            </label>
            <input
              id="petName"
              value={petName}
              onChange={event => setPetName(event.target.value)}
              maxLength={24}
              required
              style={{
                boxSizing: 'border-box',
                width: '100%',
                padding: 12,
                border: '1px solid #aaa',
                borderRadius: 9,
                fontSize: 16,
              }}
            />
            <small style={{ color: '#666' }}>
              Give your evolving companion a name.
            </small>
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '11px 16px',
              border: 0,
              borderRadius: 9,
              background: '#111',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
              opacity: saving ? 0.6 : 1,
            }}
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>

        <hr style={{ border: 0, borderTop: '1px solid #eee', margin: '26px 0' }} />

        <h2 style={{ fontSize: 18 }}>Local data</h2>
        <p style={{ color: '#666' }}>
          Clear the calendar saved in this browser. This does not delete Supabase
          logs or change your lifetime total.
        </p>
        <button
          type="button"
          onClick={clearLocalCalendar}
          style={{
            padding: '11px 16px',
            border: '1px solid #111',
            borderRadius: 9,
            background: '#fff',
            color: '#111',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Clear local calendar
        </button>

        <hr style={{ border: 0, borderTop: '1px solid #eee', margin: '26px 0' }} />

        <h2 style={{ fontSize: 18 }}>Sign out</h2>
        <p style={{ color: '#666' }}>Sign out of Nut on this device.</p>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          style={{
            padding: '11px 16px',
            border: '1px solid #111',
            borderRadius: 9,
            background: '#fff',
            color: '#111',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>

        {message && (
          <p role="status" style={{ marginTop: 18, fontWeight: 700 }}>
            {message}
          </p>
        )}
      </section>
    </main>
  )
}
