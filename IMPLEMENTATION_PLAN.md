# Plan de implementación

## Estado de hitos

| Hito | Alcance | Estado |
|---|---|---|
| 1 | Repositorio base e infraestructura MongoDB funcional | Completado y verificado (2026-07-15) |
| 2 | Colecciones, JSON Schema y datos académicos | Completado y verificado (2026-07-15) |
| 3 | Consultas, funciones, índices y `explain` | Completado y verificado (2026-07-15) |
| 4 | Consolidación del informe académico | Pendiente |
| 5 | Presentación y entrega final | Pendiente |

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
- Al cerrar el Hito 1 no se habían ejecutado colecciones ni datos; se completaron en el Hito 2 y las consultas, reportes e índices en el Hito 3.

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
- Las consultas, Aggregation Pipelines e índices se implementaron posteriormente en el Hito 3.

### Próximo hito

El Hito 3 fue autorizado y completó consultas, Aggregation Pipelines e índices.

## Hito 3

### Implementado

- Tres consultas NoSQL con filtros, proyecciones, orden y validación de resultados.
- Funciones reutilizables `obtenerVentasPorSede()`, `obtenerProductosMasVendidos()` y `obtenerVentasPorModalidad()`.
- Índice `idx_modalidad_estado_fecha` en `pedidos_s01` y `pedidos_s02`.
- Comparación reproducible de `explain("executionStats")` antes y después del índice.
- Comandos PowerShell para consultas, reportes, índices y verificación integral.
- Modos individuales para obtener las evidencias E01–E12 sin exponer contraseñas.

### Pruebas superadas

- Consultas: 2 resultados en Consulta 1, 13 en Consulta 2 y 5 en Consulta 3; todos cumplieron sus filtros.
- Ventas por sede: 18 pedidos por sede, 36 en total, con ventas S01 `1765.00` y S02 `1689.00`.
- Productos más vendidos: cinco resultados, contrastados independientemente por unidades, ingresos y pedidos incluidos.
- Ventas por modalidad: local 14, delivery 12 y recojo 10; total 36 pedidos.
- Índices: nombre, campos y orden correctos en ambos fragmentos.
- Antes del índice: `COLLSCAN + SORT`, 20 documentos, 0 claves y 2 resultados.
- Después del índice: plan natural con `IXSCAN + SORT_MERGE + FETCH`, 2 documentos, 2 claves y 2 resultados.
- No se ejecutó `hint()` porque el optimizador eligió el índice naturalmente.
- `consulta_sumaq` ejecutó correctamente la Consulta 1 y el pipeline de ventas por sede.
- Después de reiniciar ambos contenedores, las consultas, reportes e índices siguieron disponibles.
- Dos ejecuciones posteriores confirmaron que el índice ya existía y no crearon duplicados.
- Conteos antes y después: `2/12/10/20/20`; ninguna operación del hito modificó documentos.
- Los 14 scripts PowerShell superaron el parser de Windows PowerShell.

### Limitaciones

- Con solo 20 documentos por fragmento, los tiempos observados de `0 ms` y `1 ms` no permiten conclusiones de rendimiento generalizables.
- El uso natural de `IXSCAN` corresponde a esta consulta y estos datos; MongoDB puede elegir otro plan si cambian volumen o distribución.

### Pruebas pendientes

- No quedan pruebas pendientes dentro del Hito 3.
- Informe, presentación y repositorio remoto no se prepararon por estar fuera del alcance autorizado.

### Próximo hito

Consolidar el informe académico y las evidencias visuales únicamente cuando exista autorización expresa.
