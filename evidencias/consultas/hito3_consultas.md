# Evidencias del Hito 3: consultas NoSQL

Fecha de ejecución: 2026-07-15.

## Comandos

```powershell
.\powershell\run-queries.ps1 -Consulta 1
.\powershell\run-queries.ps1 -Consulta 2
.\powershell\run-queries.ps1 -Consulta 3
.\powershell\run-queries.ps1 -Consulta 1 -SoloLectura
```

## Resultados y validaciones

- Consulta 1 devolvió 2 pedidos de `pedidos_s01`: ambos fueron `delivery`, uno `preparando` y otro `listo`, ordenados por fecha descendente.
- Consulta 2 devolvió 13 pedidos de `pedidos_s02`: todos tenían pago `pagado` y total mayor o igual a `Decimal128('50.00')`, ordenados por total descendente.
- Consulta 3 devolvió 5 productos: todos fueron platos disponibles con precio máximo `Decimal128('30.00')`, ordenados ascendentemente.
- La Consulta 1 se repitió con `consulta_sumaq` y devolvió los mismos 2 resultados.
- Los conteos de datos se mantuvieron en `2/12/10/20/20`.

## Errores y soluciones

No se encontraron errores funcionales en las consultas. Los modos individuales se implementaron para que las salidas de evidencia sean breves y reproducibles.

## Capturas sugeridas

- E01: salida completa de `run-queries.ps1 -Consulta 1`.
- E02: encabezado, conteo y resultados de `run-queries.ps1 -Consulta 2`.
- E03: salida completa de `run-queries.ps1 -Consulta 3`.
- E11: encabezado y resultados de `run-queries.ps1 -Consulta 1 -SoloLectura`.

No se generaron capturas automáticas.
