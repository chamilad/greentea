import React from 'react'
import { storage } from '../firebase'
import { getBlob, ref as storageRef } from 'firebase/storage'

function PhotoItem({ photo, onDelete, deleting }) {
  const [imageUrl, setImageUrl] = React.useState(null)
  React.useEffect(() => {
    let revoked = false
    async function fetchImage() {
      try {
        const blob = await getBlob(storageRef(storage, photo.storagePath))
        if (!revoked) {
          setImageUrl(URL.createObjectURL(blob))
        }
      } catch (e) {
        setImageUrl(null)
      }
    }
    fetchImage()
    return () => {
      revoked = true
      if (imageUrl) URL.revokeObjectURL(imageUrl)
    }
    // eslint-disable-next-line
  }, [photo.storagePath])
  return (
    <div style={{ border: '1px solid #ccc', margin: '16px auto', padding: 16, maxWidth: 400, position: 'relative' }}>
      {imageUrl ? (
        <img src={imageUrl} alt={photo.description} style={{ maxWidth: '100%' }} />
      ) : (
        <div style={{ height: 200, background: '#eee' }}>Loading image...</div>
      )}
      <p>{photo.description}</p>
      <small>Uploaded by {photo.user} on {photo.createdAt?.toDate ? photo.createdAt.toDate().toLocaleString() : new Date(photo.createdAt).toLocaleString()}</small>
      <br />
      <button onClick={() => onDelete(photo)} disabled={deleting} style={{ marginTop: 8 }}>
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
      {deleting && <div style={{ position: 'absolute', top: 8, right: 8, color: 'red' }}>Deleting...</div>}
    </div>
  )
}

export default PhotoItem 