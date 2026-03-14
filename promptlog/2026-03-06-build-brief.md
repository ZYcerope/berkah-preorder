# Prompt Log

## Summary

Build a complete BerkahPreorder repository with:

- buyer microsite and checkout
- seller dashboard and pickup operations
- Mayar payment adapter with isolated uncertainty
- premium mobile-first UI
- strict validation, empty/loading/error states
- lint, typecheck, unit tests, e2e smoke, CI, and docs

## Implementation notes

- Chosen runtime for verified local execution: `APP_MODE=demo`
- Supabase SQL model was still scaffolded to match the requested schema
- Mayar webhook ambiguity was isolated instead of guessed
