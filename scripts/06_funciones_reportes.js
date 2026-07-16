const nombreBaseDatosReportes = process.env.MONGO_DATABASE || process.env.MONGO_RUN_DATABASE || "sumaq_nosql";
const baseReportes = db.getSiblingDB(nombreBaseDatosReportes);
const modoReportes = process.env.SUMAQ_REPORT_MODE || "todos";

function etapasPedidosPagados() {
  const filtro = { estado: { $ne: "cancelado" }, "pago.estado": "pagado" };
  return [
    { $match: filtro },
    { $unionWith: { coll: "pedidos_s02", pipeline: [{ $match: filtro }] } }
  ];
}

function obtenerVentasPorSede() {
  return baseReportes.pedidos_s01.aggregate([
    ...etapasPedidosPagados(),
    {
      $group: {
        _id: { sede_id: "$sede_id", sede_nombre: "$sede_nombre" },
        cantidad_pedidos: { $sum: 1 },
        total_ventas: { $sum: "$total" },
        ticket_promedio: { $avg: "$total" }
      }
    },
    {
      $project: {
        _id: 0,
        sede_id: "$_id.sede_id",
        sede_nombre: "$_id.sede_nombre",
        cantidad_pedidos: 1,
        total_ventas: 1,
        ticket_promedio: 1
      }
    },
    { $sort: { total_ventas: -1 } }
  ]).toArray();
}

function obtenerProductosMasVendidos(limite = 5) {
  if (!Number.isInteger(limite) || limite < 1 || limite > 50) {
    throw new Error("limite debe ser un entero entre 1 y 50.");
  }

  return baseReportes.pedidos_s01.aggregate([
    ...etapasPedidosPagados(),
    { $unwind: "$items" },
    {
      $group: {
        _id: {
          producto_id: "$items.producto_id",
          nombre: "$items.nombre",
          categoria: "$items.categoria"
        },
        unidades_vendidas: { $sum: "$items.cantidad" },
        ingreso_generado: { $sum: "$items.subtotal" },
        pedidos: { $addToSet: "$codigo_pedido" }
      }
    },
    {
      $project: {
        _id: 0,
        producto_id: "$_id.producto_id",
        nombre: "$_id.nombre",
        categoria: "$_id.categoria",
        unidades_vendidas: 1,
        ingreso_generado: 1,
        pedidos_incluidos: { $size: "$pedidos" }
      }
    },
    { $sort: { unidades_vendidas: -1, ingreso_generado: -1, producto_id: 1 } },
    { $limit: limite }
  ]).toArray();
}

function obtenerVentasPorModalidad() {
  return baseReportes.pedidos_s01.aggregate([
    ...etapasPedidosPagados(),
    {
      $group: {
        _id: "$modalidad",
        cantidad_pedidos: { $sum: 1 },
        total_ventas: { $sum: "$total" },
        venta_promedio: { $avg: "$total" },
        venta_maxima: { $max: "$total" },
        venta_minima: { $min: "$total" }
      }
    },
    {
      $project: {
        _id: 0,
        modalidad: "$_id",
        cantidad_pedidos: 1,
        total_ventas: 1,
        venta_promedio: 1,
        venta_maxima: 1,
        venta_minima: 1
      }
    },
    { $sort: { total_ventas: -1 } }
  ]).toArray();
}

function imprimirReporte(titulo, resultados) {
  print(`\n=== ${titulo} ===`);
  print(`Cantidad de resultados: ${resultados.length}`);
  if (resultados.length === 0) throw new Error(`${titulo}: no devolvio resultados.`);
  resultados.forEach((resultado) => printjson(resultado));
}

if (modoReportes !== "biblioteca") {
  if (["todos", "sede"].includes(modoReportes)) {
    imprimirReporte("Funcion 1 - Ventas por sede", obtenerVentasPorSede());
  }
  if (["todos", "productos"].includes(modoReportes)) {
    imprimirReporte("Funcion 2 - Cinco productos mas vendidos", obtenerProductosMasVendidos(5));
  }
  if (["todos", "modalidad"].includes(modoReportes)) {
    imprimirReporte("Funcion 3 - Ventas por modalidad", obtenerVentasPorModalidad());
  }
  if (!["todos", "sede", "productos", "modalidad"].includes(modoReportes)) {
    throw new Error("SUMAQ_REPORT_MODE debe ser todos, sede, productos, modalidad o biblioteca.");
  }
}
