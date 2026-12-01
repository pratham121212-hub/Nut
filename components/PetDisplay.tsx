import { getPetHealth, getPetStage } from '../lib/pet'

export default function PetDisplay({ profile }: any) {
  const health = getPetHealth(profile.last_logged_at)
  const stage = getPetStage(Number(profile.total_count ?? 0), health)

  return (
    <div
      style={{
        textAlign: 'center',
        padding: '2rem',
        border: '2px solid #eee',
        borderRadius: '16px',
      }}
    >
      <img
        src={stage.image}
        alt={`Image #${stage.number}: ${stage.label}`}
        width={240}
        height={240}
        style={{
          display: 'block',
          width: 240,
          height: 240,
          maxWidth: '100%',
          objectFit: 'contain',
          margin: '0 auto',
        }}
      />

      <h2>{profile.pet_name || 'Your Swimmer'} — {stage.label}</h2>
      <p>Evolution stage {stage.number} of {stage.totalStages}</p>

      <div
        style={{
          background: '#eee',
          borderRadius: '8px',
          overflow: 'hidden',
          height: '16px',
          margin: '1rem 0',
        }}
      >
        <div
          style={{
            width: `${health}%`,
            height: '100%',
            background:
              health > 50 ? '#4caf50' : health > 20 ? '#ffb300' : '#e53935',
            transition: 'width 0.3s',
          }}
        />
      </div>

      <p>Health: {Math.round(health)}%</p>
      <p>Total logged: {profile.total_count}</p>
      <p>
        Current streak: {profile.current_streak} (best: {profile.longest_streak})
      </p>
    </div>
  )
}