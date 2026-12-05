/*
 * Tilt Marble service worker: play offline after one visit, pick up a new deploy on the next launch.
 * Built by the `service-worker` plugin in vite.config.js, which fills in VERSION (a hash of the build's
 * file names, so every deploy gets a new cache) and FILES (everything the game needs, relative to here).
 *
 * - Pages (navigations, *.html): network first, so a new deploy is used as soon as it is online; the
 *   cached copy when offline.
 * - Hashed assets (assets/*): cache first; their names change when their content does.
 * - Anything else of ours: cache first, refreshed in the background.
 */
const VERSION = '370f2b0bed0a';
const FILES = ["./","./index.html","./assets/draco_decoder-C32yEggz.wasm","./assets/draco_decoder-Z1_iN-Ht.wasm","./assets/draco_decoder-fzg4nYZr.js","./assets/draco_wasm_wrapper-DxJM36Ib.js","./assets/draco_wasm_wrapper-fZCQGLGb.js","./assets/main-Dm3DG5ml.css","./assets/main-feY8LWo0.js","./assets/progress-CMKv2hkJ.js","./assets/rapier-BGpSTrsT.js","./favicon.svg","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./manifest.webmanifest","./draco/draco_decoder.wasm","./draco/draco_wasm_wrapper.js","./props/canyon/cactus.glb","./props/canyon/dryroots.glb","./props/canyon/ledge.glb","./props/canyon/rockpillar.glb","./props/canyon/shrub.glb","./props/clockwork/bollard.glb","./props/clockwork/gear.glb","./props/clockwork/lamp.glb","./props/clockwork/pipe.glb","./props/clockwork/sidegear.glb","./props/glacier/crystal.glb","./props/glacier/frozenfall.glb","./props/glacier/icecluster.glb","./props/glacier/icicles.glb","./props/glacier/snowpine.glb","./props/lanternfall/bamboo.glb","./props/lanternfall/bamboowall.glb","./props/lanternfall/floatlantern.glb","./props/lanternfall/paperlantern.glb","./props/lanternfall/vines.glb","./props/meadow/bush.glb","./props/meadow/fencepost.glb","./props/meadow/ivy.glb","./props/meadow/lantern.glb","./props/meadow/mushrooms.glb","./props/meadow/roots.glb","./props/meadow/tree.glb","./props/peaks/amethyst.glb","./props/peaks/amethystvein.glb","./props/peaks/pine.glb","./props/peaks/shards.glb","./props/peaks/totem.glb","./props/sky/balloon.glb","./props/sky/cloudpuff.glb","./props/sky/kite.glb","./props/sky/windbell.glb","./props/sky/windsock.glb","./props/sky/wisp.glb","./props/storm/chains.glb","./props/storm/pillar.glb","./props/storm/rod.glb","./props/storm/rubble.glb","./props/storm/stormlantern.glb","./backdrops/map.webp","./islands/rock.webp","./title/loop.webp","./title/loop-wide.webp","./title/loop-portrait.webp","./backdrops/meadow.webp","./islands/meadow.webp","./backdrops/canyon.webp","./islands/canyon.webp","./backdrops/clockwork.webp","./islands/clockwork.webp","./backdrops/sky.webp","./islands/sky.webp","./backdrops/glacier.webp","./islands/glacier.webp","./backdrops/peaks.webp","./islands/peaks.webp","./backdrops/storm.webp","./islands/storm.webp","./backdrops/lanternfall.webp","./islands/lanternfall.webp"];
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
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tilt-marble-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const page = req.mode === 'navigate' || url.pathname.endsWith('.html');
  if (page) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(url.pathname.endsWith('/') ? new Request('./index.html') : req, res.clone()));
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
        if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
        return res;
      });
      if (!hit) return net;
      net.catch(() => {});
      return hit;
    }),
  );
});
