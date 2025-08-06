import React, { useState, useEffect } from 'react'
import { signOut } from 'aws-amplify/auth'

const Header = ({ user, onLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = async () => {
    try {
      await signOut()
      onLogout()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100vw',
        minWidth: '100vw',
        maxWidth: '100vw',
        zIndex: 1000,
        background: isScrolled 
          ? 'rgba(255, 255, 255, 0.95)' 
          : 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: isScrolled 
          ? '1px solid rgba(255, 152, 0, 0.3)' 
          : 'none',
        transition: 'all 0.3s ease',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: isScrolled 
          ? '0 2px 20px rgba(255, 152, 0, 0.15)' 
          : 'none',
        pointerEvents: 'auto',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Greentea Logo */}
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          style={{ filter: 'drop-shadow(0 2px 4px rgba(255, 152, 0, 0.4))' }}
        >
          {/* Cup with gradient */}
          <defs>
            <linearGradient id="cupGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#4CAF50', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#FF9800', stopOpacity: 1}} />
            </linearGradient>
            <linearGradient id="handleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#2E7D32', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#F57C00', stopOpacity: 1}} />
            </linearGradient>
            <linearGradient id="dropsGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#8BC34A', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#FFB74D', stopOpacity: 1}} />
            </linearGradient>
            <linearGradient id="steamGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#81C784', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#FFCC80', stopOpacity: 1}} />
            </linearGradient>
          </defs>
          
          {/* Cup */}
          <path
            d="M8 12 L8 28 Q8 32 12 32 L28 32 Q32 32 32 28 L32 12 Z"
            fill="url(#cupGradient)"
            stroke="url(#handleGradient)"
            strokeWidth="1"
          />
          {/* Cup handle */}
          <path
            d="M32 16 Q36 16 36 20 Q36 24 32 24"
            fill="none"
            stroke="url(#handleGradient)"
            strokeWidth="2"
          />
          {/* Spilled tea drops */}
          <ellipse
            cx="15"
            cy="8"
            rx="3"
            ry="2"
            fill="url(#dropsGradient)"
            opacity="0.8"
          />
          <ellipse
            cx="20"
            cy="6"
            rx="2"
            ry="1.5"
            fill="url(#dropsGradient)"
            opacity="0.6"
          />
          <ellipse
            cx="25"
            cy="9"
            rx="2.5"
            ry="1.8"
            fill="url(#dropsGradient)"
            opacity="0.7"
          />
          {/* Steam */}
          <path
            d="M12 8 Q10 6 12 4 Q14 6 12 8"
            fill="none"
            stroke="url(#steamGradient)"
            strokeWidth="1"
            opacity="0.6"
          />
          <path
            d="M18 7 Q16 5 18 3 Q20 5 18 7"
            fill="none"
            stroke="url(#steamGradient)"
            strokeWidth="1"
            opacity="0.8"
          />
          <path
            d="M24 8 Q22 6 24 4 Q26 6 24 8"
            fill="none"
            stroke="url(#steamGradient)"
            strokeWidth="1"
            opacity="0.6"
          />
        </svg>
        
        <div>
          <h1 style={{
            margin: 0,
            fontSize: '1.8rem',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '-0.5px'
          }}>
            greentea
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.8rem',
            background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            opacity: 0.8,
            fontWeight: '500'
          }}>
            photo memories (amplify)
          </p>
        </div>
      </div>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{
            fontSize: '0.9rem',
            background: 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: '500'
          }}>
            {user.username}
          </span>
          <button
            onClick={handleLogout}
            style={{
              background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(255, 152, 0, 0.3)'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)'
              e.target.style.transform = 'translateY(-1px)'
              e.target.style.boxShadow = '0 4px 12px rgba(255, 152, 0, 0.4)'
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)'
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = '0 2px 8px rgba(255, 152, 0, 0.3)'
            }}
          >
            Logout
          </button>
        </div>
      )}
    </header>
  )
}

export default Header 