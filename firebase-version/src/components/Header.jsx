import React, { useState, useEffect } from 'react'

const Header = ({ user, onLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: isScrolled 
          ? 'rgba(255, 255, 255, 0.95)' 
          : 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: isScrolled 
          ? '1px solid rgba(76, 175, 80, 0.2)' 
          : 'none',
        transition: 'all 0.3s ease',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: isScrolled 
          ? '0 2px 20px rgba(76, 175, 80, 0.1)' 
          : 'none'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Greentea Logo */}
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          style={{ filter: 'drop-shadow(0 2px 4px rgba(76, 175, 80, 0.3))' }}
        >
          {/* Cup */}
          <path
            d="M8 12 L8 28 Q8 32 12 32 L28 32 Q32 32 32 28 L32 12 Z"
            fill="#4CAF50"
            stroke="#2E7D32"
            strokeWidth="1"
          />
          {/* Cup handle */}
          <path
            d="M32 16 Q36 16 36 20 Q36 24 32 24"
            fill="none"
            stroke="#2E7D32"
            strokeWidth="2"
          />
          {/* Spilled tea drops */}
          <ellipse
            cx="15"
            cy="8"
            rx="3"
            ry="2"
            fill="#8BC34A"
            opacity="0.8"
          />
          <ellipse
            cx="20"
            cy="6"
            rx="2"
            ry="1.5"
            fill="#8BC34A"
            opacity="0.6"
          />
          <ellipse
            cx="25"
            cy="9"
            rx="2.5"
            ry="1.8"
            fill="#8BC34A"
            opacity="0.7"
          />
          {/* Steam */}
          <path
            d="M12 8 Q10 6 12 4 Q14 6 12 8"
            fill="none"
            stroke="#81C784"
            strokeWidth="1"
            opacity="0.6"
          />
          <path
            d="M18 7 Q16 5 18 3 Q20 5 18 7"
            fill="none"
            stroke="#81C784"
            strokeWidth="1"
            opacity="0.8"
          />
          <path
            d="M24 8 Q22 6 24 4 Q26 6 24 8"
            fill="none"
            stroke="#81C784"
            strokeWidth="1"
            opacity="0.6"
          />
        </svg>
        
        <div>
          <h1 style={{
            margin: 0,
            fontSize: '1.8rem',
            fontWeight: '700',
            color: '#2E7D32',
            letterSpacing: '-0.5px'
          }}>
            greentea
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.8rem',
            color: '#4CAF50',
            opacity: 0.8,
            fontWeight: '500'
          }}>
            photo memories
          </p>
        </div>
      </div>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{
            fontSize: '0.9rem',
            color: '#2E7D32',
            fontWeight: '500'
          }}>
            {user.email}
          </span>
          <button
            onClick={onLogout}
            style={{
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(76, 175, 80, 0.3)'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#45a049'
              e.target.style.transform = 'translateY(-1px)'
              e.target.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.4)'
            }}
            onMouseOut={(e) => {
              e.target.style.background = '#4CAF50'
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = '0 2px 8px rgba(76, 175, 80, 0.3)'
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