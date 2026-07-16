# Especificación de Sumaq NoSQL

## Objetivo

Implementar una base de datos documental distribuida para gestionar pedidos y ventas de las sedes **Sumaq Centro (S01)** y **Sumaq Norte (S02)**. El proyecto se limita a MongoDB, Docker Compose, scripts, pruebas y documentación; no incluye aplicación web, frontend, backend ni API.

## Arquitectura definida

- Base de datos: `sumaq_nosql`.
- Replica set: `rsSumaq`.
- Dos nodos de datos: `mongo-primary` y `mongo-secondary`.
- Replicación asíncrona Primary–Secondary, sin árbitro ni tercer nodo.
- Puertos locales: `27017` para el primario y `27018` para el secundario.
- Red bridge privada del proyecto y un volumen persistente por nodo.
- Autenticación de clientes y autenticación interna mediante keyfile.
- Keyfile generado en un volumen nombrado para evitar incompatibilidades POSIX de bind mounts de Windows.
- Imagen oficial fijada: `mongo:8.0.13`; no se usa `latest`.

## Modelo documental previsto

Colecciones: `sedes`, `productos`, `clientes`, `pedidos_s01` y `pedidos_s02`.

La colección conceptual `pedidos` se fragmenta horizontalmente de forma manual:

- `pedidos_s01`: únicamente documentos con `sede_id: "S01"`.
- `pedidos_s02`: únicamente documentos con `sede_id: "S02"`.

Esto no es sharding nativo. Los dos miembros del replica set almacenarán copias completas de las cinco colecciones.

## Decisiones del modelo documental

- Las cinco colecciones usan validación JSON Schema estricta y acción `error`.
- Cada fragmento restringe mediante su esquema el identificador y nombre de la sede correspondiente.
- Precios, subtotales, costos, pagos y totales usan `Decimal128`; las cantidades usan `Int32`.
- Clientes y pedidos emplean `ObjectId` determinísticos para que las relaciones sean reproducibles.
- La carga académica se sincroniza por `_id` mediante reemplazos con `upsert` y elimina únicamente documentos fuera del conjunto esperado dentro de las cinco colecciones del proyecto.
- Los datos cubren junio de 2026 y reproducen exactamente las distribuciones académicas definidas para modalidad, estado y método de pago.

## Seguridad

- Administrador de infraestructura definido por `MONGO_ROOT_USERNAME` en la base `admin`.
- `admin_sumaq`: roles `readWrite` y `dbAdmin` sobre `sumaq_nosql`.
- `consulta_sumaq`: rol `read` sobre `sumaq_nosql`.
- Las credenciales solo existen en `.env`, excluido de Git.
- El keyfile real solo existe en el volumen Docker `sumaq-mongo-keyfile`.

## Decisiones del Hito 3

- Las funciones de reportes son JavaScript reutilizable ejecutado por `mongosh`; no se almacenan en `db.system.js` ni usan Atlas Functions.
- Los reportes parten de `pedidos_s01` y unen `pedidos_s02` mediante `$unionWith`.
- El índice `idx_modalidad_estado_fecha` usa `{ modalidad: 1, estado: 1, fecha_pedido: -1 }` en ambos fragmentos.
- La comparación de planes elimina y recrea exclusivamente ese índice; no altera documentos.
- En la ejecución verificada, el optimizador eligió naturalmente `IXSCAN` después de crear el índice, por lo que no fue necesario usar `hint()`.
- Los comandos PowerShell del hito leen `.env`, validan la salud de Docker y permiten usar `admin_sumaq` o `consulta_sumaq` sin mostrar claves.

## Decisiones del Hito 4

- `SumaqNoSQL_ScriptCompleto.js` se genera desde las fuentes canónicas 03–07 para evitar implementaciones contradictorias.
- La carga idempotente conserva documentos adicionales y deja que las verificaciones informen conteos inesperados; no los elimina automáticamente.
- El orquestador ejecuta el script como administrador de infraestructura para poder crear usuarios ausentes o comprobar roles existentes sin cambiar contraseñas.
- La auditoría espera explícitamente la elección PRIMARY/SECONDARY después de reiniciar; un proceso saludable no implica que la elección ya haya concluido.
- Los diagramas definitivos se versionan como Mermaid `.mmd`. No se generaron SVG porque no se encontró Mermaid CLI instalado.
- GitHub, informe y presentación permanecen fuera del cierre técnico y requieren autorización posterior.

## Alcance completo planificado

1. Infraestructura autenticada con Docker Compose y réplica de dos miembros.
2. Validación JSON Schema para las cinco colecciones.
3. Datos académicos: 2 sedes, 12 productos, 10 clientes y 20 pedidos por fragmento.
4. Tres consultas NoSQL.
5. Tres funciones JavaScript con Aggregation Pipelines: ventas por sede, productos más vendidos y ventas por modalidad.
6. Índice compuesto `{ modalidad: 1, estado: 1, fecha_pedido: -1 }` en ambos fragmentos.
7. Comparación de `COLLSCAN` e `IXSCAN` con `explain("executionStats")`.
8. Pruebas de permisos de ambos usuarios.
9. Prueba documentada de replicación del primario al secundario.
10. Evidencias y comandos reproducibles para informe y presentación.
