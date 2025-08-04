import React, { useState } from 'react'
import { signUp, confirmSignUp } from 'aws-amplify/auth'

const SignUp = ({ onSwitchToSignIn, onSignUpSuccess, error, setError }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [confirmationCode, setConfirmationCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)

  const handleSignUp = async (e) => {
    e.preventDefault()
    setError('')
    
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    setLoading(true)
    try {
      await signUp({
        username: email,
        password,
        options: {
          userAttributes: {
            email
          }
        }
      })
      setIsConfirming(true)
      setError('Please check your email for confirmation code')
    } catch (err) {
      console.error('Sign up error:', err)
      setError(err.message || 'Failed to sign up')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmSignUp = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      await confirmSignUp({
        username: email,
        confirmationCode
      })
      setError('Account confirmed! Please sign in.')
      setConfirmationCode('')
      setIsConfirming(false)
      onSignUpSuccess()
    } catch (err) {
      console.error('Confirmation error:', err)
      setError(err.message || 'Failed to confirm sign up')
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
          Join greentea
        </h2>
        <p style={{
          margin: 0,
          background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontSize: '0.95rem'
        }}>
          {isConfirming ? 'Enter your confirmation code' : 'Create your account'}
        </p>
      </div>
      
      {!isConfirming ? (
        <form onSubmit={handleSignUp}>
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
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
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
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleConfirmSignUp}>
          <input
            type="text"
            placeholder="Confirmation Code"
            value={confirmationCode}
            onChange={e => setConfirmationCode(e.target.value)}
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
            {loading ? 'Confirming...' : 'Confirm Sign Up'}
          </button>
        </form>
      )}

      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <button
          onClick={onSwitchToSignIn}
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
          Already have an account? Sign in
        </button>
      </div>

      {error && (
        <p style={{
          color: error.includes('confirmed') ? '#4CAF50' : '#f44336',
          textAlign: 'center',
          marginTop: '1rem',
          fontSize: '0.9rem',
          background: error.includes('confirmed') ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
          padding: '8px 12px',
          borderRadius: '6px',
          border: `1px solid ${error.includes('confirmed') ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)'}`
        }}>
          {error}
        </p>
      )}
    </div>
  )
}

export default SignUp 