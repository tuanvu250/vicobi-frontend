# GitLab CI/CD Setup Guide

This guide explains how to configure GitLab CI/CD variables for deploying the Vicobi Frontend to AWS S3 and CloudFront.

## Pipeline Overview

The `.gitlab-ci.yml` pipeline consists of 4 stages:

1. **Install** - Install npm dependencies with caching
2. **Build** - Build Next.js static export to `out/` directory
3. **Deploy** - Sync build output to S3 at path `/Vicobi/FrontEnd-Vicobi`
4. **Invalidate** - Clear CloudFront cache for the deployed path

## Required GitLab CI/CD Variables

Navigate to your GitLab project: **Settings > CI/CD > Variables** and add the following variables:

### AWS Credentials

| Variable Name           | Description                                       | Protected | Masked |
| ----------------------- | ------------------------------------------------- | --------- | ------ |
| `AWS_ACCESS_KEY_ID`     | AWS access key with S3 and CloudFront permissions | ✓         | ✓      |
| `AWS_SECRET_ACCESS_KEY` | AWS secret access key                             | ✓         | ✓      |
| `AWS_REGION`            | AWS region (e.g., `ap-southeast-1`)               | ✓         | -      |

### AWS Resources

| Variable Name                | Description                                        | Protected | Masked |
| ---------------------------- | -------------------------------------------------- | --------- | ------ |
| `S3_BUCKET`                  | S3 bucket name (without `s3://` prefix)            | ✓         | -      |
| `CLOUDFRONT_DISTRIBUTION_ID` | CloudFront distribution ID (e.g., `E1234ABCD5678`) | ✓         | -      |

### Next.js Environment Variables

| Variable Name                       | Description                                                | Protected | Masked |
| ----------------------------------- | ---------------------------------------------------------- | --------- | ------ |
| `NEXT_PUBLIC_API_URL_BACKEND`       | Backend API URL (e.g., `https://api.vicobi.click/`)        | ✓         | -      |
| `NEXT_PUBLIC_API_URL_AI`            | AI API URL (e.g., `https://api.vicobi.click/`)             | ✓         | -      |
| `NEXT_PUBLIC_COGNITO_REGION`        | AWS Cognito region (e.g., `ap-southeast-1`)                | ✓         | -      |
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID`  | Cognito User Pool ID (e.g., `ap-southeast-1_L8WV8z4Q0`)    | ✓         | -      |
| `NEXT_PUBLIC_COGNITO_APP_CLIENT_ID` | Cognito App Client ID (e.g., `5o7lkno0us3uqpbbk3n0er2qbe`) | ✓         | -      |

## AWS IAM Permissions Required

The AWS credentials must have the following permissions:

### S3 Permissions

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::YOUR_BUCKET_NAME/Vicobi/FrontEnd-Vicobi/*",
        "arn:aws:s3:::YOUR_BUCKET_NAME"
      ]
    }
  ]
}
```

### CloudFront Permissions

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["cloudfront:CreateInvalidation"],
      "Resource": "arn:aws:cloudfront::YOUR_ACCOUNT_ID:distribution/YOUR_DISTRIBUTION_ID"
    }
  ]
}
```

## Pipeline Triggers

The pipeline is configured to run automatically on:

- **Pushes to `main` branch** - Triggers full deployment
- **Git tags** - Triggers full deployment for releases

To manually trigger the pipeline, go to **CI/CD > Pipelines > Run Pipeline**.

## S3 Deployment Structure

Files are deployed to S3 with optimized cache headers:

```
s3://YOUR_BUCKET/Vicobi/FrontEnd-Vicobi/
├── _next/
│   └── static/          # Cache: 1 year (immutable)
│       ├── chunks/
│       ├── css/
│       └── media/
├── index.html           # Cache: must-revalidate
├── 404.html             # Cache: must-revalidate
└── ...                  # Cache: must-revalidate
```

## CloudFront Configuration

### Important: Origin Path Configuration

Your CloudFront distribution should be configured based on how you want to access the site:

**Option 1: Access via root domain (Recommended)**

- **Origin Path**: `/Vicobi/FrontEnd-Vicobi`
- **Access URL**: `https://your-domain.com/` → serves from S3 path `/Vicobi/FrontEnd-Vicobi/`

**Option 2: Access via subdirectory**

- **Origin Path**: (empty)
- **Access URL**: `https://your-domain.com/Vicobi/FrontEnd-Vicobi/` → serves from S3 path `/Vicobi/FrontEnd-Vicobi/`

### Cache Behavior Settings (Recommended)

For optimal performance, configure CloudFront cache behaviors:

1. **Path pattern**: `/_next/static/*`
   - Cache Policy: Managed-CachingOptimized
   - TTL: 31536000 seconds (1 year)

2. **Default (\*)**
   - Cache Policy: Custom
   - Min TTL: 0
   - Max TTL: 86400
   - Default TTL: 0

## Monitoring Deployments

### View Pipeline Status

1. Navigate to **CI/CD > Pipelines**
2. Click on a pipeline to see stage details
3. View logs for each job

### Verify Deployment

1. Check S3 bucket contents: `aws s3 ls s3://YOUR_BUCKET/Vicobi/FrontEnd-Vicobi/`
2. Check CloudFront invalidation: **CloudFront Console > Distributions > Invalidations**
3. Access your CloudFront URL to verify the deployment

## Troubleshooting

### Build Failures

- Check that all `NEXT_PUBLIC_*` variables are set correctly
- Verify `npm ci --legacy-peer-deps` completes successfully
- Review build logs in the `build` stage

### Deployment Failures

- Verify AWS credentials have correct permissions
- Check S3 bucket name and region are correct
- Ensure CloudFront distribution ID is valid

### Cache Issues

- Wait for CloudFront invalidation to complete (usually 1-3 minutes)
- Check invalidation status in AWS Console
- Hard refresh browser cache (Ctrl+F5)

## Advanced Configuration

### Deploy to Different Environments

To deploy to staging and production environments, modify `.gitlab-ci.yml`:

```yaml
deploy_to_s3_staging:
  stage: deploy
  variables:
    S3_PATH: 'Vicobi/FrontEnd-Vicobi-Staging'
  only:
    - develop

deploy_to_s3_production:
  stage: deploy
  variables:
    S3_PATH: 'Vicobi/FrontEnd-Vicobi'
  only:
    - main
```

### Manual Deployment Approval

Add manual approval for production deployments:

```yaml
deploy_to_s3:
  stage: deploy
  when: manual
  only:
    - main
```

## Next Steps

1. ✅ Set up all required GitLab CI/CD variables
2. ✅ Verify AWS IAM permissions are configured
3. ✅ Configure CloudFront origin path
4. ✅ Push to `main` branch to trigger the first deployment
5. ✅ Monitor the pipeline and verify successful deployment
