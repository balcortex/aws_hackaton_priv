"""Idempotent AWS deployment for Pipalo (us-east-2 + CloudFront HTTPS).

Creates or updates:
  1. Private S3 bucket (us-east-2) for dist/ static assets
  2. Least-privilege IAM role for Lambda + Bedrock Nova Lite
  3. Python 3.11 Lambda function (backend.main.handler, PIPALO_BEDROCK=1)
  4. API Gateway HTTP API (us-east-2) with rate throttling (3 rps / burst 6)
  5. CloudFront HTTPS distribution with OAC -> S3 and /v1/* -> API Gateway
"""
import json
import mimetypes
from pathlib import Path
import time
import zipfile

import boto3
from botocore.exceptions import ClientError

ROOT = Path(__file__).resolve().parents[1]
PROFILE = "pipalo"
REGION = "us-east-2"
ROLE_NAME = "pipalo-api-role"
FN_NAME = "pipalo-api"
API_NAME = "pipalo-http-api"
OAC_NAME = "pipalo-site-oac"
CF_COMMENT = "Pipalo HTTPS (S3 OAC + API Gateway)"


def build_zip() -> bytes:
    src = ROOT / "infra" / ".lambda_build"
    dst = ROOT / "infra" / "lambda.zip"
    with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as z:
        for p in src.rglob("*"):
            if p.is_file():
                z.write(p, p.relative_to(src).as_posix())
    data = dst.read_bytes()
    print(f"1/5 Lambda zip ready ({len(data)/1024/1024:.2f} MB)")
    return data


def ensure_bucket(s3, account: str) -> str:
    bucket = f"pipalo-site-{account}-{REGION}"
    try:
        s3.head_bucket(Bucket=bucket)
    except ClientError:
        s3.create_bucket(
            Bucket=bucket,
            CreateBucketConfiguration={"LocationConstraint": REGION},
        )
    s3.put_public_access_block(
        Bucket=bucket,
        PublicAccessBlockConfiguration={
            "BlockPublicAcls": True,
            "IgnorePublicAcls": True,
            "BlockPublicPolicy": True,
            "RestrictPublicBuckets": True,
        },
    )
    s3.put_bucket_encryption(
        Bucket=bucket,
        ServerSideEncryptionConfiguration={
            "Rules": [{"ApplyServerSideEncryptionByDefault": {"SSEAlgorithm": "AES256"}}]
        },
    )
    # Upload dist/ files with proper Content-Type and Cache-Control
    dist = ROOT / "dist"
    uploaded = 0
    for path in dist.rglob("*"):
        if not path.is_file():
            continue
        key = path.relative_to(dist).as_posix()
        ctype, _ = mimetypes.guess_type(path.name)
        if path.suffix == ".js":
            ctype = "application/javascript; charset=utf-8"
        elif path.suffix == ".css":
            ctype = "text/css; charset=utf-8"
        elif path.suffix == ".html":
            ctype = "text/html; charset=utf-8"
        elif path.suffix == ".mp3":
            ctype = "audio/mpeg"
        elif path.suffix == ".woff2":
            ctype = "font/woff2"
        elif path.suffix == ".woff":
            ctype = "font/woff"
        cache = "no-cache" if key == "index.html" else "public, max-age=31536000, immutable"
        s3.put_object(
            Bucket=bucket,
            Key=key,
            Body=path.read_bytes(),
            ContentType=ctype or "application/octet-stream",
            CacheControl=cache,
        )
        uploaded += 1
    print(f"2/5 Private S3 bucket {bucket} synced ({uploaded} files)")
    return bucket


def ensure_role(iam) -> str:
    trust = {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Effect": "Allow",
                "Principal": {"Service": "lambda.amazonaws.com"},
                "Action": "sts:AssumeRole",
            }
        ],
    }
    created = False
    try:
        role_arn = iam.get_role(RoleName=ROLE_NAME)["Role"]["Arn"]
    except ClientError:
        role_arn = iam.create_role(
            RoleName=ROLE_NAME,
            AssumeRolePolicyDocument=json.dumps(trust),
        )["Role"]["Arn"]
        created = True
    iam.attach_role_policy(
        RoleName=ROLE_NAME,
        PolicyArn="arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
    )
    iam.put_role_policy(
        RoleName=ROLE_NAME,
        PolicyName="BedrockNovaLiteInvoke",
        PolicyDocument=json.dumps(
            {
                "Version": "2012-10-17",
                "Statement": [
                    {
                        "Effect": "Allow",
                        "Action": "bedrock:InvokeModel",
                        "Resource": f"arn:aws:bedrock:{REGION}::foundation-model/amazon.nova-lite-v1:0",
                    },
                    {
                        "Effect": "Allow",
                        "Action": "polly:SynthesizeSpeech",
                        "Resource": "*",
                    },
                ],
            }
        ),
    )
    if created:
        time.sleep(10)  # Wait for IAM propagation on first creation
    return role_arn


def ensure_lambda(lam, role_arn: str, zip_bytes: bytes) -> str:
    try:
        fn = lam.get_function(FunctionName=FN_NAME)
        fn_arn = fn["Configuration"]["FunctionArn"]
        lam.update_function_code(FunctionName=FN_NAME, ZipFile=zip_bytes)
        waiter = lam.get_waiter("function_updated_v2")
        waiter.wait(FunctionName=FN_NAME)
        lam.update_function_configuration(
            FunctionName=FN_NAME,
            Runtime="python3.11",
            Handler="backend.main.handler",
            Timeout=10,
            MemorySize=256,
            Environment={"Variables": {"PIPALO_BEDROCK": "1", "PIPALO_POLLY": "1"}},
        )
        waiter.wait(FunctionName=FN_NAME)
    except ClientError:
        fn = lam.create_function(
            FunctionName=FN_NAME,
            Runtime="python3.11",
            Role=role_arn,
            Handler="backend.main.handler",
            Code={"ZipFile": zip_bytes},
            Timeout=10,
            MemorySize=256,
            Environment={"Variables": {"PIPALO_BEDROCK": "1", "PIPALO_POLLY": "1"}},
        )
        fn_arn = fn["FunctionArn"]
        lam.get_waiter("function_active_v2").wait(FunctionName=FN_NAME)
    print(f"3/5 Lambda {FN_NAME} active in {REGION}")
    return fn_arn


def ensure_http_api(apigw, lam, account: str, fn_arn: str) -> str:
    apis = apigw.get_apis()["Items"]
    existing = next((a for a in apis if a["Name"] == API_NAME), None)
    if existing:
        api_id = existing["ApiId"]
    else:
        api = apigw.create_api(Name=API_NAME, ProtocolType="HTTP")
        api_id = api["ApiId"]
        integ = apigw.create_integration(
            ApiId=api_id,
            IntegrationType="AWS_PROXY",
            IntegrationUri=fn_arn,
            PayloadFormatVersion="2.0",
        )
        apigw.create_route(
            ApiId=api_id,
            RouteKey="ANY /v1/{proxy+}",
            Target=f"integrations/{integ['IntegrationId']}",
        )
        apigw.create_stage(
            ApiId=api_id,
            StageName="$default",
            AutoDeploy=True,
            DefaultRouteSettings={
                "ThrottlingBurstLimit": 6,
                "ThrottlingRateLimit": 3.0,
            },
        )
        try:
            lam.add_permission(
                FunctionName=FN_NAME,
                StatementId="AllowHttpApiInvoke",
                Action="lambda:InvokeFunction",
                Principal="apigateway.amazonaws.com",
                SourceArn=f"arn:aws:execute-api:{REGION}:{account}:{api_id}/*/*/v1/*",
            )
        except ClientError:
            pass
    api_domain = f"{api_id}.execute-api.{REGION}.amazonaws.com"
    print(f"4/5 HTTP API ready: https://{api_domain} (throttled 3 rps / burst 6)")
    return api_domain


def ensure_cloudfront(cf, s3, account: str, bucket: str, api_domain: str) -> tuple[str, str]:
    oacs = cf.list_origin_access_controls()["OriginAccessControlList"].get("Items", [])
    oac = next((o for o in oacs if o["Name"] == OAC_NAME), None)
    if oac:
        oac_id = oac["Id"]
    else:
        oac_id = cf.create_origin_access_control(
            OriginAccessControlConfig={
                "Name": OAC_NAME,
                "OriginAccessControlOriginType": "s3",
                "SigningBehavior": "always",
                "SigningProtocol": "sigv4",
            }
        )["OriginAccessControl"]["Id"]

    dists = cf.list_distributions()["DistributionList"].get("Items", [])
    existing = next((d for d in dists if d.get("Comment") == CF_COMMENT), None)
    if existing:
        dist_id = existing["Id"]
        domain = existing["DomainName"]
        cf.create_invalidation(
            DistributionId=dist_id,
            InvalidationBatch={
                "Paths": {"Quantity": 1, "Items": ["/index.html"]},
                "CallerReference": str(int(time.time())),
            },
        )
    else:
        s3_domain = f"{bucket}.s3.{REGION}.amazonaws.com"
        created = cf.create_distribution(
            DistributionConfig={
                "CallerReference": f"pipalo-{int(time.time())}",
                "Comment": CF_COMMENT,
                "Enabled": True,
                "DefaultRootObject": "index.html",
                "PriceClass": "PriceClass_100",
                "Origins": {
                    "Quantity": 2,
                    "Items": [
                        {
                            "Id": "S3Origin",
                            "DomainName": s3_domain,
                            "OriginAccessControlId": oac_id,
                            "S3OriginConfig": {"OriginAccessIdentity": ""},
                        },
                        {
                            "Id": "ApiOrigin",
                            "DomainName": api_domain,
                            "CustomOriginConfig": {
                                "HTTPPort": 80,
                                "HTTPSPort": 443,
                                "OriginProtocolPolicy": "https-only",
                                "OriginSslProtocols": {"Quantity": 1, "Items": ["TLSv1.2"]},
                            },
                        },
                    ],
                },
                "DefaultCacheBehavior": {
                    "TargetOriginId": "S3Origin",
                    "ViewerProtocolPolicy": "redirect-to-https",
                    "Compress": True,
                    "AllowedMethods": {
                        "Quantity": 2,
                        "Items": ["GET", "HEAD"],
                        "CachedMethods": {"Quantity": 2, "Items": ["GET", "HEAD"]},
                    },
                    "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
                },
                "CacheBehaviors": {
                    "Quantity": 1,
                    "Items": [
                        {
                            "PathPattern": "/v1/*",
                            "TargetOriginId": "ApiOrigin",
                            "ViewerProtocolPolicy": "https-only",
                            "Compress": True,
                            "AllowedMethods": {
                                "Quantity": 7,
                                "Items": ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"],
                                "CachedMethods": {"Quantity": 2, "Items": ["GET", "HEAD"]},
                            },
                            "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad",
                            "OriginRequestPolicyId": "b689b0a8-53d0-40ab-baf2-68738e2966ac",
                        }
                    ],
                },
            }
        )["Distribution"]
        dist_id = created["Id"]
        domain = created["DomainName"]

    # Always ensure S3 bucket policy allows this CloudFront distribution via OAC
    s3.put_bucket_policy(
        Bucket=bucket,
        Policy=json.dumps(
            {
                "Version": "2012-10-17",
                "Statement": [
                    {
                        "Sid": "AllowCloudFrontOAC",
                        "Effect": "Allow",
                        "Principal": {"Service": "cloudfront.amazonaws.com"},
                        "Action": "s3:GetObject",
                        "Resource": f"arn:aws:s3:::{bucket}/*",
                        "Condition": {
                            "StringEquals": {
                                "AWS:SourceArn": f"arn:aws:cloudfront::{account}:distribution/{dist_id}"
                            }
                        },
                    }
                ],
            }
        ),
    )
    print(f"5/5 CloudFront HTTPS ready: https://{domain} (Distribution {dist_id})")
    return dist_id, f"https://{domain}"


def main():
    session = boto3.Session(profile_name=PROFILE, region_name=REGION)
    account = session.client("sts").get_caller_identity()["Account"]
    zip_bytes = build_zip()
    s3 = session.client("s3")
    iam = session.client("iam")
    lam = session.client("lambda")
    apigw = session.client("apigatewayv2")
    cf = session.client("cloudfront")

    bucket = ensure_bucket(s3, account)
    role_arn = ensure_role(iam)
    fn_arn = ensure_lambda(lam, role_arn, zip_bytes)
    api_domain = ensure_http_api(apigw, lam, account, fn_arn)
    _, site_url = ensure_cloudfront(cf, s3, account, bucket, api_domain)
    print(f"\nLIVE HTTPS URL: {site_url}")


if __name__ == "__main__":
    main()
