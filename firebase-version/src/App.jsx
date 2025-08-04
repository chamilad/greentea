import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { auth } from './firebase'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import React from 'react'
import { storage } from './firebase'
import { getBlob, ref as storageRef, uploadBytes } from 'firebase/storage'
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, where, deleteDoc, doc } from 'firebase/firestore'
import { deleteObject } from 'firebase/storage'
import PhotoItem from './components/PhotoItem'
import PhotoUploadForm from './components/PhotoUploadForm'
import Header from './components/Header'

const db = getFirestore()

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [file, setFile] = useState(null)
  const [description, setDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [photos, setPhotos] = useState([])
  const [deletingIds, setDeletingIds] = useState([])

  const MAX_FILE_SIZE = 9 * 1024 * 1024; // 9MB

  // Listen for auth state changes
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
    })
    return () => unsubscribe()
  }, [])

  // Fetch timeline photos (only user's own)
  React.useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'photos'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    )
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPhotos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    })
    return () => unsubscribe()
  }, [user])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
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

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !description) return
    if (file.size > MAX_FILE_SIZE) {
      setError('File size must be 9MB or less.')
      return
    }
    setUploading(true)
    try {
      const storagePath = `photos/${user.uid}/${Date.now()}_${file.name}`
      const ref = storageRef(storage, storagePath)
      await uploadBytes(ref, file)
      await addDoc(collection(db, 'photos'), {
        storagePath,
        description,
        user: user.email,
        uid: user.uid,
        createdAt: new Date()
      })
      setFile(null)
      setDescription('')
    } catch (err) {
      setError(err.message)
    }
    setUploading(false)
  }

  const handleDeletePhoto = async (photo) => {
    setDeletingIds(ids => [...ids, photo.id])
    try {
      // Remove Firestore doc
      await deleteDoc(doc(db, 'photos', photo.id))
      // Remove file from Storage
      await deleteObject(storageRef(storage, photo.storagePath))
    } catch (err) {
      setError('Failed to delete photo: ' + err.message)
    }
    setDeletingIds(ids => ids.filter(id => id !== photo.id))
  }

  if (user) {
    return (
      <div style={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%)'
      }}>
        <Header user={user} onLogout={handleLogout} />
        
        <div style={{ 
          paddingTop: '100px', // Space for fixed header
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
            boxShadow: '0 4px 20px rgba(76, 175, 80, 0.1)',
            border: '1px solid rgba(76, 175, 80, 0.1)'
          }}>
            <h2 style={{
              margin: '0 0 1rem 0',
              color: '#2E7D32',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              Welcome back, {user.email.split('@')[0]}!
            </h2>
            <p style={{
              margin: '0 0 1.5rem 0',
              color: '#4CAF50',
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
            boxShadow: '0 4px 20px rgba(76, 175, 80, 0.1)',
            border: '1px solid rgba(76, 175, 80, 0.1)'
          }}>
            <h3 style={{
              margin: '0 0 1.5rem 0',
              color: '#2E7D32',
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
              onUpload={handleUpload}
            />
          </div>

          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 4px 20px rgba(76, 175, 80, 0.1)',
            border: '1px solid rgba(76, 175, 80, 0.1)'
          }}>
            <h3 style={{
              margin: '0 0 1.5rem 0',
              color: '#2E7D32',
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
                  color: '#4CAF50',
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
    )
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <Header />
      
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '2.5rem',
        maxWidth: '400px',
        width: '100%',
        boxShadow: '0 8px 32px rgba(76, 175, 80, 0.15)',
        border: '1px solid rgba(76, 175, 80, 0.1)',
        marginTop: '80px' // Space for header
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{
            margin: '0 0 0.5rem 0',
            color: '#2E7D32',
            fontSize: '1.8rem',
            fontWeight: '600'
          }}>
            Welcome to greentea
          </h2>
          <p style={{
            margin: 0,
            color: '#4CAF50',
            fontSize: '0.95rem'
          }}>
            Sign in to start sharing your photos
          </p>
        </div>
        
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{
              display: 'block',
              width: '100%',
              marginBottom: '1rem',
              padding: '12px 16px',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              fontSize: '1rem',
              transition: 'border-color 0.2s ease',
              boxSizing: 'border-box'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#4CAF50'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e0e0e0'
            }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{
              display: 'block',
              width: '100%',
              marginBottom: '1.5rem',
              padding: '12px 16px',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              fontSize: '1rem',
              transition: 'border-color 0.2s ease',
              boxSizing: 'border-box'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#4CAF50'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e0e0e0'
            }}
          />
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px 16px',
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '600',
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
            Sign In
          </button>
        </form>
        {error && (
          <p style={{
            color: '#f44336',
            textAlign: 'center',
            marginTop: '1rem',
            fontSize: '0.9rem'
          }}>
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

export default App
