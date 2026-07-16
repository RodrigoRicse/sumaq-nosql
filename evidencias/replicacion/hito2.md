# Evidencia textual del Hito 2

Fecha de ejecución: 2026-07-15.

## Comandos ejecutados

```powershell
.\powershell\create-schema.ps1
.\powershell\load-sample-data.ps1
.\powershell\verify-data.ps1
.\powershell\show-data-summary.ps1 -Modo conteos
.\powershell\show-data-summary.ps1 -Modo fragmentos
.\powershell\show-data-summary.ps1 -Modo secundario
```

Los tres primeros comandos se ejecutaron nuevamente para comprobar idempotencia.

## Conteos verificados

```text
sedes=2
productos=12
clientes=10
pedidos_s01=20
pedidos_s02=20
```

## Fragmentación y distribuciones

```text
S01_correctos=20
S01_incorrectos=0
S02_correctos=20
S02_incorrectos=0
modalidades={local:14,recojo:12,delivery:14}
estados={entregado:26,preparando:4,listo:4,registrado:4,cancelado:2}
pagos={efectivo:15,tarjeta:12,billetera_digital:13}
```

Los 40 códigos fueron únicos. Todas las referencias a productos y clientes existían; los subtotales de items, subtotal del pedido y total fueron coherentes. Los importes se conservaron como `Decimal128` y las cantidades como `Int32`.

## Validación negativa

Se intentó insertar en `sedes` un documento que solo contenía `_id: "INVALIDO_HITO2"`. MongoDB lo rechazó con código `121` (`DocumentValidationFailure`) y el documento no quedó almacenado.

## Replicación

La verificación se conectó directamente a `mongo-secondary`, configuró `secondaryPreferred` y confirmó los cinco validadores y los mismos conteos. Una consulta manual leyó `S01-2026-0001` con total `Decimal128('64.00')` desde el secundario.

## Idempotencia

La segunda ejecución actualizó los cinco validadores mediante `collMod`. La carga informó:

```text
insertados=0
actualizados=0
extras_eliminados=0
documentos_conservados=64
```

## Problemas y soluciones

- La representación de `Int32` en `mongosh` se comprobó en servidor mediante `$type`.
- `tojson()` se sustituyó por `JSON.stringify()`.
- Se evitaron consultas JavaScript en línea creando un script de resumen montado en los contenedores.
- La proyección de `findOne()` se ajustó a la firma de `mongosh` para la lectura secundaria.

## Capturas sugeridas

El usuario puede ejecutar y capturar, sin exponer `.env`, las salidas de:

```powershell
.\powershell\verify-data.ps1
.\powershell\show-data-summary.ps1 -Modo conteos
.\powershell\show-data-summary.ps1 -Modo fragmentos
.\powershell\show-data-summary.ps1 -Modo secundario
docker compose ps
```

No se generaron ni se afirmaron capturas de pantalla automáticas.
