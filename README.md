# Greentea Photo App

A beautiful photo sharing application with a greentea theme, available in both Firebase and AWS Amplify implementations.

> Even this README is vibe-coded. Some details are outdated. Figure out stuff from the code please.

## Project Structure

```
my-firebase-photo-app/
├── firebase-version/          # Firebase implementation
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
├── amplify-version/           # AWS Amplify implementation
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│   └── terraform/                 # AWS infrastructure as code
│      ├── main.tf
│      ├── variables.tf
│      ├── outputs.tf
│      ├── schema.graphql
│      └── setup-env.sh
```

## Features

- 🌿 **Beautiful Greentea Theme** - Light green color scheme with custom logo
- 📸 **Photo Upload** - Drag and drop or click to upload photos
- 🔐 **User Authentication** - Secure sign-up/sign-in with email verification
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 🗑️ **Photo Management** - Delete photos with confirmation
- ⚡ **Real-time Updates** - Instant updates when photos are added/removed
- 🎨 **Modern UI** - Clean, modern interface with smooth animations

## Firebase Version

The Firebase version uses:
- **Firebase Authentication** - Email/password authentication
- **Firebase Storage** - Photo file storage
- **Firestore** - Photo metadata and user data
- **React** - Frontend framework
- **Vite** - Build tool

### Getting Started (Firebase)

1. Navigate to the Firebase version:
   ```bash
   cd firebase-version
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up Firebase:
   - Create a Firebase project
   - Enable Authentication and Storage
   - Update `src/firebase.js` with your config

4. Start development server:
   ```bash
   npm run dev
   ```

## AWS Amplify Version

The Amplify version uses:
- **Amazon Cognito** - User authentication and management
- **Amazon S3** - Photo storage with private access
- **Amazon DynamoDB** - Photo metadata storage
- **AWS AppSync** - GraphQL API
- **React** - Frontend framework
- **Vite** - Build tool

### Getting Started (Amplify)

1. Deploy AWS infrastructure:
   ```bash
   cd terraform
   terraform init
   terraform plan
   terraform apply
   ```

2. Set up environment variables:
   ```bash
   ./setup-env.sh
   ```

3. Navigate to the Amplify version:
   ```bash
   cd ../amplify-version
   ```

4. Install dependencies:
   ```bash
   npm install
   ```

5. Start development server:
   ```bash
   npm run dev
   ```

## Infrastructure (Terraform)

The Terraform configuration creates:

- **Amazon Cognito User Pool** - User authentication
- **Amazon Cognito Identity Pool** - Federated identity
- **Amazon S3 Bucket** - Private photo storage
- **Amazon DynamoDB Table** - Photo metadata
- **AWS AppSync API** - GraphQL endpoint
- **IAM Roles & Policies** - Secure access control

### Deployment

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

### Cleanup

```bash
terraform destroy
```

⚠️ **Warning**: This will delete all data including user accounts and photos.

## Design Features

### Greentea Branding
- Custom SVG logo with spilled greentea cup
- Light green color palette (#4CAF50, #2E7D32, #8BC34A)
- Steam animation effects
- Consistent branding across both versions

### UI/UX
- Floating header with scroll effects
- Card-based layout
- Smooth transitions and hover effects
- Loading states and error handling
- Responsive design for all screen sizes

## Security

### Firebase Version
- Firebase Security Rules for Storage and Firestore
- User-based data isolation
- Email verification required

### Amplify Version
- Cognito User Pool with email verification
- Private S3 access with IAM policies
- DynamoDB row-level security
- AppSync authentication required

## Development

Both versions use:
- **React 18** with hooks
- **Vite** for fast development
- **ESLint** for code quality
- **CSS-in-JS** for styling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test both versions
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues or questions:
- Check the respective README files in each version directory
- Review the Terraform documentation
- Check AWS/Firebase console for service-specific issues
