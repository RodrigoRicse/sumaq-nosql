# Plan de implementación

## Estado de hitos

| Hito | Alcance | Estado |
|---|---|---|
| 1 | Repositorio base e infraestructura MongoDB funcional | Completado y verificado (2026-07-15) |
| 2 | Colecciones, JSON Schema y datos académicos | Completado y verificado (2026-07-15) |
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
- Al cerrar el Hito 1 no se habían ejecutado colecciones ni datos; ambos se completaron posteriormente en el Hito 2. Consultas, reportes e índices siguen pendientes.

## Hito 2

### Implementado

- Cinco colecciones con validación JSON Schema estricta y acción `error`.
- Restricción de sede integrada en cada fragmento de pedidos.
- Carga determinística de 2 sedes, 12 productos, 10 clientes y 40 pedidos.
- Identificadores reproducibles y referencias coherentes entre clientes, productos y pedidos.
- Importes `Decimal128`, cantidades `Int32` y fechas de junio de 2026.
- Scripts PowerShell independientes para esquema, carga, verificación y resúmenes manuales.

### Pruebas superadas

- Existen las cinco colecciones y no existe una colección física `pedidos`.
- Conteos exactos: `sedes=2`, `productos=12`, `clientes=10`, `pedidos_s01=20`, `pedidos_s02=20`.
- Fragmentación: 20 pedidos correctos y 0 cruzados en cada fragmento.
- Códigos: 40 valores únicos con los rangos definidos por sede.
- Coherencia: referencias existentes, uno a cuatro items, subtotales y totales correctos.
- Tipos BSON: todos los importes `Decimal128` y todas las cantidades `Int32`.
- Distribuciones exactas: modalidades `14/12/14`, estados `26/4/4/4/2` y pagos `15/12/13`.
- Documento inválido rechazado con `DocumentValidationFailure`.
- Datos y validadores leídos directamente desde SECONDARY con `secondaryPreferred`.
- Segunda ejecución: 0 inserciones, 0 actualizaciones, 0 eliminaciones y 64 documentos conservados.
- Los nueve scripts PowerShell superaron el parser de Windows PowerShell.

### Problemas y soluciones

- `mongosh` materializa un BSON `Int32` como número JavaScript. El tipo almacenado se comprobó con un pipeline que usa `$type`, además de validar su valor en memoria.
- `tojson()` no está disponible en la versión actual de `mongosh`; el resumen usa `JSON.stringify()`.
- Las consultas JavaScript en línea perdían comillas al cruzar PowerShell, Docker y Bash. Se creó `10_resumen_hito2.js` y un comando PowerShell parametrizado para evitar escapes frágiles.

### Pruebas pendientes

- No quedan pruebas pendientes dentro del Hito 2.
- Consultas finales, Aggregation Pipelines e índices permanecen sin implementar por corresponder a los siguientes hitos.

### Próximo hito

Implementar, previa autorización, las consultas NoSQL y funciones con Aggregation Pipelines; posteriormente crear y evaluar los índices definidos.
