#!/bin/bash

# Greentea Photo App - AWS Infrastructure Deployment Script
# This script deploys the complete AWS infrastructure for the Amplify version

set -e  # Exit on any error

echo "🌿 Greentea Photo App - AWS Infrastructure Deployment"
echo "=================================================="

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v terraform &> /dev/null; then
    echo "❌ Terraform is not installed. Please install Terraform first."
    exit 1
fi

if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed. Please install AWS CLI first."
    exit 1
fi

# Check AWS credentials
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS credentials not configured. Please run 'aws configure' first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Initialize Terraform
echo ""
echo "Initializing Terraform..."
terraform init

# Plan the deployment
echo ""
echo "Planning deployment..."
terraform plan -out=tfplan

# Ask for confirmation
echo ""
read -p "Do you want to proceed with the deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled."
    exit 0
fi

# Apply the configuration
echo ""
echo "Deploying infrastructure..."
terraform apply tfplan

# Clean up plan file
rm -f tfplan

# Set up environment variables
echo ""
echo "Setting up environment variables..."
./setup-env.sh

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "Next steps:"
echo "1. Navigate to the amplify-version directory:"
echo "   cd ../amplify-version"
echo ""
echo "2. Install dependencies:"
echo "   npm install"
echo ""
echo "3. Start the development server:"
echo "   npm run dev"
echo ""
echo "4. Open your browser to http://localhost:5173"
echo ""
echo "Note: The first user will need to sign up and verify their email."
echo "Check the AWS Cognito console for user management." 