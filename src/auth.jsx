
import React, { useState } from 'react'
import { supabase } from './supabase'
import {
  Trophy,
  Mail,
  Lock,
  User,
  Loader2,
  Eye,
  EyeOff,
  ArrowRight,
  Users,
  Target,
  Activity,
  ShieldCheck,
  Menu
} from 'lucide-react'

const Auth = () => {
  const [isSignup, setIsSignup] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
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
          showMessage(
            'Your account has been created successfully!',
            'success'
          )
        } else {
          showMessage(
            'Account created! Please check your email and click the verification link. After verification, return to CrickZone and log in.',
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

  const switchMode = () => {
    setIsSignup(!isSignup)
    setMessage('')
    setPassword('')
  }

  return (
    <div className="cz-auth">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&family=DM+Sans:wght@400;500;600;700;800&display=swap');

        .cz-auth {
          min-height: 100vh;
          width: 100%;
          display: flex;
          background: #071321;
          color: #f8fafc;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }

        .cz-auth * {
          box-sizing: border-box;
        }

        .cz-auth-left {
          flex: 1;
          min-height: 100vh;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 36px 6%;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 75% 40%, rgba(27, 117, 82, .35), transparent 50%),
            linear-gradient(135deg, #0b2030 0%, #071321 55%, #102d2b 100%);
        }

        .cz-auth-left:before {
          content: '';
          position: absolute;
          width: 650px;
          height: 650px;
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 50%;
          right: -240px;
          top: 12%;
          box-shadow:
            0 0 0 55px rgba(255,255,255,.018),
            0 0 0 110px rgba(255,255,255,.015),
            0 0 0 165px rgba(255,255,255,.01);
        }

        .cz-auth-left:after {
          content: '';
          position: absolute;
          width: 240px;
          height: 240px;
          border-radius: 50%;
          background: rgba(214, 165, 75, .08);
          filter: blur(65px);
          left: 10%;
          bottom: 10%;
        }

        .cz-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          z-index: 2;
        }

        .cz-brand-icon {
          width: 46px;
          height: 46px;
          border-radius: 14px;
          background: linear-gradient(145deg, #e9bd68, #c68d36);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #10201e;
          box-shadow: 0 8px 25px rgba(214,165,75,.2);
        }

        .cz-brand-name {
          font-family: 'Barlow Condensed', sans-serif;
          font-size: 29px;
          font-weight: 900;
          letter-spacing: 1.5px;
          line-height: 1;
        }

        .cz-brand-tag {
          color: #cba85f;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-top: 5px;
        }

        .cz-hero {
          position: relative;
          z-index: 2;
          max-width: 650px;
          padding: 50px 0;
        }

        .cz-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 14px;
          border: 1px solid rgba(214,165,75,.3);
          border-radius: 30px;
          color: #e9bd68;
          background: rgba(214,165,75,.08);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 26px;
        }

        .cz-hero h1 {
          font-family: 'Barlow Condensed', sans-serif;
          font-size: clamp(55px, 6.5vw, 88px);
          font-weight: 900;
          text-transform: uppercase;
          line-height: .98;
          letter-spacing: -1px;
          margin: 0;
        }

        .cz-hero h1 span {
          color: #e6b65e;
          display: block;
        }

        .cz-hero p {
          color: #a9bac7;
          font-size: 15px;
          line-height: 1.9;
          max-width: 440px;
          margin-top: 24px;
        }

        .cz-feature-list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-top: 42px;
          max-width: 590px;
        }

        .cz-feature {
          border: 1px solid rgba(255,255,255,.09);
          background: rgba(255,255,255,.045);
          border-radius: 15px;
          padding: 17px 14px;
          backdrop-filter: blur(10px);
        }

        .cz-feature-icon {
          color: #e6b65e;
          margin-bottom: 11px;
        }

        .cz-feature strong {
          display: block;
          font-size: 12px;
          color: #f1f5f9;
        }

        .cz-feature span {
          display: block;
          color: #8fa2b1;
          font-size: 10px;
          margin-top: 5px;
        }

        .cz-left-footer {
          position: relative;
          z-index: 2;
          color: #718696;
          font-size: 11px;
          letter-spacing: .5px;
        }

        .cz-auth-right {
          width: 470px;
          min-width: 420px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
          background: #0b1928;
          border-left: 1px solid rgba(255,255,255,.06);
        }

        .cz-form-card {
          width: 100%;
          max-width: 360px;
        }

        .cz-form-heading {
          margin-bottom: 30px;
        }

        .cz-form-heading .cz-small-label {
          color: #d9ad5a;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .cz-form-heading h2 {
          font-family: 'Barlow Condensed', sans-serif;
          font-size: 39px;
          font-weight: 800;
          line-height: 1;
          margin: 0;
          letter-spacing: .5px;
        }

        .cz-form-heading p {
          color: #8fa0b0;
          font-size: 13px;
          margin-top: 12px;
          line-height: 1.6;
        }

        .cz-form {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .cz-field label {
          display: block;
          color: #c7d1dc;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 9px;
        }

        .cz-input-wrap {
          display: flex;
          align-items: center;
          height: 51px;
          border: 1px solid #26394b;
          border-radius: 11px;
          background: #101f2e;
          padding: 0 14px;
          gap: 11px;
          transition: .2s ease;
        }

        .cz-input-wrap:focus-within {
          border-color: #d6a54b;
          box-shadow: 0 0 0 3px rgba(214,165,75,.1);
        }

        .cz-input-wrap svg {
          color: #8093a3;
          flex-shrink: 0;
        }

        .cz-input-wrap input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #f8fafc;
          font-family: inherit;
          font-size: 13px;
          min-width: 0;
        }

        .cz-input-wrap input::placeholder {
          color: #627486;
        }

        .cz-password-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          border: 0;
          background: transparent;
          color: #8093a3;
          cursor: pointer;
        }

        .cz-submit {
          width: 100%;
          min-height: 52px;
          border: 0;
          border-radius: 11px;
          background: linear-gradient(110deg, #e8bd6c, #d19b42);
          color: #14221f;
          font-family: inherit;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: .6px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          margin-top: 4px;
          box-shadow: 0 9px 25px rgba(209,155,66,.15);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .cz-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 13px 30px rgba(209,155,66,.25);
        }

        .cz-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .cz-message {
          padding: 12px 13px;
          border-radius: 9px;
          font-size: 11px;
          line-height: 1.6;
        }

        .cz-message.error {
          color: #ffb4b4;
          background: rgba(220,60,60,.1);
          border: 1px solid rgba(220,60,60,.25);
        }

        .cz-message.success {
          color: #9ce5bc;
          background: rgba(35,170,100,.1);
          border: 1px solid rgba(35,170,100,.25);
        }

        .cz-switch {
          text-align: center;
          color: #8799a9;
          font-size: 12px;
          margin-top: 25px;
        }

        .cz-switch button {
          border: 0;
          background: transparent;
          color: #e8bd6c;
          font-family: inherit;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          margin-left: 5px;
        }

        .cz-security {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 7px;
          color: #63798b;
          font-size: 10px;
          margin-top: 35px;
        }

        .cz-mobile-brand {
          display: none;
        }

        .cz-spinner {
          animation: cz-spin 1s linear infinite;
        }

        @keyframes cz-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 900px) {
          .cz-auth-left {
            padding: 30px 4%;
          }

          .cz-auth-right {
            width: 420px;
            min-width: 390px;
            padding: 30px;
          }

          .cz-hero h1 {
            font-size: 60px;
          }

          .cz-feature-list {
            grid-template-columns: 1fr;
            max-width: 260px;
            gap: 8px;
          }

          .cz-feature {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 11px;
          }

          .cz-feature-icon {
            margin: 0;
          }
        }

        @media (max-width: 650px) {
          .cz-auth {
            flex-direction: column;
            min-height: 100vh;
            background: #0b1928;
          }

          .cz-auth-left {
            min-height: auto;
            padding: 22px 23px 25px;
            flex: none;
          }

          .cz-brand-icon {
            width: 39px;
            height: 39px;
            border-radius: 12px;
          }

          .cz-brand-name {
            font-size: 25px;
          }

          .cz-hero {
            padding: 43px 0 15px;
          }

          .cz-eyebrow {
            font-size: 9px;
            padding: 7px 11px;
            margin-bottom: 17px;
          }

          .cz-hero h1 {
            font-size: 53px;
          }

          .cz-hero p {
            font-size: 12px;
            margin-top: 15px;
            line-height: 1.7;
          }

          .cz-feature-list {
            display: none;
          }

          .cz-left-footer {
            display: none;
          }

          .cz-auth-right {
            width: 100%;
            min-width: 0;
            flex: 1;
            padding: 30px 24px 38px;
            border-left: 0;
            border-top: 1px solid rgba(255,255,255,.07);
            align-items: flex-start;
          }

          .cz-form-card {
            max-width: 440px;
            margin: 0 auto;
          }

          .cz-form-heading {
            margin-bottom: 25px;
          }

          .cz-form-heading h2 {
            font-size: 35px;
          }

          .cz-security {
            margin-top: 27px;
          }
        }

        @media (max-width: 380px) {
          .cz-hero h1 {
            font-size: 45px;
          }

          .cz-auth-right {
            padding-left: 18px;
            padding-right: 18px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cz-auth *,
          .cz-auth *:before,
          .cz-auth *:after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* LEFT: BRAND AND LANDING SECTION */}
      <section className="cz-auth-left">
        <div className="cz-brand">
          <div className="cz-brand-icon">
            <Trophy size={25} strokeWidth={2.5} />
          </div>

          <div>
            <div className="cz-brand-name">CRICKZONE</div>
            <div className="cz-brand-tag">PLAY TOGETHER</div>
          </div>
        </div>

        <div className="cz-hero">
          <div className="cz-eyebrow">
            <Activity size={14} />
            YOUR CRICKET COMMUNITY
          </div>

          <h1>
            YOUR GAME.
            <span>YOUR TEAM.</span>
            YOUR MOMENT.
          </h1>

          <p>
            Bring your cricket community together. Create teams,
            organize matches, track every run and celebrate every
            victory — all in one place.
          </p>

          <div className="cz-feature-list">
            <div className="cz-feature">
              <div className="cz-feature-icon">
                <Users size={21} />
              </div>
              <div>
                <strong>Build Your Team</strong>
                <span>Bring players together</span>
              </div>
            </div>

            <div className="cz-feature">
              <div className="cz-feature-icon">
                <Target size={21} />
              </div>
              <div>
                <strong>Live Scoring</strong>
                <span>Follow every delivery</span>
              </div>
            </div>

            <div className="cz-feature">
              <div className="cz-feature-icon">
                <Trophy size={21} />
              </div>
              <div>
                <strong>Track Performance</strong>
                <span>Celebrate achievements</span>
              </div>
            </div>
          </div>
        </div>

        <div className="cz-left-footer">
          © {new Date().getFullYear()} CRICKZONE. BUILT FOR THE LOVE OF CRICKET.
        </div>
      </section>

      {/* RIGHT: LOGIN AND SIGNUP */}
      <section className="cz-auth-right">
        <div className="cz-form-card">
          <div className="cz-form-heading">
            <div className="cz-small-label">
              {isSignup ? 'JOIN THE COMMUNITY' : 'WELCOME BACK'}
            </div>

            <h2>
              {isSignup ? 'CREATE ACCOUNT' : 'SIGN IN'}
            </h2>

            <p>
              {isSignup
                ? 'Create your account and start building your cricket community.'
                : 'Sign in to access your teams, matches and cricket statistics.'}
            </p>
          </div>

          <form className="cz-form" onSubmit={handleSubmit}>
            {isSignup && (
              <div className="cz-field">
                <label>FULL NAME</label>

                <div className="cz-input-wrap">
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

            <div className="cz-field">
              <label>EMAIL ADDRESS</label>

              <div className="cz-input-wrap">
                <Mail size={18} />

                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="cz-field">
              <label>PASSWORD</label>

              <div className="cz-input-wrap">
                <Lock size={18} />

                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={
                    isSignup ? 'new-password' : 'current-password'
                  }
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="cz-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {message && (
              <div
                className={`cz-message ${messageType}`}
                role="alert"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="cz-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="cz-spinner" />
                  PLEASE WAIT...
                </>
              ) : (
                <>
                  {isSignup ? 'CREATE MY ACCOUNT' : 'SIGN IN TO CRICKZONE'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="cz-switch">
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button type="button" onClick={switchMode}>
              {isSignup ? 'Sign In' : 'Create Account'}
            </button>
          </div>

          <div className="cz-security">
            <ShieldCheck size={15} />
            YOUR ACCOUNT IS SECURED WITH SUPABASE AUTH
          </div>
        </div>
      </section>
    </div>
  )
}

export default Auth
