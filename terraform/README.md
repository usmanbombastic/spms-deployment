# Terraform Infrastructure for EKS Parking System

This directory contains Terraform infrastructure as code for deploying the smart parking management system on Amazon EKS.

## Project Structure

```
terraform/
├── main.tf                      # Main configuration with provider and module definitions
├── variables.tf                 # Input variable definitions
├── outputs.tf                   # Output value definitions
├── terraform.tfvars.example     # Example variable values (copy to terraform.tfvars)
├── BACKEND_SETUP.md            # Instructions for setting up S3 backend
├── .gitignore                  # Git ignore patterns for Terraform files
└── modules/
    ├── vpc/                    # VPC module (subnets, gateways, routing)
    ├── iam/                    # IAM module (roles and policies)
    └── eks/                    # EKS module (cluster and node groups)
```

## Prerequisites

- Terraform >= 1.0
- AWS CLI configured with appropriate credentials
- S3 bucket and DynamoDB table for state management (see BACKEND_SETUP.md)

## Quick Start

1. **Set up the backend** (first time only):
   ```bash
   # Follow instructions in BACKEND_SETUP.md to create S3 bucket and DynamoDB table
   ```

2. **Configure variables**:
   ```bash
   cp terraform.tfvars.example terraform.tfvars
   # Edit terraform.tfvars with your desired values
   ```

3. **Initialize Terraform**:
   ```bash
   terraform init
   ```

4. **Plan the deployment**:
   ```bash
   terraform plan
   ```

5. **Apply the configuration**:
   ```bash
   terraform apply
   ```

## Configuration Variables

Key variables you can customize in `terraform.tfvars`:

- `aws_region`: AWS region for deployment (default: us-east-1)
- `cluster_name`: Name of the EKS cluster (default: parking-system-eks)
- `cluster_version`: Kubernetes version (default: 1.28)
- `vpc_cidr`: VPC CIDR block (default: 10.0.0.0/16)
- `node_instance_types`: EC2 instance types for worker nodes (default: ["t3.medium"])
- `node_desired_size`: Desired number of worker nodes (default: 2)
- `node_min_size`: Minimum number of worker nodes (default: 2)
- `node_max_size`: Maximum number of worker nodes (default: 4)

See `variables.tf` for complete list and descriptions.

## Outputs

After successful deployment, Terraform will output:

- `cluster_endpoint`: EKS cluster API endpoint
- `cluster_id`: EKS cluster name
- `kubeconfig_command`: Command to configure kubectl
- VPC and subnet IDs
- IAM role ARNs

## Modules

### VPC Module
Creates networking infrastructure including VPC, public/private subnets, Internet Gateway, NAT Gateway, and route tables.

### IAM Module
Creates IAM roles and policies for the EKS cluster and worker nodes with least-privilege permissions.

### EKS Module
Creates the EKS cluster, managed node group, and associated security groups.

## State Management

This configuration uses:
- **S3 backend**: For storing Terraform state files
- **DynamoDB**: For state locking to prevent concurrent modifications

See `BACKEND_SETUP.md` for setup instructions.

## Next Steps

After infrastructure is deployed:

1. Configure kubectl:
   ```bash
   aws eks update-kubeconfig --region <region> --name <cluster-name>
   ```

2. Verify cluster access:
   ```bash
   kubectl get nodes
   ```

3. Deploy the application using Kubernetes manifests (see ../k8s/ directory)

## Cleanup

To destroy all infrastructure:

```bash
terraform destroy
```

**Warning**: This will delete all resources including the EKS cluster and VPC. Ensure you have backups of any important data.

## Notes

- The modules are currently placeholders and will be implemented in subsequent tasks
- Ensure your AWS credentials have sufficient permissions to create VPC, EKS, IAM, and EC2 resources
- The S3 bucket name must be globally unique - update `main.tf` if needed
- State files may contain sensitive information - ensure proper access controls
