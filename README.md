# BG

Peer-to-peer backgammon for two, played in the browser at [mco.dev/bg](https://mco.dev/bg/). Start a game, share the code with a friend and roll; there is nothing to sign up for, and you can turn on video or chat while you play.

You can also play the computer at five strengths, Beginner to Expert. `ai.js` lists every position a roll can reach, scores each with a hand-written evaluation (pips, points, primes, anchors, and the chance and cost of being hit) and plays the best; the weaker levels add random noise to the scores, and Expert also looks one roll ahead at your best reply.

The dice come from `rollDie()` in `game.js`, which draws from the browser's
cryptographic random number generator (`crypto.getRandomValues`) and rejects the four byte
values that would favor some faces. `node test/dice.test.mjs` rolls them a million times with
that same function and checks the faces, sums and doubles (and back-to-back doubles) against
fair dice.

It is a static app with no build step: open `index.html` from any web server. The two players connect directly to each other using [PeerJS](https://peerjs.com/) (vendored in `vendor/`).

This repo is mounted in [mco-gh/mco.dev](https://github.com/mco-gh/mco.dev) as a git submodule at `static/bg`. After pushing a change here, update the submodule pointer there to publish it:

```bash
cd mco.dev
git submodule update --remote static/bg
git commit -am "Update bg"
git push
```

## Languages

The app is in English, French, Spanish and German. All the text is in `languages/`; `i18n.js` puts
it on the page. Run `node build/check-i18n.mjs` after changing any text: it finds missing or
mismatched translations.

## Install on a phone

The app is an installable web app: `manifest.webmanifest` describes it, and `sw.js`
is a network-first service worker, so it is always current when online and still
opens offline. Nothing needs bumping on release. The icons in `icons/` are rendered
from the SVG sources by `bash build/icons/render.sh` (needs Google Chrome).

## Connecting through firewalls

Two browsers usually connect directly, with help from a public STUN server. When they
can't (mobile data, strict routers, browsers that block local connections), a TURN
relay run by [Metered](https://www.metered.ca/) carries the traffic. `ice.js` fetches
its credentials from `/api/turn`, a Netlify Function in the mco.dev repo;
if that isn't available it falls back to STUN only. If no route forms within 20
seconds, the app says so instead of waiting forever.

## License

Code by Marc Cohen is licensed under the [Apache License 2.0](LICENSE). If you
redistribute it or build on it, keep the [NOTICE](NOTICE) file with your copy, as the
license requires. I'd also appreciate a credit in your README and on any website or app
you make from it, such as: *Based on [BG](https://github.com/mco-gh/bg) by Marc Cohen.*
Third-party code and data keep their own licenses, as noted above and in `vendor/`.
