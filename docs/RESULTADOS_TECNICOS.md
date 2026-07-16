# Resultados técnicos verificados

Fecha de consolidación: 2026-07-15.

## Infraestructura

- Imagen oficial MongoDB: `mongo:8.0.13`.
- Replica set: `rsSumaq`.
- `mongo-primary`: PRIMARY, puerto local `27017`.
- `mongo-secondary`: SECONDARY, puerto local `27018`.
- Replicación asíncrona mediante oplog.
- Volúmenes persistentes independientes por nodo.
- Autenticación de clientes y autenticación interna mediante keyfile en volumen Docker.

## Datos

| Colección | Documentos |
|---|---:|
| `sedes` | 2 |
| `productos` | 12 |
| `clientes` | 10 |
| `pedidos_s01` | 20 |
| `pedidos_s02` | 20 |

## Consultas

- Consulta 1, delivery preparando o listo en Centro: 2 resultados.
- Consulta 2, pedidos Norte pagados con total mínimo S/ 50: 13 resultados.
- Consulta 3, platos disponibles con precio máximo S/ 30: 5 resultados.

## Ventas por sede

| Sede | Pedidos | Total |
|---|---:|---:|
| S01 – Sumaq Centro | 18 | S/ 1,765.00 |
| S02 – Sumaq Norte | 18 | S/ 1,689.00 |
| **Total** | **36** | **S/ 3,454.00** |

## Ventas por modalidad

| Modalidad | Pedidos | Total |
|---|---:|---:|
| local | 14 | S/ 1,420.00 |
| delivery | 12 | S/ 1,196.00 |
| recojo | 10 | S/ 838.00 |

## Productos más vendidos

| Producto | Unidades | Ingreso |
|---|---:|---:|
| P005 | 26 | S/ 624.00 |
| P001 | 23 | S/ 736.00 |
| P009 | 23 | S/ 138.00 |
| P002 | 19 | S/ 532.00 |
| P010 | 18 | S/ 180.00 |

## Evaluación del índice

Antes de `idx_modalidad_estado_fecha`:

```text
plan: COLLSCAN + SORT
documentos examinados: 20
claves examinadas: 0
resultados: 2
executionTimeMillis: 0
```

Después del índice, plan natural:

```text
plan: IXSCAN + SORT_MERGE + FETCH
documentos examinados: 2
claves examinadas: 2
resultados: 2
executionTimeMillis: 1
```

Los tiempos de 0–1 ms no son generalizables: cada fragmento contiene solo 20 documentos. El valor académico está en observar el cambio del plan y de los documentos/claves examinados.
