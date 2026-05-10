# Tests

Run all tests:

```bash
npm test
```

Automated tests:

- `src/lib/audit.test.ts`: downgrades enterprise plans for tiny teams.
- `src/lib/audit.test.ts`: does not invent savings for correctly priced small stacks.
- `src/lib/audit.test.ts`: recommends discounted credits for high direct API retail spend.
- `src/lib/audit.test.ts`: suggests cheaper use-case alternatives when the price gap is material.
- `src/lib/audit.test.ts`: aggregates monthly and annual totals across multiple tools.

Type check:

```bash
npm run lint
```
