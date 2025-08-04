export const createPhoto = /* GraphQL */ `
  mutation CreatePhoto($input: CreatePhotoInput!) {
    createPhoto(input: $input) {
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

export const deletePhoto = /* GraphQL */ `
  mutation DeletePhoto($input: DeletePhotoInput!) {
    deletePhoto(input: $input) {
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