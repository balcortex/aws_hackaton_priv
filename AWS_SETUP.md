# AWS setup from scratch

This is a prospective runbook. No account, credentials, service access, infrastructure code or deployment is assumed. The target for the whole hackathon is **US$20**, including testing and the public demonstration. Keep the local build usable with mocks while preparing the account.

## 1. Secure the account and set the budget

1. Create or select the account intended for Pipalo. Protect the root email, enable MFA, keep recovery methods safe and use a separate deployment identity for ordinary work. Never create root access keys. Follow [AWS root account guidance](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html).
2. In Billing and Cost Management, create a cost budget for the event window or its calendar month. Use US$20 and actual-cost alerts at US$5, US$10, US$15 and US$20. Add a forecast alert if available. Confirm the notification address. Monitor the whole account if it is dedicated to the project.
3. Track costs across all stages. Tag resources with project and environment. Prefer one small development deployment while testing. Review unused resources after each session.

[Billing data and budget notifications can lag](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html). A budget is an alert, not a hard cap. Keep a margin for hosting, logging, retries and data transfer.

## 2. Configure a local profile

Install AWS CLI v2, Node.js, Python and the CDK v2 CLI following the [CDK prerequisites](https://docs.aws.amazon.com/cdk/v2/guide/getting-started.html). Use a Python virtual environment for the future infrastructure project. Keep local credential files outside the repository.

Use the named profile `pipalo` with the selected project Region `us-east-2`. In the new AWS experience, confirm it in AWS Settings under View all projects → Overview → Additional Info → Region. Run `aws login --region us-east-2 --profile pipalo` to sign in. The [Agent Toolkit setup guide](https://raw.githubusercontent.com/aws/agent-toolkit-for-aws/refs/heads/main/setup-instructions/setup.md) specifies `us-east-1` for toolkit configuration and catalog queries only. Keep the project's regional resources in `us-east-2`.

- With an assigned [IAM Identity Center](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html) account and permission set, run `aws configure sso --profile pipalo` followed by `aws sso login --profile pipalo`.
- For a non-root console identity outside Identity Center, [AWS CLI login](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sign-in.html) supports `aws login --profile pipalo` with CLI 2.32.0 or newer and the required sign-in policy. Confirm CDK and SDK compatibility with the chosen credentials.

Verify the account and principal locally before making changes. Keep identifying output out of screenshots and commits.

```powershell
aws --version
cdk --version
aws sts get-caller-identity --profile pipalo
aws configure get region --profile pipalo
```

## 3. Verify service choices with synthetic data

| Check | Evidence before relying on the service |
| --- | --- |
| Bedrock | Check [regional model support](https://docs.aws.amazon.com/bedrock/latest/userguide/models-regions.html), [access and terms](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html), price, routing, retention and Guardrails compatibility. Use a small test plan with a fixed output limit. Reject unexpected fields. |
| Polly | Check [voices](https://docs.aws.amazon.com/polly/latest/dg/available-voices.html) and [SSML support](https://docs.aws.amazon.com/polly/latest/dg/supportedtags.html). Audition the same character introducing apple, banana and milk in Spanish and English. Reuse only approved clips. |
| Transcribe | Verify [supported languages and streaming features](https://docs.aws.amazon.com/transcribe/latest/dg/supported-languages.html) for the chosen locale, region and input format. Test a short adult sample, silence, refusal and an uncertain result before child use. |
| Hosting and storage | Confirm Amplify hosting, HTTPS, API access from the intended origin and private S3 delivery. Check that no write credentials are included in the bundle. |

Keep regional workloads and inference in the selected Region. Confirm the exact provider settings in [AI safety](AI_SAFETY.md) before real family use. Keep [model invocation payload logging](https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html) disabled. Test redaction on application and API logs too.

## 4. Limit spending before public traffic

The private preview can call Nova Lite through Bedrock Converse in `us-east-2` with the `pipalo` profile. Set `$env:PIPALO_BEDROCK = '1'` before starting a private preview to enable it. The default uses local planning. An enabled process allows up to 30 calls per launch across room prompts, Find It, Feed Me and Memorama, including failures. Find It limits output to 32 tokens. Feed Me and Memorama allow 64. Room prompts allow 128 tokens (`kind`, `item`, `color`, `count`, `motion`, `mood`, `style`). All four use short timeouts and disable SDK retries. Keep live planning disabled in public or multi-process builds until shared rate and spending controls are in place. Restarting the preview resets its local allowance.

- Set bounded request sizes, model token caps, per-session quotas, a daily AI allowance and a project-wide switch for paid calls. Reserve estimated cost atomically before a request. Block paid calls if the allowance cannot be checked. Reconcile actual usage and include retries.
- At US$5 check consumption, at US$10 reassess remaining usage, and at US$15 switch paid AI to prepared fallbacks unless the remaining budget has been verified. Aim to stay below US$20. Continue monitoring non-AI charges.
- Use [API Gateway throttling](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html), Lambda concurrency and timeouts, bounded worker retries, short audio windows, DynamoDB throughput limits where applicable, log retention and S3 lifecycle policies. Apply the same rules to guest and registered features.
- Measure a full breakfast session. Record service calls, token counts, synthesized characters, audio duration, storage and transfer. Use current regional prices to size quotas before launch. Do not rely on credits.

## 5. Deploy once the CDK app exists

These commands are a future PowerShell example. Run from the CDK application directory after its dependencies are installed. Confirm the returned account and region. Review the [bootstrap resources and permissions](https://docs.aws.amazon.com/cdk/v2/guide/bootstrapping-env.html) before creating them. Bootstrap only if the target environment needs it.

```powershell
$Region = 'us-east-2'
$Account = aws sts get-caller-identity --profile pipalo --query Account --output text
if ($LASTEXITCODE -ne 0 -or $Account -notmatch '^\d{12}$') { throw 'Check the Pipalo account' }
cdk bootstrap "aws://$Account/$Region" --profile pipalo
cdk list --profile pipalo
```

Bind the CDK environment to the verified account and region. Use stage-specific resource names such as `pipalo-dev-api`. Inspect the synthesized template and diff for broad permissions, replacements, retention and public access. Assign separate least-privilege roles to the API and workers.

```powershell
$Stack = Read-Host 'Enter the exact development stack ID from cdk list'
if ([string]::IsNullOrWhiteSpace($Stack)) { throw 'A named stack is required' }
cdk synth $Stack --profile pipalo
cdk diff $Stack --profile pipalo
cdk deploy $Stack --profile pipalo
```

Configure only public runtime values in the frontend. Deploy the reviewed bundle to Amplify. Smoke-test guest play, a real validated model choice, approved narration, a rejected plan, a blocked paid call, dashboard accuracy and browser reload. Confirm metrics without collecting content.

## 6. After judging

Keep the demo accessible during evaluation. When retiring an environment, disable paid requests, inventory resources and confirm the exact stack and any data retention needs. Review [CDK removal behavior](https://docs.aws.amazon.com/cdk/v2/guide/ref-cli-cmd-destroy.html) before removing a named stack. Check retained buckets, tables, logs, hosting, queues and other charges separately. Preserve shared bootstrap resources. Verify the billing trend afterward.
