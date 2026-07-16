# Guía de capturas para el informe

Ejecute los comandos desde la raíz del proyecto. No incluya `.env` ni contraseñas en ninguna captura.

| Archivo sugerido | Comando exacto | Usuario | Resultado esperado y parte visible | Sección del informe |
|---|---|---|---|---|
| `R01_docker_compose_ps.png` | `docker compose ps` | Sistema local | Ambos nodos `healthy`, imagen, servicios y puertos 27017/27018 | Replicación |
| `R02_rs_status.png` | `.\powershell\verify-replica.ps1` | Administrador | Líneas `mongo-primary => PRIMARY` y `mongo-secondary => SECONDARY` | Replicación |
| `R03_rs_conf.png` | `.\powershell\verify-replica.ps1` | Administrador | `miembros=2`, hosts y `arbiterOnly=false` | Replicación |
| `R04_insercion_primary.png` | `.\powershell\verify-replica.ps1` | `admin_sumaq` | Mensaje de documento escrito en PRIMARY | Replicación |
| `R05_lectura_secondary.png` | `.\powershell\verify-replica.ps1` | `admin_sumaq` | Documento leído desde SECONDARY con `secondaryPreferred` | Replicación |
| `R06_persistencia.png` | `docker compose restart mongo-primary mongo-secondary` y luego `.\powershell\show-data-summary.ps1 -Modo conteos` | Sistema local | Reinicio correcto y conteos `2/12/10/20/20` | Replicación |
| `C01_consulta_delivery.png` | `.\powershell\run-queries.ps1 -Consulta 1` | `admin_sumaq` | Título, cantidad 2 y ambos pedidos | Consultas |
| `C02_consulta_monto.png` | `.\powershell\run-queries.ps1 -Consulta 2` | `admin_sumaq` | Título, cantidad 13 y totales pagados | Consultas |
| `C03_consulta_productos.png` | `.\powershell\run-queries.ps1 -Consulta 3` | `admin_sumaq` | Título, cantidad 5 y precios ascendentes | Consultas |
| `F01_ventas_sede.png` | `.\powershell\run-reports.ps1 -Reporte sede` | `admin_sumaq` | Dos sedes, cantidades y ventas totales | Aggregation Pipelines |
| `F02_productos_vendidos.png` | `.\powershell\run-reports.ps1 -Reporte productos` | `admin_sumaq` | Cinco productos, unidades e ingresos | Aggregation Pipelines |
| `F03_ventas_modalidad.png` | `.\powershell\run-reports.ps1 -Reporte modalidad` | `admin_sumaq` | local, delivery y recojo con cantidades y ventas | Aggregation Pipelines |
| `I01_explain_antes.png` | `.\powershell\test-index.ps1 -Modo comparar` | `admin_sumaq` | Bloque E07 con `COLLSCAN`, 20 documentos y 0 claves | Índices |
| `I02_indice_creado.png` | `.\powershell\test-index.ps1 -Modo comparar` | `admin_sumaq` | Bloque E08 con nombre y tres campos en ambos fragmentos | Índices |
| `I03_explain_despues.png` | `.\powershell\test-index.ps1 -Modo comparar` | `admin_sumaq` | Bloque E09 con `IXSCAN`, 2 documentos y 2 claves | Índices |
| `U01_admin_lectura_escritura.png` | `.\powershell\verify-replica.ps1` | `admin_sumaq` | Escritura confirmada y lectura posterior | Usuarios |
| `U02_consulta_lectura.png` | `.\powershell\run-queries.ps1 -Consulta 1 -SoloLectura` | `consulta_sumaq` | Dos resultados sin error de autorización | Usuarios |
| `U03_consulta_escritura_denegada.png` | `.\powershell\test-readonly-denial.ps1` | `consulta_sumaq` | `escritura rechazada correctamente con Unauthorized` | Usuarios |
| `D01_colecciones_conteos.png` | `.\powershell\show-data-summary.ps1 -Modo conteos` | `admin_sumaq` | Los cinco conteos completos | Datos y validaciones |
| `D02_fragmentacion.png` | `.\powershell\show-data-summary.ps1 -Modo fragmentos` | `admin_sumaq` | 20 correctos y 0 incorrectos por fragmento | Datos y validaciones |
| `D03_documento_invalido.png` | `.\powershell\verify-data.ps1` | `admin_sumaq` | Mensaje de documento inválido rechazado | Datos y validaciones |
| `D04_tipos_bson.png` | `.\powershell\verify-data.ps1` | `admin_sumaq` | Línea de coherencia con Decimal128 e Int32 correctos | Datos y validaciones |

Para cada imagen mantenga visibles el comando, el encabezado del resultado y las líneas que prueban el criterio. Recorte información ajena al proyecto, pero no oculte errores ni altere la salida.
