(function () {
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function get(path, scope, fallback) {
    if (!path) return fallback;
    var parts = String(path).trim().split('.');
    var value = scope;
    for (var i = 0; i < parts.length; i++) {
      var key = parts[i];
      if (key === 'this') continue;
      if (value == null) return fallback;
      value = value[key];
    }
    return value == null ? fallback : value;
  }

  function render(template, data, partials) {
    template = String(template || '');
    data = data || {};
    partials = partials || {};

    function renderOnce(input, scope) {
      var out = input;

      out = out.replace(/{{>\s*([\w.-]+)\s*}}/g, function (_, name) {
        return partials[name] ? render(partials[name], scope, partials) : '';
      });

      out = out.replace(/{{#if\s+([^}]+)}}([\s\S]*?){{\/if}}/g, function (_, expr, body) {
        return get(expr, scope, false) ? render(body, scope, partials) : '';
      });

      out = out.replace(/{{#each\s+([^}]+)}}([\s\S]*?){{\/each}}/g, function (_, expr, body) {
        var list = get(expr, scope, []);
        if (!Array.isArray(list) || !list.length) return '';
        return list.map(function (item, index) {
          return render(body, Object.assign({}, scope, { this: item, item: item, index: index }), partials);
        }).join('');
      });

      out = out.replace(/{{{\s*([^}]+)\s*}}}/g, function (_, expr) {
        var raw = get(expr, scope, '');
        return raw == null ? '' : String(raw);
      });

      out = out.replace(/{{\s*([^}]+)\s*}}/g, function (_, expr) {
        return escapeHtml(get(expr, scope, ''));
      });

      return out;
    }

    var previous;
    var current = template;
    do {
      previous = current;
      current = renderOnce(current, data);
    } while (current !== previous);

    return current;
  }

  window.SimpleTemplateEngine = { escapeHtml: escapeHtml, get: get, render: render };
})();
