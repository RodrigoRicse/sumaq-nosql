# Script completo de Sumaq NoSQL

## Alcance

Docker Compose configura la infraestructura: dos procesos MongoDB, replica set, autenticación interna, red, puertos y volúmenes. Este paquete configura el contenido de la base: colecciones, validadores, datos académicos, consultas, reportes, índices y comprobación de usuarios.

`SumaqNoSQL_ScriptCompleto.js` se genera desde los scripts canónicos `03` a `07` mediante `construir-script-completo.ps1`. Esto evita mantener implementaciones contradictorias.

## Requisitos

- Ejecutar desde Windows PowerShell.
- Docker Desktop disponible.
- Proyecto inicializado mediante `powershell/initialize-project.ps1`.
- `mongo-primary` y `mongo-secondary` saludables.
- Archivo `.env` local en la raíz del proyecto.

Variables requeridas en `.env`:

- `MONGO_ROOT_USERNAME`
- `MONGO_ROOT_PASSWORD`
- `MONGO_DATABASE`
- `MONGO_ADMIN_USERNAME`
- `MONGO_ADMIN_PASSWORD`
- `MONGO_READONLY_USERNAME`
- `MONGO_READONLY_PASSWORD`

Las contraseñas no están incluidas en el entregable ni se imprimen durante la ejecución.

## Ejecución

Desde la raíz del repositorio:

```powershell
.\entregables\script_bd\ejecutar-script-completo.ps1
```

## Orden de operaciones

1. Selecciona `sumaq_nosql`.
2. Crea o actualiza las cinco colecciones y validadores.
3. Inserta, reemplaza o conserva los 64 documentos determinísticos.
4. Comprueba la fragmentación manual.
5. Ejecuta las tres consultas y los tres reportes.
6. Crea o comprueba los dos índices compuestos.
7. Crea los usuarios si faltan o comprueba sus roles si existen.
8. Verifica conteos y replicación.

## Resultado esperado

La ejecución termina con conteos `2/12/10/20/20`, dos índices correctos, usuarios con sus roles originales y datos disponibles en el secundario. Puede ejecutarse nuevamente sin duplicar documentos ni índices.

## Limitaciones

- Requiere que Docker Compose haya configurado previamente la infraestructura y el administrador raíz.
- No contiene keyfile, contraseñas, volúmenes ni comandos destructivos.
- Conserva documentos adicionales y falla si los conteos dejan de coincidir con el conjunto académico esperado; nunca los elimina automáticamente.
- Los resultados de rendimiento con 20 pedidos por fragmento son demostrativos, no generalizables.
