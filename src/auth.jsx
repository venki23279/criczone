
import React, { useState } from 'react'
import { supabase } from './supabase'
import {
  Trophy,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight
} from 'lucide-react'

export default function Auth() {
  const [signup, setSignup] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  function showMessage(text, type = 'error') {
    setMessage(text)
    setMessageType(type)
  }

  async function handleSubmit(e) {
    e.preventDefault()

    setMessage('')
    setMessageType('')

    const cleanEmail = email.trim().toLowerCase()

    if (signup && name.trim().length < 2) {
      showMessage('Please enter your full name.')
      return
    }

    if (password.length < 6) {
      showMessage('Password must contain at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: name.trim()
            }
          }
        })

        if (error) throw error

        if (data.session) {
          showMessage(
            'Your account has been created successfully!',
            'success'
          )
        } else {
          showMessage(
            'Account created! Please check your email and verify your account before signing in.',
            'success'
          )
        }

      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        })

        if (error) throw error
      }

    } catch (error) {
      showMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setSignup(previous => !previous)
    setMessage('')
    setMessageType('')
    setPassword('')
    setShowPassword(false)
  }

  return (
    <div className="auth-page">

      <form className="auth-card" onSubmit={handleSubmit}>

        {/* LOGO */}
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

        {/* FULL NAME */}
        {signup && (
          <div className="auth-field">

            <label htmlFor="auth-name">
              Full Name
            </label>

            <div className="auth-input-wrap">
              <User size={18} />

              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                minLength={2}
                maxLength={80}
                required
                disabled={loading}
              />
            </div>

          </div>
        )}

        {/* EMAIL */}
        <div className="auth-field">

          <label htmlFor="auth-email">
            Email Address
          </label>

          <div className="auth-input-wrap">
            <Mail size={18} />

            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
              disabled={loading}
            />
          </div>

        </div>

        {/* PASSWORD */}
        <div className="auth-field">

          <label htmlFor="auth-password">
            Password
          </label>

          <div className="auth-input-wrap">
            <Lock size={18} />

            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete={
                signup ? 'new-password' : 'current-password'
              }
              minLength={6}
              required
              disabled={loading}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(previous => !previous)}
              aria-label={
                showPassword ? 'Hide password' : 'Show password'
              }
              disabled={loading}
            >
              {showPassword
                ? <EyeOff size={18} />
                : <Eye size={18} />
              }
            </button>

          </div>

        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading
            ? 'Please wait...'
            : signup
              ? 'Create Account'
              : 'Sign In'
          }

          {!loading && <ArrowRight size={18} />}
        </button>

        {/* MESSAGE */}
        {message && (
          <div
            className={`auth-message ${messageType}`}
            role="status"
          >
            {message}
          </div>
        )}

        {/* SWITCH LOGIN / SIGNUP */}
        <div className="auth-switch">

          {signup
            ? 'Already have an account?'
            : "Don't have an account?"
          }

          <button
            type="button"
            onClick={switchMode}
            disabled={loading}
          >
            {signup ? 'Sign In' : 'Sign Up'}
          </button>

        </div>

        {/* FOOTER */}
        <div className="auth-footer">
          PLAY HARD. WIN TOGETHER.
        </div>

      </form>

    </div>
  )
}
