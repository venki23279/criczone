
import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import Auth from './auth'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Trophy,
  Wallet,
  MessageCircle,
  Bell,
  Search,
  Menu,
  X,
  ChevronRight,
  MapPin,
  Clock3,
  TrendingUp,
  Activity,
  Settings,
  LogOut,
  Plus,
  CalendarCheck
} from 'lucide-react'

// DEMO PLAYER DATA
const players = [
  { id: 1, name: 'Anand Reddy', role: 'Batter', number: 10, runs: 842, wickets: 2, avg: 42.1 },
  { id: 2, name: 'Rahul Kumar', role: 'All-rounder', number: 7, runs: 625, wickets: 18, avg: 31.2 },
  { id: 3, name: 'Sai Teja', role: 'Bowler', number: 18, runs: 112, wickets: 27, avg: 14.0 },
  { id: 4, name: 'Kiran Kumar', role: 'Wicketkeeper', number: 1, runs: 498, wickets: 0, avg: 27.6 }
]

// DEMO MATCH DATA
const matches = [
  {
    id: 1,
    opponent: 'Thunder Strikers',
    date: '28 DEC 2026',
    venue: 'Gachibowli Cricket Ground',
    time: '7:00 AM',
    status: 'Upcoming'
  },
  {
    id: 2,
    opponent: 'Royal Challengers',
    date: '15 DEC 2026',
    venue: 'Madhapur Sports Arena',
    time: '8:00 AM',
    status: 'Won by 26 runs'
  },
  {
    id: 3,
    opponent: 'Rising Stars',
    date: '08 DEC 2026',
    venue: 'Kondapur Turf',
    time: '6:30 AM',
    status: 'Lost by 4 wickets'
  }
]

// SIDEBAR NAVIGATION
const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Squad', icon: Users },
  { label: 'Matches', icon: CalendarDays },
  { label: 'Leaderboard', icon: Trophy },
  { label: 'Expenses', icon: Wallet },
  { label: 'Community', icon: MessageCircle }
]

// STATISTICS CARD
function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={20} />
      </div>
      <h2>{value}</h2>
      <small>{note}</small>
    </div>
  )
}

// PLAYER CARD
function PlayerCard({ player }) {
  return (
    <div className="player-card">
      <div className="player-number">{player.number}</div>

      <h4>{player.name}</h4>

      <span className="player-role">{player.role}</span>

      <div className="player-stats">
        <div>
          <strong>{player.runs}</strong>
          <small>Runs</small>
        </div>

        <div>
          <strong>{player.wickets}</strong>
          <small>Wickets</small>
        </div>

        <div>
          <strong>{player.avg}</strong>
          <small>Average</small>
        </div>
      </div>
    </div>
  )
}

// DASHBOARD
function Dashboard({ filteredPlayers, choose }) {
  return (
    <div className="page-content">

      <div className="welcome-row">
        <div>
          <span className="section-label">
            YOUR TEAM AT A GLANCE
          </span>

          <h2>Welcome to CrickZone 🏏</h2>

          <p>Track your team. Manage matches. Play together.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => choose('Matches')}
        >
          <Plus size={17} />
          View Matches
        </button>
      </div>

      {/* TEAM STATISTICS */}
      <div className="stats-grid">
        <StatCard
          icon={Users}
          label="Total Players"
          value="18"
          note="Active squad members"
        />

        <StatCard
          icon={CalendarCheck}
          label="Matches Played"
          value="12"
          note="This season"
        />

        <StatCard
          icon={Trophy}
          label="Matches Won"
          value="8"
          note="66.7% win rate"
        />

        <StatCard
          icon={Activity}
          label="Win Rate"
          value="66.7%"
          note="Season performance"
        />
      </div>

      {/* MATCH AND PERFORMANCE */}
      <div className="content-grid">

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Upcoming Match</h3>
              <p>Your next cricket challenge</p>
            </div>

            <CalendarDays />
          </div>

          <div className="match-highlight">
            <span className="status upcoming">
              UPCOMING
            </span>

            <h2>
              CrickZone <span>VS</span> Thunder Strikers
            </h2>

            <div className="match-details">
              <span>
                <CalendarDays size={16} />
                28 December 2026
              </span>

              <span>
                <Clock3 size={16} />
                7:00 AM
              </span>

              <span>
                <MapPin size={16} />
                Gachibowli Cricket Ground
              </span>
            </div>

            <button
              className="secondary-button"
              onClick={() => choose('Matches')}
            >
              Match details
              <ChevronRight size={16} />
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Season Performance</h3>
              <p>Your team's statistics</p>
            </div>

            <TrendingUp />
          </div>

          <div className="performance-list">
            <div>
              <span>Matches played</span>
              <strong>12</strong>
            </div>

            <div>
              <span>Wins</span>
              <strong>8</strong>
            </div>

            <div>
              <span>Losses</span>
              <strong>4</strong>
            </div>

            <div>
              <span>Win percentage</span>
              <strong>66.7%</strong>
            </div>
          </div>
        </section>

      </div>

      {/* SQUAD PREVIEW */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Our Squad</h3>
            <p>Meet your team members</p>
          </div>

          <button
            className="text-button"
            onClick={() => choose('Squad')}
          >
            View all
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="player-grid">
          {filteredPlayers.map(player => (
            <PlayerCard
              key={player.id}
              player={player}
            />
          ))}

          {filteredPlayers.length === 0 && (
            <p>No players found.</p>
          )}
        </div>
      </section>

    </div>
  )
}

// INDIVIDUAL SECTION PAGES
function SectionPage({ active, filteredPlayers }) {

  // SQUAD
  if (active === 'Squad') {
    return (
      <div className="page-content">

        <div className="welcome-row">
          <div>
            <h2>Team Squad</h2>
            <p>Meet your cricket players.</p>
          </div>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <h3>All Players</h3>
            <Users />
          </div>

          <div className="player-grid">
            {filteredPlayers.map(player => (
              <PlayerCard
                key={player.id}
                player={player}
              />
            ))}

            {filteredPlayers.length === 0 && (
              <p>No players found.</p>
            )}
          </div>
        </section>

      </div>
    )
  }

  // MATCHES
  if (active === 'Matches') {
    return (
      <div className="page-content">

        <div className="welcome-row">
          <div>
            <h2>Matches</h2>
            <p>Upcoming and previous matches.</p>
          </div>
        </div>

        <section className="panel">

          {matches.map(match => (
            <div className="match-row" key={match.id}>

              <div>
                <h3>CrickZone vs {match.opponent}</h3>

                <p>
                  <CalendarDays size={15} />
                  {match.date}
                </p>

                <p>
                  <MapPin size={15} />
                  {match.venue}
                </p>

                <p>
                  <Clock3 size={15} />
                  {match.time}
                </p>
              </div>

              <span
                className={`status ${
                  match.status === 'Upcoming'
                    ? 'upcoming'
                    : 'completed'
                }`}
              >
                {match.status}
              </span>

            </div>
          ))}

        </section>
      </div>
    )
  }

  // LEADERBOARD
  if (active === 'Leaderboard') {
    const sorted = [...players].sort(
      (a, b) => b.runs - a.runs
    )

    return (
      <div className="page-content">

        <div className="welcome-row">
          <div>
            <h2>Leaderboard</h2>
            <p>Top performers of the season.</p>
          </div>
        </div>

        <section className="panel">
          <h3>Top Run Scorers</h3>

          {sorted.map((player, index) => (
            <div className="leader-row" key={player.id}>
              <strong>#{index + 1}</strong>
              <span>{player.name}</span>
              <span>{player.role}</span>
              <strong>{player.runs} Runs</strong>
            </div>
          ))}
        </section>

      </div>
    )
  }

  // EXPENSES
  if (active === 'Expenses') {
    return (
      <div className="page-content">

        <div className="welcome-row">
          <div>
            <h2>Team Expenses</h2>
            <p>Track shared team spending.</p>
          </div>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <h3>Expense Summary</h3>
            <Wallet />
          </div>

          <div className="expense-summary">
            <span>Total expenses</span>
            <h2>₹0.00</h2>
            <p>No expenses added yet.</p>
          </div>
        </section>

      </div>
    )
  }

  // COMMUNITY
  if (active === 'Community') {
    return (
      <div className="page-content">

        <div className="welcome-row">
          <div>
            <h2>Community</h2>
            <p>Stay connected with your teammates.</p>
          </div>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <h3>Team Updates</h3>
            <MessageCircle />
          </div>

          <p>Welcome to the CrickZone community!</p>
          <p>Stay connected and share team announcements.</p>
        </section>

      </div>
    )
  }

  // SETTINGS
  return (
    <div className="page-content">

      <div className="welcome-row">
        <div>
          <h2>Settings</h2>
          <p>Manage your CrickZone account.</p>
        </div>
      </div>

      <section className="panel">
        <h3>Account Settings</h3>
        <p>Your account is managed through Supabase authentication.</p>
      </section>

    </div>
  )
}

// MAIN APPLICATION
export default function App() {

  const [active, setActive] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)

  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [logoutLoading, setLogoutLoading] = useState(false)

  // SUPABASE AUTHENTICATION SESSION
  useEffect(() => {
    let mounted = true

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (mounted) {
          setSession(newSession)
          setAuthLoading(false)
        }
      }
    )

    async function checkSession() {
      try {
        const { data, error } =
          await supabase.auth.getSession()

        if (error) throw error

        if (mounted) {
          setSession(data?.session ?? null)
        }
      } catch (error) {
        console.error('Session error:', error.message)

        if (mounted) {
          setSession(null)
        }
      } finally {
        if (mounted) {
          setAuthLoading(false)
        }
      }
    }

    checkSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // PLAYER SEARCH
  const filteredPlayers = useMemo(() => {
    const search = query.trim().toLowerCase()

    if (!search) return players

    return players.filter(player =>
      player.name.toLowerCase().includes(search) ||
      player.role.toLowerCase().includes(search) ||
      String(player.number).includes(search)
    )
  }, [query])

  // NAVIGATION
  function choose(label) {
    setActive(label)
    setMobileOpen(false)
    setShowNotifications(false)
  }

  // LOGOUT
  async function handleLogout() {
    const confirmed = window.confirm(
      'Are you sure you want to logout from CrickZone?'
    )

    if (!confirmed) return

    setLogoutLoading(true)

    try {
      const { error } = await supabase.auth.signOut()

      if (error) throw error

      setSession(null)
    } catch (error) {
      window.alert(error.message)
    } finally {
      setLogoutLoading(false)
    }
  }

  // AUTH LOADING SCREEN
  if (authLoading) {
    return (
      <div className="auth-loading">
        Loading CrickZone...
      </div>
    )
  }

  // LOGIN SCREEN
  if (!session) {
    return <Auth />
  }

  const userEmail = session.user.email || 'User'

  const userName =
    session.user.user_metadata?.full_name || userEmail

  const avatarLetter =
    userEmail.charAt(0).toUpperCase()

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>

        <div className="brand">

          <div className="brand-mark">
            <span>CZ</span>
            <small>CRIC</small>
          </div>

          <div>
            <strong>CRICKZONE</strong>
            <b>PLAYING XI</b>
            <small>PLAY HARD. WIN TOGETHER.</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>

        </div>

        {/* TEAM INFORMATION */}
        <div className="team-switch">

          <div className="team-avatar">🏏</div>

          <div>
            <strong>CrickZone</strong>
            <small>Season 2026 · Hyderabad</small>
          </div>

          <ChevronRight size={16} />

        </div>

        {/* NAVIGATION */}
        <div className="nav-caption">
          TEAM MENU
        </div>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.label}
                onClick={() => choose(item.label)}
                className={`nav-link ${
                  active === item.label ? 'active' : ''
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">

          <div className="season-card">
            <Trophy size={20} />

            <div>
              <strong>Season 2026</strong>
              <small>Make this one count.</small>
            </div>
          </div>

          <button
            className={`nav-link ${
              active === 'Settings' ? 'active' : ''
            }`}
            onClick={() => choose('Settings')}
          >
            <Settings size={18} />
            Settings
          </button>

          <button
            className="profile-mini"
            onClick={handleLogout}
            disabled={logoutLoading}
            title="Logout"
          >
            <div className="profile-avatar">
              {avatarLetter}
            </div>

            <div>
              <strong>{userEmail}</strong>
              <small>
                {logoutLoading ? 'Logging out...' : 'Click to logout'}
              </small>
            </div>

            <LogOut size={16} />
          </button>

        </div>
      </aside>

      {/* MOBILE BACKGROUND */}
      {mobileOpen && (
        <button
          className="scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* MAIN CONTENT */}
      <main className="main-area">

        {/* TOP HEADER */}
        <header className="topbar">

          <div className="top-left">

            <button
              className="mobile-menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </button>

            <div>
              <div className="eyebrow">
                CRICKZONE / SEASON 2026
              </div>

              <h1>
                {active === 'Overview'
                  ? 'Team Overview'
                  : active}
              </h1>
            </div>

          </div>

          <div className="top-actions">

            {/* SEARCH */}
            <label className="search-box">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search players..."
                value={query}
                onChange={event => setQuery(event.target.value)}
              />
            </label>

            {/* NOTIFICATIONS */}
            <div className="notification-wrap">

              <button
                className="icon-button"
                onClick={() =>
                  setShowNotifications(previous => !previous)
                }
                aria-label="Notifications"
                aria-expanded={showNotifications}
              >
                <Bell size={19} />
              </button>

              {showNotifications && (
                <div className="notification-pop">
                  <strong>Notifications</strong>
                  <p>You're all caught up.</p>
                </div>
              )}

            </div>

            {/* USER PROFILE */}
            <div className="top-user">

              <div className="profile-avatar">
                {avatarLetter}
              </div>

              <div>
                <strong>{userName}</strong>
                <small>Logged in</small>
              </div>

            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}
        {active === 'Overview' ? (
          <Dashboard
            filteredPlayers={filteredPlayers}
            choose={choose}
          />
        ) : (
          <SectionPage
            active={active}
            filteredPlayers={filteredPlayers}
          />
        )}

        {/* FOOTER */}
        <footer>
          <span>© 2026 CrickZone</span>

          <span>
            <i />
            All systems operational · Built for the team
          </span>
        </footer>

      </main>

    </div>
  )
}
