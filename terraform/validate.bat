@echo off
REM Terraform Validation Script for Windows
REM This script validates the Terraform configuration without requiring AWS credentials

echo ==========================================
echo Terraform Configuration Validation
echo ==========================================
echo.

REM Check if terraform is installed
where terraform >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo X Terraform is not installed
    exit /b 1
)

echo + Terraform is installed
terraform version
echo.

REM Format check
echo Running terraform fmt check...
terraform fmt -check -recursive
if %ERRORLEVEL% EQU 0 (
    echo + All files are properly formatted
) else (
    echo X Some files need formatting. Run: terraform fmt -recursive
    exit /b 1
)
echo.

REM Initialize without backend
echo Initializing Terraform...
terraform init -backend=false
if %ERRORLEVEL% EQU 0 (
    echo + Terraform initialized successfully
) else (
    echo X Terraform initialization failed
    exit /b 1
)
echo.

REM Validate configuration
echo Validating Terraform configuration...
terraform validate
if %ERRORLEVEL% EQU 0 (
    echo + Terraform configuration is valid
) else (
    echo X Terraform validation failed
    exit /b 1
)
echo.

echo ==========================================
echo + All validation checks passed!
echo ==========================================
