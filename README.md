# EHB Landings Router (Vercel)

Proyecto Vercel mínimo que reescribe TODO el tráfico hacia la edge function `serve-landing-by-host` de Supabase (EnhoraBuena).

## Deploy

1. Importa este repo en Vercel (proyecto sugerido: **ehb-landings**, Team scale-vend).
2. Framework Preset: **Other**. Build Command vacío. Output Directory vacío.
3. Deploy.
4. Conecta el dominio wildcard (`*.landings.enhorabuenagroup.com`) y apex en el panel de Vercel / vía `/admin/dominios`.

## Cómo funciona

Vercel preserva el `Host` original como `x-forwarded-host`. La edge function busca en `custom_domains` → `sales_pages` y sirve el HTML publicado.
