"use client"
import Link from 'next/link'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { session }: any = useAuth()
  if (!session) return null

  return (
    <nav style={{ display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid #ddd' }}>
      <Link href="/dashboard">Dashboard</Link>
      <Link href="/leaderboard">Leaderboard</Link>
      <button onClick={() => supabase.auth.signOut()} style={{ marginLeft: 'auto' }}>
        Sign Out
      </button>
    </nav>
  )
}
