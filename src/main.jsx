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

  // Authentication state
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Check existing login and listen for login/logout changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('Session error:', error)
      setSession(data?.session ?? null)
      setAuthLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setAuthLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      window.alert(error.message)
    }
  }

  const filteredPlayers = useMemo(
    () => players.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase())
    ),
    [query]
  )

  const pageTitle = active === 'Overview' ? 'Team Overview' : active
  const choose = (label) => {
    setActive(label)
    setMobileOpen(false)
  }

  if (authLoading) {
    return <div className="auth-loading">Loading CrickZone...</div>
  }

  if (!session) {
    return <Auth />
  }
  const [query, setQuery] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const filteredPlayers = useMemo(() => players.filter(p => p.name.toLowerCase().includes(query.toLowerCase())), [query])
  const pageTitle = active === 'Overview' ? 'Team Overview' : active
  const choose = (label) => { setActive(label); setMobileOpen(false) }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><span>CZ</span><small>CRIC</small></div>
        <div><strong>FRIENDS</strong><b>PLAYING XI</b><small>PLAY HARD. WIN TOGETHER.</small></div>
        <button className="mobile-close" onClick={() => setMobileOpen(false)}><X size={19}/></button>
      </div>
      <div className="team-switch"><div className="team-avatar">🏏</div><div><strong>CrickZone</strong><small>Season 2026 · Hyderabad</small></div><ChevronRight size={16}/></div>
      <div className="nav-caption">TEAM MENU</div>
      <nav>{nav.map(item => <button key={item.label} onClick={() => choose(item.label)} className={`nav-link ${active === item.label ? 'active' : ''}`}><item.icon size={18}/><span>{item.label}</span>{item.label === 'Community' && <i className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="season-card"><div className="season-icon"><Trophy size={17}/></div><div><strong>Season 2026</strong><small>Make this one count.</small></div></div>
        <button className="nav-link"><Settings size={18}/>Settings</button>
        
       <button className="profile-mini" onClick={handleLogout}>
        <div className="profile-avatar">
         {(session.user.email || 'U').charAt(0).toUpperCase()}
  </div>
  <div>
    <strong>{session.user.email}</strong>
    <small>Logged in</small>
  </div>
  <LogOut size={16}/>
</button>

      </div>
    </aside>
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar">
        <div className="top-left"><button className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu/></button><div><div className="eyebrow">CRICKZONE <span>/</span> SEASON 2026</div><h1>{pageTitle}</h1></div></div>
        <div className="top-actions"><label className="search-box"><Search size={17}/><input placeholder="Search players..." value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></label><div className="notification-wrap"><button className="icon-button" onClick={() => setShowNotifications(!showNotifications)}><Bell size={19}/><i/></button>{showNotifications && <div className="notification-pop"><strong>Notifications</strong><p>You're all caught up.</p></div>}</div><div className="top-user"><div className="profile-avatar">VP</div><div><strong>Venki</strong><small>Admin</small></div></div></div>
      </header>
      {active === 'Overview' ? <Dashboard filteredPlayers={filteredPlayers} choose={choose}/> : <SectionPage active={active} filteredPlayers={filteredPlayers} choose={choose}/>}
      <footer><span>© 2026 CrickZone</span><span><i/> All systems operational <b>·</b> Built for the team</span></footer>
    </main>
  </div>
}
function Dashboard({filteredPlayers, choose}) {
 return <div className="content">
  <section className="hero">
    <div className="hero-copy"><div className="live-label"><span/> THE NEW SEASON IS ON</div><h2>One team.<br/><em>One dream.</em></h2><p>Every match is a new story. Get ready to make this season unforgettable.</p><div className="hero-buttons"><button className="btn-gold" onClick={() => choose('Matches')}><CalendarCheck size={16}/> View fixtures</button><button className="btn-outline" onClick={() => choose('Squad')}>Meet the squad <ArrowUpRight size={16}/></button></div></div>
    <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-ball">🏏</div><div className="hero-stamp">CZ<span>ZONE</span></div><div className="hero-tag">PLAY HARD <b>·</b> WIN TOGETHER</div></div>
    <div className="hero-number">01 <span>/ 26</span></div>
  </section>
  <div className="section-heading"><div><div className="eyebrow">UP NEXT</div><h2>Match day is calling</h2></div><button className="text-button" onClick={() => choose('Matches')}>All matches <ChevronRight size={16}/></button></div>
  <section className="next-match">
    <div className="match-main"><div className="match-kicker"><span className="status-pill"><i/> UPCOMING MATCH</span><span className="match-date">SATURDAY, 28 DECEMBER 2026</span></div><div className="versus"><div className="team-crest"><span>CZ</span><small>CRIC</small></div><div className="versus-text"><strong>VS</strong><small>LEAGUE MATCH · 01</small></div><div className="opponent-crest">TS</div></div><div className="match-teams"><div><strong>CrickZone</strong><small>HOME TEAM</small></div><div><strong>Thunder Strikers</strong><small>OPPONENT</small></div></div></div>
    <div className="match-details"><div className="detail-row"><MapPin/><div><small>VENUE</small><strong>Gachibowli Cricket Ground</strong></div></div><div className="detail-row"><Clock3/><div><small>START TIME</small><strong>7:00 AM · Report by 6:30</strong></div></div><div className="countdown"><div><strong>06</strong><small>DAYS</small></div><span>:</span><div><strong>14</strong><small>HOURS</small></div><span>:</span><div><strong>32</strong><small>MINS</small></div></div><button className="btn-gold full" onClick={() => choose('Matches')}>Match details <ChevronRight size={16}/></button></div>
  </section>
  <section className="stats-grid">
    <Stat icon={Users} label="Squad members" value="18" sub="2 new this season" trend="+2"/>
    <Stat icon={CalendarDays} label="Matches played" value="12" sub="8 wins · 4 losses" trend="67%"/>
    <Stat icon={Target} label="Win percentage" value="66.7%" sub="Last 5: W W L W W" trend="+8.2%"/>
    <Stat icon={Trophy} label="Total trophies" value="03" sub="Keep the wins coming" trend="★"/>
  </section>
  <div className="dashboard-columns">
    <section className="panel">
      <div className="panel-heading"><div><div className="eyebrow">THE LINE-UP</div><h3>Meet your squad</h3></div><button className="text-button" onClick={() => choose('Squad')}>Full squad <ChevronRight size={15}/></button></div>
      <div className="player-list">{filteredPlayers.map((p,i)=><div className="player-row" key={p.name}><div className="player-photo"><img src={p.image} alt="Cricket player"/><span>#{p.number}</span></div><div className="player-info"><strong>{p.name}</strong><small>{p.role}</small></div><div className="player-stat"><strong>{p.runs}</strong><small>RUNS</small></div><div className="player-stat"><strong>{p.wickets}</strong><small>WICKETS</small></div><div className="player-average"><strong>{p.avg}</strong><small>AVG</small></div><ChevronRight size={16} className="muted-icon"/></div>)}</div>
    </section>
    <section className="panel results-panel">
      <div className="panel-heading"><div><div className="eyebrow">RECENT ACTION</div><h3>Latest results</h3></div><button className="icon-button small"><ArrowUpRight size={16}/></button></div>
      {matches.slice(1).map((m,i)=><div className="result-row" key={m.opponent}><div className="result-date"><strong>{i===0?'15':'08'}</strong><small>DEC</small></div><div className="result-details"><strong>vs {m.opponent}</strong><small>{m.venue}</small></div><span className={`result-badge ${i===0?'win':'loss'}`}>{i===0?'WON':'LOST'}</span></div>)}
      <div className="notice-card"><Zap size={17}/><div><strong>Team reminder</strong><p>Confirm your availability for the next match before Friday.</p></div></div>
    </section>
  </div>
  <section className="bottom-banner"><div className="banner-icon"><Award size={24}/></div><div><strong>Great teams are built together.</strong><p>Show up, back each other, and play for the badge.</p></div><span>CRICZONE <b>2026</b></span></section>
 </div>
}
function Stat({icon:Icon,label,value,sub,trend}) {return <div className="stat-card"><div className="stat-top"><span className="stat-icon"><Icon size={18}/></span><span className="stat-trend">{trend}</span></div><div className="stat-value">{value}</div><div className="stat-label">{label}</div><div className="stat-sub">{sub}</div></div>}
function SectionPage({active, filteredPlayers, choose}) {
 const [tab,setTab]=useState('All')
 const titles = {Squad:['Your squad','The players behind the badge.'],Matches:['Fixtures & results','Every match. Every moment.'],Leaderboard:['Season leaderboard','Celebrate the ones making it happen.'],Expenses:['Team expenses','Keep match costs clear and simple.'],Community:['Team community','The place for everything off the pitch.']}
 const [title,desc]=titles[active] || [active,'Manage your team.']
 return <div className="content section-content"><div className="page-intro"><div><div className="eyebrow">CRICKZONE / {active.toUpperCase()}</div><h2>{title}</h2><p>{desc}</p></div><button className="btn-gold" onClick={()=>window.alert('This action will be connected to Supabase in the next development step.')}><Plus size={16}/>{active==='Matches'?'Create match':active==='Squad'?'Add player':active==='Expenses'?'Add expense':'Add new'}</button></div>
 {active==='Squad' ? <><div className="filter-row"><span>{filteredPlayers.length} PLAYERS</span><div><button className={tab==='All'?'selected':''} onClick={()=>setTab('All')}>All players</button><button className={tab==='Batters'?'selected':''} onClick={()=>setTab('Batters')}>Batters</button><button className={tab==='Bowlers'?'selected':''} onClick={()=>setTab('Bowlers')}>Bowlers</button></div></div><div className="squad-grid">{filteredPlayers.filter(p=>tab==='All'||(tab==='Batters'?p.role==='Batter':p.role==='Bowler')).map(p=><div className="squad-card" key={p.name}><img src={p.image} alt="Player"/><div className="squad-card-body"><span className="jersey">#{p.number} · {p.role}</span><h3>{p.name}</h3><div className="squad-metrics"><span><b>{p.runs}</b><small>RUNS</small></span><span><b>{p.wickets}</b><small>WICKETS</small></span><span><b>{p.avg}</b><small>AVG</small></span></div></div></div>)}</div></> :
 active==='Matches' ? <div className="panel match-list">{matches.map((m,i)=><div className="match-list-row" key={m.opponent}><div className="match-date-box"><strong>{i===0?'28':i===1?'15':'08'}</strong><small>DEC 2026</small></div><div className="opponent-crest">{m.initials}</div><div className="match-list-info"><strong>CrickZone vs {m.opponent}</strong><small><MapPin size={13}/> {m.venue} <Clock3 size={13}/> {m.time}</small></div><span className={`result-badge ${i===0?'upcoming':i===1?'win':'loss'}`}>{m.status}</span></div>)}</div> :
 active==='Leaderboard' ? <div className="panel leaderboard"><div className="leader-head"><span>PLAYER</span><span>RUNS</span><span>WICKETS</span><span>AVERAGE</span></div>{[...players].sort((a,b)=>b.runs-a.runs).map((p,i)=><div className="leader-row"><span><b className="rank">{String(i+1).padStart(2,'0')}</b><strong>{p.name}</strong></span><b>{p.runs}</b><b>{p.wickets}</b><b>{p.avg}</b></div>)}</div> :
 active==='Expenses' ? <div className="empty-state"><CircleDollarSign size={38}/><h3>Team expenses, made simple.</h3><p>Track ground bookings, match fees, shared costs and settlements in one place.</p><button className="btn-gold" onClick={()=>window.alert('Expense tracking will be connected to Supabase in the next step.')}><Plus size={16}/> Add first expense</button></div> :
 <div className="empty-state"><MessageCircle size={38}/><h3>Your team space.</h3><p>Announcements, match discussions and shared team memories will live here.</p><button className="btn-gold" onClick={()=>window.alert('Community features will be connected to Supabase in the next step.')}><Plus size={16}/> Create announcement</button></div>}
 <div className="phase-note"><ShieldCheck size={17}/><span>This is the first UI build. Live data, authentication and permissions will be connected after your Supabase schema is confirmed.</span></div>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
