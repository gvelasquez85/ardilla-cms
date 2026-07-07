# Ardilla CMS

Demo open source de un sitio profesional de una sola página, pensado para mostrar cómo funciona una arquitectura **file-based** con contenido en JSON, presentación limpia y publicación simple.

## Qué demuestra

- Un perfil profesional de ejemplo: **Jhon Doe**
- Contenido editable desde `content.json`
- Una sola página pública, clara y ligera
- Un flujo fácil de entender para compartir como open source
- La base conceptual del CMS que venimos construyendo

## Estructura

- `index.html` → página pública
- `admin/index.html` → admin demo con editor y preview
- `content.json` → contenido del perfil y del demo
- `README.md` → guía rápida del proyecto

## Cómo verlo en local

```bash
python3 -m http.server 8000
```

Luego abre:

```text
http://localhost:8000
```

## Filosofía

Este demo está hecho para:

- explicar el proyecto sin ruido
- mostrar valor con una sola página
- facilitar mantenimiento
- servir como base para nuevos perfiles o micrositios

## Licencia

MIT
