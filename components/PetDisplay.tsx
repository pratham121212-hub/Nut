"use client"
// @ts-nocheck
import { getPetHealth, getPetStage } from '../lib/pet'

export default function PetDisplay({ profile }: any) {
  const health = getPetHealth(profile.last_logged_at)
  const stage = getPetStage(profile.total_count, health)

  return (
    <div style={{ textAlign: 'center', padding: '2rem', border: '2px solid #eee', borderRadius: '16px' }}>
      <div style={{ fontSize: '5rem' }}>{stage.emoji}</div>
      <h2>{profile.pet_name} — {stage.label}</h2>
      <div style={{ background: '#eee', borderRadius: '8px', overflow: 'hidden', height: '16px', margin: '1rem 0' }}>
        <div style={{
          width: `${health}%`,
          height: '100%',
          background: health > 50 ? '#4caf50' : health > 20 ? '#ffb300' : '#e53935',
          transition: 'width 0.3s'
        }} />
      </div>
      <p>Health: {Math.round(health)}%</p>
      <p>Total logged: {profile.total_count}</p>
      <p>Current streak: {profile.current_streak} 🔥 (best: {profile.longest_streak})</p>
    </div>
  )
}
