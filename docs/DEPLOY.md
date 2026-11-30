# Deploy HaqCheck to AWS

Use profile `haqcheck` in Sydney, `ap-southeast-2`. Deployment requires approval because the stack can incur costs. Verify the current account plan, credit eligibility and budget with the account owner. Use a temporary console login or an approved IAM Identity Center role. Review actual status in [PROGRESS.md](../PROGRESS.md).

The stack creates an Amplify app and branch, one HTTP API, one Lambda function, its read-only catalog execution role, a DynamoDB on-demand table, and a CloudWatch log group with seven-day retention. API requests use conservative throttling. The Lambda role can read only the stack catalog and write only its own operational log streams. DynamoDB receives the public scheme catalog. It never receives questionnaire answers.

## Prepare

```sh
aws sts get-caller-identity --profile haqcheck
npm ci
npm test
npm run infra:build
aws cloudformation validate-template --profile haqcheck --region ap-southeast-2 \
  --template-body file://.aws-sam/haqcheck.template.json
```

## After provisioning approval

```sh
aws cloudformation deploy --profile haqcheck --region ap-southeast-2 \
  --stack-name haqcheck --template-file .aws-sam/haqcheck.template.json \
  --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset

aws cloudformation describe-stacks --profile haqcheck --region ap-southeast-2 \
  --stack-name haqcheck --query 'Stacks[0].Outputs' --output table
```

For the original v1 catalog, the seed and publishing commands use the `CatalogTable`, `AmplifyAppId` and `ApiUrl` outputs respectively.

```sh
npm run seed -- <catalog-table-name>
npm run deploy:site -- <amplify-app-id> <api-url>
```

The publishing script enforces live mode, uploads the root of the build ZIP through Amplify's signed upload URL, and waits for the hosting job. The URL is used in memory. The app uses a single path and hash anchors, so it requires no SPA rewrite for deep routes. API CORS allows the Amplify branch and the two documented local Vite origins.

## Stage and release a catalog revision

Validate the local structured data before writing to the existing table. The stage command archives one immutable revision; activation changes only the `__catalog_active` pointer. The original five rows remain available for baseline rollback.

```sh
npm run catalog:check
npm run catalog:release -- <catalog-table-name> stage
npm run catalog:release -- <catalog-table-name> activate <revision-id>
npm run catalog:release -- <catalog-table-name> inspect
```

Use the printed revision ID for activation. Verify `GET /schemes?v=2` and `POST /match?v=2`; the existing v1 routes remain unchanged.

## Roll back the catalog and site

The active pointer can return v2 to the untouched baseline without deleting archived revisions. The baseline site ZIP is stored locally at `.aws-sam/rollback/baseline-site.zip`; keep a copy with the project if it must be available on another machine.

```sh
npm run catalog:release -- <catalog-table-name> rollback baseline
npm run deploy:site -- <amplify-app-id> <api-url> --archive .aws-sam/rollback/baseline-site.zip
```

The pre-expansion Lambda template is also backed up locally, but do not redeploy it after catalog release items have been written: that older function does not filter those reserved rows. Use the catalog-pointer rollback above so the baseline and expanded data remain isolated.

## Verify the public flow

- Check `GET /health` and `GET /schemes` on the API URL. Send one valid and one invalid request to `POST /match`. Confirm invalid input gets a 4xx response and valid results exclude the input profile.
- Open `SiteUrl` in a signed-out browser. Complete a questionnaire, compare two profiles, toggle a document checkbox, and verify the official portal link.
- Check the site at phone and desktop sizes and confirm that a request from the actual Amplify origin succeeds. Record the live URL and GitHub link only after verifying public access.

If AWS rejects a deployment action, review the stack events and ask an authorized account administrator for the specific denied permissions. A successful STS or list call proves identity or read access. The write authorization depends on the principal, region, resources and account controls.

Keep the site online through 17 December if it is used for the submission. After the event and with team approval, delete the stack and verify cleanup.

```sh
aws cloudformation delete-stack --profile haqcheck --region ap-southeast-2 --stack-name haqcheck
aws cloudformation wait stack-delete-complete --profile haqcheck --region ap-southeast-2 --stack-name haqcheck
```
