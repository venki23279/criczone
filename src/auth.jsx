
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
  const [messageType, setMessageType] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()

    setLoading(true)
    setMessage('')
    setMessageType('')

    try {
      const cleanEmail = email.trim()
      const cleanName = name.trim()

      if (signup) {
        if (!cleanName) {
          throw new Error('Please enter your full name.')
        }

        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: cleanName
            },
            emailRedirectTo:
              'https://venki23279.github.io/criczone/'
          }
        })

        if (error) throw error

        if (data.session) {
          setMessage('Account created successfully!')
        } else {
          setMessage(
            'Account created! Please check your email and verify your account.'
          )
        }

        setMessageType('success')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        })

        if (error) throw error
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong. Please try again.')
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setSignup(!signup)
    setMessage('')
    setMessageType('')
    setName('')
    setPassword('')
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>

        <div className="auth-logo">
          <Trophy size={30} />
        </div>

        <div className="auth-brand">
          CRICKZONE
        </div>

        <h1>
          {signup ? 'Create your account' : 'Welcome back!'}
        </h1>

        <p className="auth-subtitle">
          {signup
            ? 'Join your team and play together.'
            : 'Sign in to manage your cricket team.'}
        </p>

        {signup && (
          <div className="auth-field">
            <label>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your name"
              autoComplete="name"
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
            autoComplete="email"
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
            autoComplete={signup ? 'new-password' : 'current-password'}
            minLength={6}
            required
          />
        </div>

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading
            ? 'Please wait...'
            : signup
              ? 'Create Account'
              : 'Sign In'}
        </button>

        {message && (
          <div
            className="auth-message"
            role="alert"
            style={{
              color: messageType === 'error' ? '#ff6b6b' : '#36c98f'
            }}
          >
            {message}
          </div>
        )}

        <div className="auth-switch">
          {signup
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            type="button"
            onClick={switchMode}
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
