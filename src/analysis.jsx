
import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import {
  Trophy, Target, TrendingUp, Users, Activity,
  Award, BarChart3, Shield, RefreshCw
} from 'lucide-react'

const cardStyle = {
  background: '#111c2e',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 14,
  padding: 18
}

const muted = { color: '#94a3b8', fontSize: 13 }

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div style={cardStyle}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span style={muted}>{title}</span>
        <Icon size={21} color={color} />
      </div>
      <h2 style={{ fontSize: 29, margin: '14px 0 0', color: '#f8fafc' }}>
        {value}
      </h2>
    </div>
  )
}

function EmptyAnalysis({ children }) {
  return (
    <div style={{
      padding: 25,
      textAlign: 'center',
      color: '#94a3b8',
      background: 'rgba(255,255,255,0.025)',
      borderRadius: 10
    }}>
      <Activity size={28} style={{ marginBottom: 10, opacity: 0.6 }} />
      <p>{children}</p>
    </div>
  )
}

export default function Analysis({ team, matches, players }) {
  const [innings, setInnings] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    async function loadAnalysis() {
      setLoading(true)
      setLoadError('')
      setInnings([])
      setEvents([])

      try {
        const matchIds = matches.map(match => match.id)

        if (!matchIds.length) return

        const { data: inningsData, error: inningsError } =
          await supabase
            .from('match_innings')
            .select('*')
            .in('match_id', matchIds)

        if (inningsError) throw inningsError

        const inningsRows = inningsData || []
        let eventRows = []

        if (inningsRows.length) {
          const inningsIds = inningsRows.map(item => item.id)

          const { data, error } = await supabase
            .from('ball_events')
            .select('*')
            .in('innings_id', inningsIds)

          if (error) throw error
          eventRows = data || []
        }

        if (active) {
          setInnings(inningsRows)
          setEvents(eventRows)
        }
      } catch (err) {
        if (active) setLoadError(err.message || 'Unable to load analysis.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAnalysis()

    return () => {
      active = false
    }
  }, [team?.id, matches])

  const stats = useMemo(() => {
    const completed = matches.filter(
      match => match.status === 'completed'
    )

    const wins = completed.filter(match =>
      Number(match.team_score ?? 0) > Number(match.opponent_score ?? 0)
    ).length

    const losses = completed.filter(match =>
      Number(match.team_score ?? 0) < Number(match.opponent_score ?? 0)
    ).length

    const ties = completed.filter(match =>
      Number(match.team_score ?? 0) === Number(match.opponent_score ?? 0)
    ).length

    const batting = players.map(player => {
      const playerEvents = events.filter(
        event => event.striker_id === player.id
      )

      const runs = playerEvents.reduce(
        (sum, event) => sum + Number(event.runs_off_bat || 0),
        0
      )

      const balls = playerEvents.filter(event => {
        const extras = String(event.extras_type || '').toLowerCase()
        return event.is_legal !== false && extras !== 'wide'
      }).length

      return {
        id: player.id,
        name: player.player_name,
        runs,
        balls,
        strikeRate: balls ? (runs / balls) * 100 : 0
      }
    }).sort((a, b) => b.runs - a.runs)

    const bowling = players.map(player => {
      const playerEvents = events.filter(
        event => event.bowler_id === player.id
      )

      const wickets = playerEvents.filter(event => {
        if (!event.is_wicket) return false

        const type = String(event.wicket_type || '').toLowerCase()

        return ![
          'run out',
          'run_out',
          'retired hurt',
          'retired_hurt',
          'obstructing the field'
        ].includes(type)
      }).length

      const legalBalls = playerEvents.filter(
        event => event.is_legal !== false
      ).length

      const conceded = playerEvents.reduce((sum, event) => {
        const extrasType = String(event.extras_type || '').toLowerCase()
        const batterRuns = Number(event.runs_off_bat || 0)
        const extraRuns = Number(event.extras_runs || 0)

        const bowlerExtras = ['wide', 'wides', 'no_ball', 'no-ball', 'noball']
          .includes(extrasType) ? extraRuns : 0

        return sum + batterRuns + bowlerExtras
      }, 0)

      return {
        id: player.id,
        name: player.player_name,
        wickets,
        legalBalls,
        conceded,
        economy: legalBalls
          ? conceded / (legalBalls / 6)
          : 0
      }
    }).sort((a, b) => b.wickets - a.wickets)

    return {
      completed: completed.length,
      wins,
      losses,
      ties,
      winRate: completed.length
        ? (wins / completed.length) * 100
        : 0,
      batting,
      bowling
    }
  }, [matches, players, events])

  const recentMatches = [...matches]
    .filter(match => match.status === 'completed')
    .sort((a, b) => new Date(b.match_date) - new Date(a.match_date))
    .slice(0, 6)

  return (
    <div style={{ display: 'grid', gap: 20, color: '#f8fafc' }}>
      <section>
        <p style={{
          color: '#22c55e',
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: 2
        }}>
          CRICKET PERFORMANCE
        </p>

        <h2 style={{ margin: '5px 0' }}>
          {team?.team_name || 'Team'} Analysis
        </h2>

        <p style={muted}>
          Team statistics and player performance
        </p>
      </section>

      {loadError && (
        <div style={{
          ...cardStyle,
          color: '#fca5a5',
          borderColor: '#7f1d1d'
        }}>
          {loadError}
        </div>
      )}

      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))',
        gap: 12
      }}>
        <StatCard
          title="Matches Played"
          value={stats.completed}
          icon={Trophy}
          color="#eab308"
        />
        <StatCard
          title="Wins"
          value={stats.wins}
          icon={Award}
          color="#22c55e"
        />
        <StatCard
          title="Losses"
          value={stats.losses}
          icon={Target}
          color="#ef4444"
        />
        <StatCard
          title="Win Percentage"
          value={`${stats.winRate.toFixed(1)}%`}
          icon={TrendingUp}
          color="#38bdf8"
        />
      </section>

      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
        gap: 12
      }}>
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            <BarChart3 size={19} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Match Results
          </h3>

          <div style={{ display: 'flex', gap: 8, margin: '18px 0' }}>
            {[
              { label: 'Wins', value: stats.wins, color: '#22c55e' },
              { label: 'Losses', value: stats.losses, color: '#ef4444' },
              { label: 'Ties', value: stats.ties, color: '#eab308' }
            ].map(item => (
              <div key={item.label} style={{ flex: 1 }}>
                <div style={{
                  height: 8,
                  borderRadius: 10,
                  background: '#263449',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: stats.completed
                      ? `${item.value / stats.completed * 100}%`
                      : '0%',
                    height: '100%',
                    background: item.color
                  }} />
                </div>
                <strong style={{ display: 'block', marginTop: 9 }}>
                  {item.value}
                </strong>
                <span style={muted}>{item.label}</span>
              </div>
            ))}
          </div>

          <p style={muted}>Completed matches: {stats.completed}</p>
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            <Users size={19} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Squad Overview
          </h3>

          <h2 style={{ fontSize: 32 }}>{players.length}</h2>
          <p style={muted}>Registered team players</p>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span style={muted}>Innings: {innings.length}</span>
            <span style={muted}>Ball events: {events.length}</span>
          </div>
        </div>
      </section>

      <section style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          <Award size={19} style={{ marginRight: 8, verticalAlign: 'middle', color: '#eab308' }} />
          Top Batsmen
        </h3>

        {loading ? <EmptyAnalysis>Loading batting statistics...</EmptyAnalysis> :
          stats.batting.length && events.length ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left'
              }}>
                <thead>
                  <tr style={muted}>
                    <th style={{ padding: 10 }}>Player</th>
                    <th>Runs</th>
                    <th>Balls</th>
                    <th>Strike Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.batting.filter(p => p.balls > 0).slice(0, 10).map((p, i) => (
                    <tr key={p.id} style={{
                      borderTop: '1px solid rgba(255,255,255,0.08)'
                    }}>
                      <td style={{ padding: 12 }}>
                        {i === 0 ? '🥇 ' : ''}{p.name}
                      </td>
                      <td>{p.runs}</td>
                      <td>{p.balls}</td>
                      <td>{p.strikeRate.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!stats.batting.some(p => p.balls > 0) && (
                <EmptyAnalysis>No batting records available.</EmptyAnalysis>
              )}
            </div>
          ) : (
            <EmptyAnalysis>Batting statistics will appear after ball-by-ball scoring.</EmptyAnalysis>
          )}
      </section>

      <section style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          <Shield size={19} style={{ marginRight: 8, verticalAlign: 'middle', color: '#38bdf8' }} />
          Top Bowlers
        </h3>

        {loading ? <EmptyAnalysis>Loading bowling statistics...</EmptyAnalysis> :
          events.length ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left'
              }}>
                <thead>
                  <tr style={muted}>
                    <th style={{ padding: 10 }}>Player</th>
                    <th>Wickets</th>
                    <th>Overs</th>
                    <th>Economy</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.bowling.filter(p => p.legalBalls > 0 || p.wickets > 0).slice(0, 10).map((p, i) => (
                    <tr key={p.id} style={{
                      borderTop: '1px solid rgba(255,255,255,0.08)'
                    }}>
                      <td style={{ padding: 12 }}>
                        {i === 0 ? '🥇 ' : ''}{p.name}
                      </td>
                      <td>{p.wickets}</td>
                      <td>{Math.floor(p.legalBalls / 6)}.{p.legalBalls % 6}</td>
                      <td>{p.economy.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!stats.bowling.some(p => p.legalBalls > 0 || p.wickets > 0) && (
                <EmptyAnalysis>No bowling records available.</EmptyAnalysis>
              )}
            </div>
          ) : (
            <EmptyAnalysis>Bowling statistics will appear after ball-by-ball scoring.</EmptyAnalysis>
          )}
      </section>

      <section style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>
          <Activity size={19} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          Recent Match Performance
        </h3>

        {recentMatches.length ? (
          recentMatches.map(match => (
            <div key={match.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              padding: '12px 0',
              borderBottom: '1px solid rgba(255,255,255,0.08)'
            }}>
              <div>
                <strong>vs {match.opponent_name}</strong>
                <p style={muted}>
                  {match.match_date
                    ? new Date(match.match_date).toLocaleDateString('en-IN')
                    : 'Date unavailable'}
                </p>
              </div>
              <strong>
                {match.team_score ?? 0} - {match.opponent_score ?? 0}
              </strong>
            </div>
          ))
        ) : (
          <EmptyAnalysis>Match insights will appear once your team completes its first match.</EmptyAnalysis>
        )}
      </section>

      {loading && (
        <p style={muted}>
          <RefreshCw size={14} /> Updating analytics...
        </p>
      )}
    </div>
  )
}
