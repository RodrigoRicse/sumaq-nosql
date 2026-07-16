# Evidencias del Hito 3: funciones y Aggregation Pipelines

Fecha de ejecución: 2026-07-15.

## Comandos

```powershell
.\powershell\run-reports.ps1 -Reporte sede
.\powershell\run-reports.ps1 -Reporte productos
.\powershell\run-reports.ps1 -Reporte modalidad
.\powershell\run-reports.ps1 -Reporte sede -SoloLectura
```

## Ventas por sede

```text
S01 | pedidos=18 | total=1765.00 | promedio=98.05555555555555555555555555555556
S02 | pedidos=18 | total=1689.00 | promedio=93.83333333333333333333333333333333
```

La suma de cantidades fue 36, igual al universo de pedidos pagados y no cancelados.

## Cinco productos más vendidos

```text
P005 | unidades=26 | ingreso=624.00 | pedidos=13
P001 | unidades=23 | ingreso=736.00 | pedidos=12
P009 | unidades=23 | ingreso=138.00 | pedidos=11
P002 | unidades=19 | ingreso=532.00 | pedidos=9
P010 | unidades=18 | ingreso=180.00 | pedidos=9
```

Un cálculo independiente verificó unidades, ingresos y cantidad de pedidos para los cinco resultados.

## Ventas por modalidad

```text
local    | pedidos=14 | total=1420.00 | máximo=150.00 | mínimo=48.00
delivery | pedidos=12 | total=1196.00 | máximo=165.00 | mínimo=24.00
recojo   | pedidos=10 | total=838.00  | máximo=155.00 | mínimo=6.00
```

Las tres modalidades sumaron los mismos 36 pedidos. El pipeline de ventas por sede también se ejecutó correctamente con `consulta_sumaq`.

## Errores y soluciones

No se encontraron errores funcionales. `obtenerProductosMasVendidos()` rechaza límites que no sean enteros entre 1 y 50.

## Capturas sugeridas

- E04: salida de ventas por sede.
- E05: salida de cinco productos más vendidos.
- E06: salida de ventas por modalidad.
- E12: salida de ventas por sede con `-SoloLectura`.

No se generaron capturas automáticas.
