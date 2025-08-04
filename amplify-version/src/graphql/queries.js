export const listPhotos = /* GraphQL */ `
  query ListPhotos {
    listPhotos {
      id
      fileName
      description
      fileUrl
      createdAt
      updatedAt
      userOwner
    }
  }
`;

export const getPhoto = /* GraphQL */ `
  query GetPhoto($id: ID!) {
    getPhoto(id: $id) {
      id
      fileName
      description
      fileUrl
      createdAt
      updatedAt
      userOwner
    }
  }
`; 