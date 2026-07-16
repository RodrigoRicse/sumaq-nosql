# Diagramas Mermaid

Los archivos `.mmd` son las fuentes definitivas de los tres diagramas. Durante el Hito 4 no se encontró `mmdc` instalado ni una copia local utilizable mediante `npx --no-install`; por ello no se generaron ni se afirmaron archivos SVG.

Para renderizarlos posteriormente sin instalar una herramienta global, puede usarse una versión fijada de Mermaid CLI:

```powershell
npx --yes @mermaid-js/mermaid-cli@11.4.2 -i .\diagramas\modelo_logico.mmd -o .\diagramas\modelo_logico.svg
npx --yes @mermaid-js/mermaid-cli@11.4.2 -i .\diagramas\fragmentacion_horizontal.mmd -o .\diagramas\fragmentacion_horizontal.svg
npx --yes @mermaid-js/mermaid-cli@11.4.2 -i .\diagramas\replicacion_dos_nodos.mmd -o .\diagramas\replicacion_dos_nodos.svg
```

Otra opción es abrir cada fuente en Mermaid Live Editor y exportar manualmente SVG o PNG. Revise visualmente etiquetas, saltos de línea y legibilidad antes de incorporar las imágenes al informe.
