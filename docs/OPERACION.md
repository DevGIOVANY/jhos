# Operación

Cómo mantener el calendario durante diciembre y qué hacer si algo falla.

## Rutina diaria (2 minutos)

1. Entra a `/admin`.
2. Revisa la tarjeta **Próximo desbloqueo**: confirma fecha y hora.
3. Abre **Días y contenido** y verifica que el día de mañana esté publicado y con contenido.
4. Si preparaste fotos nuevas, súbelas en **Biblioteca**.
5. Opcional: usa **Previsualizar** para ver el día tal como se abrirá.

El contenido no se envía a la destinataria: ella entra cuando quiere. El día se abre solo a medianoche de `America/Lima`.

## Antes de diciembre

- [ ] Crear el calendario y las 24 casillas (seed o panel).
- [ ] Definir `start_date` (por defecto 1 de diciembre).
- [ ] Cargar los 24 días (pueden quedar en borrador).
- [ ] Subir todas las fotos y videos.
- [ ] Revisar cada día con **Previsualizar**.
- [ ] Publicar el calendario y los días listos.
- [ ] Descargar un respaldo JSON.
- [ ] Probar en un teléfono real.

## Durante diciembre

- Revisa el día siguiente cada noche.
- Mantén los días futuros publicados solo si ya tienen contenido final; de lo contrario déjalos en borrador y publícalos cuando estén listos.
- No cambies `unlock_at` de días ya abiertos: el progreso no se pierde, pero la fecha mostrada cambia.
- Si necesitas corregir un texto, edítalo y guarda; el cambio se ve al recargar.

## Respaldos

### Exportar

`/admin/backup` → **Descargar respaldo JSON**. Incluye calendario, días, contenidos y metadatos de medios (no los archivos binarios).

Guarda una copia fuera del proyecto (Drive, disco externo). Recomendado: una vez antes de diciembre y otra el 24.

### Restaurar

Hoy la restauración es manual:

1. Abre el JSON y localiza el día o contenido afectado.
2. Vuelve a crearlo desde el panel, o usa el SQL Editor con los valores del respaldo.
3. Los archivos de medios deben seguir en el bucket; el respaldo guarda sus rutas.

> Si necesitas restauración automática, se puede añadir un importador validado con Zod. No está incluido para evitar sobrescrituras accidentales.

## Copia de seguridad de la base

Supabase realiza backups automáticos según el plan. En el plan gratuito son limitados; descarga el JSON con frecuencia. Para producción seria, considera el plan Pro con backups diarios y point-in-time recovery.

## Cambios de fecha

### Mover todo el calendario

En **Calendario**, cambia `start_date`. Esto **no** recalcula los días automáticamente: actualiza cada `unlock_at` o ejecuta en SQL:

```sql
update advent_days d
set unlock_at = (c.start_date + (d.day_number - 1))::timestamp at time zone c.timezone
from advent_calendars c
where c.id = d.calendar_id;
```

### Abrir un día antes (excepción)

```sql
update advent_days
set unlock_at = now()
where day_number = 12;
```

Vuelve a la fecha original después si quieres mantener el orden.

### Retrasar un día

```sql
update advent_days
set unlock_at = unlock_at + interval '1 day'
where day_number = 15;
```

## Gestión de medios

- Formatos: JPG, PNG, WebP, AVIF, GIF, MP4, WebM, MOV, MP3, M4A, OGG.
- Límites: imágenes 20 MB, video 200 MB, audio 40 MB.
- Los archivos viven en el bucket privado `advent-media`.
- La subida es directa del navegador a Storage con un token firmado; el servidor solo valida y registra. No hay límite de 4.5 MB de Vercel.
- Borrar un medio desde **Biblioteca** elimina el archivo y su registro; los contenidos que lo referencien dejarán de mostrarlo. Revisa antes de borrar.
- Para videos largos, prefiere YouTube (no consume almacenamiento) y usa archivos solo para clips cortos.

## Cuentas y acceso

- Solo hay una cuenta administradora. No la compartas.
- Para cambiar la contraseña: Supabase → Authentication → Users → usuario → **Reset password**, o usa el flujo de recuperación si lo añades.
- Para crear otra administradora: `npm run admin:create -- --email ...`.
- Para revocar acceso: cambia `profiles.role` a `recipient` y elimina el usuario en Auth.

## Monitoreo

- **Vercel → Deployments → Functions**: revisa errores 500.
- **Supabase → Logs**: consulta errores de PostgREST, Auth y Storage.
- **Supabase → Reports**: uso de base, almacenamiento y ancho de banda.
- El panel muestra estadísticas básicas: días publicados, abiertos y próximo desbloqueo.

## Qué hacer si…

| Situación | Acción |
| --- | --- |
| La portada muestra la guía de setup | Faltan variables de entorno o el deploy no las tomó. Revisa Vercel y redeploy. |
| Un día no se abre a medianoche | Verifica `unlock_at` en el panel (hora de Lima) y que el día esté publicado. |
| El contenido de un día aparece vacío | El día no tiene bloques publicados o están en borrador. |
| Una foto da error 400/403 | URL firmada vencida o archivo borrado. Recarga o vuelve a subir. |
| No puedo entrar al panel | Contraseña incorrecta, usuario sin rol `admin` o variables mal configuradas. |
| Se filtró la service role key | Rótala en Supabase → Settings → API y actualiza el entorno. |
| Se borró contenido por error | Restaura desde el respaldo JSON o vuelve a crearlo. |
| El sitio va lento | Revisa el tamaño de los videos; usa YouTube o comprime los archivos. |

## Contacto y propiedad

Proyecto privado. El código y el contenido pertenecen a su autora. No redistribuir.
