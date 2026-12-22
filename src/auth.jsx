
import React, { useState } from 'react'
import { supabase } from './supabase'
import { Trophy, Mail, Lock, User, Loader2 } from 'lucide-react'

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  const showMessage = (text, type = 'error') => {
    setMessage(text)
    setMessageType(type)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')

    const cleanEmail = email.trim()
    const cleanName = name.trim()

    if (!cleanEmail || !password) {
      showMessage('Please enter your email and password.')
      return
    }

    if (isSignup && !cleanName) {
      showMessage('Please enter your full name.')
      return
    }

    if (password.length < 6) {
      showMessage('Password must contain at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      if (isSignup) {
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
          showMessage('Account created successfully!', 'success')
        } else {
          showMessage(
            'Account created! Please check your email and click the verification link. After verification, return to CrickZone and log in.',
            'success'
          )
        }
      } else {
        const { error } =
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password
          })

        if (error) throw error

        // The App component listens for the auth state change
        // and displays the dashboard after successful login.
      }
    } catch (error) {
      showMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <Trophy size={30} />
        </div>

        <h1 className="auth-brand">CRICKZONE</h1>

        <p className="auth-subtitle">
          {isSignup
            ? 'Create your cricket community account'
            : 'Welcome back to your cricket community'}
        </p>

        <form onSubmit={handleSubmit}>

          {isSignup && (
            <div className="auth-field">
              <label>Full Name</label>
              <div className="auth-input-wrap">
                <User size={18} />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>
            <div className="auth-input-wrap">
              <Mail size={18} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="auth-input-wrap">
              <Lock size={18} />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  isSignup ? 'new-password' : 'current-password'
                }
                minLength={6}
                required
              />
            </div>
          </div>

          {message && (
            <div
              className={`auth-message ${messageType}`}
              role="alert"
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spin" />
                Please wait...
              </>
            ) : (
              isSignup ? 'Create Account' : 'Login'
            )}
          </button>

        </form>

        <div className="auth-switch">
          {isSignup
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup)
              setMessage('')
            }}
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </div>

        <p className="auth-footer">
          CRICKZONE • PLAY TOGETHER
        </p>

      </div>
    </div>
  )
}
