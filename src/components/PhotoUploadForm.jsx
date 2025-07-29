import React from 'react'

function PhotoUploadForm({ file, description, uploading, error, onFileChange, onDescriptionChange, onUpload }) {
  return (
    <form onSubmit={onUpload} style={{ marginBottom: 32 }}>
      <input type="file" accept="image/*" onChange={onFileChange} required />
      <br />
      <input
        type="text"
        placeholder="Description"
        value={description}
        onChange={onDescriptionChange}
        required
        style={{ width: 240, margin: '8px 0' }}
      />
      <br />
      <button type="submit" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  )
}

export default PhotoUploadForm 