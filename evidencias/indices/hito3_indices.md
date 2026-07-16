# Evidencias del Hito 3: índice y planes de ejecución

Fecha de ejecución: 2026-07-15.

## Comandos

```powershell
.\powershell\test-index.ps1 -Modo comparar
.\powershell\test-index.ps1 -Modo crear
.\powershell\test-index.ps1 -Modo verificar
```

La comparación elimina y recrea únicamente `idx_modalidad_estado_fecha`. No elimina documentos, colecciones ni el índice `_id_`.

## E07: antes del índice

```text
stage principal: SORT
etapas: SORT, PROJECTION_SIMPLE, COLLSCAN
totalDocsExamined: 20
totalKeysExamined: 0
nReturned: 2
executionTimeMillis: 0
```

## E08: definición creada y listada

El índice quedó presente en `pedidos_s01` y `pedidos_s02` con:

```javascript
{
  name: "idx_modalidad_estado_fecha",
  key: { modalidad: 1, estado: 1, fecha_pedido: -1 }
}
```

## E09: plan natural después del índice

```text
stage principal: PROJECTION_SIMPLE
etapas: PROJECTION_SIMPLE, FETCH, SORT_MERGE, IXSCAN
totalDocsExamined: 2
totalKeysExamined: 2
nReturned: 2
executionTimeMillis: 1
```

El optimizador eligió naturalmente `IXSCAN`, por lo que no fue necesario ejecutar `hint()`. En consecuencia, E10 no aplica y no se fabricó una prueba forzada.

## Idempotencia y persistencia

- Dos ejecuciones posteriores de `-Modo crear` informaron que el índice ya existía con la definición correcta.
- Después de reiniciar los dos contenedores, ambos índices y los conteos `2/12/10/20/20` permanecieron disponibles.
- Los tiempos de 0–1 ms son orientativos y no generalizables por el tamaño de la colección.

## Capturas sugeridas

- E07: bloque “Explain antes del índice”.
- E08: creación y listado de ambos índices.
- E09: bloque “Explain natural después del índice”.
- E10: no tomar; `hint()` no fue necesario en la ejecución verificada.

No se generaron capturas automáticas.
