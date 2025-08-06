import React, { useState, useEffect } from 'react'
import { getCurrentUser } from 'aws-amplify/auth'
import { generateClient } from 'aws-amplify/api'
import { listPhotos } from './graphql/queries'
import './amplifyconfiguration.js'
import './App.css'
import Header from './components/Header'
import Auth from './components/Auth'
import SignUp from './components/SignUp'
import PhotoUploadForm from './components/PhotoUploadForm'
import PhotoItem from './components/PhotoItem'

const client = generateClient()

function App() {
  const [user, setUser] = useState(null)
  const [showSignUp, setShowSignUp] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState(null)
  const [description, setDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [photos, setPhotos] = useState([])
  const [deletingIds, setDeletingIds] = useState([])

  const MAX_FILE_SIZE = 9 * 1024 * 1024; // 9MB

  // Check for existing session
  useEffect(() => {
    checkAuthState()
  }, [])

  const checkAuthState = async () => {
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      fetchPhotos()
    } catch (error) {
      console.log('No authenticated user')
    }
  }

  // Fetch photos when user is authenticated
  useEffect(() => {
    if (user) {
      fetchPhotos()
    }
  }, [user])

  const fetchPhotos = async () => {
    try {
      const result = await client.graphql({
        query: listPhotos
      })
      setPhotos(result.data.listPhotos)
      console.info("photos: ", result.data.listPhotos)
    } catch (error) {
      console.error('Error fetching photos:', error)
    }
  }

  const handleSignIn = (currentUser) => {
    setUser(currentUser)
    setError('')
  }

  const handleSignUpSuccess = () => {
    setShowSignUp(false)
    setError('')
  }

  const handleSwitchToSignUp = () => {
    setShowSignUp(true)
    setError('')
  }

  const handleSwitchToSignIn = () => {
    setShowSignUp(false)
    setError('')
  }

  const handleLogout = () => {
    setUser(null)
    setPhotos([])
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile && selectedFile.size > MAX_FILE_SIZE) {
      setError('File size must be 9MB or less.')
      setFile(null)
      return
    }
    setError('')
    setFile(selectedFile)
  }

  const handleUploadStart = () => {
    setUploading(true)
    setError('')
  }

  const handleUploadSuccess = async () => {
    // Reset form state
    setFile(null)
    setDescription('')
    setError('')
    setUploading(false)
    
    // Refresh the photos list
    await fetchPhotos()
  }

  const handleUploadError = (errorMessage) => {
    setError(errorMessage)
    setUploading(false)
  }

  const handleDeletePhoto = async (photo) => {
    setDeletingIds(ids => [...ids, photo.id])
    try {
      const { deletePhoto } = await import('./graphql/mutations')
      await client.graphql({
        query: deletePhoto,
        variables: {
          input: {
            id: photo.id
          }
        }
      })
      setPhotos(photos.filter(p => p.id !== photo.id))
    } catch (err) {
      setError('Failed to delete photo: ' + err.message)
    }
    setDeletingIds(ids => ids.filter(id => id !== photo.id))
  }

  if (user) {
    return (
      <>
        <Header user={user} onLogout={handleLogout} />
        <div style={{ 
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%)'
        }}>
        
        <div style={{ 
          paddingTop: '100px',
          paddingBottom: '2rem',
          maxWidth: '800px',
          margin: '0 auto',
          paddingLeft: '2rem',
          paddingRight: '2rem'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '2rem',
            marginBottom: '2rem',
            boxShadow: '0 4px 20px rgba(255, 152, 0, 0.1)',
            border: '1px solid rgba(255, 152, 0, 0.1)'
          }}>
            <h2 style={{
              margin: '0 0 1rem 0',
              background: 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              Welcome back, {user.username}! 🌿
            </h2>
            <p style={{
              margin: '0 0 1.5rem 0',
              background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontSize: '0.95rem'
            }}>
              Share your moments with the world
            </p>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '2rem',
            marginBottom: '2rem',
            boxShadow: '0 4px 20px rgba(255, 152, 0, 0.1)',
            border: '1px solid rgba(255, 152, 0, 0.1)'
          }}>
            <h3 style={{
              margin: '0 0 1.5rem 0',
              background: 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontSize: '1.3rem',
              fontWeight: '600'
            }}>
              📸 Upload a Photo
            </h3>
            <PhotoUploadForm
              file={file}
              description={description}
              uploading={uploading}
              error={error}
              onFileChange={handleFileChange}
              onDescriptionChange={e => setDescription(e.target.value)}
              onUploadStart={handleUploadStart}
              onUploadSuccess={handleUploadSuccess}
              onUploadError={handleUploadError}
            />
          </div>

          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 4px 20px rgba(255, 152, 0, 0.1)',
            border: '1px solid rgba(255, 152, 0, 0.1)'
          }}>
            <h3 style={{
              margin: '0 0 1.5rem 0',
              background: 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontSize: '1.3rem',
              fontWeight: '600'
            }}>
              📖 Your Timeline
            </h3>
            <div>
              {photos.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem 1rem',
                  background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  opacity: 0.7
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📷</div>
                  <p style={{ margin: 0, fontSize: '1.1rem' }}>
                    No photos yet. Start by uploading your first memory!
                  </p>
                </div>
              )}
              {photos.map(photo => (
                <PhotoItem
                  key={photo.id}
                  photo={photo}
                  onDelete={handleDeletePhoto}
                  deleting={deletingIds.includes(photo.id)}
                />
              ))}
            </div>
          </div>
        </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <div style={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem'
      }}>
      
      {showSignUp ? (
        <SignUp
          onSwitchToSignIn={handleSwitchToSignIn}
          onSignUpSuccess={handleSignUpSuccess}
          error={error}
          setError={setError}
        />
      ) : (
        <Auth
          onSignIn={handleSignIn}
          onSwitchToSignUp={handleSwitchToSignUp}
          error={error}
          setError={setError}
        />
      )}
      </div>
    </>
  )
}

export default App