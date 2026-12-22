
import React, { useState } from 'react'
import { supabase } from './supabase'
import { Trophy } from 'lucide-react'

export default function Auth() {
  const [signup, setSignup] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (signup) {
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
          setMessage('Account created. Please verify your email.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (error) throw error
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-logo">
          <Trophy size={30} />
        </div>

        <div className="auth-brand">CRICKZONE</div>

        <h1>{signup ? 'Create your account' : 'Welcome back!'}</h1>

        <p className="auth-subtitle">
          {signup
            ? 'Join your team and play together.'
            : 'Sign in to manage your cricket team.'}
        </p>

        {signup && (
          <div className="auth-field">
            <label>Full Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>
        )}

        <div className="auth-field">
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="auth-field">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            minLength={6}
            required
          />
        </div>

        <button className="auth-submit" disabled={loading}>
          {loading
            ? 'Please wait...'
            : signup
              ? 'Create Account'
              : 'Sign In'}
        </button>

        {message && <div className="auth-message">{message}</div>}

        <div className="auth-switch">
          {signup ? 'Already have an account?' : "Don't have an account?"}
          <button
            type="button"
            onClick={() => {
              setSignup(!signup)
              setMessage('')
            }}
          >
            {signup ? 'Sign In' : 'Sign Up'}
          </button>
        </div>

        <div className="auth-footer">
          PLAY HARD. WIN TOGETHER.
        </div>
      </form>
    </div>
  )
}
