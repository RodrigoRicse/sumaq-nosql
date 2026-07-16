# Instrucciones permanentes para Codex

- Mantener el proyecto sencillo, reproducible y apropiado para un trabajo académico individual.
- No agregar frontend, backend, API ni componentes ajenos a MongoDB, Docker, scripts, pruebas y documentación.
- No implementar sharding nativo: la fragmentación de `pedidos` es lógica y manual por sede.
- No agregar un tercer nodo al replica set sin autorización expresa.
- Usar siempre versiones explícitas; nunca usar la etiqueta `latest`.
- No guardar contraseñas, archivos `.env`, keyfiles reales ni datos de volúmenes en Git.
- No afirmar que una prueba funcionó sin haberla ejecutado y registrado.
- Ejecutar validaciones después de cada cambio importante.
- Mantener `README.md` e `IMPLEMENTATION_PLAN.md` actualizados con el estado real.
- Utilizar nombres descriptivos en español para scripts, datos y documentación.
- Mantener todos los scripts reproducibles e idempotentes cuando sea razonable.
- Priorizar compatibilidad con Windows, PowerShell y Docker Desktop.
- Explicar y documentar cualquier desviación respecto del diseño original.
