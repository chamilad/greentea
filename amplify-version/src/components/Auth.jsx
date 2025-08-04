import React, { useState } from 'react'
import { signIn, getCurrentUser } from 'aws-amplify/auth'

const Auth = ({ onSignIn, onSwitchToSignUp, error, setError }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignIn = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      await signIn({ username: email, password })
      const currentUser = await getCurrentUser()
      onSignIn(currentUser)
    } catch (err) {
      console.error('Sign in error:', err)
      setError(err.message || 'Failed to sign in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      padding: '2.5rem',
      maxWidth: '400px',
      width: '100%',
      boxShadow: '0 8px 32px rgba(255, 152, 0, 0.15)',
      border: '1px solid rgba(255, 152, 0, 0.1)',
      marginTop: '80px'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2 style={{
          margin: '0 0 0.5rem 0',
          background: 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontSize: '1.8rem',
          fontWeight: '600'
        }}>
          Welcome to greentea
        </h2>
        <p style={{
          margin: 0,
          background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontSize: '0.95rem'
        }}>
          Sign in to start sharing your photos
        </p>
      </div>
      
      <form onSubmit={handleSignIn}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          disabled={loading}
          style={{
            display: 'block',
            width: '100%',
            marginBottom: '1rem',
            padding: '12px 16px',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '1rem',
            transition: 'all 0.2s ease',
            boxSizing: 'border-box',
            opacity: loading ? 0.7 : 1
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#FF9800'
            e.target.style.boxShadow = '0 0 0 3px rgba(255, 152, 0, 0.1)'
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e0e0e0'
            e.target.style.boxShadow = 'none'
          }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          disabled={loading}
          style={{
            display: 'block',
            width: '100%',
            marginBottom: '1.5rem',
            padding: '12px 16px',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '1rem',
            transition: 'all 0.2s ease',
            boxSizing: 'border-box',
            opacity: loading ? 0.7 : 1
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#FF9800'
            e.target.style.boxShadow = '0 0 0 3px rgba(255, 152, 0, 0.1)'
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e0e0e0'
            e.target.style.boxShadow = 'none'
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px 16px',
            background: loading ? '#ccc' : 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: loading ? 'none' : '0 2px 8px rgba(255, 152, 0, 0.3)'
          }}
          onMouseOver={(e) => {
            if (!loading) {
              e.target.style.background = 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)'
              e.target.style.transform = 'translateY(-1px)'
              e.target.style.boxShadow = '0 4px 12px rgba(255, 152, 0, 0.4)'
            }
          }}
          onMouseOut={(e) => {
            if (!loading) {
              e.target.style.background = 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)'
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = '0 2px 8px rgba(255, 152, 0, 0.3)'
            }
          }}
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <button
          onClick={onSwitchToSignUp}
          disabled={loading}
          style={{
            // background: 'none',
            border: 'none',
            background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '0.9rem',
            textDecoration: 'underline',
            opacity: loading ? 0.5 : 1
          }}
        >
          Need an account? Sign up
        </button>
      </div>

      {error && (
        <p style={{
          color: '#f44336',
          textAlign: 'center',
          marginTop: '1rem',
          fontSize: '0.9rem',
          background: 'rgba(244, 67, 54, 0.1)',
          padding: '8px 12px',
          borderRadius: '6px',
          border: '1px solid rgba(244, 67, 54, 0.2)'
        }}>
          {error}
        </p>
      )}
    </div>
  )
}

export default Auth 