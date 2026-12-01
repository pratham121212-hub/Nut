"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import PetDisplay from '../../components/PetDisplay'

export default function Dashboard() {
  const { session, loading }: any = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [logging, setLogging] = useState(false)

  async function fetchProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      setMessage(`Couldn't load your profile: ${error.message}`)
      setProfile(null)
      return
    }

    setProfile(data)
  }

  useEffect(() => {
    if (loading) return

    if (!session) {
      router.replace('/login')
      return
    }

    let cancelled = false

    async function loadProfile() {
      setProfileLoading(true)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle()

      if (cancelled) return

      if (error) {
        setMessage(`Couldn't load your profile: ${error.message}`)
      } else {
        setProfile(data)
      }

      setProfileLoading(false)
    }

    loadProfile()

    return () => {
      cancelled = true
    }
  }, [session, loading, router])

  async function handleLog() {
    if (!session) return

    setLogging(true)
    setMessage('')

    const { error } = await supabase.rpc('log_nut', {
      uid: session.user.id,
    })

    if (error) {
      setMessage(`Couldn't log a nut: ${error.message}`)
    } else {
      await fetchProfile(session.user.id)
    }

    setLogging(false)
  }

  if (loading || profileLoading) {
    return <p style={{ padding: '2rem' }}>Loading...</p>
  }

  if (!session) {
    return <p style={{ padding: '2rem' }}>Redirecting to login...</p>
  }

  if (!profile) {
    return (
      <div style={{ padding: '2rem' }}>
        <h1>Profile not found</h1>
        <p>
          Your account is signed in, but there is no matching row in the
          <code> profiles </code> table yet.
        </p>
        {message && <p style={{ color: 'red' }}>{message}</p>}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 480, margin: '2rem auto', padding: '1rem' }}>
      <h1>Welcome, {profile.username}</h1>
      <PetDisplay profile={profile} />

      <button
        onClick={handleLog}
        disabled={logging}
        style={{
          width: '100%',
          marginTop: '1.5rem',
          padding: '1rem',
          fontSize: '1.2rem',
          borderRadius: '12px',
          background: '#4caf50',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        {logging ? 'Logging...' : 'Log One'}
      </button>

      {message && <p style={{ color: 'red' }}>{message}</p>}
    </div>
  )
}