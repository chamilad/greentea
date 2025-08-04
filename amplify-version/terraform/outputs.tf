output "user_pool_id" {
  description = "Cognito User Pool ID"
  value       = aws_cognito_user_pool.main.id
}

output "user_pool_client_id" {
  description = "Cognito User Pool Client ID"
  value       = aws_cognito_user_pool_client.main.id
}

output "identity_pool_id" {
  description = "Cognito Identity Pool ID"
  value       = aws_cognito_identity_pool.main.id
}

output "s3_bucket_name" {
  description = "S3 Bucket name for photos"
  value       = aws_s3_bucket.photos.bucket
}

output "appsync_endpoint" {
  description = "AppSync GraphQL API endpoint"
  value       = aws_appsync_graphql_api.main.uris["GRAPHQL"]
}

output "dynamodb_table_name" {
  description = "DynamoDB table name"
  value       = aws_dynamodb_table.photos.name
}

output "aws_region" {
  description = "AWS region used"
  value       = var.aws_region
} 