# Terraform Backend Setup

This Terraform configuration uses an S3 backend with DynamoDB for state locking. Before running `terraform init`, you need to create the S3 bucket and DynamoDB table.

## Prerequisites

- AWS CLI configured with appropriate credentials
- Permissions to create S3 buckets and DynamoDB tables

## Setup Instructions

### 1. Create S3 Bucket for State Storage

```bash
aws s3api create-bucket \
  --bucket terraform-state-parking-system \
  --region us-east-1

# Enable versioning for state file history
aws s3api put-bucket-versioning \
  --bucket terraform-state-parking-system \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket terraform-state-parking-system \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

# Block public access
aws s3api put-public-access-block \
  --bucket terraform-state-parking-system \
  --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

### 2. Create DynamoDB Table for State Locking

```bash
aws dynamodb create-table \
  --table-name terraform-state-lock \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

### 3. Verify Resources

```bash
# Verify S3 bucket
aws s3 ls | grep terraform-state-parking-system

# Verify DynamoDB table
aws dynamodb describe-table --table-name terraform-state-lock --region us-east-1
```

## Alternative: Use Local Backend

If you prefer to use a local backend for testing, comment out the backend configuration in `main.tf`:

```hcl
# backend "s3" {
#   bucket         = "terraform-state-parking-system"
#   key            = "eks-parking-system/terraform.tfstate"
#   region         = "us-east-1"
#   dynamodb_table = "terraform-state-lock"
#   encrypt        = true
# }
```

## Notes

- The S3 bucket name must be globally unique. If `terraform-state-parking-system` is taken, choose a different name and update `main.tf`
- The DynamoDB table uses on-demand billing to minimize costs
- State files may contain sensitive information - ensure proper access controls are in place
- Consider enabling S3 bucket logging for audit purposes
