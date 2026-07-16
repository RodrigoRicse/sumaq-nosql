# Sumaq NoSQL

Proyecto académico individual de MongoDB distribuido para pedidos y ventas de **Sumaq Centro** y **Sumaq Norte**.

## Requisitos

- Windows con PowerShell 5.1 o superior.
- Docker Desktop con Docker Compose.
- Git.

Se usa la imagen oficial fijada `mongo:8.0.13`. La etiqueta explícita hace reproducible el entorno y evita cambios inesperados de `latest`.

## Estado verificado

El Hito 1 fue comprobado localmente el 15 de julio de 2026 con Docker Desktop en Windows. Los dos contenedores quedaron saludables, la topología fue PRIMARY–SECONDARY, la autenticación rechazó accesos administrativos anónimos, la replicación funcionó y los datos persistieron después de reiniciar ambos contenedores. Los resultados resumidos están en [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## Preparación inicial

Desde la raíz del repositorio:

```powershell
Copy-Item .env.example .env
notepad .env
```

Reemplace todas las claves marcadas con `CAMBIAR`. El archivo `.env` está excluido de Git y nunca debe compartirse.

## Comandos exactos

Primera inicialización completa (levanta servicios, configura el replica set y crea usuarios):

```powershell
.\powershell\initialize-project.ps1
```

Iniciar nuevamente conservando datos:

```powershell
.\powershell\start-project.ps1
```

Comprobar topología y replicación:

```powershell
.\powershell\verify-replica.ps1
```

Ver los servicios:

```powershell
docker compose ps
```

Detener sin eliminar datos:

```powershell
.\powershell\stop-project.ps1
```

Reinicio completo y destructivo (elimina contenedores, volúmenes, datos y keyfile):

```powershell
.\powershell\reset-project.ps1 -Confirmar
```

Después de un reinicio destructivo se debe ejecutar otra vez `initialize-project.ps1`.

## Diseño del Hito 1

- `mongo-primary` publica el puerto local `27017`.
- `mongo-secondary` publica el puerto local `27018`.
- Ambos forman `rsSumaq` en la red `sumaq-mongo-private`.
- Cada nodo tiene su propio volumen de datos.
- Un contenedor auxiliar genera el keyfile en un tercer volumen; el secreto no reside en el árbol del proyecto.
- El primario tiene prioridad electoral 2 y el secundario prioridad 1.
- La fragmentación manual de pedidos se implementará después; no se usa sharding nativo.

## Diagnóstico básico

```powershell
docker compose config
docker compose ps
docker compose logs mongo-primary
docker compose logs mongo-secondary
```

No publique las salidas de logs sin revisar antes que no contengan información sensible. El alcance y los próximos hitos están en [PROJECT_SPEC.md](PROJECT_SPEC.md) e [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).
