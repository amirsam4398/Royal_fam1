# Royal Fam Master Skills

A framework-neutral, evidence-first skill library for the Royal Fam website and its future multi-client growth platform.

## Critical safety rule: preserve the existing application

This repository is an additive skill pack. It does **not** assume permission to rewrite the website.
- Do not change the existing frontend/backend architecture, routes, components, database, build tool, deployment settings, or CI/CD.
- Do not install dependencies or edit application files as part of skill installation.
- First inspect the actual repository and its architecture documents.
- Add these skill folders in a separate branch and review the diff.
- Keep production deployment and customer-facing actions behind explicit approval.

## Layout
- `skills/<category>/<skill-name>/SKILL.md`: portable skill instructions.
- `docs/`: integration and governance guidance.
- `manifests/skills.json`: machine-readable skill inventory.

## Compatibility
The skill instructions use a simple `SKILL.md` format and can be adapted to Claude Code, Cursor/agent environments, or other systems that support file-based agent instructions. Runtime compatibility is not automatic: each host may require its own discovery path/configuration.

## Installation
1. Inspect the target repository and identify the correct root.
2. Create a dedicated branch, e.g. `chore/add-royal-fam-skills`.
3. Copy only `.claude/skills/` and/or `.agents/skills/` according to the host's documented discovery convention. Keep the canonical library in this pack.
4. Do not copy runtime integrations into the website until their APIs, authentication, database, tenancy, and deployment design are reviewed.
5. Run the existing tests/build exactly as documented by the target repository.
6. Review and merge only after approval.

## Important limits
- Skills are instructions, not running services. 24/7 execution requires a deployed worker/scheduler, durable queue, database, monitoring, and credentials.
- No fake traffic, rankings, customer counts, reach, or conversion claims.
- Instagram access must use authorized Meta APIs or customer-provided exports; private data and login/session scraping are prohibited.
- YouTube comments must be accessed through authorized APIs or user-provided exports.
- Public prospecting must respect source terms, privacy law, contact rules, and opt-outs.
- Publishing, outreach, destructive operations, permission changes, and production deployments require human approval by default.

## Skill count
66 initial skills across 7 domains. This is a curated starting library, not a claim that every external integration is configured.
