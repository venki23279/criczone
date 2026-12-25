
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import Auth from './auth'
import LiveScoring from './livescoring'
import Analysis from './analysis'
import AIAnalysis from './aianalysis'
import PublicMatches from './publicmatches'

import {
  LayoutDashboard, Users, CalendarDays, Trophy, Wallet,
  MessageCircle, Search, Menu, X, MapPin,
  TrendingUp, Activity, Settings, LogOut, Plus,
  Trash2, RefreshCw, ChevronDown, UserRound, Brain,
  Globe
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Load Public Matches', icon: Globe },
  { name: 'Analysis', icon: TrendingUp },
  { name: 'AI Assistant', icon: Brain },
  { name: 'Teams', icon: Trophy },
  { name: 'Players', icon: Users },
  { name: 'Matches', icon: CalendarDays },
  { name: 'Wallet', icon: Wallet },
  { name: 'Messages', icon: MessageCircle },
  { name: 'Profile', icon: UserRound },
  { name: 'Settings', icon: Settings }
]

function AppButton({
  children,
  onClick,
  type = 'button',
  variant = '',
  disabled = false
}) {
  return (
    <button
      type={type}
      className={`app-button ${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

function Field({ label, children }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

function Empty({ children }) {
  return <div className="empty-state">{children}</div>
}

function Dashboard({ session }) {
  const [activePage, setActivePage] = useState('Dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const [profile, setProfile] = useState(null)
  const [teams, setTeams] = useState([])
  const [selectedTeam, setSelectedTeam] = useState('')

  const [players, setPlayers] = useState([])
  const [matches, setMatches] = useState([])
  const [scoringMatch, setScoringMatch] = useState(null)

  const [expenses, setExpenses] = useState([])
  const [posts, setPosts] = useState([])

  const [availability, setAvailability] = useState([])
  const [myPlayer, setMyPlayer] = useState(null)
  const [availabilitySaving, setAvailabilitySaving] = useState('')

  const [linkAccountPlayerId, setLinkAccountPlayerId] = useState('')
  const [linkAccountEmail, setLinkAccountEmail] = useState('')
  const [linkingAccount, setLinkingAccount] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const userId = session.user.id

  // REQUEST TRACKING
  // Prevents older requests from overwriting the latest team data.

  const selectedTeamRef = useRef('')
  const teamLoadRequestRef = useRef(0)
  const dataLoadRequestRef = useRef(0)

  const currentTeam = teams.find(
    team => team.id === selectedTeam
  )

  const isAdmin = ['owner', 'captain', 'manager'].includes(
    currentTeam?.role
  )

  const notify = (text, isError = false) => {
    setMessage(isError ? '' : text)
    setError(isError ? text : '')
  }

  // CLEAR TEAM DATA

  function clearTeamData() {
    setPlayers([])
    setMatches([])
    setExpenses([])
    setPosts([])
    setAvailability([])
    setMyPlayer(null)
    setScoringMatch(null)
  }

  // LOAD TEAM DATA
  // Only the latest request for the selected team can update state.

  async function loadTeamData(teamId, { clearFirst = false } = {}) {
    if (!teamId) {
      teamLoadRequestRef.current++
      clearTeamData()
      setLoading(false)
      return
    }

    // Ignore a request belonging to a previously selected team.
    if (selectedTeamRef.current !== teamId) return

    const requestId = ++teamLoadRequestRef.current

    if (clearFirst) {
      clearTeamData()
    }

    setLoading(true)

    try {
      const results = await Promise.all([
        supabase
          .from('players')
          .select('*')
          .eq('team_id', teamId)
          .order('created_at', { ascending: false }),

        supabase
          .from('matches')
          .select('*')
          .eq('team_id', teamId)
          .order('match_date', { ascending: true }),

        supabase
          .from('expenses')
          .select('*')
          .eq('team_id', teamId)
          .order('expense_date', { ascending: false }),

        supabase
          .from('team_posts')
          .select('*')
          .eq('team_id', teamId)
          .order('created_at', { ascending: false })
      ])

      // Check whether another request has started.
      if (requestId !== teamLoadRequestRef.current) return
      if (selectedTeamRef.current !== teamId) return

      for (const result of results) {
        if (result.error) throw result.error
      }

      const playerData = results[0].data || []
      const matchData = results[1].data || []
      const matchIds = matchData.map(match => match.id)

      let availabilityData = []

      if (matchIds.length > 0) {
        const availabilityResult = await supabase
          .from('match_availability')
          .select('*')
          .in('match_id', matchIds)

        if (availabilityResult.error) {
          throw availabilityResult.error
        }

        availabilityData = availabilityResult.data || []
      }

      // Check again after availability request.
      if (requestId !== teamLoadRequestRef.current) return
      if (selectedTeamRef.current !== teamId) return

      setPlayers(playerData)
      setMatches(matchData)
      setExpenses(results[2].data || [])
      setPosts(results[3].data || [])
      setAvailability(availabilityData)

      const linkedPlayer = playerData.find(
        player => player.user_id === userId
      )

      setMyPlayer(linkedPlayer || null)

    } catch (err) {
      if (requestId === teamLoadRequestRef.current) {
        notify(err.message || 'Unable to load team data.', true)
      }
    } finally {
      if (requestId === teamLoadRequestRef.current) {
        setLoading(false)
      }
    }
  }

  // LOAD PROFILE, MEMBERSHIPS AND TEAMS
  // This function no longer depends on selectedTeam.
  // Therefore, changing teams does not trigger duplicate loads.

  const loadData = useCallback(async (preferredTeamId = '') => {
    const requestId = ++dataLoadRequestRef.current
    let teamLoadStarted = false

    setLoading(true)
    setError('')

    try {
      const profileResult = await supabase
        .from('profiles')
        .select('full_name, phone, email')
        .eq('id', userId)
        .maybeSingle()

      if (profileResult.error) throw profileResult.error
      if (requestId !== dataLoadRequestRef.current) return

      setProfile(profileResult.data)

      const membershipResult = await supabase
        .from('team_members')
        .select('team_id, role')
        .eq('user_id', userId)

      if (membershipResult.error) throw membershipResult.error
      if (requestId !== dataLoadRequestRef.current) return

      const memberships = membershipResult.data || []
      const teamIds = memberships.map(item => item.team_id)

      if (!teamIds.length) {
        teamLoadRequestRef.current++

        selectedTeamRef.current = ''

        setTeams([])
        setSelectedTeam('')
        clearTeamData()

        return
      }

      const teamResult = await supabase
        .from('teams')
        .select('*')
        .in('id', teamIds)
        .order('created_at', { ascending: false })

      if (teamResult.error) throw teamResult.error
      if (requestId !== dataLoadRequestRef.current) return

      const teamData = (teamResult.data || []).map(team => ({
        ...team,
        role: memberships.find(
          membership => membership.team_id === team.id
        )?.role
      }))

      setTeams(teamData)

      const activeId =
        preferredTeamId && teamIds.includes(preferredTeamId)
          ? preferredTeamId
          : teamIds.includes(selectedTeamRef.current)
            ? selectedTeamRef.current
            : teamData[0]?.id || ''

      if (requestId !== dataLoadRequestRef.current) return

      selectedTeamRef.current = activeId
      setSelectedTeam(activeId)

      if (activeId) {
        teamLoadStarted = true

        await loadTeamData(activeId, {
          clearFirst: true
        })
      } else {
        clearTeamData()
      }

    } catch (err) {
      if (requestId === dataLoadRequestRef.current) {
        notify(err.message || 'Unable to load application data.', true)
      }
    } finally {
      if (
        requestId === dataLoadRequestRef.current &&
        !teamLoadStarted
      ) {
        setLoading(false)
      }
    }
  }, [userId])

  // INITIAL LOAD

  useEffect(() => {
    loadData()

    return () => {
      // Invalidate outstanding requests when component unmounts.
      dataLoadRequestRef.current++
      teamLoadRequestRef.current++
    }
  }, [loadData])

  // CHANGE TEAM
  // Immediately invalidates previous requests and clears previous data.

  async function changeTeam(teamId) {
    if (!teamId || teamId === selectedTeamRef.current) return

    selectedTeamRef.current = teamId

    // Prevent an older loadData request from changing the selection.
    dataLoadRequestRef.current++

    setSelectedTeam(teamId)
    setMessage('')
    setError('')

    clearTeamData()

    await loadTeamData(teamId)
  }

  async function logout() {
    setShowProfileMenu(false)
    await supabase.auth.signOut()
  }

  // PROFILE

  async function saveProfile(e) {
    e.preventDefault()

    const formElement = e.currentTarget
    const form = new FormData(formElement)

    const fullName = form.get('full_name')?.trim()
    const phone = form.get('phone')?.trim()

    if (!fullName) {
      return notify('Please enter your full name.', true)
    }

    setSaving(true)

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone: phone || null
        })
        .eq('id', userId)
        .select('full_name, phone, email')
        .single()

      if (error) throw error

      setProfile(data)
      notify('Profile updated successfully.')
    } catch (err) {
      notify(err.message || 'Unable to update profile.', true)
    } finally {
      setSaving(false)
    }
  }

  // TEAMS

  async function createTeam(e) {
    e.preventDefault()

    const formElement = e.currentTarget
    const form = new FormData(formElement)

    const teamName = form.get('team_name')?.trim()
    const description = form.get('description')?.trim()

    if (!teamName) {
      return notify('Enter a team name.', true)
    }

    setSaving(true)

    try {
      const { data, error } = await supabase.rpc('create_team', {
        p_team_name: teamName,
        p_description: description || null,
        p_logo_url: null
      })

      if (error) throw error

      formElement.reset()
      notify('Team created successfully! You are the team captain.')

      // Load and select the newly created team directly.
      await loadData(data || '')

    } catch (err) {
      notify(err.message || 'Unable to create team.', true)
    } finally {
      setSaving(false)
    }
  }

  // PLAYERS

  async function addPlayer(e) {
    e.preventDefault()

    const formElement = e.currentTarget

    if (!selectedTeam) {
      return notify('Create or select a team first.', true)
    }

    if (!isAdmin) {
      return notify('Only team administrators can add players.', true)
    }

    const teamId = selectedTeam
    const form = new FormData(formElement)

    const player = {
      team_id: teamId,
      player_name: form.get('player_name')?.trim(),
      player_role: form.get('player_role'),
      batting_style: form.get('batting_style') || null,
      bowling_style: form.get('bowling_style') || null,
      jersey_number: form.get('jersey_number')
        ? Number(form.get('jersey_number'))
        : null
    }

    if (!player.player_name) {
      return notify('Enter the player name.', true)
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('players')
        .insert(player)

      if (error) throw error

      formElement.reset()
      notify('Player added successfully.')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to add player.', true)
    } finally {
      setSaving(false)
    }
  }

  // LINK PLAYER ACCOUNT

  async function linkPlayerAccount(player) {
    if (!isAdmin) {
      return notify('Only team administrators can link accounts.', true)
    }

    if (!linkAccountEmail.trim()) {
      return notify('Enter the player account email.', true)
    }

    const teamId = selectedTeam
    const email = linkAccountEmail.trim().toLowerCase()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return notify('Enter a valid email address.', true)
    }

    setLinkingAccount(true)

    try {
      const { data, error } = await supabase.functions.invoke(
        'hyper-endpoint',
        {
          body: {
            player_id: player.id,
            team_id: teamId,
            email
          }
        }
      )

      if (error) {
        throw new Error(
          data?.error || error.message || 'Edge Function request failed.'
        )
      }

      if (data?.error) throw new Error(data.error)

      if (!data?.success) {
        throw new Error('Unable to confirm account linking.')
      }

      notify(`${player.player_name}'s account linked successfully.`)

      setLinkAccountPlayerId('')
      setLinkAccountEmail('')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to link this account.', true)
    } finally {
      setLinkingAccount(false)
    }
  }

  async function deletePlayer(id) {
    const teamId = selectedTeam

    if (!isAdmin || !window.confirm('Delete this player?')) return

    try {
      const { error } = await supabase
        .from('players')
        .delete()
        .eq('id', id)
        .eq('team_id', teamId)

      if (error) throw error

      notify('Player deleted.')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to delete player.', true)
    }
  }

  // MATCHES

  async function createMatch(e) {
    e.preventDefault()

    const formElement = e.currentTarget

    if (!selectedTeam) {
      return notify('Select a team first.', true)
    }

    if (!isAdmin) {
      return notify('Only team administrators can create matches.', true)
    }

    const teamId = selectedTeam
    const form = new FormData(formElement)

    const match = {
      team_id: teamId,
      opponent_name: form.get('opponent_name')?.trim(),
      match_date: form.get('match_date'),
      venue: form.get('venue')?.trim() || null,
      match_format: form.get('match_format'),
      visibility: form.get('visibility') || 'private',
      status: 'upcoming',
      created_by: userId
    }

    if (!match.opponent_name || !match.match_date) {
      return notify('Enter the opponent and match date.', true)
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('matches')
        .insert(match)

      if (error) throw error

      formElement.reset()

      notify(
        match.visibility === 'public'
          ? 'Public match created successfully.'
          : 'Private match created successfully.'
      )

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to create match.', true)
    } finally {
      setSaving(false)
    }
  }

  function getMatchAvailability(matchId) {
    return availability.filter(item => item.match_id === matchId)
  }

  function getMyAvailability(matchId) {
    if (!myPlayer) return null

    return availability.find(
      item =>
        item.match_id === matchId &&
        item.player_id === myPlayer.id
    )
  }

  async function respondToAvailability(matchId, status) {
    if (!myPlayer) {
      return notify(
        'Your account is not linked to a player profile in this team. Please contact your team captain.',
        true
      )
    }

    if (!['available', 'unavailable', 'maybe'].includes(status)) {
      return notify('Invalid availability response.', true)
    }

    const teamId = selectedTeam
    const playerId = myPlayer.id

    setAvailabilitySaving(matchId)

    try {
      const { data, error } = await supabase
        .from('match_availability')
        .upsert({
          match_id: matchId,
          player_id: playerId,
          status,
          responded_by: userId,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'match_id,player_id'
        })
        .select()
        .single()

      if (error) throw error

      if (selectedTeamRef.current === teamId) {
        setAvailability(previous => {
          const existing = previous.find(
            item =>
              item.match_id === matchId &&
              item.player_id === playerId
          )

          if (existing) {
            return previous.map(item =>
              item.id === existing.id ? data : item
            )
          }

          return [...previous, data]
        })
      }

      notify(
        status === 'available'
          ? 'You marked yourself as available.'
          : status === 'unavailable'
            ? 'You marked yourself as unavailable.'
            : 'You selected Maybe.'
      )
    } catch (err) {
      notify(err.message || 'Unable to save your availability.', true)
    } finally {
      setAvailabilitySaving('')
    }
  }

  async function deleteMatch(id) {
    const teamId = selectedTeam

    if (!isAdmin || !window.confirm('Delete this match?')) return

    try {
      const { error } = await supabase
        .from('matches')
        .delete()
        .eq('id', id)
        .eq('team_id', teamId)

      if (error) throw error

      notify('Match deleted.')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to delete match.', true)
    }
  }

  // WALLET

  async function addExpense(e) {
    e.preventDefault()

    const formElement = e.currentTarget
    const form = new FormData(formElement)

    if (!selectedTeam) {
      return notify('Select a team first.', true)
    }

    const teamId = selectedTeam

    const expense = {
      team_id: teamId,
      description: form.get('description')?.trim(),
      amount: Number(form.get('amount')),
      category: form.get('category'),
      paid_by: userId,
      expense_date: form.get('expense_date')
    }

    if (!expense.description || !expense.amount || expense.amount <= 0) {
      return notify('Enter a valid description and amount.', true)
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('expenses')
        .insert(expense)

      if (error) throw error

      formElement.reset()
      notify('Expense recorded.')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to record expense.', true)
    } finally {
      setSaving(false)
    }
  }

  async function deleteExpense(id) {
    const teamId = selectedTeam

    if (!isAdmin) {
      return notify('Only team administrators can delete expenses.', true)
    }

    if (!window.confirm('Delete this expense?')) return

    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id)
        .eq('team_id', teamId)

      if (error) throw error

      notify('Expense deleted.')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to delete expense.', true)
    }
  }

  // TEAM POSTS

  async function addPost(e) {
    e.preventDefault()

    const formElement = e.currentTarget
    const form = new FormData(formElement)

    if (!selectedTeam) {
      return notify('Select a team first.', true)
    }

    const teamId = selectedTeam

    const post = {
      team_id: teamId,
      author_id: userId,
      title: form.get('title')?.trim(),
      content: form.get('content')?.trim(),
      post_type: 'announcement'
    }

    if (!post.title || !post.content) {
      return notify('Enter a title and message.', true)
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('team_posts')
        .insert(post)

      if (error) throw error

      formElement.reset()
      notify('Post published.')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to publish post.', true)
    } finally {
      setSaving(false)
    }
  }

  async function deletePost(id, authorId) {
    const teamId = selectedTeam

    if (authorId !== userId && !isAdmin) return
    if (!window.confirm('Delete this post?')) return

    try {
      const { error } = await supabase
        .from('team_posts')
        .delete()
        .eq('id', id)
        .eq('team_id', teamId)

      if (error) throw error

      notify('Post deleted.')

      if (selectedTeamRef.current === teamId) {
        await loadTeamData(teamId)
      }
    } catch (err) {
      notify(err.message || 'Unable to delete post.', true)
    }
  }

  // DASHBOARD CALCULATIONS

  const filteredPlayers = players.filter(player =>
    player.player_name?.toLowerCase().includes(search.toLowerCase())
  )

  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  const playedMatches = matches.filter(
    match => match.status === 'completed'
  ).length

  const upcomingMatches = matches.filter(
    match => match.status === 'upcoming'
  )

  // PAGE CONTENT

  function pageContent() {
    if (activePage === 'Load Public Matches') {
      return <PublicMatches />
    }

    if (activePage === 'Dashboard') {
      return (
        <>
          <section className="welcome-section">
            <div>
              <p className="eyebrow">WELCOME TO CRICKZONE</p>
              <h1>Hello, {profile?.full_name || 'Cricket Player'}!</h1>
              <p>Connect. Play. Compete.</p>
            </div>
            <div className="welcome-icon">
              <Trophy size={58} />
            </div>
          </section>

          <section className="stats-grid">
            {[
              ['Total Players', players.length, Users],
              ['Matches Played', playedMatches, CalendarDays],
              ['My Teams', teams.length, Trophy],
              ['Total Expenses', `₹${totalExpenses.toLocaleString('en-IN')}`, Wallet]
            ].map(([label, value, Icon]) => (
              <article className="stat-card" key={label}>
                <div className="stat-icon"><Icon size={23} /></div>
                <h2>{value}</h2>
                <p>{label}</p>
              </article>
            ))}
          </section>

          <section className="content-grid">
            <article className="panel">
              <div className="panel-heading">
                <h2>Upcoming Matches</h2>
                <CalendarDays />
              </div>

              {upcomingMatches.slice(0, 4).map(match => (
                <div className="match-row" key={match.id}>
                  <div>
                    <strong>vs {match.opponent_name}</strong>
                    <p>
                      <MapPin size={14} />
                      {match.venue || 'Venue not set'}
                    </p>
                  </div>
                  <span>
                    {match.match_date
                      ? new Date(match.match_date).toLocaleDateString()
                      : 'Date not set'}
                  </span>
                </div>
              ))}

              {!upcomingMatches.length && (
                <Empty>No upcoming matches yet.</Empty>
              )}

              <AppButton
                variant="text-button"
                onClick={() => setActivePage('Matches')}
              >
                View matches
              </AppButton>
            </article>

            <article className="panel">
              <div className="panel-heading">
                <h2>Recent Team Posts</h2>
                <Activity />
              </div>

              {posts.slice(0, 4).map(post => (
                <div className="post-preview" key={post.id}>
                  <strong>{post.title}</strong>
                  <p>{post.content}</p>
                </div>
              ))}

              {!posts.length && (
                <Empty>Your team activity will appear here.</Empty>
              )}

              <AppButton
                variant="text-button"
                onClick={() => setActivePage('Messages')}
              >
                Open community
              </AppButton>
            </article>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h2>Quick Actions</h2>
              <TrendingUp />
            </div>

            <div className="quick-actions">
              <AppButton onClick={() => setActivePage('Players')}>
                <Plus size={17} /> Players
              </AppButton>

              <AppButton onClick={() => setActivePage('Matches')}>
                <CalendarDays size={17} /> Matches
              </AppButton>

              <AppButton onClick={() => setActivePage('Teams')}>
                <Trophy size={17} /> Teams
              </AppButton>

              <AppButton onClick={() => setActivePage('Analysis')}>
                <TrendingUp size={17} /> Analysis
              </AppButton>

              <AppButton onClick={() => setActivePage('AI Assistant')}>
                <Brain size={17} /> AI Assistant
              </AppButton>

              <AppButton onClick={() => setActivePage('Load Public Matches')}>
                <Globe size={17} /> Load Public Matches
              </AppButton>
            </div>
          </section>
        </>
      )
    }

    if (activePage === 'Analysis') {
      return (
        <Analysis
          team={currentTeam}
          matches={matches}
          players={players}
        />
      )
    }

    if (activePage === 'AI Assistant') {
      return <AIAnalysis team={currentTeam} />
    }

    if (activePage === 'Teams') {
      return (
        <section className="page-grid">
          <article className="panel">
            <div className="panel-heading">
              <h2>Create a Team</h2>
              <Plus />
            </div>

            <form onSubmit={createTeam} className="app-form">
              <Field label="Team name">
                <input name="team_name" placeholder="Enter team name" required />
              </Field>

              <Field label="Description">
                <textarea
                  name="description"
                  placeholder="Tell us about your team"
                  rows="3"
                />
              </Field>

              <AppButton type="submit" disabled={saving}>
                {saving ? 'Creating...' : 'Create Team'}
              </AppButton>
            </form>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>My Teams</h2>
              <Trophy />
            </div>

            {teams.length ? teams.map(team => (
              <button
                type="button"
                className={`team-card ${selectedTeam === team.id ? 'selected' : ''}`}
                key={team.id}
                onClick={() => changeTeam(team.id)}
              >
                <span className="team-emblem"><Trophy /></span>
                <span className="team-details">
                  <strong>{team.team_name}</strong>
                  <small>
                    {team.role || 'Member'} · {team.description || 'Cricket team'}
                  </small>
                </span>
                {selectedTeam === team.id && (
                  <span className="selected-label">Selected</span>
                )}
              </button>
            )) : (
              <Empty>You haven't joined or created a team yet.</Empty>
            )}
          </article>
        </section>
      )
    }

    if (activePage === 'Players') {
      return (
        <>
          <article className="panel">
            <div className="panel-heading">
              <h2>Team Players</h2>
              <Users />
            </div>

            <div className="toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search players..."
                />
              </div>
              <span>{players.length} players</span>
            </div>

            {isAdmin && (
              <form onSubmit={addPlayer} className="app-form form-grid">
                <Field label="Player name">
                  <input name="player_name" placeholder="Full name" required />
                </Field>

                <Field label="Player role">
                  <select name="player_role">
                    <option value="Batsman">Batsman</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-rounder">All-rounder</option>
                    <option value="Wicket-keeper">Wicket-keeper</option>
                  </select>
                </Field>

                <Field label="Batting style">
                  <select name="batting_style">
                    <option value="">Not specified</option>
                    <option>Right-hand</option>
                    <option>Left-hand</option>
                  </select>
                </Field>

                <Field label="Bowling style">
                  <input name="bowling_style" placeholder="e.g. Right-arm fast" />
                </Field>

                <Field label="Jersey number">
                  <input
                    name="jersey_number"
                    type="number"
                    min="1"
                    max="999"
                    placeholder="Optional"
                  />
                </Field>

                <div className="form-action">
                  <AppButton type="submit" disabled={saving}>
                    <Plus size={17} /> Add Player
                  </AppButton>
                </div>
              </form>
            )}
          </article>

          <section className="player-grid">
            {filteredPlayers.map(player => (
              <article className="player-card" key={player.id}>
                <div className="player-avatar">
                  {player.player_name?.charAt(0)?.toUpperCase()}
                </div>

                <div className="player-info">
                  <strong>{player.player_name}</strong>
                  <span>{player.player_role || 'Player'}</span>
                  <small>
                    {player.batting_style || 'Batting N/A'} · {player.bowling_style || 'Bowling N/A'}
                  </small>
                  {player.user_id ? (
                    <small style={{ color: '#22c55e' }}>✓ Account linked</small>
                  ) : (
                    <small style={{ color: '#f59e0b' }}>Account not linked</small>
                  )}
                </div>

                {isAdmin && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {!player.user_id && (
                      <AppButton
                        variant="text-button"
                        onClick={() => {
                          setLinkAccountPlayerId(
                            linkAccountPlayerId === player.id ? '' : player.id
                          )
                          setLinkAccountEmail('')
                        }}
                      >
                        Link Account
                      </AppButton>
                    )}

                    <button
                      className="icon-button danger"
                      onClick={() => deletePlayer(player.id)}
                      aria-label="Delete player"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                )}

                {isAdmin && linkAccountPlayerId === player.id && (
                  <div style={{
                    flexBasis: '100%',
                    width: '100%',
                    marginTop: '12px',
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'rgba(128,128,128,0.08)'
                  }}>
                    <strong>Link CrickZone Account</strong>
                    <p style={{ fontSize: '13px', margin: '8px 0' }}>
                      Enter the email address this player uses to log in.
                    </p>

                    <input
                      type="email"
                      value={linkAccountEmail}
                      onChange={e => setLinkAccountEmail(e.target.value)}
                      placeholder="player@example.com"
                      style={{ width: '100%', marginBottom: '10px' }}
                    />

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <AppButton
                        disabled={linkingAccount}
                        onClick={() => linkPlayerAccount(player)}
                      >
                        {linkingAccount ? 'Linking...' : 'Confirm Link'}
                      </AppButton>

                      <AppButton
                        variant="text-button"
                        disabled={linkingAccount}
                        onClick={() => {
                          setLinkAccountPlayerId('')
                          setLinkAccountEmail('')
                        }}
                      >
                        Cancel
                      </AppButton>
                    </div>
                  </div>
                )}
              </article>
            ))}

            {!filteredPlayers.length && (
              <Empty>No players found for this team.</Empty>
            )}
          </section>
        </>
      )
    }

    if (activePage === 'Matches') {
      if (scoringMatch) {
        return (
          <LiveScoring
            match={scoringMatch}
            team={currentTeam}
            players={players}
            isAdmin={isAdmin}
            onBack={() => setScoringMatch(null)}
          />
        )
      }

      return (
        <>
          {isAdmin && (
            <article className="panel">
              <div className="panel-heading">
                <h2>Create Match</h2>
                <Plus />
              </div>

              <form onSubmit={createMatch} className="app-form form-grid">
                <Field label="Opponent">
                  <input name="opponent_name" placeholder="Opponent team" required />
                </Field>

                <Field label="Date and time">
                  <input name="match_date" type="datetime-local" required />
                </Field>

                <Field label="Venue">
                  <input name="venue" placeholder="Ground / stadium" />
                </Field>

                <Field label="Format">
                  <select name="match_format">
                    <option value="T20">T20</option>
                    <option value="ODI">ODI</option>
                    <option value="Test">Test</option>
                    <option value="T10">T10</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>

                <Field label="Match Visibility">
                  <select name="visibility" defaultValue="private">
                    <option value="private">
                      Private - Team members only
                    </option>
                    <option value="public">
                      Public - Everyone can view
                    </option>
                  </select>
                </Field>

                <div className="form-action">
                  <AppButton type="submit" disabled={saving}>
                    <Plus size={17} /> Create Match
                  </AppButton>
                </div>
              </form>
            </article>
          )}

          <article className="panel">
            <div className="panel-heading">
              <h2>Team Matches</h2>
              <CalendarDays />
            </div>

            {matches.map(match => {
              const matchResponses = getMatchAvailability(match.id)
              const availableCount = matchResponses.filter(item => item.status === 'available').length
              const unavailableCount = matchResponses.filter(item => item.status === 'unavailable').length
              const maybeCount = matchResponses.filter(item => item.status === 'maybe').length
              const myResponse = getMyAvailability(match.id)

              return (
                <div className="match-card" key={match.id}>
                  <div className="match-date">
                    <strong>
                      {match.match_date
                        ? new Date(match.match_date).toLocaleDateString('en-IN', { day: '2-digit' })
                        : '--'}
                    </strong>
                    <span>
                      {match.match_date
                        ? new Date(match.match_date).toLocaleDateString('en-IN', { month: 'short' })
                        : 'TBD'}
                    </span>
                  </div>

                  <div className="match-details">
                    <strong>
                      {currentTeam?.team_name || 'My Team'} vs {match.opponent_name}
                    </strong>
                    <p>
                      <MapPin size={14} />
                      {match.venue || 'Venue not specified'}
                    </p>
                    <small>
                      {match.match_format} · {match.status} ·{' '}
                      {match.visibility === 'public'
                        ? '🌍 Public'
                        : '🔒 Private'}
                    </small>
                  </div>

                  <div className="match-result">
                    {match.status === 'completed'
                      ? `${match.team_score ?? 0} - ${match.opponent_score ?? 0}`
                      : 'Scheduled'}
                  </div>

                  <div
                    className="availability-section"
                    style={{
                      flexBasis: '100%',
                      width: '100%',
                      marginTop: '14px',
                      padding: '14px',
                      borderRadius: '10px',
                      background: 'rgba(128, 128, 128, 0.08)'
                    }}
                  >
                    <strong>Player Availability</strong>

                    <div
                      className="availability-counts"
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '12px',
                        margin: '10px 0',
                        fontSize: '13px'
                      }}
                    >
                      <span>🟢 Available: {availableCount}</span>
                      <span>🔴 Unavailable: {unavailableCount}</span>
                      <span>🟡 Maybe: {maybeCount}</span>
                    </div>

                    {myPlayer ? (
                      <>
                        <p style={{ margin: '8px 0', fontSize: '13px' }}>
                          Your response:{' '}
                          <strong>
                            {myResponse
                              ? myResponse.status.charAt(0).toUpperCase() + myResponse.status.slice(1)
                              : 'Not responded'}
                          </strong>
                        </p>

                        <div
                          className="availability-actions"
                          style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
                        >
                          <AppButton
                            disabled={availabilitySaving === match.id}
                            variant={myResponse?.status === 'available' ? '' : 'text-button'}
                            onClick={() => respondToAvailability(match.id, 'available')}
                          >
                            {availabilitySaving === match.id ? 'Saving...' : '✓ Available'}
                          </AppButton>

                          <AppButton
                            disabled={availabilitySaving === match.id}
                            variant={myResponse?.status === 'unavailable' ? '' : 'text-button'}
                            onClick={() => respondToAvailability(match.id, 'unavailable')}
                          >
                            ✕ Unavailable
                          </AppButton>

                          <AppButton
                            disabled={availabilitySaving === match.id}
                            variant={myResponse?.status === 'maybe' ? '' : 'text-button'}
                            onClick={() => respondToAvailability(match.id, 'maybe')}
                          >
                            ? Maybe
                          </AppButton>
                        </div>
                      </>
                    ) : (
                      <p style={{ fontSize: '13px', margin: '8px 0' }}>
                        Your account is not linked to a player profile in this team.
                        Contact your team captain to link your player profile.
                      </p>
                    )}

                    {isAdmin && matchResponses.length > 0 && (
                      <div style={{ marginTop: '14px' }}>
                        <strong style={{ fontSize: '13px' }}>Player Responses</strong>

                        <div style={{ marginTop: '8px' }}>
                          {matchResponses.map(response => {
                            const responsePlayer = players.find(
                              player => player.id === response.player_id
                            )

                            return (
                              <div
                                key={response.id}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  gap: '10px',
                                  padding: '7px 0',
                                  borderBottom: '1px solid rgba(128,128,128,0.15)',
                                  fontSize: '13px'
                                }}
                              >
                                <span>{responsePlayer?.player_name || 'Player'}</span>
                                <strong>
                                  {response.status.charAt(0).toUpperCase() + response.status.slice(1)}
                                </strong>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {isAdmin && matchResponses.length === 0 && (
                      <p style={{ fontSize: '13px', margin: '8px 0' }}>
                        No players have responded yet.
                      </p>
                    )}
                  </div>

                  <AppButton
                    onClick={() => setScoringMatch(match)}
                    variant="text-button"
                  >
                    Live Score
                  </AppButton>

                  {isAdmin && (
                    <button
                      className="icon-button danger"
                      onClick={() => deleteMatch(match.id)}
                      aria-label="Delete match"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>
              )
            })}

            {!matches.length && <Empty>No matches scheduled yet.</Empty>}
          </article>
        </>
      )
    }

    if (activePage === 'Wallet') {
      return (
        <>
          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-icon"><Wallet /></div>
              <h2>₹{totalExpenses.toLocaleString('en-IN')}</h2>
              <p>Total Team Expenses</p>
            </article>

            <article className="stat-card">
              <div className="stat-icon"><Activity /></div>
              <h2>{expenses.length}</h2>
              <p>Expense Records</p>
            </article>
          </section>

          <article className="panel">
            <div className="panel-heading">
              <h2>Add Expense</h2>
              <Plus />
            </div>

            <form onSubmit={addExpense} className="app-form form-grid">
              <Field label="Description">
                <input name="description" placeholder="e.g. Ground booking" required />
              </Field>

              <Field label="Amount (₹)">
                <input name="amount" type="number" min="1" step="0.01" required />
              </Field>

              <Field label="Category">
                <select name="category">
                  <option value="Ground">Ground</option>
                  <option value="Equipment">Equipment</option>
                  <option value="Tournament">Tournament</option>
                  <option value="Travel">Travel</option>
                  <option value="Other">Other</option>
                </select>
              </Field>

              <Field label="Date">
                <input
                  name="expense_date"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  required
                />
              </Field>

              <div className="form-action">
                <AppButton type="submit" disabled={saving}>
                  <Plus size={17} /> Record Expense
                </AppButton>
              </div>
            </form>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>Expense History</h2>
              <Wallet />
            </div>

            {expenses.map(item => (
              <div className="expense-row" key={item.id}>
                <div>
                  <strong>{item.description}</strong>
                  <small>{item.category} · {item.expense_date}</small>
                </div>

                <strong>
                  ₹{Number(item.amount).toLocaleString('en-IN')}
                </strong>

                {isAdmin && (
                  <button
                    className="icon-button danger"
                    onClick={() => deleteExpense(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}

            {!expenses.length && <Empty>No expenses recorded yet.</Empty>}
          </article>
        </>
      )
    }

    if (activePage === 'Messages') {
      return (
        <>
          <article className="panel">
            <div className="panel-heading">
              <h2>Team Community</h2>
              <MessageCircle />
            </div>

            <form onSubmit={addPost} className="app-form">
              <Field label="Post title">
                <input name="title" placeholder="Announcement title" required />
              </Field>

              <Field label="Message">
                <textarea
                  name="content"
                  rows="4"
                  placeholder="Write an update for your team..."
                  required
                />
              </Field>

              <AppButton type="submit" disabled={saving}>
                Publish Post
              </AppButton>
            </form>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>Team Posts</h2>
              <Activity />
            </div>

            {posts.map(post => (
              <div className="community-post" key={post.id}>
                <div className="post-heading">
                  <strong>{post.title}</strong>

                  {(post.author_id === userId || isAdmin) && (
                    <button
                      className="icon-button danger"
                      onClick={() => deletePost(post.id, post.author_id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <p>{post.content}</p>
                <small>{new Date(post.created_at).toLocaleString()}</small>
              </div>
            ))}

            {!posts.length && (
              <Empty>No posts yet. Start the conversation!</Empty>
            )}
          </article>
        </>
      )
    }

    if (activePage === 'Profile') {
      return (
        <section className="page-grid">
          <article className="panel">
            <div className="panel-heading">
              <h2>My Profile</h2>
              <UserRound />
            </div>

            <div className="profile-summary">
              <div className="large-avatar">
                {(profile?.full_name || session.user.email || 'C')
                  .charAt(0).toUpperCase()}
              </div>

              <div>
                <h2>{profile?.full_name || 'CrickZone User'}</h2>
                <p>{session.user.email}</p>
              </div>
            </div>

            <form onSubmit={saveProfile} className="app-form">
              <Field label="Full Name">
                <input
                  key={profile?.full_name || 'empty-name'}
                  name="full_name"
                  defaultValue={profile?.full_name || ''}
                  placeholder="Enter your full name"
                  required
                />
              </Field>

              <Field label="Email Address">
                <input
                  type="email"
                  value={session.user.email || ''}
                  disabled
                />
              </Field>

              <Field label="Phone Number">
                <input
                  key={profile?.phone || 'empty-phone'}
                  name="phone"
                  type="tel"
                  defaultValue={profile?.phone || ''}
                  placeholder="Enter your phone number"
                />
              </Field>

              <AppButton type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </AppButton>
            </form>
          </article>
        </section>
      )
    }

    if (activePage === 'Settings') {
      return (
        <article className="panel">
          <div className="panel-heading">
            <h2>Account Settings</h2>
            <Settings />
          </div>

          <div className="profile-summary">
            <div className="large-avatar">
              {(profile?.full_name || session.user.email || 'C')
                .charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>{profile?.full_name || 'CrickZone User'}</h2>
              <p>{session.user.email}</p>
            </div>
          </div>

          <div className="settings-row">
            <span>Account email</span>
            <strong>{session.user.email}</strong>
          </div>

          <div className="settings-row">
            <span>Current team</span>
            <strong>{currentTeam?.team_name || 'No team selected'}</strong>
          </div>

          <div className="settings-row">
            <span>Team role</span>
            <strong>{currentTeam?.role || 'Not a member'}</strong>
          </div>

          <AppButton variant="danger-button" onClick={logout}>
            <LogOut size={17} /> Sign out
          </AppButton>
        </article>
      )
    }

    return <Empty>Section not found.</Empty>
  }

  // MAIN LAYOUT

  
  // MAIN LAYOUT

  return (
    <div className="app-shell criczone-redesign">
      <style>{`
        .criczone-redesign {
          --cz-green: #087f5b;
          --cz-dark: #102b27;
          --cz-muted: #71827d;
          background: #f4f8f6;
        }

        .criczone-redesign .sidebar {
          background: #102b27;
          color: white;
          border-right: 1px solid rgba(255,255,255,.06);
        }

        .criczone-redesign .brand {
          padding: 25px 22px;
          color: white;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .criczone-redesign .brand svg {
          color: #49d49a;
        }

        .criczone-redesign .nav-heading {
          color: #8da59c;
          letter-spacing: 1.5px;
          font-size: 10px;
          font-weight: 800;
        }

        .criczone-redesign .nav-link {
          border-radius: 11px;
          margin: 4px 12px;
          width: calc(100% - 24px);
          color: #c2d2cc;
          transition: .2s ease;
        }

        .criczone-redesign .nav-link:hover {
          background: rgba(255,255,255,.08);
          color: white;
        }

        .criczone-redesign .nav-link.active {
          background: #087f5b;
          color: white;
          box-shadow: 0 5px 15px rgba(0,0,0,.15);
        }

        .criczone-redesign .main-area {
          background: #f4f8f6;
          min-width: 0;
        }

        .criczone-redesign .topbar {
          min-height: 86px;
          padding: 14px 28px;
          background: rgba(255,255,255,.96);
          border-bottom: 1px solid #e5eee9;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          position: sticky;
          top: 0;
          z-index: 30;
          box-shadow: 0 3px 15px rgba(16,43,39,.035);
        }

        .criczone-redesign .top-left {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
        }

        .criczone-redesign .top-left h2 {
          margin: 0;
          font-size: 21px;
          color: #102b27;
          font-weight: 850;
          letter-spacing: -.5px;
        }

        .criczone-redesign .top-left p {
          margin: 5px 0 0;
          color: #82918b;
          font-size: 12px;
        }

        .criczone-redesign .topbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .cz-team-selector {
          height: 46px;
          min-width: 190px;
          max-width: 260px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 12px;
          background: #f2f8f5;
          border: 1px solid #dcece3;
          border-radius: 13px;
          color: #087f5b;
          position: relative;
          cursor: pointer;
        }

        .cz-team-selector select {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #173b30;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          appearance: none;
          padding-right: 15px;
        }

        .cz-team-selector select:disabled {
          opacity: .6;
          cursor: wait;
        }

        .cz-team-selector select option {
          color: #173b30;
          background: white;
        }

        .cz-refresh-button {
          height: 44px;
          width: 44px;
          border: 1px solid #e0eae4;
          border-radius: 13px;
          background: white;
          color: #087f5b;
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: .2s ease;
        }

        .cz-refresh-button:hover:not(:disabled) {
          background: #eaf7f0;
          border-color: #a9d9bd;
          transform: rotate(12deg);
        }

        .cz-refresh-button:disabled {
          opacity: .55;
          cursor: wait;
        }

        .cz-spinning {
          animation: cz-spin 1s linear infinite;
        }

        @keyframes cz-spin {
          to { transform: rotate(360deg); }
        }

        .criczone-redesign .profile-menu-container {
          position: relative;
        }

        .cz-profile-trigger {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 5px 10px 5px 5px;
          border: 1px solid #e4ece7;
          border-radius: 15px;
          background: white;
          cursor: pointer;
          text-align: left;
          transition: .2s ease;
        }

        .cz-profile-trigger:hover,
        .cz-profile-trigger[aria-expanded="true"] {
          background: #f1f8f4;
          border-color: #b9ddc8;
        }

        .cz-profile-avatar {
          width: 37px;
          height: 37px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          color: white;
          background: linear-gradient(135deg,#087f5b,#21b77c);
          font-size: 15px;
          font-weight: 850;
          flex-shrink: 0;
        }

        .cz-profile-name {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .cz-profile-name strong {
          color: #183a30;
          font-size: 12px;
          max-width: 115px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .cz-profile-name small {
          color: #81918a;
          font-size: 10px;
        }

        .cz-profile-trigger > svg {
          color: #82918b;
        }

        .criczone-redesign .profile-dropdown {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          width: 245px;
          padding: 9px;
          background: white;
          border: 1px solid #e5eee9;
          border-radius: 16px;
          box-shadow: 0 15px 40px rgba(16,43,39,.14);
          z-index: 100;
          animation: cz-dropdown .18s ease;
        }

        @keyframes cz-dropdown {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .criczone-redesign .dropdown-user-info {
          padding: 12px;
          border-bottom: 1px solid #edf2ef;
          margin-bottom: 6px;
          display: flex;
          flex-direction: column;
          gap: 5px;
          overflow: hidden;
        }

        .criczone-redesign .dropdown-user-info strong {
          color: #173b30;
          font-size: 14px;
        }

        .criczone-redesign .dropdown-user-info small {
          color: #82918b;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .criczone-redesign .profile-dropdown button {
          width: 100%;
          padding: 11px;
          display: flex;
          align-items: center;
          gap: 10px;
          border: 0;
          border-radius: 10px;
          background: transparent;
          color: #304c41;
          font-size: 13px;
          cursor: pointer;
          text-align: left;
        }

        .criczone-redesign .profile-dropdown button:hover {
          background: #f0f7f3;
        }

        .criczone-redesign .profile-dropdown .dropdown-logout {
          color: #dc4545;
        }

        .criczone-redesign .page-content {
          padding: 27px;
        }

        .criczone-redesign .panel,
        .criczone-redesign .stat-card,
        .criczone-redesign .player-card,
        .criczone-redesign .match-card {
          border: 1px solid #e6eee9;
          border-radius: 17px;
          box-shadow: 0 4px 16px rgba(16,43,39,.035);
        }

        .criczone-redesign .panel {
          background: white;
        }

        .criczone-redesign .stat-card {
          background: white;
        }

        .criczone-redesign .welcome-section {
          border-radius: 20px;
          background: linear-gradient(115deg,#102b27,#087f5b);
          color: white;
          padding: 30px;
          overflow: hidden;
        }

        .criczone-redesign .welcome-section h1 {
          color: white;
        }

        .criczone-redesign .welcome-section p {
          color: #d1e9dd;
        }

        .criczone-redesign .welcome-icon {
          color: #a8edc7;
        }

        .criczone-redesign .app-button {
          border-radius: 10px;
          transition: .2s ease;
        }

        .criczone-redesign .app-button:hover {
          transform: translateY(-1px);
        }

        @media(max-width: 760px) {
          .criczone-redesign .topbar {
            padding: 12px 14px;
            min-height: 75px;
            flex-wrap: wrap;
            gap: 12px;
          }

          .criczone-redesign .top-left {
            flex: 1;
          }

          .criczone-redesign .top-left h2 {
            font-size: 17px;
          }

          .criczone-redesign .top-left p {
            font-size: 10px;
          }

          .criczone-redesign .topbar-right {
            width: 100%;
            justify-content: flex-end;
            gap: 8px;
          }

          .cz-team-selector {
            flex: 1;
            min-width: 0;
            max-width: none;
            height: 42px;
          }

          .cz-refresh-button {
            width: 42px;
            height: 42px;
            flex-shrink: 0;
          }

          .cz-profile-trigger {
            height: 42px;
            padding: 3px;
          }

          .cz-profile-avatar {
            width: 34px;
            height: 34px;
          }

          .cz-profile-name {
            display: none;
          }

          .cz-profile-trigger > svg {
            display: none;
          }

          .criczone-redesign .page-content {
            padding: 15px;
          }
        }

        @media(max-width: 380px) {
          .cz-team-selector {
            gap: 6px;
            padding: 0 8px;
          }

          .cz-team-selector select {
            font-size: 11px;
          }

          .criczone-redesign .topbar-right {
            gap: 6px;
          }
        }
      `}</style>

      {mobileMenu && (
        <button
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <Trophy size={27} />
          <span>CRICKZONE</span>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close navigation"
          >
            <X />
          </button>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <nav className="sidebar-nav">
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-link ${activePage === item.name ? 'active' : ''}`}
                onClick={() => {
                  setActivePage(item.name)
                  setMobileMenu(false)
                  setShowProfileMenu(false)
                  setSearch('')
                  setScoringMatch(null)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">
              {(profile?.full_name || 'C').charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{profile?.full_name || 'CrickZone User'}</strong>
              <small>Player account</small>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button
              className="menu-toggle"
              onClick={() => setMobileMenu(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </button>

            <div>
              <h2>{activePage}</h2>
              <p>Welcome to your cricket community</p>
            </div>
          </div>

          <div className="topbar-right">
            {teams.length > 0 && (
              <label className="cz-team-selector">
                <Trophy size={18} />

                <select
                  value={selectedTeam}
                  onChange={e => changeTeam(e.target.value)}
                  disabled={loading}
                  aria-label="Select team"
                >
                  {teams.map(team => (
                    <option key={team.id} value={team.id}>
                      {team.team_name}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} />
              </label>
            )}

            <button
              className="cz-refresh-button"
              onClick={() => loadData()}
              title="Refresh application data"
              aria-label="Refresh data"
              disabled={loading}
            >
              <RefreshCw
                size={18}
                className={loading ? 'cz-spinning' : ''}
              />
            </button>

            <div className="profile-menu-container">
              <button
                className="cz-profile-trigger"
                type="button"
                onClick={() => setShowProfileMenu(prev => !prev)}
                title="Account menu"
                aria-expanded={showProfileMenu}
              >
                <span className="cz-profile-avatar">
                  {(profile?.full_name || session.user.email || 'C')
                    .charAt(0).toUpperCase()}
                </span>

                <span className="cz-profile-name">
                  <strong>
                    {profile?.full_name || 'CrickZone User'}
                  </strong>
                  <small>Player account</small>
                </span>

                <ChevronDown size={15} />
              </button>

              {showProfileMenu && (
                <div className="profile-dropdown">
                  <div className="dropdown-user-info">
                    <strong>
                      {profile?.full_name || 'CrickZone User'}
                    </strong>
                    <small>{session.user.email}</small>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('Profile')
                      setShowProfileMenu(false)
                      setScoringMatch(null)
                    }}
                  >
                    <UserRound size={17} />
                    My Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('Settings')
                      setShowProfileMenu(false)
                      setScoringMatch(null)
                    }}
                  >
                    <Settings size={17} />
                    Settings
                  </button>

                  <button
                    type="button"
                    className="dropdown-logout"
                    onClick={logout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          {message && (
            <div className="notice success-notice">
              {message}
              <button onClick={() => setMessage('')}>×</button>
            </div>
          )}

          {error && (
            <div className="notice error-notice">
              {error}
              <button onClick={() => setError('')}>×</button>
            </div>
          )}

          {loading
            ? <div className="loading-state">Loading CrickZone...</div>
            : pageContent()}
        </div>

        <footer className="footer">
          CRICKZONE · PLAY TOGETHER
        </footer>
      </main>
    </div>
  )
}


              
// AUTHENTICATION

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let mounted = true

    async function initializeAuth() {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (error) throw error

        if (mounted) {
          setSession(data.session)
        }
      } catch (err) {
        if (mounted) {
          setAuthError(err.message)
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // PUBLIC ROUTE: works without login

  if (window.location.hash === '#live') {
    return <PublicMatches />
  }

  if (loading) {
    return (
      <div className="loading-screen">
        Loading CrickZone...
      </div>
    )
  }

  if (authError) {
    return (
      <div className="loading-screen">
        <h2>Authentication error</h2>
        <p>{authError}</p>

        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  }

  return session
    ? <Dashboard session={session} />
    : <Auth />
}
