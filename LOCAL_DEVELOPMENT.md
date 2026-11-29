# Local development and deployment

See the [root README](README.md) for prerequisites and the quick start. The frontend runs on port 3000 and the signaling server on port 8080 by default. Run both from the repository root:

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
cp frontend/.env.example frontend/.env.local
cp server/.env.example server/.env.local
pnpm dev:server
```

In a second terminal, run `pnpm dev:frontend` and open `http://localhost:3000`. The server uses memory unless `REDIS_URL` is set. Configuration details are in the [frontend](frontend/README.md#configuration) and [server](server/README.md#configuration) READMEs.

## Testing on another device

Set `NEXT_PUBLIC_SERVER_PATH` in `frontend/.env.local` to the signaling server's address as reachable by the other device, for example `192.168.1.10:8080`, and restart the frontend. Open the frontend at that machine's LAN address on port 3000. Allow the ports through the host firewall. Plain HTTP on a LAN address is not a secure context, so camera and microphone access may be unavailable; localhost is an exception.

For HTTPS, configure a trusted TLS proxy for both frontend and WebSocket traffic. The example [Caddyfile](Caddyfile) uses `lucious.local` for the frontend and port 8443 for signaling; replace that hostname with one that resolves to your machine and ensure clients trust the certificate. Set `NEXT_PUBLIC_SERVER_PATH` to the browser-reachable signaling hostname and port. An HTTPS page normally uses WSS automatically. A development tunnel that provides HTTPS and WebSocket support is another option.

## Docker Compose

Run `docker compose up --build` from the root to start Redis, the signaling server, and the frontend. Compose publishes ports 8080 and 3000. Set `NEXT_PUBLIC_SERVER_PATH` in the shell or a root `.env` before building when browsers use an address other than `localhost:8080`; it is a frontend build argument. Compose passes `TURN_CREDENTIALS_URL` and `TURN_CREDENTIALS_TOKEN` to the frontend runtime. For other TURN settings, add the desired runtime environment variables to the frontend service. The Compose setup does not provide TLS.

## Deployment and checks

Serve the frontend over HTTPS and expose the signaling service over WSS. The browser must reach the configured signaling address. STUN is built in; restrictive networks may require an external TURN service. See [frontend configuration](frontend/README.md#configuration) for supported credential sources. Redis persists metadata only; run a single signaling instance because live socket routing is process-local.

The repository contains deployment workflows for the frontend and server and a [Cloudflare keep-alive Worker](cloudflare/README.md). Review their configuration and secrets before using them. To check changes locally:

```bash
pnpm build:shared
pnpm typecheck
pnpm lint
pnpm test
pnpm test:ui
pnpm build:server
pnpm build:frontend
node --test cloudflare/keepalive/test/*.test.mjs
```
