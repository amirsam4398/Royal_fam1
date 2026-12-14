# Architecture Protection Protocol

Before touching the Royal Fam application:
1. Inspect repository tree, package manifests, lockfiles, architecture docs, route definitions, CI workflows, and deployment configuration. Never print secret values.
2. Record the baseline commit and existing successful build/test commands.
3. Work on a separate feature branch.
4. Add skills as isolated documentation/configuration files only.
5. Do not modify application runtime files unless separately authorized.
6. Review the complete diff and reject unrelated dependency, route, config, or formatting changes.
7. Run existing checks; document any pre-existing failures.
8. Require explicit approval before merge or production deployment.

Rollback: revert the skill-only commit. Never use destructive reset commands on shared branches.
