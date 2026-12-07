# Development guide for agents

This is a client-only React/MobX hospital-reporting tool. Start with README.md and do not infer functionality from the historical `Rover` component name. The current supported runner is Node.js 24 LTS and npm. Keep `package-lock.json` in sync; do not reintroduce a Yarn lockfile or add packages for functionality that only existed in the old boilerplate.

## Changes and checks

- Use `npm ci`, `npm test`, `npm run build`, and `npm run test:smoke` in order. Review `npm audit` after dependency changes and resolve the underlying advisory rather than blindly running `npm audit fix --force`.
- Check changed UI on a disposable browser profile with synthetic data. Keep development HTTP bound to loopback. Do not start a public development server or deploy as part of routine maintenance.
- Never commit health records, local storage exports, secrets, or real case details. Do not add analytics, remote fonts or new servers without explicit approval.
- The report's `localStorage` key is `data` and is shared by browsers only within the same origin. Preserve existing record compatibility and reason/gender/age ordering. Validate a full import before replacing saved data; never clear old data first.
- Test case counts, day totals, bucket assignment, and failed/rejected operations if editing reporting logic. Update README.md when changing setup commands, architecture, persistence or verification.
