
import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'

export default function PublicMatches() {
  const [matches, setMatches] = useState([])
  const [teams, setTeams] = useState({})
  const [scorecard, setScorecard] = useState([])
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [activeTab, setActiveTab] = useState('All')
  const [loading, setLoading] = useState(true)
  const [scorecardLoading, setScorecardLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadPublicMatches()
  }, [])

  async function loadPublicMatches() {
    setLoading(true)
    setError('')

    try {
      console.log('Loading public matches...')

      const { data, error: matchError } = await supabase
        .from('matches')
        .select(`
          id,
          team_id,
          opponent_name,
          match_date,
          venue,
          match_format,
          status,
          team_score,
          opponent_score,
          result,
          visibility
        `)
        .eq('visibility', 'public')
        .order('match_date', { ascending: false })

      if (matchError) {
        console.error('MATCH QUERY ERROR:', matchError)
        throw matchError
      }

      const publicMatches = data || []

      console.log('PUBLIC MATCHES:', publicMatches)

      setMatches(publicMatches)

      const teamIds = [
        ...new Set(
          publicMatches
            .map(match => match.team_id)
            .filter(Boolean)
        )
      ]

      if (teamIds.length > 0) {
        const { data: teamData, error: teamError } = await supabase
          .from('teams')
          .select('id, team_name')
          .in('id', teamIds)

        if (teamError) {
          console.error('TEAM QUERY ERROR:', teamError)
          setTeams({})
        } else {
          const teamMap = {}

          ;(teamData || []).forEach(team => {
            teamMap[team.id] = team.team_name
          })

          setTeams(teamMap)
        }
      } else {
        setTeams({})
      }

    } catch (err) {
      console.error('PUBLIC MATCH LOADING ERROR:', err)
      setError(err.message || 'Unable to load public matches.')
      setMatches([])
    } finally {
      setLoading(false)
    }
  }

  function getCategory(status) {
    const value = String(status || '').toLowerCase().trim()

    if (
      ['live', 'in progress', 'in_progress', 'ongoing'].includes(value)
    ) {
      return 'Live'
    }

    if (
      ['completed', 'complete', 'finished', 'abandoned'].includes(value)
    ) {
      return 'Completed'
    }

    return 'Upcoming'
  }

  const filteredMatches = useMemo(() => {
    if (activeTab === 'All') return matches

    return matches.filter(
      match => getCategory(match.status) === activeTab
    )
  }, [matches, activeTab])

  async function openMatch(match) {
    setSelectedMatch(match)
    setScorecard([])
    setError('')
    setScorecardLoading(true)

    try {
      const { data, error: scoreError } = await supabase
        .from('public_match_scorecard')
        .select('*')
        .eq('match_id', match.id)
        .order('batting_order', { ascending: true })

      if (scoreError) throw scoreError

      setScorecard(data || [])
    } catch (err) {
      console.error('SCORECARD ERROR:', err)
      setError(err.message || 'Unable to load scorecard.')
    } finally {
      setScorecardLoading(false)
    }
  }

  function formatDate(value) {
    if (!value) return 'Date not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return 'Date not available'
    }

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata'
    })
  }

  function formatScore(value) {
    return value === null || value === undefined ? '—' : value
  }

  const liveCount = matches.filter(
    match => getCategory(match.status) === 'Live'
  ).length

  const upcomingCount = matches.filter(
    match => getCategory(match.status) === 'Upcoming'
  ).length

  const completedCount = matches.filter(
    match => getCategory(match.status) === 'Completed'
  ).length

  const pageStyle = {
    minHeight: '100vh',
    background: '#080e1c',
    color: '#f4f6fb',
    padding: '24px',
    fontFamily: 'DM Sans, sans-serif'
  }

  const cardStyle = {
    background: '#111b2e',
    border: '1px solid #24324b',
    borderRadius: '16px',
    padding: '18px'
  }

  const buttonStyle = {
    border: '1px solid #34435d',
    borderRadius: '10px',
    padding: '10px 16px',
    background: '#17243a',
    color: '#e8edf7',
    cursor: 'pointer',
    fontWeight: 600
  }

  if (selectedMatch) {
    const teamName =
      teams[selectedMatch.team_id] || 'CrickZone Team'

    return (
      <div style={pageStyle}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <button
            style={buttonStyle}
            onClick={() => {
              setSelectedMatch(null)
              setScorecard([])
              setError('')
            }}
          >
            ← Back to public matches
          </button>

          <div style={{ ...cardStyle, marginTop: '20px' }}>
            <div style={{
              color: '#e8b84d',
              fontSize: '12px',
              fontWeight: 800,
              letterSpacing: '1.5px'
            }}>
              PUBLIC MATCH SCORECARD
            </div>

            <h1 style={{ fontSize: '26px', margin: '12px 0' }}>
              {teamName} vs {selectedMatch.opponent_name}
            </h1>

            <p style={{ color: '#9eabc1' }}>
              {formatDate(selectedMatch.match_date)}
            </p>

            <p style={{ color: '#9eabc1' }}>
              {selectedMatch.venue || 'Venue not specified'}
              {' · '}
              {selectedMatch.match_format || 'Cricket'}
            </p>

            <div style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
              marginTop: '20px'
            }}>
              <div style={{
                flex: '1 1 150px',
                background: '#0b1425',
                padding: '16px',
                borderRadius: '12px'
              }}>
                <div style={{ color: '#9eabc1', fontSize: '13px' }}>
                  {teamName}
                </div>
                <div style={{
                  fontSize: '26px',
                  fontWeight: 800,
                  marginTop: '8px'
                }}>
                  {formatScore(selectedMatch.team_score)}
                </div>
              </div>

              <div style={{
                flex: '1 1 150px',
                background: '#0b1425',
                padding: '16px',
                borderRadius: '12px'
              }}>
                <div style={{ color: '#9eabc1', fontSize: '13px' }}>
                  {selectedMatch.opponent_name}
                </div>
                <div style={{
                  fontSize: '26px',
                  fontWeight: 800,
                  marginTop: '8px'
                }}>
                  {formatScore(selectedMatch.opponent_score)}
                </div>
              </div>
            </div>

            {selectedMatch.result && (
              <p style={{
                color: '#e8b84d',
                fontWeight: 700,
                marginTop: '18px'
              }}>
                {selectedMatch.result}
              </p>
            )}

            <div style={{
              marginTop: '28px',
              borderTop: '1px solid #26344d',
              paddingTop: '20px'
            }}>
              <h2 style={{ fontSize: '20px' }}>
                Player Scorecard
              </h2>

              {scorecardLoading ? (
                <p style={{ color: '#9eabc1' }}>
                  Loading scorecard...
                </p>
              ) : scorecard.length === 0 ? (
                <p style={{ color: '#9eabc1' }}>
                  No player scorecard is available yet.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    minWidth: '650px',
                    marginTop: '12px'
                  }}>
                    <thead>
                      <tr style={{
                        color: '#e8b84d',
                        textAlign: 'left'
                      }}>
                        <th style={{ padding: '12px 8px' }}>Player</th>
                        <th>Runs</th>
                        <th>Balls</th>
                        <th>4s</th>
                        <th>6s</th>
                        <th>Wickets</th>
                        <th>Overs</th>
                      </tr>
                    </thead>

                    <tbody>
                      {scorecard.map((player, index) => (
                        <tr
                          key={`${player.player_id}-${index}`}
                          style={{ borderTop: '1px solid #26344d' }}
                        >
                          <td style={{ padding: '12px 8px' }}>
                            <div style={{ fontWeight: 700 }}>
                              {player.player_name || 'Player'}
                            </div>
                            <div style={{
                              color: '#8998b0',
                              fontSize: '12px'
                            }}>
                              {player.player_role || ''}
                            </div>
                          </td>
                          <td>{player.runs ?? 0}</td>
                          <td>{player.balls_faced ?? 0}</td>
                          <td>{player.fours ?? 0}</td>
                          <td>{player.sixes ?? 0}</td>
                          <td>{player.wickets ?? 0}</td>
                          <td>{player.overs_bowled ?? 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {error && (
                <p style={{ color: '#ff9292', marginTop: '12px' }}>
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap'
        }}>
          <div>
            <div style={{
              color: '#e8b84d',
              fontWeight: 800,
              fontSize: '12px',
              letterSpacing: '2px'
            }}>
              CRICKZONE
            </div>

            <h1 style={{ fontSize: '32px', margin: '8px 0' }}>
              Public Matches
            </h1>

            <p style={{ color: '#9eabc1', margin: 0 }}>
              Discover public cricket matches and scorecards.
            </p>
          </div>

          <button
            style={{
              ...buttonStyle,
              background: '#e8b84d',
              color: '#111827',
              border: 'none'
            }}
            onClick={loadPublicMatches}
          >
            ↻ Refresh
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '14px',
          marginTop: '28px'
        }}>
          {[
            { label: 'Live Now', value: liveCount },
            { label: 'Upcoming', value: upcomingCount },
            { label: 'Completed', value: completedCount }
          ].map(item => (
            <div key={item.label} style={cardStyle}>
              <div style={{ color: '#9eabc1', fontSize: '13px' }}>
                {item.label}
              </div>
              <div style={{
                fontSize: '30px',
                fontWeight: 800,
                marginTop: '8px',
                color: '#e8b84d'
              }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          margin: '28px 0 18px'
        }}>
          {['All', 'Live', 'Upcoming', 'Completed'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                ...buttonStyle,
                background: activeTab === tab ? '#e8b84d' : '#17243a',
                color: activeTab === tab ? '#111827' : '#e8edf7',
                borderColor: activeTab === tab ? '#e8b84d' : '#34435d'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {error && (
          <div style={{
            ...cardStyle,
            color: '#ff9292',
            marginBottom: '16px'
          }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={cardStyle}>Loading public matches...</div>
        ) : filteredMatches.length === 0 ? (
          <div style={{
            ...cardStyle,
            textAlign: 'center',
            padding: '42px 20px'
          }}>
            <div style={{ fontSize: '36px' }}>🏏</div>
            <h2>No public matches found</h2>
            <p style={{ color: '#9eabc1' }}>
              Public matches will appear here when teams create them.
            </p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '16px'
          }}>
            {filteredMatches.map(match => {
              const category = getCategory(match.status)
              const teamName =
                teams[match.team_id] || 'CrickZone Team'

              return (
                <div
                  key={match.id}
                  style={{
                    ...cardStyle,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{
                      color: category === 'Live' ? '#ff7777' : '#e8b84d',
                      fontSize: '12px',
                      fontWeight: 800
                    }}>
                      {category === 'Live' ? '● LIVE' : category.toUpperCase()}
                    </span>

                    <span style={{ color: '#9eabc1', fontSize: '12px' }}>
                      {match.match_format || 'Cricket'}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 800 }}>
                      {teamName}
                    </div>
                    <div style={{
                      color: '#e8b84d',
                      fontSize: '13px',
                      margin: '5px 0'
                    }}>
                      VS
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 800 }}>
                      {match.opponent_name}
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '8px',
                    background: '#0b1425',
                    padding: '12px',
                    borderRadius: '10px'
                  }}>
                    <div>
                      <div style={{ color: '#9eabc1', fontSize: '11px' }}>
                        {teamName}
                      </div>
                      <strong>{formatScore(match.team_score)}</strong>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#9eabc1', fontSize: '11px' }}>
                        {match.opponent_name}
                      </div>
                      <strong>{formatScore(match.opponent_score)}</strong>
                    </div>
                  </div>

                  <div style={{
                    color: '#9eabc1',
                    fontSize: '12px',
                    lineHeight: 1.7
                  }}>
                    {formatDate(match.match_date)}
                    <br />
                    {match.venue || 'Venue not specified'}
                  </div>

                  {match.result && (
                    <div style={{
                      color: '#e8b84d',
                      fontSize: '13px',
                      fontWeight: 700
                    }}>
                      {match.result}
                    </div>
                  )}

                  <button
                    style={{
                      ...buttonStyle,
                      marginTop: 'auto',
                      background: '#e8b84d',
                      color: '#111827',
                      border: 'none'
                    }}
                    onClick={() => openMatch(match)}
                  >
                    View Scorecard →
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <div style={{
          textAlign: 'center',
          color: '#73839d',
          fontSize: '12px',
          marginTop: '36px'
        }}>
          CrickZone · Public Cricket Matches
        </div>
      </div>
    </div>
  )
}
