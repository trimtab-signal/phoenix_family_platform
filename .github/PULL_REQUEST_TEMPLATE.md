Title: <short summary>

What this PR does:
- Concise bullet list of functional changes and files touched.

Why this matters (security/privacy):
- Does this change make any outbound network call or enable external integrations? If yes, verify the repository secret `ALLOW_EXTERNAL_API` is not set to `1` unless this change has been explicitly approved by the security team.

Checklist for reviewers:
- [ ] I confirm I reviewed outbound calls and sensitive data flow.
- [ ] If this PR enables scheduled external calls, the repo secret `ALLOW_EXTERNAL_API` must be set to `1` by an authorized maintainer **after** this PR is merged.
- [ ] If `ALLOW_EXTERNAL_API` will be set, list the approving maintainer(s) and the date of approval in the PR comments.
- [ ] Add release notes if this changes runtime behavior in production.

Notes:
- Do not enable external assistant seeding (via `ALLOW_EXTERNAL_API`) until the production integration has been security-reviewed and secrets (ASSISTANT_BASE_URL, ASSISTANT_TOKEN) are stored in the repository secrets store.