"use client"
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { session, loading }: any = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    router.replace(session ? '/dashboard' : '/login')
  }, [session, loading])

  return <p style={{ padding: '2rem' }}>Loading...</p>
}
