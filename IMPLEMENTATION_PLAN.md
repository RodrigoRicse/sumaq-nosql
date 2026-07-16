# Plan de implementación

## Estado de hitos

| Hito | Alcance | Estado |
|---|---|---|
| 1 | Repositorio base e infraestructura MongoDB funcional | Completado y verificado (2026-07-15) |
| 2 | Colecciones, JSON Schema y datos académicos | Pendiente |
| 3 | Consultas y funciones de reportes | Pendiente |
| 4 | Índices, `explain` y pruebas de usuarios | Pendiente |
| 5 | Evidencias, informe y presentación | Pendiente |

## Hito 1

### Implementado

- Estructura inicial del repositorio.
- Compose con dos nodos MongoDB, red privada, persistencia y healthchecks.
- Volumen y contenedor auxiliar idempotente para preparar el keyfile.
- Scripts PowerShell de inicio, inicialización, comprobación, detención y reinicio destructivo.
- Inicialización idempotente del replica set y usuarios del proyecto.
- Marcadores explícitos para scripts de hitos posteriores.

### Pruebas realizadas

- `docker compose config --quiet`: configuración válida.
- `docker compose up -d`: contenedor auxiliar finalizado correctamente y dos nodos iniciados.
- `docker compose ps`: `mongo-primary` y `mongo-secondary` activos y saludables.
- Estado real: `mongo-primary:27017 => PRIMARY` y `mongo-secondary:27017 => SECONDARY`.
- Configuración real: exactamente dos miembros de datos, sin árbitro.
- Operación administrativa sin credenciales: rechazada con `Unauthorized`.
- Autenticación de `admin_sumaq`: correcta; escritura de prueba confirmada.
- Autenticación de `consulta_sumaq`: correcta; lectura permitida y escritura rechazada.
- Replicación: documento escrito en PRIMARY y leído directamente en SECONDARY usando `secondaryPreferred`.
- Persistencia: el mismo documento y fecha se conservaron en ambos nodos después de `docker compose restart`.
- Idempotencia: una segunda ejecución actualizó controladamente los usuarios y preservó la topología y los datos.
- Sintaxis: los cinco scripts `.ps1` superaron el parser de Windows PowerShell.
- Git: `.env` ignorado; auditoría final del índice superada sin secretos ni keyfiles reales rastreados.

### Problemas y soluciones

- La ruta entregada originalmente usaba `sumaq_nosql`; la carpeta disponible es `sumaq-nosql`. Se trabajó en la carpeta real sin crear un duplicado.
- Para evitar permisos incompatibles del keyfile en Windows, este se genera dentro de un volumen nombrado y se ajusta a UID/GID `999` con modo `400`.
- La primera espera de topología usaba JavaScript en línea y Bash alteró sus comillas. Se movieron las comprobaciones a archivos JavaScript montados, eliminando el escape frágil; la segunda ejecución terminó correctamente.

### Comandos ejecutados hasta ahora

- `docker --version`
- `docker compose version`
- `git --version`
- `docker info --format '{{.ServerVersion}}'`
- `docker manifest inspect mongo:8.0.13`
- `docker compose config --quiet`
- `.\powershell\initialize-project.ps1` (dos ejecuciones, incluida la validación idempotente)
- `.\powershell\verify-replica.ps1`
- `docker compose restart mongo-primary mongo-secondary`
- `docker compose ps`

### Pendiente

- No quedan tareas técnicas pendientes dentro del Hito 1.
- No se han ejecutado los scripts de colecciones, carga, consultas, reportes ni índices porque pertenecen a hitos posteriores.
