'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { getPetHealth, getPetStage } from '../../lib/pet'

type Player = {
  id: string
  username: string | null
  total_count: number | null
  current_streak: number | null
  last_logged_at: string | null
}

type SortMode = 'total_count' | 'current_streak'

const pageStyle: CSSProperties = {
  minHeight: '100vh',
  padding: '32px 16px 56px',
  background: '#090909',
  color: '#f5f5f5',
  fontFamily: 'Arial, sans-serif',
}

const cardStyle: CSSProperties = {
  background: '#141414',
  border: '1px solid #303030',
  borderRadius: 18,
  padding: 20,
}

const mutedStyle: CSSProperties = {
  color: '#aaa',
  fontSize: 13,
}

export default function Leaderboard() {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('total_count')

  const fetchPlayers = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, total_count, current_streak, last_logged_at')
      .order('total_count', { ascending: false })
      .limit(100)

    if (error) {
      setError(error.message)
      setPlayers([])
    } else {
      setPlayers((data || []) as Player[])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    void fetchPlayers()
  }, [fetchPlayers])

  const totalRanking = useMemo(
    () =>
      [...players].sort(
        (a, b) => Number(b.total_count || 0) - Number(a.total_count || 0),
      ),
    [players],
  )

  const visiblePlayers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return [...players]
      .filter(player =>
        (player.username || 'Anonymous').toLowerCase().includes(query),
      )
      .sort(
        (a, b) => Number(b[sortMode] || 0) - Number(a[sortMode] || 0),
      )
  }, [players, search, sortMode])

  const podium = [totalRanking[1], totalRanking[0], totalRanking[2]].filter(
  (player): player is Player => Boolean(player),
)
  const streakLeader = [...players].sort(
    (a, b) =>
      Number(b.current_streak || 0) - Number(a.current_streak || 0),
  )[0]

  const communityTotal = players.reduce(
    (sum, player) => sum + Number(player.total_count || 0),
    0,
  )

  const buttonStyle = (active: boolean): CSSProperties => ({
    border: '1px solid #555',
    borderRadius: 10,
    padding: '10px 14px',
    background: active ? '#f5f5f5' : '#141414',
    color: active ? '#111' : '#f5f5f5',
    cursor: 'pointer',
    fontWeight: 700,
  })

  return (
    <main style={pageStyle}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <p
              style={{
                ...mutedStyle,
                margin: '0 0 8px',
                letterSpacing: 3,
                textTransform: 'uppercase',
              }}
            >
              Nut community · season rankings
            </p>
            <h1 style={{ margin: 0, fontSize: 40 }}>The Arena</h1>
            <p style={mutedStyle}>
              Climb the ranks. Evolve your swimmer. Claim the crown.
            </p>
          </div>

          <a
            href="/dashboard"
            style={{
              color: '#f5f5f5',
              border: '1px solid #555',
              borderRadius: 10,
              padding: '10px 14px',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            ← Dashboard
          </a>
        </header>

        <section style={{ ...cardStyle, marginBottom: 16 }}>
          <p
            style={{
              ...mutedStyle,
              marginTop: 0,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            Hall of fame · all-time totals
          </p>

          {podium.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12,
                alignItems: 'end',
              }}
            >
              {podium.map(player => {
                const rank =
                  totalRanking.findIndex(item => item.id === player.id) + 1
                const stage = getPetStage(
                  Number(player.total_count || 0),
                  getPetHealth(player.last_logged_at),
                )
                const champion = rank === 1

                return (
                  <article
                    key={player.id}
                    style={{
                      padding: 18,
                      textAlign: 'center',
                      border: champion ? '1px solid #f5f5f5' : '1px solid #333',
                      borderRadius: 16,
                      background: champion ? '#f5f5f5' : '#1b1b1b',
                      color: champion ? '#111' : '#f5f5f5',
                    }}
                  >
                    <div style={{ fontSize: 25 }}>
                      {champion ? '♛' : `#${rank}`}
                    </div>

                    <img
                      src={stage.image}
                      alt={`Image #${stage.number}: ${stage.label}`}
                      width={110}
                      height={110}
                      style={{
                        display: 'block',
                        objectFit: 'contain',
                        margin: '8px auto',
                      }}
                    />

                    <strong style={{ fontSize: 19 }}>
                      {player.username || 'Anonymous'}
                    </strong>

                    <p style={{ margin: '8px 0 4px' }}>
                      {Number(player.total_count || 0).toLocaleString()} total
                    </p>

                    <small style={{ opacity: 0.7 }}>{stage.label}</small>
                  </article>
                )
              })}
            </div>
          ) : (
            <p style={mutedStyle}>The podium is waiting for its first players.</p>
          )}
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <article style={cardStyle}>
            <p style={{ ...mutedStyle, marginTop: 0 }}>PLAYERS IN THE ARENA</p>
            <strong style={{ fontSize: 28 }}>{players.length}</strong>
            <p style={{ ...mutedStyle, marginBottom: 0 }}>Up to 100 profiles</p>
          </article>

          <article style={cardStyle}>
            <p style={{ ...mutedStyle, marginTop: 0 }}>COMMUNITY TOTAL</p>
            <strong style={{ fontSize: 28 }}>
              {communityTotal.toLocaleString()}
            </strong>
            <p style={{ ...mutedStyle, marginBottom: 0 }}>Across players shown</p>
          </article>

          <article style={cardStyle}>
            <p style={{ ...mutedStyle, marginTop: 0 }}>ALL-TIME CHAMPION</p>
            <strong style={{ fontSize: 20 }}>
              {totalRanking[0]?.username || '—'}
            </strong>
            <p style={{ ...mutedStyle, marginBottom: 0 }}>
              {Number(totalRanking[0]?.total_count || 0).toLocaleString()} total
            </p>
          </article>

          <article style={cardStyle}>
            <p style={{ ...mutedStyle, marginTop: 0 }}>STREAK CHAMPION</p>
            <strong style={{ fontSize: 20 }}>
              {streakLeader?.username || '—'}
            </strong>
            <p style={{ ...mutedStyle, marginBottom: 0 }}>
              {Number(streakLeader?.current_streak || 0)} day streak
            </p>
          </article>
        </section>

        <section style={cardStyle}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <div>
              <h2 style={{ margin: '0 0 6px' }}>Rankings</h2>
              <p style={{ ...mutedStyle, margin: 0 }}>
                Search the squad or sort by total or streak.
              </p>
            </div>

            <button
              onClick={() => void fetchPlayers()}
              disabled={loading}
              style={buttonStyle(false)}
            >
              {loading ? 'Loading…' : '↻ Refresh'}
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 18,
            }}
          >
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search usernames…"
              aria-label="Search usernames"
              style={{
                flex: '1 1 220px',
                minWidth: 0,
                padding: 11,
                border: '1px solid #555',
                borderRadius: 10,
                background: '#090909',
                color: '#f5f5f5',
                fontSize: 15,
              }}
            />

            <button
              onClick={() => setSortMode('total_count')}
              aria-pressed={sortMode === 'total_count'}
              style={buttonStyle(sortMode === 'total_count')}
            >
              Total logged
            </button>

            <button
              onClick={() => setSortMode('current_streak')}
              aria-pressed={sortMode === 'current_streak'}
              style={buttonStyle(sortMode === 'current_streak')}
            >
              Current streak
            </button>
          </div>

          {error && (
            <p
              role="alert"
              style={{
                border: '1px solid #777',
                borderRadius: 10,
                padding: 12,
              }}
            >
              Couldn’t load the leaderboard: {error}
            </p>
          )}

          {loading ? (
            <p style={mutedStyle}>Calling the contenders…</p>
          ) : visiblePlayers.length === 0 ? (
            <p style={mutedStyle}>No matching players. Try another search.</p>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {visiblePlayers.map((player, index) => {
                const stage = getPetStage(
                  Number(player.total_count || 0),
                  getPetHealth(player.last_logged_at),
                )

                return (
                  <article
                    key={player.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '38px 50px minmax(0, 1fr) auto auto',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      border: '1px solid #303030',
                      borderRadius: 13,
                      background: index < 3 ? '#1b1b1b' : '#111',
                    }}
                  >
                    <strong style={{ textAlign: 'center', fontSize: 17 }}>
                      #{index + 1}
                    </strong>

                    <img
                      src={stage.image}
                      alt={`Image #${stage.number}: ${stage.label}`}
                      width={46}
                      height={46}
                      style={{ objectFit: 'contain' }}
                    />

                    <div style={{ minWidth: 0 }}>
                      <strong
                        style={{
                          display: 'block',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {player.username || 'Anonymous'}
                      </strong>
                      <small style={mutedStyle}>{stage.label}</small>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <strong>
                        {Number(player.total_count || 0).toLocaleString()}
                      </strong>
                      <div><small style={mutedStyle}>total</small></div>
                    </div>

                    <div style={{ minWidth: 54, textAlign: 'right' }}>
                      <strong>{Number(player.current_streak || 0)}d</strong>
                      <div><small style={mutedStyle}>streak</small></div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          <p style={{ ...mutedStyle, marginBottom: 0, marginTop: 16 }}>
            Rankings use profile totals and streaks from Supabase.
          </p>
        </section>
      </div>
    </main>
  )
}
