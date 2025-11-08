Secrets and privacy gate usage

This project follows a privacy-by-default approach for integrations that make outbound calls or upload data to third-party services.

Key secrets and their purpose:
- `ASSISTANT_BASE_URL` - Base URL of the assistant API used for scheduled seeding or automated workflows.
- `ASSISTANT_TOKEN` - API token used to authenticate requests to the assistant API.
- `ALLOW_EXTERNAL_API` - Privacy gate. When set to `'1'` (string) at the repository level, scheduled workflows that perform external calls (e.g. `.github/workflows/assistant-seed-cron.yml`) will be allowed to run. Default: not set or `'0'`.

How to safely enable scheduled assistant seeding:
1. Confirm a security review has been performed and documented in PR comments.
2. Confirm the maintainer(s) approving this change.
3. Add `ASSISTANT_BASE_URL` and `ASSISTANT_TOKEN` as repository secrets.
4. Add `ALLOW_EXTERNAL_API` = `1` as a repository secret. This unlocks the scheduled step.
5. Verify the scheduled run in a staging repo or on a non-production branch first.

If in doubt, keep `ALLOW_EXTERNAL_API` unset. This avoids any automatic outbound calls from CI or scheduled workflows.