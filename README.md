# vercel-ehb

Router Vercel para landings de EnhoraBuena (`ehb-landings`).

Todo el tráfico entra a `api/proxy.js`, que reenvía a la edge function
`serve-landing-by-host` con el Host original en `x-forwarded-host` y `?host=`.

## Dominios (patrón igual que googleame / ggle.info)

| Dominio | Estado |
|---------|--------|
| `*.ehb-landings.nuevodominios213.com` | ✅ Activo (Vercel registrar + DNS) |
| `*.landings.enhorabuenagroup.com` | ⚠️ Dominio en Vercel, NS aún no apuntan a Vercel |

### Cómo funciona enhorabuenagroup.com

El dominio **ya está en Vercel** con zona DNS creada (ALIAS `@` y `*` → Vercel).
Los subdominios `landings` y `*.landings` **ya están en el proyecto** `ehb-landings`.

Lo único pendiente: que el **registrador** delegue el dominio a Vercel con estos nameservers:

- `ns1.vercel-dns.com`
- `ns2.vercel-dns.com`

Opciones (ambas gestionan DNS en Vercel, no en panel DNS de Hostinger):

1. **Transferir a Vercel Registrar** (~$11.25): `vercel domains transfer-in enhorabuenagroup.com`
2. **Cambiar solo nameservers** en el registrador actual → Vercel DNS toma el control automáticamente

Mientras tanto, las landings usan `*.ehb-landings.nuevodominios213.com`.
