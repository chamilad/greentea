import React from 'react'
import { uploadData } from 'aws-amplify/storage'
import { generateClient } from 'aws-amplify/api'
import { getCurrentUser } from 'aws-amplify/auth'
import { createPhoto } from '../graphql/mutations'

const client = generateClient()

function PhotoUploadForm({ file, description, uploading, error, onFileChange, onDescriptionChange, onUploadStart, onUploadSuccess, onUploadError }) {
  const MAX_FILE_SIZE = 9 * 1024 * 1024; // 9MB

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile && selectedFile.size > MAX_FILE_SIZE) {
      onFileChange({ target: { files: [] } })
      return
    }
    onFileChange(e)
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !description) return
    if (file.size > MAX_FILE_SIZE) {
      if (onUploadError) {
        onUploadError('File size must be 9MB or less.')
      }
      return
    }

    // Notify parent that upload is starting
    if (onUploadStart) {
      onUploadStart()
    }

    try {
      // Get current user to create user-specific path
      const currentUser = await getCurrentUser()
      const userId = currentUser.userId || currentUser.username
      
      // Upload to S3 with user-specific prefix
      const fileName = `${Date.now()}_${file.name}`
      const filePath = `${userId}/${fileName}`
      
      const result = await uploadData({
        path: filePath,
        data: file,
        options: {
          accessLevel: 'private',
          contentType: file.type
        }
      }).result

      console.info("result: ", result);

      // Create record in AppSync
      await client.graphql({
        query: createPhoto,
        variables: {
          input: {
            fileName: fileName,
            description: description,
            fileUrl: result.path,
            // createdAt: new Date().toISOString()
          }
        }
      })

      // Reset form
      onFileChange({ target: { files: [] } })
      onDescriptionChange({ target: { value: '' } })
      
      // Notify parent component that upload succeeded
      if (onUploadSuccess) {
        await onUploadSuccess()
      }
    } catch (err) {
      console.error('Upload error:', err)
      // Handle error through parent component
      if (onUploadError) {
        onUploadError(err.message || 'Upload failed. Please try again.')
      }
    }
  }

  return (
    <form onSubmit={handleUpload} style={{ maxWidth: 400, margin: '0 auto' }}>
      <div style={{ marginBottom: '1rem' }}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{
            display: 'block',
            width: '100%',
            padding: '8px',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '0.9rem'
          }}
        />
        {file && (
          <p style={{ 
            margin: '8px 0 0 0', 
            fontSize: '0.8rem', 
            background: 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: '500'
          }}>
            Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <textarea
          placeholder="Describe your photo..."
          value={description}
          onChange={onDescriptionChange}
          required
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '0.9rem',
            minHeight: '80px',
            resize: 'vertical',
            fontFamily: 'inherit'
          }}
        />
      </div>

      <button
        type="submit"
        disabled={uploading || !file || !description}
        style={{
          width: '100%',
          padding: '12px',
          background: uploading ? '#ccc' : 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1rem',
          fontWeight: '600',
          cursor: uploading ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          boxShadow: uploading ? 'none' : '0 2px 8px rgba(255, 152, 0, 0.3)'
        }}
        onMouseOver={(e) => {
          if (!uploading && file && description) {
            e.target.style.background = 'linear-gradient(135deg, #2E7D32 0%, #F57C00 100%)'
            e.target.style.transform = 'translateY(-1px)'
            e.target.style.boxShadow = '0 4px 12px rgba(255, 152, 0, 0.4)'
          }
        }}
        onMouseOut={(e) => {
          if (!uploading && file && description) {
            e.target.style.background = 'linear-gradient(135deg, #4CAF50 0%, #FF9800 100%)'
            e.target.style.transform = 'translateY(0)'
            e.target.style.boxShadow = '0 2px 8px rgba(255, 152, 0, 0.3)'
          }
        }}
      >
        {uploading ? 'Uploading...' : 'Upload Photo'}
      </button>

      {error && (
        <p style={{ color: '#f44336', marginTop: '1rem', fontSize: '0.9rem' }}>
          {error}
        </p>
      )}
    </form>
  )
}

export default PhotoUploadForm 