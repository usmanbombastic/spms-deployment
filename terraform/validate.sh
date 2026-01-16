#!/bin/bash
# Terraform Validation Script
# This script validates the Terraform configuration without requiring AWS credentials

echo "=========================================="
echo "Terraform Configuration Validation"
echo "=========================================="
echo ""

# Check if terraform is installed
if ! command -v terraform &> /dev/null; then
    echo "❌ Terraform is not installed"
    exit 1
fi

echo "✓ Terraform is installed"
terraform version
echo ""

# Format check
echo "Running terraform fmt check..."
if terraform fmt -check -recursive; then
    echo "✓ All files are properly formatted"
else
    echo "❌ Some files need formatting. Run: terraform fmt -recursive"
    exit 1
fi
echo ""

# Initialize (without backend)
echo "Initializing Terraform..."
if terraform init -backend=false; then
    echo "✓ Terraform initialized successfully"
else
    echo "❌ Terraform initialization failed"
    exit 1
fi
echo ""

# Validate configuration
echo "Validating Terraform configuration..."
if terraform validate; then
    echo "✓ Terraform configuration is valid"
else
    echo "❌ Terraform validation failed"
    exit 1
fi
echo ""

echo "=========================================="
echo "✓ All validation checks passed!"
echo "=========================================="
