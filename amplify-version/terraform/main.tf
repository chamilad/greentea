terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Cognito User Pool
resource "aws_cognito_user_pool" "main" {
  name = "${var.project_name}-user-pool"

  password_policy {
    minimum_length    = 6
    require_lowercase = false
    require_numbers   = false
    require_symbols   = false
    require_uppercase = false
  }

  auto_verified_attributes = ["email"]

  verification_message_template {
    default_email_option = "CONFIRM_WITH_CODE"
  }

  email_configuration {
    email_sending_account = "COGNITO_DEFAULT"
  }

  tags = var.tags
}

# Cognito User Pool Client
resource "aws_cognito_user_pool_client" "main" {
  name         = "${var.project_name}-client"
  user_pool_id = aws_cognito_user_pool.main.id

  generate_secret = false

  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
    "ALLOW_USER_SRP_AUTH"
  ]

  callback_urls = ["http://localhost:5173", "https://localhost:5173"]
  logout_urls   = ["http://localhost:5173", "https://localhost:5173"]

  supported_identity_providers = ["COGNITO"]
}

# S3 Bucket for photo storage
resource "aws_s3_bucket" "photos" {
  bucket = "${var.project_name}-photos-${random_string.bucket_suffix.result}"

  tags = var.tags
}

resource "random_string" "bucket_suffix" {
  length  = 8
  special = false
  upper   = false
}

# S3 Bucket versioning
resource "aws_s3_bucket_versioning" "photos" {
  bucket = aws_s3_bucket.photos.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_cors_configuration" "photos" {
  bucket = aws_s3_bucket.photos.id

  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "PUT", "POST", "HEAD"]
    allowed_origins = ["http://localhost:5174"]
    expose_headers  = ["ETag"]
    max_age_seconds = 3000
  }
}


# S3 Bucket server-side encryption
resource "aws_s3_bucket_server_side_encryption_configuration" "photos" {
  bucket = aws_s3_bucket.photos.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# S3 Bucket public access block
resource "aws_s3_bucket_public_access_block" "photos" {
  bucket = aws_s3_bucket.photos.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# S3 Bucket policy
resource "aws_s3_bucket_policy" "photos" {
  bucket = aws_s3_bucket.photos.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowCognitoUsers"
        Effect = "Allow"
        Principal = {
          AWS = aws_iam_role.authenticated.arn
        }
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject"
        ]
        Resource = "${aws_s3_bucket.photos.arn}/*"
      }
    ]
  })
}

# Cognito Identity Pool
resource "aws_cognito_identity_pool" "main" {
  identity_pool_name = "${var.project_name}-identity-pool"

  allow_unauthenticated_identities = false
  allow_classic_flow               = false

  cognito_identity_providers {
    client_id               = aws_cognito_user_pool_client.main.id
    provider_name           = aws_cognito_user_pool.main.endpoint
    server_side_token_check = false
  }

  tags = var.tags
}

# Cognito Identity Pool Role Attachment
resource "aws_cognito_identity_pool_roles_attachment" "main" {
  identity_pool_id = aws_cognito_identity_pool.main.id

  roles = {
    authenticated = aws_iam_role.authenticated.arn
  }
}

# IAM Role for authenticated users
resource "aws_iam_role" "authenticated" {
  name = "${var.project_name}-authenticated-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Federated = "cognito-identity.amazonaws.com"
        }
        Action = "sts:AssumeRoleWithWebIdentity"
        Condition = {
          StringEquals = {
            "cognito-identity.amazonaws.com:aud" = aws_cognito_identity_pool.main.id
          }
          "ForAnyValue:StringLike" = {
            "cognito-identity.amazonaws.com:amr" = "authenticated"
          }
        }
      }
    ]
  })
}

# IAM Policy for authenticated users
resource "aws_iam_role_policy" "authenticated" {
  name = "${var.project_name}-authenticated-policy"
  role = aws_iam_role.authenticated.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject"
        ]
        Resource = "${aws_s3_bucket.photos.arn}/*"
      }
    ]
  })
}

# AppSync GraphQL API
resource "aws_appsync_graphql_api" "main" {
  authentication_type = "AMAZON_COGNITO_USER_POOLS"
  name                = "${var.project_name}-api"
  schema              = file("${path.module}/schema.graphql")

  user_pool_config {
    aws_region     = data.aws_region.current.name
    default_action = "ALLOW"
    user_pool_id   = aws_cognito_user_pool.main.id
  }

  tags = var.tags
}

# DynamoDB Table for photos
resource "aws_dynamodb_table" "photos" {
  name           = "${var.project_name}-photos"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "userOwner"
    type = "S"
  }

  global_secondary_index {
    name     = "byOwner"
    hash_key = "userOwner"
    projection_type = "ALL"
  }

  tags = var.tags
}

# AppSync Data Source
resource "aws_appsync_datasource" "photos" {
  api_id = aws_appsync_graphql_api.main.id
  name   = "PhotosTable"
  type   = "AMAZON_DYNAMODB"

  dynamodb_config {
    table_name = aws_dynamodb_table.photos.name
  }

  service_role_arn = aws_iam_role.appsync_dynamodb.arn
}

# IAM Role for AppSync to access DynamoDB
resource "aws_iam_role" "appsync_dynamodb" {
  name = "${var.project_name}-appsync-dynamodb-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "appsync.amazonaws.com"
        }
        Action = "sts:AssumeRole"
      }
    ]
  })
}

# IAM Policy for AppSync DynamoDB access
resource "aws_iam_role_policy" "appsync_dynamodb" {
  name = "${var.project_name}-appsync-dynamodb-policy"
  role = aws_iam_role.appsync_dynamodb.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:DeleteItem",
          "dynamodb:UpdateItem",
          "dynamodb:Query",
          "dynamodb:Scan"
        ]
        Resource = [
          aws_dynamodb_table.photos.arn,
          "${aws_dynamodb_table.photos.arn}/index/*"
        ]
      }
    ]
  })
}

# AppSync Resolvers
resource "aws_appsync_resolver" "create_photo" {
  api_id      = aws_appsync_graphql_api.main.id
  field       = "createPhoto"
  type        = "Mutation"
  data_source = aws_appsync_datasource.photos.name

  request_template = <<EOF
{
  "version": "2017-02-28",
  "operation": "PutItem",
  "key": {
    "id": $util.dynamodb.toDynamoDBJson($util.autoId())
  },
  "attributeValues": {
    "fileName": $util.dynamodb.toDynamoDBJson($ctx.args.input.fileName),
    "description": $util.dynamodb.toDynamoDBJson($ctx.args.input.description),
    "fileUrl": $util.dynamodb.toDynamoDBJson($ctx.args.input.fileUrl),
    "createdAt": $util.dynamodb.toDynamoDBJson($util.time.nowISO8601()),
    "updatedAt": $util.dynamodb.toDynamoDBJson($util.time.nowISO8601()),
    "userOwner": $util.dynamodb.toDynamoDBJson($ctx.identity.username)
  }
}
EOF

  response_template = <<EOF
$util.toJson($ctx.result)
EOF
}

resource "aws_appsync_resolver" "delete_photo" {
  api_id      = aws_appsync_graphql_api.main.id
  field       = "deletePhoto"
  type        = "Mutation"
  data_source = aws_appsync_datasource.photos.name

  request_template = <<EOF
{
  "version": "2017-02-28",
  "operation": "DeleteItem",
  "key": {
    "id": $util.dynamodb.toDynamoDBJson($ctx.args.input.id)
  },
  "condition": {
    "expression": "userOwner = :userOwner",
    "expressionValues": {
      ":userOwner": $util.dynamodb.toDynamoDBJson($ctx.identity.username)
    }
  }
}
EOF

  response_template = <<EOF
$util.toJson($ctx.result)
EOF
}

resource "aws_appsync_resolver" "list_photos" {
  api_id      = aws_appsync_graphql_api.main.id
  field       = "listPhotos"
  type        = "Query"
  data_source = aws_appsync_datasource.photos.name

  request_template = <<EOF
{
  "version": "2017-02-28",
  "operation": "Query",
  "index": "byOwner",
  "query": {
    "expression": "userOwner = :userOwner",
    "expressionValues": {
      ":userOwner": $util.dynamodb.toDynamoDBJson($ctx.identity.username)
    }
  },
  "scanIndexForward": false
}
EOF

  response_template = <<EOF
$util.toJson($ctx.result.items)
EOF
}

# # Outputs
# output "user_pool_id" {
#   description = "Cognito User Pool ID"
#   value       = aws_cognito_user_pool.main.id
# }

# output "user_pool_client_id" {
#   description = "Cognito User Pool Client ID"
#   value       = aws_cognito_user_pool_client.main.id
# }

# output "identity_pool_id" {
#   description = "Cognito Identity Pool ID"
#   value       = aws_cognito_identity_pool.main.id
# }

# output "s3_bucket_name" {
#   description = "S3 Bucket name for photos"
#   value       = aws_s3_bucket.photos.bucket
# }

# output "appsync_endpoint" {
#   description = "AppSync GraphQL API endpoint"
#   value       = aws_appsync_graphql_api.main.uris["GRAPHQL"]
# }

# output "dynamodb_table_name" {
#   description = "DynamoDB table name"
#   value       = aws_dynamodb_table.photos.name
# } 