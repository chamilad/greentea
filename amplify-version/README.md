# Greentea Photo App - AWS Amplify Version

A beautiful photo sharing application built with AWS Amplify, featuring a greentea theme and modern UI.

## Features

- 🌿 **Greentea Branding** - Custom logo and light green theme
- 📸 **Photo Upload** - Secure file upload to S3
- 🔐 **Cognito Authentication** - Email/password with verification
- 📱 **Responsive Design** - Works on all devices
- 🗑️ **Photo Management** - Delete photos with confirmation
- ⚡ **Real-time Updates** - Instant UI updates
- 🎨 **Modern UI** - Floating header, smooth animations

## Tech Stack

- **Frontend**: React 18 + Vite
- **Authentication**: Amazon Cognito
- **Storage**: Amazon S3 (private access)
- **Database**: Amazon DynamoDB
- **API**: AWS AppSync (GraphQL)
- **Infrastructure**: Terraform

## Quick Start

### Prerequisites

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured
3. **Terraform** (version >= 1.0)
4. **Node.js** (version >= 16)

### 1. Deploy Infrastructure

```bash
# Navigate to terraform directory
cd terraform

# Run the deployment script
./deploy.sh
```

This will:
- Deploy all AWS resources (Cognito, S3, DynamoDB, AppSync)
- Set up environment variables
- Configure security policies

### 2. Start the Application

```bash
# Navigate to amplify version
cd ../amplify-version

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Access the Application

Open your browser to `http://localhost:5173`

## Manual Setup

If you prefer to deploy manually:

### Deploy Infrastructure

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

### Set Environment Variables

```bash
# Run the setup script
./setup-env.sh

# Or manually create .env file with:
VITE_USER_POOL_ID=<from terraform output>
VITE_USER_POOL_CLIENT_ID=<from terraform output>
VITE_IDENTITY_POOL_ID=<from terraform output>
VITE_S3_BUCKET_NAME=<from terraform output>
VITE_APPSYNC_ENDPOINT=<from terraform output>
VITE_AWS_REGION=<from terraform output>
```

## Project Structure

```
amplify-version/
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Floating header with logo
│   │   ├── PhotoItem.jsx       # Individual photo display
│   │   └── PhotoUploadForm.jsx # Photo upload form
│   ├── graphql/
│   │   ├── mutations.js        # GraphQL mutations
│   │   ├── queries.js          # GraphQL queries
│   │   └── schema.graphql      # GraphQL schema
│   ├── App.jsx                 # Main application component
│   ├── main.jsx                # Application entry point
│   └── amplifyconfiguration.js # Amplify configuration
├── public/                     # Static assets
├── package.json                # Dependencies and scripts
└── .env                        # Environment variables (auto-generated)
```

## AWS Services Used

### Amazon Cognito
- **User Pool**: Email/password authentication
- **Identity Pool**: Federated identity for S3 access
- **Features**: Email verification, password policies

### Amazon S3
- **Storage**: Private photo storage
- **Security**: IAM-based access control
- **Features**: Versioning, encryption

### Amazon DynamoDB
- **Database**: Photo metadata storage
- **Security**: Row-level security by user
- **Features**: Global secondary indexes

### AWS AppSync
- **API**: GraphQL endpoint
- **Security**: Cognito-based authentication
- **Features**: Real-time subscriptions

## Security Features

- **Private S3 Access**: Photos only accessible to authenticated users
- **Cognito Authentication**: Secure user management
- **IAM Policies**: Least privilege access control
- **DynamoDB Security**: User-based data isolation
- **AppSync Authorization**: GraphQL operations require auth

## Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Environment Variables

The application uses these environment variables:

- `VITE_USER_POOL_ID` - Cognito User Pool ID
- `VITE_USER_POOL_CLIENT_ID` - Cognito User Pool Client ID
- `VITE_IDENTITY_POOL_ID` - Cognito Identity Pool ID
- `VITE_S3_BUCKET_NAME` - S3 bucket for photos
- `VITE_APPSYNC_ENDPOINT` - AppSync GraphQL endpoint
- `VITE_AWS_REGION` - AWS region

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Verify Cognito User Pool and Client IDs
   - Check email verification status
   - Ensure user exists in Cognito

2. **S3 Access Denied**
   - Verify IAM roles and policies
   - Check Identity Pool configuration
   - Ensure user is authenticated

3. **AppSync Errors**
   - Verify GraphQL schema
   - Check resolver configurations
   - Ensure authentication is working

4. **Environment Variables**
   - Verify .env file exists
   - Check variable names (must start with VITE_)
   - Restart development server after changes

### Debug Mode

Enable debug logging by adding to browser console:

```javascript
localStorage.setItem('amplify-debug', 'true')
```

## Cleanup

To remove all AWS resources:

```bash
cd terraform
terraform destroy
```

⚠️ **Warning**: This will delete all data including user accounts and photos.

## Support

For issues:
1. Check AWS CloudTrail for API logs
2. Review CloudWatch for service logs
3. Verify Terraform state
4. Check browser console for errors

## License

MIT License 