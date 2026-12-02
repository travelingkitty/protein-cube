# The Protein Cube

What’s your pack one, pick one for protein? Crack a 15-card booster, claim the protein you’d serve first, and send the same pack to a friend. The 360-card singleton cube has 60 cards in each of five Magic-inspired colors and colorless.

[Play the Protein Cube on GitHub Pages](https://travelingkitty.github.io/protein-cube/) · [Open the live draft table](https://protein-cube-draft.nekogod.chatgpt.site/?view=table)

## Play

- **Pack opener** seats you with three bot chefs. Inspect a card and take it. Your pick goes into **Your picks**, and the next player's 14-card pack arrives immediately. Keep drafting through all three boosters to finish with 45 proteins. **Share opening pack** always sends the original 15 cards in the same order. Friends reveal your first pick after choosing theirs.
- **Cube index** lets you browse and search the complete illustrated set.
- **Draft table** lets you practice against three bot chefs or invite three friends. A four-seat draft deals twelve 15-card boosters. Everyone picks once, then packs pass left in round one, right in round two and left in round three. Each player finishes with 45 cards.

GitHub Pages runs the pack opener, cube index and bot draft directly. For multiplayer, **Open live table** opens the published site in the same tab. Joining by room code also takes you there. Enter your player name on that site. A room invitation carries only the public room code. Return using the same browser profile to reclaim your seat.

## Publish with GitHub Pages

Push this repository to GitHub. Under **Settings → Pages**, choose **Deploy from a branch**, select the branch containing these files, select **/docs**, and save. GitHub displays the site address when publishing completes. You can share pack links from that address, including project sites served under a repository subdirectory. [GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

To preview the static edition locally, run the following from the repository root, then open [the local site](http://localhost:8000/).

```sh
python -m http.server 8000 --directory docs
```

## Optional self-hosted live rooms

The Cloudflare Worker in `server/` serves the same frontend and a same-origin room API. D1 stores each room and its draft state. The Worker serves its own room configuration so players create and join rooms directly on your domain.

You need a Cloudflare account and Node.js 22 or newer for Wrangler. The commands below use Wrangler 4.92.0.

1. Make a copy of `wrangler.example.jsonc` named `wrangler.jsonc` in the repository root. The example database ID is a placeholder for local development.
2. Run the following to apply the schema locally and start a local multiplayer server. Open the URL printed by Wrangler. Four browser profiles can hold four independent seats.

   ```sh
   npx wrangler@4.92.0 d1 migrations apply DB --local
   npx wrangler@4.92.0 dev
   ```

3. To deploy your own instance, sign in and create your D1 database.

   ```sh
   npx wrangler@4.92.0 login
   npx wrangler@4.92.0 d1 create protein-cube-rooms
   ```

4. Paste the returned database ID into `wrangler.jsonc`, replacing the all-zero value. Keep `DB` as the binding name. Apply the schema to the remote database, then deploy.

   ```sh
   npx wrangler@4.92.0 d1 migrations apply DB --remote
   npx wrangler@4.92.0 deploy
   ```

5. To send visitors from your static edition to your own multiplayer server, change the URL in `docs/room-host.js` and republish the static site. Use the origin of the deployed Worker with a trailing slash.

[Cloudflare D1 setup](https://developers.cloudflare.com/d1/get-started/) · [Worker static asset configuration](https://developers.cloudflare.com/workers/static-assets/binding/)

## Check the project

From the repository root, use Node.js 24 or newer to run both checks.

```sh
node tests/opener.mjs
node tests/smoke.mjs
```

The opener check drafts all 45 picks through the page controls and checks shared boosters, saved picks, and reloads. The smoke check verifies all 360 card assets and plays a complete four-seat draft through the room API using an in-memory database.

The source, card text, and art are an unofficial culinary parody. The bundled Instrument Serif and DM Sans fonts include their license notices in `docs/fonts/`.
