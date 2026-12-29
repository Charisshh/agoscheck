# AgosCheck

## Staff Access

Set `STAFF_PASSCODE` in the server environment (including the Vercel server
environment) to a long, unique secret. Staff enter it in the app; it is checked
by the backend and is not embedded in the client build. Do not use a public or
example passcode in production.
