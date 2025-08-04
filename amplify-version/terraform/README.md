# Greentea Photo App - AWS Infrastructure

This Terraform configuration sets up the complete AWS infrastructure for the Greentea Photo App using AWS Amplify services.

## Prerequisites

1. **AWS CLI** installed and configured with appropriate credentials
2. **Terraform** (version >= 1.0) installed
3. **AWS Account** with appropriate permissions

## Infrastructure Components

- **Amazon Cognito User Pool** - User authentication and management
- **Amazon Cognito Identity Pool** - Federated identity management
- **Amazon S3** - Photo storage with private access
- **Amazon DynamoDB** - Photo metadata storage
- **AWS AppSync** - GraphQL API for photo operations
- **IAM Roles and Policies** - Secure access control

## Deployment Steps

1. **Initialize Terraform**
   ```bash
   terraform init
   ```

2. **Review the plan**
   ```bash
   terraform plan
   ```

3. **Apply the configuration**
   ```bash
   terraform apply
   ```

4. **Get the outputs**
   ```bash
   terraform output
   ```

## Configuration

The infrastructure can be customized by modifying the `variables.tf` file:

- `aws_region` - AWS region (default: us-east-1)
- `project_name` - Project name for resource naming (default: greentea-photo-app)
- `tags` - Tags applied to all resources

## Environment Variables

After deployment, you'll need to set these environment variables in your Amplify app:

```bash
VITE_USER_POOL_ID=<user_pool_id>
VITE_USER_POOL_CLIENT_ID=<user_pool_client_id>
VITE_IDENTITY_POOL_ID=<identity_pool_id>
VITE_S3_BUCKET_NAME=<s3_bucket_name>
VITE_APPSYNC_ENDPOINT=<appsync_endpoint>
VITE_AWS_REGION=<aws_region>
```

## Security Features

- **Private S3 Access** - Photos are stored privately and accessible only to authenticated users
- **Cognito Authentication** - Secure user authentication with email verification
- **IAM Policies** - Least privilege access control
- **DynamoDB Security** - Row-level security based on user ownership
- **AppSync Authorization** - GraphQL operations require authentication

## Cleanup

To destroy all resources:

```bash
terraform destroy
```

⚠️ **Warning**: This will permanently delete all data including user accounts and photos.

## Cost Considerations

- **DynamoDB** - Pay-per-request pricing
- **S3** - Standard storage pricing + data transfer
- **AppSync** - Pay-per-request pricing
- **Cognito** - Free tier available, then pay-per-user

## Troubleshooting

1. **Authentication Issues**: Verify Cognito User Pool and Client IDs
2. **S3 Access Denied**: Check IAM roles and bucket policies
3. **AppSync Errors**: Verify schema and resolver configurations
4. **DynamoDB Issues**: Check table permissions and IAM roles

## Support

For issues with this infrastructure, check:
- AWS CloudTrail for API call logs
- CloudWatch for service logs
- Terraform state for resource status 