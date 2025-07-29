import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { auth } from './firebase'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import React from 'react'
import { storage } from './firebase'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, where } from 'firebase/firestore'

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
    setFile(e.target.files[0])
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !description) return
    setUploading(true)
    try {
      const storageRef = ref(storage, `photos/${user.uid}/${Date.now()}_${file.name}`)
      await uploadBytes(storageRef, file)
      const url = await getDownloadURL(storageRef)
      await addDoc(collection(db, 'photos'), {
        url,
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

  if (user) {
    return (
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h2>Welcome, {user.email}!</h2>
        <button onClick={handleLogout}>Logout</button>
        <hr style={{ margin: '2rem 0' }} />
        <h3>Upload a Photo</h3>
        <form onSubmit={handleUpload} style={{ marginBottom: 32 }}>
          <input type="file" accept="image/*" onChange={handleFileChange} required />
          <br />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
            style={{ width: 240, margin: '8px 0' }}
          />
          <br />
          <button type="submit" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</button>
        </form>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <h3>Timeline</h3>
        <div>
          {photos.length === 0 && <p>No photos yet.</p>}
          {photos.map(photo => (
            <div key={photo.id} style={{ border: '1px solid #ccc', margin: '16px auto', padding: 16, maxWidth: 400 }}>
              <img src={photo.url} alt={photo.description} style={{ maxWidth: '100%' }} />
              <p>{photo.description}</p>
              <small>Uploaded by {photo.user} on {photo.createdAt?.toDate ? photo.createdAt.toDate().toLocaleString() : new Date(photo.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 320, margin: '2rem auto', textAlign: 'center' }}>
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={{ display: 'block', width: '100%', marginBottom: 8 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{ display: 'block', width: '100%', marginBottom: 8 }}
        />
        <button type="submit" style={{ width: '100%' }}>Login</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}

export default App
