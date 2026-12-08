# FMC Showdown

A browser fighter with 16 full-body characters, CPU matches, phone controls, and invite-only friend rooms.

## Deploy

1. Create a Supabase project. In **SQL Editor**, run the full contents of `supabase/migrations/001_rooms.sql`. In **Project Settings → API Keys**, copy a secret key and find the project URL.
2. Create a GitHub repository and put these project files at its root, including dotfiles. Keep the repository private if you want the team artwork and dialogue source restricted.
3. Import the GitHub repository into Vercel. Keep the framework preset set to **Other** and the repository root selected. The supplied `vercel.json` serves `public/` and routes room requests to the Node function.
4. In Vercel, add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as server environment variables before deploying. Use the `sb_secret_...` key. Redeploy after changing environment variables. The game never needs a Supabase key in browser code.
5. Open the deployment in two browsers. In the first, choose **Create room** and share the invite link. In the second, open the link and choose **Join / Apply**. Select a fighter on each device, then start the match from the host's browser.

## Play and verify

- Keyboard controls are shown below the arena. Phone controls sit directly below it.
- At full meter, press **L** or **Special**. The round clock and defender freeze during the signature move. Health drains after the hit, then play resumes or the round ends. Each fighter has an authored attack sequence, impact rhythm, sound, and final line. A defeated fighter falls and stays down for the winner's emote and “500 FMC!” fanfare.
- Run automated checks with `npm test` on Node.js 22. Run `npx vercel dev` from the repo root for a local deployment-style test with your environment variables set.
- Test one match on two devices before sharing widely. WebRTC sends gameplay directly between browsers; Supabase stores the temporary connection handshake. The included setup uses STUN. Some mobile networks, VPNs, and corporate firewalls require a TURN relay. A TURN relay and short-lived TURN credentials are additional infrastructure and are outside this starter deployment.
- Room offers expire after 30 minutes. Only one guest can claim a room. The host controls the simulation, including cinematic timing, HP and round results. The server retains the room during its expiry window, so create a fresh room if a peer disconnects.

## Source map

| Path | Purpose |
| --- | --- |
| `public/index.html`, `game.css` | Game and mobile controls |
| `public/game.js` | Fighters, combat, audio, and peer connection |
| `public/cinematics.js` | Freeze, approach, hit, health drain, and victory effects |
| `public/assets/` | Arena, portraits, and full-body animation sheets |
| `api/rooms.js`, `server/rooms.js` | Vercel room endpoint and Supabase storage adapter |
| `supabase/migrations/001_rooms.sql` | Room table, expiry index, and database access |
