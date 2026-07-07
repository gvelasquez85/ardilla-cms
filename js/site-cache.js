(function () {
  var VERSION_ENDPOINT = '/api/cache-version.php';
  var CACHE_PREFIX = 'ardilla-cms-cache:';
  var statePromise = null;

  function absoluteUrl(path) {
    return new URL(path, window.location.origin).href;
  }

  async function loadState() {
    if (!statePromise) {
      statePromise = (async function () {
        var res = await fetch(VERSION_ENDPOINT + '?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error('Unable to load cache version');
        var data = await res.json();
        var version = String(data && data.version ? data.version : '0');
        var cacheName = CACHE_PREFIX + version;
        var cache = await caches.open(cacheName);
        var keys = await caches.keys();
        await Promise.all(keys.filter(function (key) {
          return key.indexOf(CACHE_PREFIX) === 0 && key !== cacheName;
        }).map(function (key) {
          return caches.delete(key);
        }));
        return { version: version, cache: cache };
      })();
    }
    return statePromise;
  }

  async function request(path) {
    var state = await loadState();
    var req = new Request(absoluteUrl(path), { method: 'GET' });
    var cached = await state.cache.match(req);
    if (cached) return cached.clone();
    var res = await fetch(req, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load ' + path);
    await state.cache.put(req, res.clone());
    return res;
  }

  async function text(path) {
    return (await request(path)).text();
  }

  async function json(path) {
    return (await request(path)).json();
  }

  async function clear() {
    if (!window.caches) return false;
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (key) {
      return key.indexOf(CACHE_PREFIX) === 0;
    }).map(function (key) {
      return caches.delete(key);
    }));
    statePromise = null;
    return true;
  }

  async function refresh() {
    statePromise = null;
    return loadState();
  }

  window.siteCache = {
    text: text,
    json: json,
    version: async function () {
      var state = await loadState();
      return state.version;
    },
    clear: clear,
    refresh: refresh,
    invalidate: function () { statePromise = null; }
  };
})();
