import React from 'react'
import { getUrl } from 'aws-amplify/storage'
import { generateClient } from 'aws-amplify/api'
import { deletePhoto } from '../graphql/mutations'

const client = generateClient()

function PhotoItem({ photo, onDelete, deleting }) {
  const [imageUrl, setImageUrl] = React.useState(null)

  React.useEffect(() => {
    let revoked = false
    async function fetchImage() {
      try {
        const url = await getUrl({
          path: photo.fileName,
          options: {
            accessLevel: 'private',
            validateObjectExistence: true
          }
        })
        if (!revoked) {
          setImageUrl(url.url)
        }
      } catch (e) {
        console.error('Error fetching image:', e)
        setImageUrl(null)
      }
    }
    fetchImage()
    return () => {
      revoked = true
    }
  }, [photo.fileName])

  const handleDelete = async () => {
    try {
      await client.graphql({
        query: deletePhoto,
        variables: {
          input: {
            id: photo.id
          }
        }
      })
      onDelete(photo)
    } catch (error) {
      console.error('Error deleting photo:', error)
    }
  }

  return (
    <div style={{ 
      border: '1px solid rgba(255, 152, 0, 0.2)', 
      margin: '16px auto', 
      padding: 16, 
      maxWidth: 400, 
      position: 'relative',
      borderRadius: '12px',
      background: 'white',
      boxShadow: '0 4px 12px rgba(255, 152, 0, 0.1)',
      transition: 'all 0.3s ease'
    }}
    onMouseOver={(e) => {
      e.target.style.boxShadow = '0 6px 20px rgba(255, 152, 0, 0.2)'
      e.target.style.transform = 'translateY(-2px)'
    }}
    onMouseOut={(e) => {
      e.target.style.boxShadow = '0 4px 12px rgba(255, 152, 0, 0.1)'
      e.target.style.transform = 'translateY(0)'
    }}
    >
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={photo.description} 
          style={{ 
            maxWidth: '100%', 
            borderRadius: '8px',
            display: 'block'
          }} 
        />
      ) : (
        <div style={{ 
          height: 200, 
          background: '#f5f5f5',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#666'
        }}>
          Loading image...
        </div>
      )}
      
      <p style={{ 
        margin: '12px 0 8px 0',
        fontSize: '1rem',
        color: '#333',
        fontWeight: '500'
      }}>
        {photo.description}
      </p>
      
      <small style={{ 
        color: '#666',
        display: 'block',
        marginBottom: '12px'
      }}>
        Uploaded on {new Date(photo.createdAt).toLocaleString()}
      </small>
      
      <button 
        onClick={handleDelete} 
        disabled={deleting} 
        style={{ 
          marginTop: 8,
          background: deleting ? '#ccc' : 'linear-gradient(135deg, #f44336 0%, #FF5722 100%)',
          color: 'white',
          border: 'none',
          padding: '8px 16px',
          borderRadius: '6px',
          cursor: deleting ? 'not-allowed' : 'pointer',
          fontSize: '0.9rem',
          transition: 'all 0.2s ease',
          boxShadow: deleting ? 'none' : '0 2px 8px rgba(244, 67, 54, 0.3)'
        }}
        onMouseOver={(e) => {
          if (!deleting) {
            e.target.style.background = 'linear-gradient(135deg, #d32f2f 0%, #E64A19 100%)'
            e.target.style.transform = 'translateY(-1px)'
            e.target.style.boxShadow = '0 4px 12px rgba(244, 67, 54, 0.4)'
          }
        }}
        onMouseOut={(e) => {
          if (!deleting) {
            e.target.style.background = 'linear-gradient(135deg, #f44336 0%, #FF5722 100%)'
            e.target.style.transform = 'translateY(0)'
            e.target.style.boxShadow = '0 2px 8px rgba(244, 67, 54, 0.3)'
          }
        }}
      >
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
      
      {deleting && (
        <div style={{ 
          position: 'absolute', 
          top: 8, 
          right: 8, 
          color: 'red',
          background: 'rgba(255,255,255,0.9)',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '0.8rem'
        }}>
          Deleting...
        </div>
      )}
    </div>
  )
}

export default PhotoItem 