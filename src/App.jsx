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
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h2>Welcome, {user.email}!</h2>
        <button onClick={handleLogout}>Logout</button>
        <hr style={{ margin: '2rem 0' }} />
        <h3>Upload a Photo</h3>
        <PhotoUploadForm
          file={file}
          description={description}
          uploading={uploading}
          error={error}
          onFileChange={handleFileChange}
          onDescriptionChange={e => setDescription(e.target.value)}
          onUpload={handleUpload}
        />
        <h3>Timeline</h3>
        <div>
          {photos.length === 0 && <p>No photos yet.</p>}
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
