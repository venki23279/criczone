import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import Auth from './Auth'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard, Users, CalendarDays, Trophy, Wallet, MessageCircle,
  Bell, Search, Menu, X, ChevronRight, Plus, MapPin, Clock3, ArrowUpRight,
  Target, Activity, CircleDollarSign, ShieldCheck, Settings, LogOut, Zap,
  CalendarCheck, CheckCircle2, TrendingUp, Award, UserRound, BarChart3
} from 'lucide-react'
import './styles.css'

const players = [
  { name: 'Anand Reddy', role: 'Batter', number: 10, runs: 842, wickets: 2, avg: '42.1', image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=240&q=80' },
  { name: 'Rahul Kumar', role: 'All-rounder', number: 7, runs: 625, wickets: 18, avg: '31.2', image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=240&q=80' },
  { name: 'Sai Teja', role: 'Bowler', number: 18, runs: 112, wickets: 27, avg: '14.0', image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=240&q=80' },
  { name: 'Kiran Kumar', role: 'Wicketkeeper', number: 1, runs: 498, wickets: 0, avg: '27.6', image: 'https://images.unsplash.com/photo-1521412644187-c49fa049e84d?w=240&q=80' },
]
const nav = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Squad', icon: Users },
  { label: 'Matches', icon: CalendarDays },
  { label: 'Leaderboard', icon: Trophy },
  { label: 'Expenses', icon: Wallet },
  { label: 'Community', icon: MessageCircle },
]
const matches = [
  { opponent: 'Thunder Strikers', date: 'SAT, 28 DEC', venue: 'Gachibowli Cricket Ground', time: '7:00 AM', status: 'Upcoming', initials: 'TS' },
  { opponent: 'Royal Challengers', date: 'SUN, 15 DEC', venue: 'Madhapur Sports Arena', time: '8:00 AM', status: 'Won by 26 runs', initials: 'RC' },
  { opponent: 'Rising Stars', date: 'SUN, 08 DEC', venue: 'Kondapur Turf', time: '6:30 AM', status: 'Lost by 4 wickets', initials: 'RS' },
]

function App() {
  const [active, setActive] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)

  // Supabase authentication state
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Check login session and listen for authentication changes
  useEffect(() => {
    let mounted = true

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        console.error('Session error:', error.message)
      }

      setSession(data?.session ?? null)
      setAuthLoading(false)
    }

    checkSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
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

  // Logout function
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      window.alert(error.message)
    }
  }

  // Search players
  const filteredPlayers = useMemo(
    () =>
      players.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase())
      ),
    [query]
  )

  const pageTitle =
    active === 'Overview' ? 'Team Overview' : active

  const choose = (label) => {
    setActive(label)
    setMobileOpen(false)
  }

  // Loading screen
  if (authLoading) {
    return (
      <div className="auth-loading">
        Loading CrickZone...
      </div>
    )
  }

  // Show login/signup when user is not authenticated
  if (!session) {
    return <Auth />
  }

  // Main application
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <span>CZ</span>
            <small>CRIC</small>
          </div>

          <div>
            <strong>FRIENDS</strong>
            <b>PLAYING XI</b>
            <small>PLAY HARD. WIN TOGETHER.</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="team-switch">
          <div className="team-avatar">🏏</div>
          <div>
            <strong>CrickZone</strong>
            <small>Season 2026 · Hyderabad</small>
          </div>
          <ChevronRight size={16} />
        </div>

        <div className="nav-caption">TEAM MENU</div>

        <nav>
          {nav.map((item) => (
            <button
              key={item.label}
              onClick={() => choose(item.label)}
              className={`nav-link ${
                active === item.label ? 'active' : ''
              }`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.label === 'Community' && (
                <i className="nav-dot" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="season-card">
            <div className="season-icon">
              <Trophy size={17} />
            </div>
            <div>
              <strong>Season 2026</strong>
              <small>Make this one count.</small>
            </div>
          </div>

          <button className="nav-link">
            <Settings size={18} />
            Settings
          </button>

          <button
            className="profile-mini"
            onClick={handleLogout}
            title="Click to logout"
          >
            <div className="profile-avatar">
              {(session.user.email || 'U')
                .charAt(0)
                .toUpperCase()}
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
        <button
          className="scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </button>

            <div>
              <div className="eyebrow">
                CRICKZONE <span>/</span> SEASON 2026
              </div>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="top-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                placeholder="Search players..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </label>

            <div className="notification-wrap">
              <button
                className="icon-button"
                onClick={() =>
                  setShowNotifications(!showNotifications)
                }
              >
                <Bell size={19} />
                <i />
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
                {(session.user.email || 'U')
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <div>
                <strong>
                  {session.user.user_metadata?.full_name ||
                    session.user.email}
                </strong>
                <small>Logged in</small>
              </div>
            </div>
          </div>
        </header>

        {active === 'Overview' ? (
          <Dashboard
            filteredPlayers={filteredPlayers}
            choose={choose}
          />
        ) : (
          <SectionPage
            active={active}
            filteredPlayers={filteredPlayers}
            choose={choose}
          />
        )}

        <footer>
          <span>© 2026 CrickZone</span>
          <span>
            <i /> All systems operational <b>·</b> Built for the team
          </span>
        </footer>
      </main>
    </div>
  )
}
