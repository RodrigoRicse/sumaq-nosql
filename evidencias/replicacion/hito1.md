# Evidencia textual del Hito 1

Fecha de ejecución: 2026-07-15.

## Entorno

- Docker `29.6.1` (servidor `29.6.1`).
- Docker Compose `v5.3.0`.
- Git `2.54.0.windows.1`.
- Imagen oficial MongoDB `mongo:8.0.13`.

## Resultados observados

```text
mongo-primary:27017 => PRIMARY
mongo-secondary:27017 => SECONDARY
miembros=2
0: mongo-primary:27017, arbiterOnly=false
1: mongo-secondary:27017, arbiterOnly=false
```

El documento con `_id: "replicacion-hito1"` se escribió mediante `admin_sumaq` en el primario y se leyó directamente en el secundario con preferencia `secondaryPreferred`. Después de reiniciar los dos contenedores, el documento conservó la misma `fecha_actualizacion` en ambos nodos.

Una operación administrativa sin credenciales fue rechazada. `consulta_sumaq` pudo leer el documento y su intento de escritura fue rechazado.

## Reproducción

```powershell
.\powershell\initialize-project.ps1
.\powershell\verify-replica.ps1
docker compose ps
```

La evidencia contiene solo resultados resumidos; no incluye credenciales ni logs completos.
