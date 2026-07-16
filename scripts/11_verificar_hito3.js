const nombreBaseDatosHito3 = process.env.MONGO_DATABASE || process.env.MONGO_RUN_DATABASE || "sumaq_nosql";
const baseHito3 = db.getSiblingDB(nombreBaseDatosHito3);

function asegurarHito3(condicion, mensaje) {
  if (!condicion) throw new Error(`VERIFICACION HITO 3 FALLIDA: ${mensaje}`);
}

function centimosHito3(valorDecimal) {
  asegurarHito3(valorDecimal && valorDecimal._bsontype === "Decimal128", "Se esperaba Decimal128.");
  const partes = valorDecimal.toString().split(".");
  return Number(partes[0]) * 100 + Number((partes[1] || "").padEnd(2, "0").substring(0, 2));
}

load("/opt/sumaq/scripts/05_consultas.js");
load("/opt/sumaq/scripts/06_funciones_reportes.js");

const conteosHito3 = {
  sedes: baseHito3.sedes.countDocuments({}),
  productos: baseHito3.productos.countDocuments({}),
  clientes: baseHito3.clientes.countDocuments({}),
  pedidos_s01: baseHito3.pedidos_s01.countDocuments({}),
  pedidos_s02: baseHito3.pedidos_s02.countDocuments({})
};
asegurarHito3(JSON.stringify(conteosHito3) === JSON.stringify({ sedes: 2, productos: 12, clientes: 10, pedidos_s01: 20, pedidos_s02: 20 }), "Los conteos del Hito 2 cambiaron.");

const consulta1Hito3 = pedidosDeliveryPendientesCentro();
asegurarHito3(consulta1Hito3.length >= 1, "Consulta 1 no devolvio resultados.");
asegurarHito3(consulta1Hito3.every((pedido) => pedido.estado === "preparando" || pedido.estado === "listo"), "Consulta 1 devolvio un estado incorrecto.");
asegurarHito3(
  consulta1Hito3.every((pedido) => baseHito3.pedidos_s01.countDocuments({ codigo_pedido: pedido.codigo_pedido, modalidad: "delivery" }) === 1),
  "Consulta 1 devolvio un pedido que no es delivery."
);

const consulta2Hito3 = pedidosPagadosMayores50Norte();
asegurarHito3(consulta2Hito3.length >= 2, "Consulta 2 no devolvio varios resultados.");
asegurarHito3(consulta2Hito3.every((pedido) => pedido.pago.estado === "pagado" && centimosHito3(pedido.total) >= 5000), "Consulta 2 devolvio datos fuera del filtro.");

const consulta3Hito3 = platosDisponiblesHasta30();
asegurarHito3(consulta3Hito3.length >= 1, "Consulta 3 no devolvio resultados.");
asegurarHito3(consulta3Hito3.every((producto) => producto.categoria === "plato" && centimosHito3(producto.precio) <= 3000), "Consulta 3 devolvio productos fuera del filtro.");
asegurarHito3(
  consulta3Hito3.every((producto) => baseHito3.productos.countDocuments({ _id: producto._id, disponible: true }) === 1),
  "Consulta 3 devolvio un producto no disponible."
);

const filtroPagadosHito3 = { estado: { $ne: "cancelado" }, "pago.estado": "pagado" };
const universoPagadoHito3 = baseHito3.pedidos_s01.countDocuments(filtroPagadosHito3)
  + baseHito3.pedidos_s02.countDocuments(filtroPagadosHito3);

const ventasSedeHito3 = obtenerVentasPorSede();
asegurarHito3(ventasSedeHito3.length === 2, "Ventas por sede no devolvio dos sedes.");
asegurarHito3(ventasSedeHito3.reduce((suma, fila) => suma + fila.cantidad_pedidos, 0) === universoPagadoHito3, "Cantidad por sede no coincide con el universo filtrado.");

const productosTopHito3 = obtenerProductosMasVendidos(5);
asegurarHito3(productosTopHito3.length >= 1 && productosTopHito3.length <= 5, "Productos mas vendidos excede el limite.");
const detalleProductosHito3 = new Map();
for (const nombreFragmento of ["pedidos_s01", "pedidos_s02"]) {
  for (const pedido of baseHito3.getCollection(nombreFragmento).find(filtroPagadosHito3).toArray()) {
    for (const item of pedido.items) {
      if (!detalleProductosHito3.has(item.producto_id)) {
        detalleProductosHito3.set(item.producto_id, { unidades: 0, ingreso: 0, pedidos: new Set() });
      }
      const detalle = detalleProductosHito3.get(item.producto_id);
      detalle.unidades += Number(item.cantidad);
      detalle.ingreso += centimosHito3(item.subtotal);
      detalle.pedidos.add(pedido.codigo_pedido);
    }
  }
}
for (const producto of productosTopHito3) {
  const esperado = detalleProductosHito3.get(producto.producto_id);
  asegurarHito3(Boolean(esperado), `${producto.producto_id} no existe en el calculo independiente.`);
  asegurarHito3(producto.unidades_vendidas === esperado.unidades, `${producto.producto_id} tiene unidades incoherentes.`);
  asegurarHito3(centimosHito3(producto.ingreso_generado) === esperado.ingreso, `${producto.producto_id} tiene ingreso incoherente.`);
  asegurarHito3(producto.pedidos_incluidos === esperado.pedidos.size, `${producto.producto_id} tiene cantidad de pedidos incoherente.`);
}

const ventasModalidadHito3 = obtenerVentasPorModalidad();
asegurarHito3(ventasModalidadHito3.length === 3, "Ventas por modalidad no devolvio tres modalidades.");
asegurarHito3(new Set(ventasModalidadHito3.map((fila) => fila.modalidad)).size === 3, "Ventas por modalidad contiene modalidades duplicadas.");
asegurarHito3(["local", "recojo", "delivery"].every((modalidad) => ventasModalidadHito3.some((fila) => fila.modalidad === modalidad)), "Falta una modalidad.");
asegurarHito3(ventasModalidadHito3.reduce((suma, fila) => suma + fila.cantidad_pedidos, 0) === universoPagadoHito3, "Cantidad por modalidad no coincide con el universo filtrado.");

const especificacionEsperadaHito3 = JSON.stringify({ modalidad: 1, estado: 1, fecha_pedido: -1 });
for (const nombreFragmento of ["pedidos_s01", "pedidos_s02"]) {
  const indices = baseHito3.getCollection(nombreFragmento).getIndexes();
  const indice = indices.find((item) => item.name === "idx_modalidad_estado_fecha");
  asegurarHito3(Boolean(indice), `${nombreFragmento} no tiene idx_modalidad_estado_fecha.`);
  asegurarHito3(JSON.stringify(indice.key) === especificacionEsperadaHito3, `${nombreFragmento} tiene claves de indice incorrectas.`);
  asegurarHito3(indices.filter((item) => JSON.stringify(item.key) === especificacionEsperadaHito3).length === 1, `${nombreFragmento} tiene indices compuestos duplicados.`);
}

print("\n=== Verificacion integral del Hito 3 ===");
printjson({
  conteos: conteosHito3,
  consultas: { consulta1: consulta1Hito3.length, consulta2: consulta2Hito3.length, consulta3: consulta3Hito3.length },
  universo_pagado_no_cancelado: universoPagadoHito3,
  reportes: {
    ventas_por_sede: ventasSedeHito3,
    productos_mas_vendidos: productosTopHito3,
    ventas_por_modalidad: ventasModalidadHito3
  },
  indices_verificados: 2
});
print("Todas las verificaciones del Hito 3 fueron superadas sin modificar documentos.");
