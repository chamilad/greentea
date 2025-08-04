#!/bin/bash

# Script to set up environment variables for the Greentea Photo App
# Run this after successful Terraform deployment

echo "Setting up environment variables for Greentea Photo App..."

# Get Terraform outputs
USER_POOL_ID=$(terraform output -raw user_pool_id)
USER_POOL_CLIENT_ID=$(terraform output -raw user_pool_client_id)
IDENTITY_POOL_ID=$(terraform output -raw identity_pool_id)
S3_BUCKET_NAME=$(terraform output -raw s3_bucket_name)
APPSYNC_ENDPOINT=$(terraform output -raw appsync_endpoint)
AWS_REGION=$(terraform output -raw aws_region)

# Create .env file for the Amplify app
cat > ../.env << EOF
VITE_USER_POOL_ID=$USER_POOL_ID
VITE_USER_POOL_CLIENT_ID=$USER_POOL_CLIENT_ID
VITE_IDENTITY_POOL_ID=$IDENTITY_POOL_ID
VITE_S3_BUCKET_NAME=$S3_BUCKET_NAME
VITE_APPSYNC_ENDPOINT=$APPSYNC_ENDPOINT
VITE_AWS_REGION=$AWS_REGION
EOF

echo "Environment variables have been written to ../.env"
echo ""
echo "Configuration Summary:"
echo "======================"
echo "User Pool ID: $USER_POOL_ID"
echo "User Pool Client ID: $USER_POOL_CLIENT_ID"
echo "Identity Pool ID: $IDENTITY_POOL_ID"
echo "S3 Bucket: $S3_BUCKET_NAME"
echo "AppSync Endpoint: $APPSYNC_ENDPOINT"
echo "AWS Region: $AWS_REGION"
echo ""
echo "Next steps:"
echo "1. Navigate to the amplify-version directory"
echo "2. Run 'npm install' to install dependencies"
echo "3. Run 'npm run dev' to start the development server"
echo ""
echo "Note: Make sure to add .env to your .gitignore file to keep credentials secure!" 