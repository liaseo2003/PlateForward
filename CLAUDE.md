# PlateForward

Web app that matches surplus food from small restaurants and grocers with nearby pantries, meal programs, and food banks.

## Read first

- `docs/01-product-spec.md`: what to build. Requirement IDs (D1, R1, V1, A1) are used in issues.
- `docs/02-system-design.md`: how it works. Follow its data model, statuses, and privacy rules.

If an issue and the docs disagree, stop and ask. Don't pick one silently.

## How to work

- One GitHub issue per branch, named like `issue-10-post-food`. Never commit to `main`.
- Share a short plan before writing code for an issue.
- Stay inside the issue. Suggest extra ideas instead of building them.
- Run `npm run check` before every commit. It must pass.
- Open a pull request that links the issue and says how each "Done when" item was checked.
- Lia reviews and merges.

## Rules that matter

- Business rules live in the database, not only in the interface. Hiding a button is not security.
- Statuses change only through the database functions in section 5 of the design.
- Exact addresses and phone numbers are private. Follow section 8 of the design.
- Every table has row level security turned on.
- Never commit secrets. `VITE_` values are public, so only public keys go there.
- Use made-up people, businesses, and addresses in tests and sample data.

## Code

- React with TypeScript and Vite. Tests use Vitest and Testing Library.
- Put tests next to the file they test, as `Name.test.tsx`.
- Test what a user sees and does, not internal details.
- Use real `button`, `a`, `label`, and `input` elements so keyboards and screen readers work.
- Interface text is short and plain: "Post food", not "Submit donation request".
- Ask before adding a dependency.
