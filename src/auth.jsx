
import React, { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name }
          }
        })

        if (error) throw error

        if (data.session) {
          setMessage('Account created successfully!')
        } else {
          setMessage('Account created. Please check your email to confirm your account, then log in.')
          setMode('login')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (error) throw error
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>CZ</div>
        <p style={styles.eyebrow}>WELCOME TO CRICKZONE</p>
        <h1 style={styles.heading}>
          {mode === 'login' ? 'Welcome back.' : 'Join your team.'}
        </h1>
        <p style={styles.subtitle}>
          {mode === 'login'
            ? 'Log in to continue to your cricket team.'
            : 'Create your CrickZone account to get started.'}
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'signup' && (
            <label style={styles.label}>
              Full name
              <input
                style={styles.input}
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </label>
          )}

          <label style={styles.label}>
            Email address
            <input
              style={styles.input}
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </label>

          <label style={styles.label}>
            Password
            <input
              style={styles.input}
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </label>

          {error && <p style={styles.error}>{error}</p>}
          {message && <p style={styles.success}>{message}</p>}

          <button style={styles.button} type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log in'
                : 'Create account'}
          </button>
        </form>

        <p style={styles.switchText}>
          {mode === 'login' ? "Don't have an account?" : 'Already registered?'}
          <button
            type="button"
            style={styles.switchButton}
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login')
              setError('')
              setMessage('')
            }}
          >
            {mode === 'login' ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#081629',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    fontFamily: 'Arial, sans-serif',
    color: '#f3f5f8'
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    background: '#10233b',
    border: '1px solid #2b4059',
    borderRadius: '12px',
    padding: '34px',
    boxSizing: 'border-box'
  },
  logo: {
    width: '52px',
    height: '52px',
    borderRadius: '10px',
    background: '#d8b45f',
    color: '#102039',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 'bold',
    fontSize: '20px',
    marginBottom: '25px'
  },
  eyebrow: {
    color: '#d8b45f',
    fontSize: '11px',
    letterSpacing: '2px'
  },
  heading: {
    fontSize: '32px',
    margin: '12px 0'
  },
  subtitle: {
    color: '#9aabc0',
    fontSize: '14px',
    lineHeight: 1.6,
    marginBottom: '28px'
  },
  form: {
    display: 'grid',
    gap: '18px'
  },
  label: {
    display: 'grid',
    gap: '8px',
    color: '#dce3ec',
    fontSize: '13px'
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '13px',
    borderRadius: '6px',
    border: '1px solid #344a65',
    background: '#09192c',
    color: '#ffffff',
    fontSize: '14px',
    outline: 'none'
  },
  button: {
    padding: '14px',
    border: 0,
    borderRadius: '6px',
    background: '#d8b45f',
    color: '#102039',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '14px'
  },
  error: {
    color: '#ff9999',
    fontSize: '13px',
    margin: 0
  },
  success: {
    color: '#8ee0a7',
    fontSize: '13px',
    lineHeight: 1.5,
    margin: 0
  },
  switchText: {
    color: '#9aabc0',
    fontSize: '13px',
    textAlign: 'center',
    marginTop: '24px'
  },
  switchButton: {
    marginLeft: '7px',
    border: 0,
    background: 'transparent',
    color: '#d8b45f',
    fontWeight: 'bold',
    cursor: 'pointer'
  }
}
