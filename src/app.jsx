
import React, { useEffect, useState } from 'react'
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
  MapPin,
  Clock3,
  TrendingUp,
  Activity,
  Settings,
  LogOut,
  Plus,
  Award
} from 'lucide-react'

function Dashboard({ session }) {
  const [activePage, setActivePage] = useState('Dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    let active = true

    async function loadProfile() {
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', session.user.id)
        .maybeSingle()

      if (active) setProfile(data)
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [session.user.id])

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Players', icon: Users },
    { name: 'Matches', icon: CalendarDays },
    { name: 'Teams', icon: Trophy },
    { name: 'Wallet', icon: Wallet },
    { name: 'Messages', icon: MessageCircle },
    { name: 'Settings', icon: Settings }
  ]

  async function logout() {
    await supabase.auth.signOut()
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div className="brand">
          <Trophy size={27} />
          <span>CRICKZONE</span>
          <button onClick={() => setMobileMenu(false)}>
            <X />
          </button>
        </div>

        <p className="nav-heading">MENU</p>

        {navigation.map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => {
                setActivePage(item.name)
                setMobileMenu(false)
              }}
            >
              <Icon size={19} />
              {item.name}
            </button>
          )
        })}

        <button className="logout-button" onClick={logout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button onClick={() => setMobileMenu(true)}>
            <Menu />
          </button>

          <div>
            <h2>{activePage}</h2>
            <p>Welcome to your cricket community</p>
          </div>

          <div className="topbar-right">
            <button><Bell /></button>
            <span className="avatar">
              {(profile?.full_name || session.user.email || 'C')
                .charAt(0).toUpperCase()}
            </span>
          </div>
        </header>

        {activePage === 'Dashboard' ? (
          <>
            <section className="welcome-section">
              <div>
                <p>WELCOME TO CRICKZONE</p>
                <h1>
                  Hello, {profile?.full_name || 'Cricket Player'}!
                </h1>
                <p>Connect. Play. Compete.</p>
              </div>
              <Trophy size={65} />
            </section>

            <section className="stats-grid">
              {[
                ['Total Players', '0', Users],
                ['Matches Played', '0', CalendarDays],
                ['Teams', '0', Trophy],
                ['Achievements', '0', Award]
              ].map(([label, value, Icon]) => (
                <article className="stat-card" key={label}>
                  <Icon size={25} />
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
                <p>No upcoming matches yet.</p>
              </article>

              <article className="panel">
                <div className="panel-heading">
                  <h2>Recent Activity</h2>
                  <Activity />
                </div>
                <p>Welcome to CrickZone! Your activity will appear here.</p>
              </article>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>Quick Actions</h2>
                <TrendingUp />
              </div>
              <div className="quick-actions">
                <button onClick={() => setActivePage('Players')}>
                  <Plus size={18} /> Explore Players
                </button>
                <button onClick={() => setActivePage('Matches')}>
                  <CalendarDays size={18} /> View Matches
                </button>
                <button onClick={() => setActivePage('Teams')}>
                  <Trophy size={18} /> Explore Teams
                </button>
              </div>
            </section>
          </>
        ) : (
          <section className="panel section-panel">
            <h1>{activePage}</h1>
            <p>
              {activePage} section is ready for its next development step.
            </p>
          </section>
        )}

        <footer>CRICKZONE • PLAY TOGETHER</footer>
      </main>
    </div>
  )
}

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
          setLoading(false)
        }
      } catch (error) {
        console.error('Authentication initialization failed:', error)

        if (mounted) {
          setAuthError(error.message)
          setLoading(false)
        }
      }
    }

    initializeAuth()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) setSession(newSession)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div style={{ color: 'white', padding: 30 }}>
        Loading CrickZone...
      </div>
    )
  }

  if (authError) {
    return (
      <div style={{ color: 'white', padding: 30 }}>
        <h2>CrickZone authentication error</h2>
        <p>{authError}</p>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  }

  if (!session) {
    return <Auth />
  }

  return (
    <Dashboard session={session} />
  )
}
