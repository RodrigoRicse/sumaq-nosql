# Sumaq NoSQL

Proyecto académico individual de base de datos documental distribuida para gestionar pedidos y ventas de las sedes **Sumaq Centro** y **Sumaq Norte**.

Repositorio: [github.com/RodrigoRicse/sumaq-nosql](https://github.com/RodrigoRicse/sumaq-nosql)

## Objetivo

Diseñar e implementar una solución reproducible en MongoDB que modele sedes, productos, clientes y pedidos; aplique fragmentación horizontal lógica por sede; mantenga una copia física de los datos mediante replicación; y demuestre consultas, agregaciones, índices y control de acceso con evidencias verificables.

## Tecnologías y configuración

- MongoDB **8.0.13**, mediante la imagen fijada `mongo:8.0.13`.
- Docker Desktop y Docker Compose.
- PowerShell 5.1 o superior.
- JavaScript para `mongosh`.
- Git y GitHub para control de versiones y publicación.

La base de datos es `sumaq_nosql` y el replica set se llama `rsSumaq`. La topología tiene dos miembros:

- `mongo-primary`: nodo PRIMARY, publicado localmente en el puerto `27017`.
- `mongo-secondary`: nodo SECONDARY, publicado localmente en el puerto `27018`.

Cada nodo conserva su propio volumen. Un volumen separado contiene el keyfile generado dentro de Docker; ese secreto no forma parte del repositorio.

## Fragmentación horizontal

La colección conceptual de pedidos se divide manualmente según `sede_id`:

- Los pedidos de S01 se almacenan en `pedidos_s01`.
- Los pedidos de S02 se almacenan en `pedidos_s02`.

Esta es una fragmentación horizontal lógica, no sharding nativo. Las consultas consolidadas y los reportes reconstruyen la vista conjunta con `$unionWith` cuando corresponde.

## Replicación

La fragmentación lógica es independiente de la replicación física. Tanto PRIMARY como SECONDARY mantienen una copia completa de `sedes`, `productos`, `clientes`, `pedidos_s01` y `pedidos_s02`. Las pruebas verifican la escritura en el primario, la lectura directa desde el secundario y la persistencia después de reiniciar ambos contenedores.

> **Advertencia académica:** un replica set de solo dos nodos no ofrece alta disponibilidad automática completa. Ambos miembros aportan los dos votos de la mayoría; si uno deja de estar disponible, el miembro restante no puede elegir por sí solo un nuevo PRIMARY y las escrituras con mayoría pueden quedar afectadas. Para producción se recomienda una topología impar de al menos tres miembros según los requisitos operativos.

## Resultados principales

Los resultados técnicos comprobados del conjunto determinístico son:

| Resultado | Valor |
|---|---:|
| `sedes` | 2 |
| `productos` | 12 |
| `clientes` | 10 |
| `pedidos_s01` | 20 |
| `pedidos_s02` | 20 |
| Total de documentos | 64 |
| Pedidos pagados y no cancelados | 36 |
| Ventas consolidadas | S/ 3,454.00 |

El índice compuesto `idx_modalidad_estado_fecha` se crea de forma idempotente en ambos fragmentos. La comparación documentada pasa de `COLLSCAN` a un plan con `IXSCAN` para el filtro evaluado.

## Usuarios de la aplicación

- `admin_sumaq`: administración y lectura/escritura sobre `sumaq_nosql`.
- `consulta_sumaq`: acceso de solo lectura sobre `sumaq_nosql`.

Las contraseñas no se documentan ni se versionan. Se configuran exclusivamente en el `.env` local a partir de `.env.example`.

## Estructura de carpetas

```text
sumaq-nosql/
├── README.md
├── compose.yaml
├── .env.example
├── .gitignore
├── AGENTS.md
├── PROJECT_SPEC.md
├── IMPLEMENTATION_PLAN.md
├── diagramas/                 Fuentes Mermaid e imágenes PNG
├── docker/                    Inicialización interna de MongoDB
├── docs/                      Matriz, resultados y guías
├── scripts/                   Fuentes canónicas de base de datos
├── powershell/                Operación, pruebas y auditoría
├── evidencias/
│   ├── consultas/
│   ├── datos/
│   ├── funciones/
│   ├── indices/
│   ├── replicacion/
│   └── usuarios/
└── entregables/
    ├── informe/
    │   └── Informe_Proyecto_Sumaq_NoSQL.docx
    ├── presentacion/
    │   └── Presentacion_Sumaq_NoSQL.pptx
    └── script_bd/
        ├── SumaqNoSQL_ScriptCompleto.js
        └── ejecutar-script-completo.ps1
```

## Requisitos de instalación

1. Windows con PowerShell 5.1 o superior.
2. Docker Desktop iniciado y con Docker Compose disponible.
3. Git.
4. Puertos locales `27017` y `27018` libres.

Compruebe las herramientas:

```powershell
docker --version
docker compose version
git --version
```

## Ejecución del proyecto

Desde la raíz del repositorio, cree la configuración local y sustituya todos los valores marcados como ejemplo:

```powershell
Copy-Item .env.example .env
notepad .env
```

El archivo `.env` está ignorado por Git y no debe compartirse. Para realizar la primera inicialización completa:

```powershell
.\powershell\initialize-project.ps1
```

Después de inicializar la infraestructura, reconstruya y ejecute el script académico completo:

```powershell
.\entregables\script_bd\ejecutar-script-completo.ps1
```

Ejecute la auditoría integral:

```powershell
.\powershell\final-audit.ps1
```

La auditoría ejecuta dos veces el script final, valida su idempotencia, comprueba la topología, reinicia normalmente los nodos para probar persistencia y devuelve un código distinto de cero si alguna comprobación falla.

## Comandos principales de PowerShell

```powershell
# Iniciar o detener conservando datos
.\powershell\start-project.ps1
.\powershell\stop-project.ps1

# Crear esquema, cargar datos y verificarlos
.\powershell\create-schema.ps1
.\powershell\load-sample-data.ps1
.\powershell\verify-data.ps1

# Consultas, funciones e índice
.\powershell\run-queries.ps1
.\powershell\run-reports.ps1
.\powershell\test-index.ps1 -Modo comparar
.\powershell\verify-hito3.ps1

# Topología, usuarios y resumen
.\powershell\verify-replica.ps1
.\powershell\test-readonly-denial.ps1
.\powershell\show-data-summary.ps1 -Modo conteos

# Estado de Docker
docker compose ps
```

Para un reinicio destructivo que elimina contenedores, volúmenes, datos y keyfile:

```powershell
.\powershell\reset-project.ps1 -Confirmar
```

Después debe ejecutarse nuevamente `initialize-project.ps1`.

## Entregables y evidencias

- Informe: [`entregables/informe/Informe_Proyecto_Sumaq_NoSQL.docx`](entregables/informe/Informe_Proyecto_Sumaq_NoSQL.docx).
- Presentación: [`entregables/presentacion/Presentacion_Sumaq_NoSQL.pptx`](entregables/presentacion/Presentacion_Sumaq_NoSQL.pptx).
- Script completo: [`entregables/script_bd/SumaqNoSQL_ScriptCompleto.js`](entregables/script_bd/SumaqNoSQL_ScriptCompleto.js).
- Ejecutor del script: [`entregables/script_bd/ejecutar-script-completo.ps1`](entregables/script_bd/ejecutar-script-completo.ps1).
- Diagramas: [`diagramas/`](diagramas/).
- Evidencias: [`evidencias/`](evidencias/).
- Matriz de cumplimiento: [`docs/MATRIZ_CUMPLIMIENTO.md`](docs/MATRIZ_CUMPLIMIENTO.md).
- Resultados técnicos: [`docs/RESULTADOS_TECNICOS.md`](docs/RESULTADOS_TECNICOS.md).

## Diagnóstico básico

```powershell
docker compose config
docker compose ps
docker compose logs mongo-primary
docker compose logs mongo-secondary
```

Revise los logs antes de compartirlos para evitar divulgar información sensible. El alcance completo está descrito en [PROJECT_SPEC.md](PROJECT_SPEC.md) y la trazabilidad de implementación en [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).
