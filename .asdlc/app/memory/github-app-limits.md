# GitHub App limits
The ASDLC GitHub App cannot push `.github/workflows/*` (no `workflows` permission).
Why: Issue #4's push was rejected and the Pages workflow had to be saved as a template.
How to apply: Don't add workflow files in a run. Put them in the work dir as `*.template` and list "install workflow" under Needs human at the start, not at release.
