'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import PetDisplay from '../../components/PetDisplay'
import NutFactOfDay from '../../components/NutFactOfDay'

type Activity = Record<string, number>

type Leader = {
  id: string
  username: string | null
  total_count: number | null
}

const pageStyle: CSSProperties = {
  minHeight: '100vh',
  padding: '24px 16px 48px',
  background: '#f4f4f4',
  color: '#111',
  fontFamily: 'Arial, sans-serif',
}

const cardStyle: CSSProperties = {
  background: '#fff',
  border: '1px solid #ddd',
  borderRadius: 16,
  padding: 20,
}

const mutedStyle: CSSProperties = {
  color: '#666',
  fontSize: 13,
}

function getDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function readActivity(userId: string): Activity {
  try {
    const saved = localStorage.getItem(`nut-activity:${userId}`)
    const parsed = saved ? JSON.parse(saved) : {}

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }

    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([, value]) =>
          typeof value === 'number' &&
          Number.isFinite(value) &&
          value > 0,
      ),
    ) as Activity
  } catch {
    return {}
  }
}

export default function Dashboard() {
  const { session, loading: authLoading }: any = useAuth()
  const router = useRouter()

  const [profile, setProfile] = useState<any>(null)
  const [leaders, setLeaders] = useState<Leader[]>([])
  const [activity, setActivity] = useState<Activity>({})
  const [loading, setLoading] = useState(true)
  const [logging, setLogging] = useState(false)
  const [message, setMessage] = useState('')

  // Set dates after mounting so Next.js doesn't evaluate the current time
  // while prerendering this client component.
  const [currentDate, setCurrentDate] = useState<Date | null>(null)
  const [month, setMonth] = useState<Date | null>(null)
  const [selectedDate, setSelectedDate] = useState('')

  useEffect(() => {
    const now = new Date()
    setCurrentDate(now)
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    setSelectedDate(getDateKey(now))
  }, [])

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (error) throw error

    setProfile(data)
    return data
  }, [])

  useEffect(() => {
    if (authLoading) return

    if (!session) {
      router.replace('/login')
      return
    }

    let cancelled = false

    async function loadDashboard() {
      setLoading(true)

      const [profileResult, leaderboardResult] = await Promise.allSettled([
        fetchProfile(session.user.id),
        supabase
          .from('profiles')
          .select('id, username, total_count')
          .order('total_count', { ascending: false })
          .limit(5),
      ])

      if (cancelled) return

      if (profileResult.status === 'rejected') {
        setMessage(
          `Couldn't load your profile: ${
            profileResult.reason?.message || 'Unknown error'
          }`,
        )
      } else if (!profileResult.value) {
        setMessage('No profile was found for this account.')
      }

      if (
        leaderboardResult.status === 'fulfilled' &&
        !leaderboardResult.value.error
      ) {
        setLeaders((leaderboardResult.value.data || []) as Leader[])
      }

      setActivity(readActivity(session.user.id))
      setLoading(false)
    }

    void loadDashboard()

    return () => {
      cancelled = true
    }
  }, [session, authLoading, router, fetchProfile])

  const today = currentDate ? getDateKey(currentDate) : ''

  const monthPrefix = month
    ? `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
    : ''

  const monthTotal = useMemo(
    () =>
      Object.entries(activity).reduce(
        (sum, [date, count]) =>
          date.startsWith(monthPrefix) ? sum + count : sum,
        0,
      ),
    [activity, monthPrefix],
  )

  const weekTotal = useMemo(() => {
    if (!currentDate) return 0

    let sum = 0

    for (let offset = 0; offset < 7; offset++) {
      const date = new Date(currentDate)
      date.setDate(date.getDate() - offset)
      sum += activity[getDateKey(date)] || 0
    }

    return sum
  }, [activity, currentDate])

  const bestDay = useMemo(
    () => Object.entries(activity).sort((a, b) => b[1] - a[1])[0],
    [activity],
  )

  const localStreak = useMemo(() => {
    if (!currentDate) return 0

    const date = new Date(currentDate)

    if (!(activity[getDateKey(date)] > 0)) {
      date.setDate(date.getDate() - 1)
    }

    let days = 0

    while (days < 366 && activity[getDateKey(date)] > 0) {
      days++
      date.setDate(date.getDate() - 1)
    }

    return days
  }, [activity, currentDate])

  async function logOne() {
    if (!session || logging) return

    setLogging(true)
    setMessage('')

    try {
      const { error } = await supabase.rpc('log_nut', {
        uid: session.user.id,
      })

      if (error) throw error

      const dateKey = getDateKey(new Date())
      const updatedActivity = {
        ...activity,
        [dateKey]: (activity[dateKey] || 0) + 1,
      }

      setActivity(updatedActivity)
      localStorage.setItem(
        `nut-activity:${session.user.id}`,
        JSON.stringify(updatedActivity),
      )
      setSelectedDate(dateKey)
      setCurrentDate(new Date())

      await fetchProfile(session.user.id)
      setMessage('Logged! Your pet is one step further along.')
    } catch (error: any) {
      setMessage(`Couldn't log: ${error?.message || 'Please try again.'}`)
    } finally {
      setLogging(false)
    }
  }

  function changeMonth(amount: number) {
    setMonth(current =>
      current
        ? new Date(current.getFullYear(), current.getMonth() + amount, 1)
        : current,
    )
  }

  if (
    authLoading ||
    loading ||
    !month ||
    !currentDate ||
    !selectedDate
  ) {
    return (
      <main style={pageStyle}>
        <p>Loading your dashboard…</p>
      </main>
    )
  }

  if (!session) {
    return (
      <main style={pageStyle}>
        <p>Redirecting to sign in…</p>
      </main>
    )
  }

  if (!profile) {
    return (
      <main style={pageStyle}>
        <section style={{ ...cardStyle, maxWidth: 600, margin: '40px auto' }}>
          <h1>Profile unavailable</h1>
          <p>{message || 'Could not find a profile for this account.'}</p>
        </section>
      </main>
    )
  }

  const total = Number(profile.total_count || 0)

  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate()

  // The calendar starts on Monday.
  const firstDayOffset =
    (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7

  const calendarDays: (number | null)[] = [
    ...Array.from({ length: firstDayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const monthName = month.toLocaleString('en', {
    month: 'long',
    year: 'numeric',
  })

  const nextMilestone =
    total >= 1200
      ? 1200
      : Math.min(1200, (Math.floor(total / 100) + 1) * 100)

  const progress = total >= 1200 ? 100 : total % 100

  const stats = [
    {
      label: 'ALL-TIME TOTAL',
      value: total.toLocaleString(),
      note: 'Lifetime score',
    },
    {
      label: 'TODAY',
      value: String(activity[today] || 0),
      note: 'This browser',
    },
    {
      label: 'LAST 7 DAYS',
      value: String(weekTotal),
      note: 'Local activity',
    },
    {
      label: 'THIS MONTH',
      value: String(monthTotal),
      note: 'Local activity',
    },
    {
      label: 'LOCAL STREAK',
      value: `${localStreak} day${localStreak === 1 ? '' : 's'}`,
      note: 'This browser',
    },
    {
      label: 'PERSONAL BEST',
      value: bestDay ? `${bestDay[1]} in a day` : 'Not yet',
      note: bestDay ? bestDay[0] : 'Your record is waiting',
    },
  ]

  const badges = [
    { label: 'First log', earned: total >= 1 },
    { label: '10 club', earned: total >= 10 },
    { label: 'Century club', earned: total >= 100 },
    { label: '500 strong', earned: total >= 500 },
    { label: 'Four digits', earned: total >= 1000 },
    { label: 'Week warrior', earned: localStreak >= 7 },
  ]

  return (
    <main style={pageStyle}>
      <div style={{ maxWidth: 1050, margin: '0 auto' }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 20,
          }}
        >
          <div>
            <p
              style={{
                ...mutedStyle,
                margin: '0 0 6px',
                letterSpacing: 2,
                textTransform: 'uppercase',
              }}
            >
              Your daily side quest
            </p>

            <h1 style={{ fontSize: 36, margin: 0 }}>
              Hey, {profile.username || 'Nut friend'}.
            </h1>
          </div>

          <a href="/leaderboard" style={{ color: '#111', fontWeight: 700 }}>
            Leaderboard →
          </a>
        </header>

        <section
          style={{
            ...cardStyle,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            alignItems: 'center',
            gap: 20,
            marginBottom: 16,
          }}
        >
          <div>
            <p style={{ ...mutedStyle, letterSpacing: 1 }}>
              TODAY'S MISSION
            </p>

            <h2 style={{ fontSize: 28, margin: '8px 0' }}>
              Keep the streak alive.
            </h2>

            <p style={mutedStyle}>
              One tiny tap. One mighty evolution.
            </p>

            <button
              onClick={logOne}
              disabled={logging}
              style={{
                background: '#111',
                color: '#fff',
                border: '1px solid #111',
                borderRadius: 11,
                padding: '12px 16px',
                fontWeight: 700,
                cursor: 'pointer',
                opacity: logging ? 0.6 : 1,
              }}
            >
              {logging ? 'Logging…' : '＋ Log one'}
            </button>

            <NutFactOfDay />
          </div>

          <div style={{ minWidth: 0 }}>
            <PetDisplay profile={profile} />
          </div>
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
            marginBottom: 16,
          }}
        >
          {stats.map(stat => (
            <article key={stat.label} style={cardStyle}>
              <p
                style={{
                  ...mutedStyle,
                  margin: '0 0 10px',
                  letterSpacing: 1,
                }}
              >
                {stat.label}
              </p>

              <strong style={{ fontSize: 25 }}>{stat.value}</strong>

              <p style={{ ...mutedStyle, marginBottom: 0 }}>
                {stat.note}
              </p>
            </article>
          ))}
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
            alignItems: 'start',
          }}
        >
          <article style={cardStyle}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>
                <p
                  style={{
                    ...mutedStyle,
                    margin: '0 0 5px',
                    letterSpacing: 1,
                  }}
                >
                  NUT ACTIVITY
                </p>

                <h2 style={{ margin: 0 }}>{monthName}</h2>
              </div>

              <div>
                <button
                  aria-label="Previous month"
                  onClick={() => changeMonth(-1)}
                  style={{
                    background: '#111',
                    color: '#fff',
                    border: 0,
                    borderRadius: 9,
                    padding: '8px 12px',
                    marginRight: 6,
                    cursor: 'pointer',
                  }}
                >
                  ←
                </button>

                <button
                  aria-label="Next month"
                  onClick={() => changeMonth(1)}
                  style={{
                    background: '#111',
                    color: '#fff',
                    border: 0,
                    borderRadius: 9,
                    padding: '8px 12px',
                    cursor: 'pointer',
                  }}
                >
                  →
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                gap: 6,
                marginTop: 18,
              }}
            >
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div
                  key={day}
                  style={{
                    ...mutedStyle,
                    textAlign: 'center',
                    fontWeight: 700,
                    padding: 5,
                  }}
                >
                  {day}
                </div>
              ))}

              {calendarDays.map((day, index) => {
                if (!day) {
                  return <div key={`empty-${index}`} />
                }

                const date = getDateKey(
                  new Date(month.getFullYear(), month.getMonth(), day),
                )
                const count = activity[date] || 0
                const selected = date === selectedDate

                return (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    title={`${date}: ${count} logged on this browser`}
                    style={{
                      minHeight: 58,
                      padding: 4,
                      border: selected
                        ? '2px solid #111'
                        : '1px solid #ddd',
                      borderRadius: 11,
                      color: count ? '#fff' : '#111',
                      background: count ? '#111' : '#fff',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                    }}
                  >
                    <span>{day}</span>
                    <strong style={{ fontSize: 12 }}>{count || '·'}</strong>
                  </button>
                )
              })}
            </div>

            <p style={mutedStyle}>
              Selected {selectedDate}:{' '}
              <strong>{activity[selectedDate] || 0}</strong> logged on this
              browser.
            </p>

            <p style={mutedStyle}>
              Monthly total: <strong>{monthTotal}</strong>
            </p>
          </article>

          <div style={{ display: 'grid', gap: 16 }}>
            <article style={cardStyle}>
              <p
                style={{
                  ...mutedStyle,
                  marginTop: 0,
                  letterSpacing: 1,
                }}
              >
                NEXT EVOLUTION
              </p>

              <h2 style={{ margin: '4px 0' }}>
                {total >= 1200
                  ? 'Maximum evolution!'
                  : `${nextMilestone - total} to go`}
              </h2>

              <p style={mutedStyle}>
                Next milestone: {nextMilestone}
              </p>

              <div
                style={{
                  height: 12,
                  border: '1px solid #111',
                  borderRadius: 99,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${progress}%`,
                    background: '#111',
                  }}
                />
              </div>
            </article>

            <article style={cardStyle}>
              <p
                style={{
                  ...mutedStyle,
                  marginTop: 0,
                  letterSpacing: 1,
                }}
              >
                BADGE SHELF
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {badges.map(badge => (
                  <span
                    key={badge.label}
                    style={{
                      border: '1px solid #111',
                      borderRadius: 99,
                      padding: '7px 10px',
                      fontSize: 12,
                      opacity: badge.earned ? 1 : 0.4,
                      color: badge.earned ? '#fff' : '#111',
                      background: badge.earned ? '#111' : '#fff',
                    }}
                  >
                    {badge.earned ? '★ ' : '◇ '}
                    {badge.label}
                  </span>
                ))}
              </div>
            </article>

            <article style={cardStyle}>
              <p
                style={{
                  ...mutedStyle,
                  marginTop: 0,
                  letterSpacing: 1,
                }}
              >
                COMMUNITY TOP 5
              </p>

              {leaders.length > 0 ? (
                leaders.map((leader, index) => (
                  <div
                    key={leader.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '9px 0',
                      borderBottom:
                        index === leaders.length - 1
                          ? 0
                          : '1px solid #eee',
                    }}
                  >
                    <span>
                      <strong>{index + 1}.</strong>{' '}
                      {leader.username || 'Anonymous'}
                    </span>

                    <strong>
                      {Number(leader.total_count || 0).toLocaleString()}
                    </strong>
                  </div>
                ))
              ) : (
                <p style={mutedStyle}>
                  Leaderboard data isn’t available yet.
                </p>
              )}

              <a
                href="/leaderboard"
                style={{
                  display: 'inline-block',
                  marginTop: 12,
                  color: '#111',
                  fontWeight: 700,
                }}
              >
                See full leaderboard →
              </a>
            </article>

            <article style={cardStyle}>
              <p
                style={{
                  ...mutedStyle,
                  marginTop: 0,
                  letterSpacing: 1,
                }}
              >
                FUN FACT
              </p>

              <p style={{ fontSize: 17, marginBottom: 0 }}>
                {weekTotal
                  ? `You logged ${weekTotal} this week. Nice work!`
                  : 'A fresh week is a blank canvas. Start with one log!'}
              </p>
            </article>
          </div>
        </section>

        <p
          style={{
            ...mutedStyle,
            textAlign: 'center',
            marginTop: 20,
          }}
        >
          Calendar, weekly stats, personal best, and streak are saved only in
          this browser for testing. Lifetime total and usernames come from
          Supabase.
        </p>

        {message && (
          <p
            role="status"
            style={{ textAlign: 'center', fontWeight: 700 }}
          >
            {message}
          </p>
        )}
      </div>
    </main>
  )
}