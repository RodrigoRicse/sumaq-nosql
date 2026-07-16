const nombreBaseDatosConsultas = process.env.MONGO_DATABASE || process.env.MONGO_RUN_DATABASE || "sumaq_nosql";
const baseConsultas = db.getSiblingDB(nombreBaseDatosConsultas);
const modoConsultas = process.env.SUMAQ_QUERY_MODE || "todas";

function pedidosDeliveryPendientesCentro() {
  return baseConsultas.pedidos_s01.find(
    {
      modalidad: "delivery",
      estado: { $in: ["preparando", "listo"] }
    },
    {
      _id: 0,
      codigo_pedido: 1,
      fecha_pedido: 1,
      "cliente.nombre_completo": 1,
      "cliente.telefono": 1,
      direccion_entrega: 1,
      estado: 1,
      total: 1
    }
  ).sort({ fecha_pedido: -1 }).toArray();
}

function pedidosPagadosMayores50Norte() {
  return baseConsultas.pedidos_s02.find(
    {
      total: { $gte: NumberDecimal("50.00") },
      "pago.estado": "pagado"
    },
    {
      _id: 0,
      codigo_pedido: 1,
      fecha_pedido: 1,
      sede_nombre: 1,
      modalidad: 1,
      "pago.metodo": 1,
      "pago.estado": 1,
      total: 1
    }
  ).sort({ total: -1 }).toArray();
}

function platosDisponiblesHasta30() {
  return baseConsultas.productos.find(
    {
      categoria: "plato",
      disponible: true,
      precio: { $lte: NumberDecimal("30.00") }
    },
    {
      _id: 1,
      nombre: 1,
      descripcion: 1,
      categoria: 1,
      precio: 1
    }
  ).sort({ precio: 1 }).toArray();
}

function imprimirConsulta(titulo, resultados, minimoEsperado) {
  print(`\n=== ${titulo} ===`);
  print(`Cantidad de resultados: ${resultados.length}`);
  if (resultados.length < minimoEsperado) {
    throw new Error(`${titulo}: se esperaban al menos ${minimoEsperado} resultados.`);
  }
  resultados.forEach((resultado) => printjson(resultado));
}

if (modoConsultas !== "biblioteca") {
  if (["todas", "1"].includes(modoConsultas)) {
    imprimirConsulta("Consulta 1 - Delivery preparando o listo en Sumaq Centro", pedidosDeliveryPendientesCentro(), 1);
  }
  if (["todas", "2"].includes(modoConsultas)) {
    imprimirConsulta("Consulta 2 - Pedidos pagados >= S/ 50 en Sumaq Norte", pedidosPagadosMayores50Norte(), 2);
  }
  if (["todas", "3"].includes(modoConsultas)) {
    imprimirConsulta("Consulta 3 - Platos disponibles hasta S/ 30", platosDisponiblesHasta30(), 1);
  }
  if (!["todas", "1", "2", "3"].includes(modoConsultas)) {
    throw new Error("SUMAQ_QUERY_MODE debe ser todas, 1, 2, 3 o biblioteca.");
  }
}
