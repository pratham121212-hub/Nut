"use client"
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { getPetHealth, getPetStage } from '../../lib/pet'

export default function Leaderboard() {
  const [profiles, setProfiles] = useState<any[]>([])

  useEffect(() => {
    fetchLeaderboard()
    const channel = supabase
      .channel('profiles-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, fetchLeaderboard)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchLeaderboard() {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('total_count', { ascending: false })
      .limit(50)
    setProfiles(data || [])
  }

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1rem' }}>
      <h1>? Leaderboard</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd' }}>
            <th>#</th><th>User</th><th>Pet</th><th>Health</th><th>Total</th><th>Streak</th>
          </tr>
        </thead>
        <tbody>
          {profiles.map((p: any, i: number) => {
            const health = getPetHealth(p.last_logged_at)
            const stage = getPetStage(p.total_count, health)
            return (
              <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                <td>{i + 1}</td>
                <td>{p.username}</td>
                <td>{stage.emoji} {stage.label}</td>
                <td>{Math.round(health)}%</td>
                <td>{p.total_count}</td>
                <td>{p.current_streak} ?</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
