
import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import Auth from './Auth'
import {
  LayoutDashboard, Users, CalendarDays, Trophy, Wallet,
  MessageCircle, Bell, Search, Menu, X, ChevronRight,
  Plus, MapPin, Clock3, TrendingUp, Award, LogOut,
  Settings, Activity, ShieldCheck, CalendarCheck
} from 'lucide-react'
import './styles.css'

const players = [
  {
    id: 1, name: 'Anand Reddy', role: 'Batter',
    number: 10, runs: 842, wickets: 2, avg: '42.1'
  },
  {
    id: 2, name: 'Rahul Kumar', role: 'All-rounder',
    number: 7, runs: 625, wickets: 18, avg: '31.2'
  },
  {
    id: 3, name: 'Sai Teja', role: 'Bowler',
    number: 18, runs: 112, wickets: 27, avg: '14.0'
  },
  {
    id: 4, name: 'Kiran Kumar', role: 'Wicketkeeper',
    number: 1, runs: 498, wickets: 0, avg: '27.6'
  }
]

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

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Squad', icon: Users },
  { label: 'Matches', icon: CalendarDays },
  { label: 'Leaderboard', icon: Trophy },
  { label: 'Expenses', icon: Wallet },
  { label: 'Community', icon: MessageCircle }
]

function Stat({ icon: Icon, label, value, note }) {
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

function Dashboard({ filteredPlayers, choose }) {
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <span className="section-label">YOUR TEAM AT A GLANCE</span>
          <h2>Welcome to CrickZone 🏏</h2>
          <p>Track your team. Manage matches. Play together.</p>
        </div>
        <button className="primary-button" onClick={() => choose('Matches')}>
          <Plus size={17} /> View Matches
        </button>
      </div>

      <div className="stats-grid">
        <Stat icon={Users} label="Total Players" value="18" note="Active squad members" />
        <Stat icon={CalendarCheck} label="Matches Played" value="12" note="This season" />
        <Stat icon={Trophy} label="Matches Won" value="8" note="66.7% win rate" />
        <Stat icon={Activity} label="Win Rate" value="66.7%" note="Season performance" />
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Upcoming Match</h3>
              <p>Your next cricket challenge</p>
            </div>
            <CalendarDays size={21} />
          </div>

          <div className="match-highlight">
            <span className="status upcoming">UPCOMING</span>
            <h2>CrickZone <span>VS</span> Thunder Strikers</h2>
            <div className="match-details">
              <span><CalendarDays size={16} /> 28 December 2026</span>
              <span><Clock3 size={16} /> 7:00 AM</span>
              <span><MapPin size={16} /> Gachibowli Cricket Ground</span>
            </div>
            <button className="secondary-button" onClick={() => choose('Matches')}>
              Match details <ChevronRight size={16} />
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Season Performance</h3>
              <p>Your team's statistics</p>
            </div>
            <TrendingUp size={21} />
          </div>
          <div className="performance-list">
            <div><span>Matches played</span><strong>12</strong></div>
            <div><span>Wins</span><strong>8</strong></div>
            <div><span>Losses</span><strong>4</strong></div>
            <div><span>Win percentage</span><strong>66.7%</strong></div>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Our Squad</h3>
            <p>Meet your team members</p>
          </div>
          <button className="text-button" onClick={() => choose('Squad')}>
            View all <ChevronRight size={16} />
          </button>
        </div>

        <div className="player-grid">
          {filteredPlayers.map(player => (
            <div className="player-card" key={player.id}>
              <div className="player-number">{player.number}</div>
              <h4>{player.name}</h4>
              <span className="player-role">{player.role}</span>
              <div className="player-stats">
                <div><strong>{player.runs}</strong><small>Runs</small></div>
                <div><strong>{player.wickets}</strong><small>Wickets</small></div>
                <div><strong>{player.avg}</strong><small>Average</small></div>
              </div>
            </div>
          ))}
          {filteredPlayers.length === 0 && <p>No players found.</p>}
        </div>
      </section>
    </div>
  )
}

function SectionPage({ active, filteredPlayers }) {
  if (active === 'Squad') {
    return (
      <div className="page-content">
        <div className="welcome-row">
          <div><h2>Team Squad</h2><p>Manage your cricket players.</p></div>
        </div>
        <section className="panel">
          <h3>Players</h3>
          <div className="player-grid">
            {filteredPlayers.map(player => (
              <div className="player-card" key={player.id}>
                <div className="player-number">{player.number}</div>
                <h4>{player.name}</h4>
                <span className="player-role">{player.role}</span>
                <div className="player-stats">
                  <div><strong>{player.runs}</strong><small>Runs</small></div>
                  <div><strong>{player.wickets}</strong><small>Wickets</small></div>
                  <div><strong>{player.avg}</strong><small>Average</small></div>
                </div>
              </div>
            ))}
            {filteredPlayers.length === 0 && <p>No players found.</p>}
          </div>
        </section>
      </div>
    )
  }

  if (active === 'Matches') {
    return (
      <div className="page-content">
        <div className="welcome-row">
          <div><h2>Matches</h2><p>Upcoming and previous matches.</p></div>
        </div>
        <section className="panel">
          {matches.map(match => (
            <div className="match-row" key={match.id}>
              <div>
                <h3>CrickZone vs {match.opponent}</h3>
                <p><CalendarDays size={14} /> {match.date}</p>
                <p><MapPin size={14} /> {match.venue}</p>
                <p><Clock3 size={14} /> {match.time}</p>
              </div>
              <span className={`status ${match.status === 'Upcoming' ? 'upcoming' : 'completed'}`}>
                {match.status}
              </span>
            </div>
          ))}
        </section>
      </div>
    )
  }

  if (active === 'Leaderboard') {
    const sorted = [...players].sort((a, b) => b.runs - a.runs)
    return (
      <div className="page-content">
        <div className="welcome-row">
          <div><h2>Leaderboard</h2><p>Top performers of the season.</p></div>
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

  if (active === 'Expenses') {
    return (
      <div className="page-content">
        <div className="welcome-row">
          <div><h2>Team Expenses</h2><p>Track shared team spending.</p></div>
        </div>
        <section className="panel">
          <h3>Expense Summary</h3>
          <div className="expense-summary">
            <span>Total expenses</span>
            <h2>₹0.00</h2>
            <p>No expenses have been added to this demo screen.</p>
          </div>
        </section>
      </div>
    )
  }

  if (active === 'Community') {
    return (
      <div className="page-content">
        <div className="welcome-row">
          <div><h2>Team Community</h2><p>Stay connected with your teammates.</p></div>
        </div>
        <section className="panel">
          <h3>Team Updates</h3>
          <p>Welcome to the CrickZone community!</p>
          <p>Use this space for team announcements and match updates.</p>
        </section>
      </div>
    )
  }

  return <div className="page-content"><h2>{active}</h2></div>
}

export default function App() {
  const [active, setActive] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) console.error('Session error:', error.message)

      setSession(data?.session ?? null)
      setAuthLoading(false)
    }

    checkSession()

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, newSession) => {
        if (mounted) {
          setSession(newSession)
          setAuthLoading(false)
        }
      })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) window.alert(error.message)
  }

  const filteredPlayers = useMemo(() => {
    return players.filter(player =>
      player.name.toLowerCase().includes(query.toLowerCase())
    )
  }, [query])

  const choose = label => {
    setActive(label)
    setMobileOpen(false)
  }

  if (authLoading) {
    return <div className="auth-loading">Loading CrickZone...</div>
  }

  if (!session) {
    return <Auth />
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><span>CZ</span><small>CRIC</small></div>
          <div>
            <strong>CRICKZONE</strong>
            <b>PLAYING XI</b>
            <small>PLAY HARD. WIN TOGETHER.</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="team-switch">
          <div className="team-avatar">🏏</div>
          <div><strong>CrickZone</strong><small>Season 2026 · Hyderabad</small></div>
          <ChevronRight size={16} />
        </div>

        <div className="nav-caption">TEAM MENU</div>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                onClick={() => choose(item.label)}
                className={`nav-link ${active === item.label ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="season-card">
            <Trophy size={20} />
            <div><strong>Season 2026</strong><small>Make this one count.</small></div>
          </div>

          <button className="nav-link" onClick={() => choose('Settings')}>
            <Settings size={18} /> Settings
          </button>

          <button className="profile-mini" onClick={handleLogout}>
            <div className="profile-avatar">
              {(session.user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{session.user.email}</strong>
              <small>Click to logout</small>
            </div>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button className="scrim" onClick={() => setMobileOpen(false)} />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button className="mobile-menu" onClick={() => setMobileOpen(true)}>
              <Menu />
            </button>
            <div>
              <div className="eyebrow">CRICKZONE / SEASON 2026</div>
              <h1>{active === 'Overview' ? 'Team Overview' : active}</h1>
            </div>
          </div>

          <div className="top-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                placeholder="Search players..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </label>

            <div className="notification-wrap">
              <button
                className="icon-button"
                onClick={() => setShowNotifications(!showNotifications)}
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

            <div className="top-user">
              <div className="profile-avatar">
                {(session.user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{session.user.user_metadata?.full_name || session.user.email}</strong>
                <small>Logged in</small>
              </div>
            </div>
          </div>
        </header>

        {active === 'Overview' ? (
          <Dashboard filteredPlayers={filteredPlayers} choose={choose} />
        ) : (
          <SectionPage active={active} filteredPlayers={filteredPlayers} />
        )}

        <footer>
          <span>© 2026 CrickZone</span>
          <span><i /> All systems operational · Built for the team</span>
        </footer>
      </main>
    </div>
  )
}
