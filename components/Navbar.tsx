'use client'

import Link from 'next/link'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { session }: any = useAuth()

  if (!session) return null

  const linkStyle = {
    color: '#000',
    fontWeight: 700,
    textDecoration: 'none',
  }

  return (
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '1rem',
        borderBottom: '1px solid #ddd',
        background: '#fff',
      }}
    >
      <Link href="/dashboard" style={linkStyle}>Dashboard</Link>
      <Link href="/leaderboard" style={linkStyle}>Leaderboard</Link>
      <Link href="/settings" style={linkStyle}>Settings</Link>

      <button
        onClick={() => supabase.auth.signOut()}
        style={{
          marginLeft: 'auto',
          color: '#000',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Sign Out
      </button>
    </nav>
  )
}