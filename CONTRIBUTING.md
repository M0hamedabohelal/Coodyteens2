# Contributing

## Prerequisites

- Node.js 22.13 or newer and npm.
- A local clone with dependencies installed via `npm install`.
- For authenticated development, copy the required environment values into an untracked local environment file. Never commit real credentials or production data.

## Development loop

1. Read the relevant feature code, tests, and project instructions before editing.
2. Make a focused change and add or update tests for behavior changes.
3. Run the relevant test first, then the complete checks before requesting review:

   ```sh
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

4. Use `npm run format` to format source, E2E tests, scripts, configuration, and package metadata.
5. If changing browser flows, run the applicable Playwright specs with the isolated test environment described in [docs/ops.md](docs/ops.md).

## Project conventions

- Keep answer keys, payment secrets, and authorization decisions on the server. Client-side state is not an authority for access or grading.
- Keep client feature code from importing `src/lib/server` modules.
- Prefer existing design tokens, shared UI, and logical RTL spacing utilities over hardcoded values or physical left/right styles.
- Keep files focused; ESLint enforces a 300-line limit for application code (data and test fixtures are exempt).
- Avoid adding dependencies unless the project needs them and the change is documented.
- Tests must use disposable/in-memory databases or a dedicated test data directory. Never point tests or seed commands at production data.

## Pull requests

- Explain the user-visible behavior and any security/data implications.
- Include test results and call out any checks that could not be run.
- Keep unrelated formatting or generated output out of the change.
