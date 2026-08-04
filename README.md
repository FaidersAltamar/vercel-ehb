# vercel-ehb

Router Vercel para landings de EnhoraBuena (`ehb-landings`).

Todo el tráfico entra a `api/proxy.js`, que reenvía a la edge function
`serve-landing-by-host` con el Host original en `x-forwarded-host` y `?host=`.

## Dominios

- Plataforma activa: `*.ehb-landings.nuevodominios213.com`
- Pendiente DNS Hostinger: `*.landings.enhorabuenagroup.com`
