# Ardilla CMS

Demo corto y funcional para mostrar el proyecto completo sin inflarlo.

## Qué incluye

- `index.html` → sitio público de una sola página
- `admin/index.html` → editor con preview, guardado y cache refresh
- `templates/home.html` → template usado por el motor
- `js/template-engine.js` → motor de templates
- `js/site-cache.js` → cache versionada del navegador
- `api/save.php` → guardado del contenido
- `api/cache-version.php` → versión de cache
- `content.json` → contenido del demo

## Qué demuestra

- contenido separado de presentación
- template engine real
- admin funcional
- cache versionada
- flujo simple de publicación

## Cómo correrlo

```bash
php -S 127.0.0.1:8000
```

Luego abre:

- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/admin/`

## Nota

El admin usa un token demo en este ejemplo. Antes de llevarlo a producción, protégelo como corresponda.
