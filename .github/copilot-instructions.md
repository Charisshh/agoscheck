# AgosCheck project rules

- Keep all project work within AgosCheck's UN Sustainable Development Goal 6 scope: clean water, sanitation, and related community water or drainage updates.
- The Supabase schema must contain exactly three tables. Do not add, remove, or repurpose tables without explicit project approval.
- Never use or commit real personal data. Use fictional or synthetic data in examples, tests, and development fixtures, in keeping with the Philippines Data Privacy Act of 2012 (RA 10173).
- All SQL in model files must use parameterized queries. Never interpolate user input or other values into SQL strings.
- Keep HTTP `fetch` calls in `client/src/services/`; components and other client modules must use those services.
- Never commit `.env` files or secrets. Keep `.env` ignored by Git and use safe example placeholders when documenting configuration.
