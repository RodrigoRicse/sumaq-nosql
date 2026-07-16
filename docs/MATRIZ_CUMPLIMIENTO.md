# Matriz de cumplimiento de Sumaq NoSQL

| Sección de la plantilla | Requisito | Implementación realizada | Archivo o script | Evidencia disponible | Captura requerida | Estado |
|---|---|---|---|---|---|---|
| Descripción del proyecto | Explicar problema, alcance y sedes | Especificación de base documental distribuida para Sumaq Centro y Norte | `PROJECT_SPEC.md` | Hitos 1–4 | Portada o estructura | Completado |
| Diseño lógico | Colecciones, campos y relaciones | Cinco colecciones con documentos embebidos y referencias lógicas | `scripts/03_crear_colecciones.js`, `diagramas/modelo_logico.mmd` | Validadores y diagrama fuente | D01 y diagrama | Completado |
| Fragmentación horizontal | Separar pedidos por sede | `pedidos_s01` para S01 y `pedidos_s02` para S02, sin sharding nativo | `scripts/03_crear_colecciones.js`, `diagramas/fragmentacion_horizontal.mmd` | `evidencias/replicacion/hito2.md` | D02 | Completado |
| Replicación asíncrona | PRIMARY y SECONDARY | Replica set `rsSumaq` con dos miembros y volúmenes independientes | `compose.yaml`, `powershell/verify-replica.ps1` | `evidencias/replicacion/hito1.md` | R01–R06 | Completado |
| Tres consultas | Filtros, proyecciones y orden | Consultas delivery, monto pagado y productos disponibles | `scripts/05_consultas.js` | `evidencias/consultas/hito3_consultas.md` | C01–C03 | Completado |
| Tres funciones / pipelines | Reportes reutilizables | Ventas por sede, productos vendidos y ventas por modalidad con `$unionWith` | `scripts/06_funciones_reportes.js` | `evidencias/funciones/hito3_funciones.md` | F01–F03 | Completado |
| Índice | Índice compuesto y `explain` | `idx_modalidad_estado_fecha` en ambos fragmentos; comparación COLLSCAN/IXSCAN | `scripts/07_indices.js` | `evidencias/indices/hito3_indices.md` | I01–I03 | Completado |
| Usuarios y privilegios | Administrador y solo lectura | `admin_sumaq` con escritura/administración; `consulta_sumaq` con lectura | `scripts/02_crear_usuarios.js`, `scripts/12_prueba_escritura_rechazada.js` | Hitos 1, 3 y auditoría final | U01–U03 | Completado |
| Anexos | Evidencias y material reproducible | Guías, resultados técnicos, scripts, fuentes Mermaid y PNG | `evidencias/`, `docs/`, `diagramas/` | Evidencias textuales y capturas R01–D04 | Todas las indicadas | Completado |
| Script completo | Entregable único de base de datos | Script generado desde fuentes canónicas y orquestador PowerShell | `entregables/script_bd/` | `evidencias/hito4_cierre_tecnico.md` | Salida de ejecución | Completado |
| Repositorio | Estructura local auditable y publicación final | `.gitignore`, auditoría de secretos, historial por hitos y rama principal `main` | `.gitignore`, `powershell/final-audit.ps1` | Historial Git y repositorio remoto | `git status` | Completado |
| PPTX | Presentación académica | Presentación final con arquitectura, pruebas y resultados | `entregables/presentacion/Presentacion_Sumaq_NoSQL.pptx` | Archivo PPTX validado | Presentación | Completado |
| Informe | Documento académico final | Informe final con diseño, implementación, pruebas, resultados y conclusiones | `entregables/informe/Informe_Proyecto_Sumaq_NoSQL.docx` | Archivo DOCX validado | Informe | Completado |

La matriz refleja el cierre técnico y documental verificado para la entrega final.
