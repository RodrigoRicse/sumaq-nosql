const nombreBaseDatosIndices = process.env.MONGO_DATABASE || process.env.MONGO_RUN_DATABASE || "sumaq_nosql";
const baseIndices = db.getSiblingDB(nombreBaseDatosIndices);
const modoIndices = process.env.SUMAQ_INDEX_MODE || "crear";
const nombreIndice = "idx_modalidad_estado_fecha";
const especificacionIndice = { modalidad: 1, estado: 1, fecha_pedido: -1 };
const fragmentosIndices = ["pedidos_s01", "pedidos_s02"];

function clavesIguales(actual, esperada) {
  const clavesActuales = Object.entries(actual);
  const clavesEsperadas = Object.entries(esperada);
  return clavesActuales.length === clavesEsperadas.length
    && clavesActuales.every(([campo, orden], indice) => campo === clavesEsperadas[indice][0] && orden === clavesEsperadas[indice][1]);
}

function obtenerIndice(coleccion) {
  return coleccion.getIndexes().find((indice) => indice.name === nombreIndice);
}

function asegurarIndice(nombreColeccion) {
  const coleccion = baseIndices.getCollection(nombreColeccion);
  const existente = obtenerIndice(coleccion);
  if (existente) {
    if (!clavesIguales(existente.key, especificacionIndice)) {
      throw new Error(`${nombreColeccion}: ${nombreIndice} existe con claves diferentes.`);
    }
    print(`${nombreColeccion}: ${nombreIndice} ya existia con la definicion correcta.`);
  } else {
    coleccion.createIndex(especificacionIndice, { name: nombreIndice });
    print(`${nombreColeccion}: ${nombreIndice} creado.`);
  }
  const verificado = obtenerIndice(coleccion);
  if (!verificado || !clavesIguales(verificado.key, especificacionIndice)) {
    throw new Error(`${nombreColeccion}: no se pudo verificar ${nombreIndice}.`);
  }
  printjson({ coleccion: nombreColeccion, nombre: verificado.name, claves: verificado.key });
}

function eliminarIndiceControlado(nombreColeccion) {
  const coleccion = baseIndices.getCollection(nombreColeccion);
  if (obtenerIndice(coleccion)) {
    coleccion.dropIndex(nombreIndice);
    print(`${nombreColeccion}: ${nombreIndice} eliminado para la medicion previa.`);
  } else {
    print(`${nombreColeccion}: ${nombreIndice} no existia antes de la medicion previa.`);
  }
}

function recolectarEtapas(valor, etapas = []) {
  if (valor === null || typeof valor !== "object") return etapas;
  if (typeof valor.stage === "string") etapas.push(valor.stage);
  if (Array.isArray(valor)) valor.forEach((elemento) => recolectarEtapas(elemento, etapas));
  else Object.values(valor).forEach((elemento) => recolectarEtapas(elemento, etapas));
  return [...new Set(etapas)];
}

function obtenerExplain(conHint) {
  let cursor = baseIndices.pedidos_s01.find(
    { modalidad: "delivery", estado: { $in: ["preparando", "listo"] } },
    { _id: 0, codigo_pedido: 1, fecha_pedido: 1, estado: 1, total: 1 }
  ).sort({ fecha_pedido: -1 });
  if (conHint) cursor = cursor.hint(nombreIndice);
  return cursor.explain("executionStats");
}

function resumirExplain(etiqueta, explain, planNatural) {
  const winningPlan = explain.queryPlanner.winningPlan;
  const etapas = recolectarEtapas(winningPlan);
  const resumen = {
    etiqueta,
    plan_elegido_naturalmente: planNatural,
    stage_principal: winningPlan.stage || (winningPlan.queryPlan && winningPlan.queryPlan.stage) || "no_identificado",
    etapas,
    totalDocsExamined: explain.executionStats.totalDocsExamined,
    totalKeysExamined: explain.executionStats.totalKeysExamined,
    nReturned: explain.executionStats.nReturned,
    executionTimeMillis: explain.executionStats.executionTimeMillis,
    winningPlan
  };
  print(`\n=== ${etiqueta} ===`);
  printjson(resumen);
  return resumen;
}

if (modoIndices === "comparar") {
  fragmentosIndices.forEach(eliminarIndiceControlado);
  const previo = resumirExplain("E07 - Explain antes del indice", obtenerExplain(false), true);

  print("\n=== E08 - Creacion y listado del indice ===");
  fragmentosIndices.forEach(asegurarIndice);

  const posterior = resumirExplain("E09 - Explain natural despues del indice", obtenerExplain(false), true);
  const naturalUsaIndice = posterior.etapas.includes("IXSCAN");
  if (!naturalUsaIndice) {
    print("El optimizador mantuvo un plan sin IXSCAN, resultado esperable con solo 20 documentos.");
    resumirExplain("E10 - Explain forzado con hint (demostrativo)", obtenerExplain(true), false);
  } else {
    print("El plan natural posterior utilizo IXSCAN; no fue necesario ejecutar hint().");
  }
  printjson({ comparacion: { antes: previo.etapas, despues_natural: posterior.etapas, hint_necesario: !naturalUsaIndice } });
} else if (modoIndices === "crear") {
  fragmentosIndices.forEach(asegurarIndice);
} else if (modoIndices === "verificar") {
  for (const nombreColeccion of fragmentosIndices) {
    const indice = obtenerIndice(baseIndices.getCollection(nombreColeccion));
    if (!indice || !clavesIguales(indice.key, especificacionIndice)) {
      throw new Error(`${nombreColeccion}: ${nombreIndice} no existe o es incorrecto.`);
    }
    printjson({ coleccion: nombreColeccion, nombre: indice.name, claves: indice.key });
  }
} else {
  throw new Error("SUMAQ_INDEX_MODE debe ser comparar, crear o verificar.");
}
