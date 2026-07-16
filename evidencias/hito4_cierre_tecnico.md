# Evidencia del Hito 4: cierre técnico

Fecha: 2026-07-15.

## Archivos creados

- Paquete `entregables/script_bd/` con generador, script completo, orquestador y README.
- Diagramas `modelo_logico.mmd`, `fragmentacion_horizontal.mmd` y `replicacion_dos_nodos.mmd`.
- `docs/MATRIZ_CUMPLIMIENTO.md`.
- `docs/RESULTADOS_TECNICOS.md`.
- `docs/GUIA_PUBLICACION_GITHUB.md`.
- `evidencias/GUIA_CAPTURAS.md`.
- `powershell/final-audit.ps1` y prueba de escritura de solo lectura.

## Ejecuciones del script final

El script completo se ejecutó exitosamente dos veces de forma manual y otras dos dentro de la auditoría final. En las ejecuciones idempotentes se observó:

```text
insertados=0
actualizados=0
extras_preservados=0
sedes=2
productos=12
clientes=10
pedidos_s01=20
pedidos_s02=20
```

Los usuarios ya existían con los roles requeridos y los índices ya existían con la definición correcta.

## Auditoría final

La ejecución definitiva de `.\powershell\final-audit.ps1` produjo:

```text
PASS Docker, contenedores y topologia rsSumaq
PASS Primera ejecucion idempotente del script final
PASS Segunda ejecucion idempotente del script final
PASS Persistencia tras reinicio normal
PASS Conteos, validadores, fragmentacion, codigos, BSON y replicacion
PASS Consultas, pipelines, indices y lectura con consulta_sumaq
PASS Escritura rechazada para consulta_sumaq
PASS Archivos entregables legibles
PASS Seguridad y estado de Git
AUDITORIA FINAL: PASS
```

## Resultados conservados

- Consultas: 2, 13 y 5 resultados.
- Ventas por sede: S01, 18 pedidos y S/ 1,765.00; S02, 18 pedidos y S/ 1,689.00.
- Ventas por modalidad: local 14/S/ 1,420.00; delivery 12/S/ 1,196.00; recojo 10/S/ 838.00.
- Índice correcto y único en ambos fragmentos.
- `admin_sumaq` conservó lectura, escritura y administración de base.
- `consulta_sumaq` conservó lectura y recibió `Unauthorized` al intentar escribir.
- PRIMARY y SECONDARY se estabilizaron después del reinicio y mantuvieron los mismos datos.

## Problemas encontrados y soluciones

1. El primer script generado usó un bloque que rompió el alcance léxico del cargador; se reemplazó por una función autoejecutable.
2. El progreso de copia de Docker en stderr interfería con la captura PowerShell; se usó `docker cp --quiet`.
3. La primera auditoría intentó validar inmediatamente después del healthcheck y encontró una elección aún en curso. Se añadió espera activa del estado PRIMARY/SECONDARY; la segunda auditoría pasó las nueve pruebas.

## Diagramas

Se crearon tres fuentes Mermaid. `mmdc` no estaba instalado y `npx --no-install mmdc` devolvió código 1, por lo que no se generaron SVG. El comando recomendado está en `diagramas/README.md`.

## Limitaciones y cierre documental

- Los resultados de rendimiento con 20 documentos por fragmento son demostrativos.
- Las capturas R01–D04 fueron incorporadas siguiendo `evidencias/GUIA_CAPTURAS.md` y revisadas antes de la publicación.
- El informe y el PPTX se incorporaron bajo `entregables/`; los diagramas renderizados se incorporaron bajo `diagramas/`.
- La publicación final fue autorizada para `https://github.com/RodrigoRicse/sumaq-nosql`.
- El replica set de dos nodos continúa siendo una configuración académica sin alta disponibilidad automática completa.
