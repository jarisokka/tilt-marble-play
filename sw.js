/*
 * Tilt Marble service worker: play offline after one visit, pick up a new deploy on the next launch.
 * Built by the `service-worker` plugin in vite.config.js, which fills in VERSION (a hash of the build's
 * file names, so every deploy gets a new cache) and FILES (everything the game needs, relative to here).
 *
 * - Pages (navigations, *.html): network first, so a new deploy is used as soon as it is online; the
 *   cached copy when offline.
 * - Hashed assets (assets/*): cache first; their names change when their content does.
 * - Anything else of ours: cache first, refreshed in the background, and kept across deploys.
 */
const VERSION = '54490f2005eb';
const FILES = ["./","./index.html","./practice.html","./islands/firstlight.webp","./assets/controls-CHIxo3uf.js","./assets/draco_decoder-C32yEggz.wasm","./assets/draco_decoder-Z1_iN-Ht.wasm","./assets/draco_decoder-fzg4nYZr.js","./assets/draco_wasm_wrapper-DxJM36Ib.js","./assets/draco_wasm_wrapper-fZCQGLGb.js","./assets/main-1i9hCKoz.css","./assets/main-Bg5bJulo.js","./assets/practice-DytFIJEy.js","./assets/progress-ibmNoBYW.js","./assets/propfiles-CIdomq8Y.js","./assets/rapier-qYAbbGCU.js","./favicon.svg","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./manifest.webmanifest","./draco/draco_decoder.wasm","./draco/draco_wasm_wrapper.js","./props/canyon/brazier.glb","./props/canyon/cactus.glb","./props/canyon/dryroots.glb","./props/canyon/ledge.glb","./props/canyon/rockpillar.glb","./props/canyon/shrub.glb","./props/clockwork/bollard.glb","./props/clockwork/gear.glb","./props/clockwork/lamp.glb","./props/clockwork/pipe.glb","./props/clockwork/sidegear.glb","./props/glacier/crystal.glb","./props/glacier/frozenfall.glb","./props/glacier/icecluster.glb","./props/glacier/icelamp.glb","./props/glacier/icicles.glb","./props/glacier/snowpine.glb","./props/goal/arch.glb","./props/lanternfall/bamboo.glb","./props/lanternfall/bamboowall.glb","./props/lanternfall/floatlantern.glb","./props/lanternfall/paperlantern.glb","./props/lanternfall/vines.glb","./props/meadow/bush.glb","./props/meadow/fencepost.glb","./props/meadow/ivy.glb","./props/meadow/lantern.glb","./props/meadow/mushrooms.glb","./props/meadow/roots.glb","./props/meadow/tree.glb","./props/night/bamboo.glb","./props/night/bellstand.glb","./props/night/candles.glb","./props/night/lanternstring.glb","./props/night/pine.glb","./props/night/postlantern.glb","./props/night/shrine.glb","./props/night/stonelantern.glb","./props/night/templebell.glb","./props/night/vines.glb","./props/peaks/amethyst.glb","./props/peaks/amethystvein.glb","./props/peaks/gemlamp.glb","./props/peaks/pine.glb","./props/peaks/shards.glb","./props/peaks/totem.glb","./props/sky/balloon.glb","./props/sky/cloudpuff.glb","./props/sky/kite.glb","./props/sky/skylamp.glb","./props/sky/windbell.glb","./props/sky/windsock.glb","./props/sky/wisp.glb","./props/storm/chains.glb","./props/storm/pillar.glb","./props/storm/rod.glb","./props/storm/rubble.glb","./props/storm/stormlantern.glb","./props/sugarspun/candycane.glb","./props/sugarspun/cliffcanes.glb","./props/sugarspun/cottoncandy.glb","./props/sugarspun/cupcake.glb","./props/sugarspun/donutbumper.glb","./props/sugarspun/donutpole.glb","./props/sugarspun/donutring.glb","./props/sugarspun/flamingo.glb","./props/sugarspun/flamingohead.glb","./props/sugarspun/flamingoneck.glb","./props/sugarspun/gumdrops.glb","./props/sugarspun/icing.glb","./props/sugarspun/lollipop.glb","./props/sugarspun/marshmallow.glb","./props/sugarspun/peppermint.glb","./props/sugarspun/pinwheelarm.glb","./props/sugarspun/vent.glb","./props/sugarspun/waferstick.glb","./collection/aurora.bin","./collection/aurora.webp","./collection/classic.bin","./collection/classic.webp","./collection/ember.bin","./collection/ember.webp","./collection/gold.bin","./collection/gold.webp","./collection/golden.bin","./collection/golden.webp","./collection/icons/aurora.webp","./collection/icons/classic.webp","./collection/icons/ember.webp","./collection/icons/gold.webp","./collection/icons/golden.webp","./collection/icons/meadow.webp","./collection/icons/midnight.webp","./collection/icons/ocean.webp","./collection/icons/prism.webp","./collection/icons/sunpetal.webp","./collection/meadow.bin","./collection/meadow.webp","./collection/midnight.bin","./collection/midnight.webp","./collection/ocean.bin","./collection/ocean.webp","./collection/powder.webp","./collection/prism.bin","./collection/prism.webp","./collection/reflection.webp","./collection/room.webp","./collection/sunpetal.bin","./collection/sunpetal.webp","./collection/wildflower.jpg","./backdrops/map.webp","./islands/rock.webp","./islands/meadow-bloom.webp","./title/loop-wide.webp","./title/loop-portrait.webp","./backdrops/meadow.webp","./islands/meadow.webp","./backdrops/canyon.webp","./islands/canyon.webp","./backdrops/clockwork.webp","./islands/clockwork.webp","./backdrops/sky.webp","./islands/sky.webp","./backdrops/glacier.webp","./islands/glacier.webp","./backdrops/peaks.webp","./islands/peaks.webp","./backdrops/sugarspun.webp","./islands/sugarspun.webp","./backdrops/storm.webp","./islands/storm.webp","./backdrops/lanternfall.webp","./islands/lanternfall.webp","./backdrops/night.webp","./islands/night.webp"];
const CACHE = `tilt-marble-${VERSION}`;
// Module scripts are requested with an Origin header and the server may answer with Vary: Origin;
// the precached copies were fetched without one, so match regardless of Vary (and of query strings).
const MATCH = { ignoreSearch: true, ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => keys.filter((k) => k.startsWith('tilt-marble-') && k !== CACHE))
      // Files cached on first use (the music, later skies' pictures) move on to the new cache, so the first
      // launch after a deploy does not fetch them all again: the main theme is there at once. They still
      // refresh in the background when used.
      .then((old) => keepUsed(old).catch(() => {}).then(() => Promise.all(old.map((k) => caches.delete(k)))))
      .then(() => self.clients.claim()),
  );
});

async function keepUsed(oldKeys) {
  const fresh = await caches.open(CACHE);
  for (const key of oldKeys) {
    const old = await caches.open(key);
    for (const req of await old.keys()) {
      const path = new URL(req.url).pathname;
      if (path.includes('/assets/') || path.endsWith('/') || path.endsWith('.html')) continue; // hashed files and pages belong to their build
      if (await fresh.match(req, MATCH)) continue;
      const res = await old.match(req);
      if (res) await fresh.put(req, res);
    }
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Optional films use byte ranges (206); let the browser handle those and offline failures.
  if (url.pathname.includes('/world-entry/')) return;
  const page = req.mode === 'navigate' || url.pathname.endsWith('.html');
  if (page) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // The copy is taken now: once the response is handed back its body is in use and cannot be cloned.
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(url.pathname.endsWith('/') ? new Request('./index.html') : req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, MATCH).then((hit) => hit || caches.match('./index.html'))),
    );
    return;
  }
  event.respondWith(
    caches.match(req, MATCH).then((hit) => {
      // Hashed assets never change: a cached copy is final. Other files refresh in the background.
      if (hit && url.pathname.includes('/assets/')) return hit;
      const net = fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
      if (!hit) return net;
      net.catch(() => {});
      return hit;
    }),
  );
});
