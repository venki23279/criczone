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
  CalendarCheck,
  Award
} from 'lucide-react'

// Keep your existing players, matches,
// StatCard, PlayerCard, Dashboard and SectionPage
// code here.

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return

      if (error) {
        console.error(error)
      }

      setSession(data?.session ?? null)
      setLoading(false)
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div style={{ padding: 30, color: 'white' }}>
        Loading CrickZone...
      </div>
    )
  }

  if (!session) {
    return <Auth />
  }

  return (
    <Dashboard />
  )
}
