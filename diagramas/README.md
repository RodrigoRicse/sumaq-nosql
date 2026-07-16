# Diagramas Mermaid

Los archivos `.mmd` son las fuentes editables de los tres diagramas y los archivos `.png` son las versiones renderizadas incluidas en la entrega final. No se generaron SVG porque Mermaid CLI no estaba instalado durante el cierre técnico.

Para renderizarlos posteriormente sin instalar una herramienta global, puede usarse una versión fijada de Mermaid CLI:

```powershell
npx --yes @mermaid-js/mermaid-cli@11.4.2 -i .\diagramas\modelo_logico.mmd -o .\diagramas\modelo_logico.svg
npx --yes @mermaid-js/mermaid-cli@11.4.2 -i .\diagramas\fragmentacion_horizontal.mmd -o .\diagramas\fragmentacion_horizontal.svg
npx --yes @mermaid-js/mermaid-cli@11.4.2 -i .\diagramas\replicacion_dos_nodos.mmd -o .\diagramas\replicacion_dos_nodos.svg
```

Otra opción es abrir cada fuente en Mermaid Live Editor y exportar manualmente SVG o PNG. Las versiones PNG incluidas fueron revisadas antes de incorporarse al informe y a la presentación.
