import React, { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function LiveScoring({ match, team, players, isAdmin, onBack }) {
  const [innings, setInnings] = useState([])
  const [activeInnings, setActiveInnings] = useState(null)
  const [balls, setBalls] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [opponentPlayers, setOpponentPlayers] = useState('')
  const [selectedPlayers, setSelectedPlayers] = useState([])
  const [tossWinner, setTossWinner] = useState('team')
  const [tossDecision, setTossDecision] = useState('bat')

  const [striker, setStriker] = useState('')
  const [nonStriker, setNonStriker] = useState('')
  const [bowler, setBowler] = useState('')
  const [runs, setRuns] = useState(0)
  const [extrasType, setExtrasType] = useState('none')
  const [extrasRuns, setExtrasRuns] = useState(0)
  const [wicket, setWicket] = useState(false)
  const [wicketType, setWicketType] = useState('bowled')
  const [commentary, setCommentary] = useState('')

  const loadScore = useCallback(async () => {
    if (!match?.id) return

    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase
        .from('match_innings')
        .select('*')
        .eq('match_id', match.id)
        .order('innings_number')

      if (error) throw error

      setInnings(data || [])

      const current = [...(data || [])]
        .reverse()
        .find(item => item.status === 'in_progress')

      setActiveInnings(current || null)

      if (current) {
        const result = await supabase
          .from('ball_events')
          .select('*')
          .eq('innings_id', current.id)
          .order('event_number', { ascending: false })
          .limit(50)

        if (result.error) throw result.error
        setBalls(result.data || [])
      } else {
        setBalls([])
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [match?.id])

  useEffect(() => {
    loadScore()
  }, [loadScore])

  function togglePlayer(id) {
    setSelectedPlayers(current =>
      current.includes(id)
        ? current.filter(value => value !== id)
        : current.length < 11
          ? [...current, id]
          : current
    )
  }

  async function saveLineups() {
    if (!isAdmin) return

    const opponentList = opponentPlayers
      .split('\n')
      .map(name => name.trim())
      .filter(Boolean)

    if (!selectedPlayers.length || !opponentList.length) {
      setError('Select your players and enter opponent players.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const ownLineup = selectedPlayers.map((id, index) => {
        const player = players.find(item => item.id === id)

        return {
          player_id: player.id,
          player_name: player.player_name,
          batting_order: index + 1,
          is_captain: false,
          is_wicketkeeper: false
        }
      })

      const oppositionLineup = opponentList.map((name, index) => ({
        player_id: null,
        player_name: name,
        batting_order: index + 1,
        is_captain: false,
        is_wicketkeeper: false
      }))

      const first = await supabase.rpc('save_match_lineup', {
        p_match_id: match.id,
        p_team_side: 'team',
        p_players: ownLineup
      })

      if (first.error) throw first.error

      const second = await supabase.rpc('save_match_lineup', {
        p_match_id: match.id,
        p_team_side: 'opponent',
        p_players: oppositionLineup
      })

      if (second.error) throw second.error

      setMessage('Both lineups saved successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function saveToss() {
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const { error } = await supabase.rpc('save_match_toss', {
        p_match_id: match.id,
        p_toss_winner: tossWinner,
        p_toss_decision: tossDecision
      })

      if (error) throw error

      setMessage('Toss saved. First innings started.')
      await loadScore()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function recordBall(e) {
    e.preventDefault()

    if (!activeInnings) {
      setError('No active innings.')
      return
    }

    if (!striker.trim() || !nonStriker.trim() || !bowler.trim()) {
      setError('Enter striker, non-striker and bowler names.')
      return
    }

    if (striker.trim() === nonStriker.trim()) {
      setError('Striker and non-striker cannot be the same.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const { error } = await supabase.rpc('record_ball', {
        p_innings_id: activeInnings.id,
        p_striker_id: null,
        p_non_striker_id: null,
        p_bowler_id: null,
        p_striker_name: striker.trim(),
        p_non_striker_name: nonStriker.trim(),
        p_bowler_name: bowler.trim(),
        p_runs_off_bat: Number(runs),
        p_extras_type: extrasType,
        p_extras_runs: Number(extrasRuns),
        p_is_wicket: wicket,
        p_wicket_type: wicket ? wicketType : null,
        p_commentary: commentary.trim() || null
      })

      if (error) throw error

      setRuns(0)
      setExtrasType('none')
      setExtrasRuns(0)
      setWicket(false)
      setCommentary('')
      setMessage('Ball recorded successfully.')

      await loadScore()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function completeInnings() {
    if (!activeInnings || !window.confirm('Complete this innings?')) return

    setSaving(true)
    setError('')

    try {
      const { error } = await supabase.rpc('complete_match_innings', {
        p_innings_id: activeInnings.id
      })

      if (error) throw error

      setMessage('Innings completed.')
      await loadScore()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const overs = activeInnings
    ? `${Math.floor(activeInnings.legal_balls / 6)}.${activeInnings.legal_balls % 6}`
    : '0.0'

  if (loading) return <div className="panel">Loading live score...</div>

  return (
    <div className="live-scoring">
      <div className="panel">
        <button className="app-button secondary" onClick={onBack}>
          ← Back to Matches
        </button>

        <h2>
          {team?.team_name || 'My Team'} vs {match.opponent_name}
        </h2>

        <p>{match.match_format} · {match.venue || 'Venue not specified'}</p>

        {error && <div className="notice error-notice">{error}</div>}
        {message && <div className="notice success-notice">{message}</div>}
      </div>

      {!innings.length && (
        <>
          <div className="panel">
            <h2>Playing XI</h2>

            <div className="live-player-list">
              {players.map(player => (
                <label key={player.id}>
                  <input
                    type="checkbox"
                    checked={selectedPlayers.includes(player.id)}
                    onChange={() => togglePlayer(player.id)}
                  />
                  {player.player_name}
                </label>
              ))}
            </div>

            <p>{selectedPlayers.length}/11 players selected</p>

            <label>
              Opponent players (one name per line)
              <textarea
                rows="6"
                value={opponentPlayers}
                onChange={e => setOpponentPlayers(e.target.value)}
              />
            </label>

            {isAdmin && (
              <button
                className="app-button"
                disabled={saving}
                onClick={saveLineups}
              >
                Save Lineups
              </button>
            )}
          </div>

          {isAdmin && (
            <div className="panel">
              <h2>Toss</h2>

              <label>
                Toss winner
                <select
                  value={tossWinner}
                  onChange={e => setTossWinner(e.target.value)}
                >
                  <option value="team">{team?.team_name || 'My Team'}</option>
                  <option value="opponent">{match.opponent_name}</option>
                </select>
              </label>

              <label>
                Decision
                <select
                  value={tossDecision}
                  onChange={e => setTossDecision(e.target.value)}
                >
                  <option value="bat">Bat</option>
                  <option value="bowl">Bowl</option>
                </select>
              </label>

              <button
                className="app-button"
                disabled={saving}
                onClick={saveToss}
              >
                Save Toss & Start Innings
              </button>
            </div>
          )}
        </>
      )}

      {activeInnings && (
        <>
          <div className="panel live-score-panel">
            <p>INNINGS {activeInnings.innings_number}</p>
            <h1>
              {activeInnings.total_runs}/{activeInnings.wickets}
            </h1>
            <h3>Overs: {overs}</h3>
            <p>
              Batting: {activeInnings.batting_side === 'team'
                ? team?.team_name
                : match.opponent_name}
            </p>
            {activeInnings.target != null && (
              <p>Target: {activeInnings.target}</p>
            )}
          </div>

          {isAdmin && activeInnings.status === 'in_progress' && (
            <form className="panel app-form" onSubmit={recordBall}>
              <h2>Record Delivery</h2>

              <label>
                Striker
                <input value={striker} onChange={e => setStriker(e.target.value)} />
              </label>

              <label>
                Non-striker
                <input value={nonStriker} onChange={e => setNonStriker(e.target.value)} />
              </label>

              <label>
                Bowler
                <input value={bowler} onChange={e => setBowler(e.target.value)} />
              </label>

              <label>
                Runs off bat
                <select value={runs} onChange={e => setRuns(Number(e.target.value))}>
                  {[0, 1, 2, 3, 4, 5, 6].map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>

              <label>
                Extras
                <select value={extrasType} onChange={e => setExtrasType(e.target.value)}>
                  <option value="none">None</option>
                  <option value="wide">Wide</option>
                  <option value="no_ball">No ball</option>
                  <option value="bye">Bye</option>
                  <option value="leg_bye">Leg bye</option>
                  <option value="penalty">Penalty</option>
                </select>
              </label>

              <label>
                Extras runs
                <input
                  type="number"
                  min="0"
                  value={extrasRuns}
                  onChange={e => setExtrasRuns(e.target.value)}
                />
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={wicket}
                  onChange={e => setWicket(e.target.checked)}
                />
                Wicket
              </label>

              {wicket && (
                <label>
                  Wicket type
                  <select value={wicketType} onChange={e => setWicketType(e.target.value)}>
                    {['bowled', 'caught', 'lbw', 'run_out', 'stumped', 'hit_wicket', 'other'].map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>
              )}

              <label>
                Commentary
                <input value={commentary} onChange={e => setCommentary(e.target.value)} />
              </label>

              <button className="app-button" disabled={saving}>
                {saving ? 'Saving...' : 'Record Ball'}
              </button>

              <button
                type="button"
                className="app-button danger-button"
                disabled={saving}
                onClick={completeInnings}
              >
                Complete Innings
              </button>
            </form>
          )}

          <div className="panel">
            <h2>Recent Deliveries</h2>

            {balls.map(ball => (
              <div className="live-ball-row" key={ball.id}>
                <strong>
                  {ball.runs_off_bat + ball.extras_runs} runs
                  {ball.is_wicket ? ' · WICKET' : ''}
                </strong>
                <span>
                  {ball.striker_name} · {ball.bowler_name}
                </span>
                <small>{ball.commentary || ball.extras_type}</small>
              </div>
            ))}

            {!balls.length && <p>No deliveries recorded yet.</p>}
          </div>
        </>
      )}
    </div>
  )
}
