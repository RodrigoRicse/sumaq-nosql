const nombreBaseDatos = process.env.MONGO_DATABASE || "sumaq_nosql";
const baseProyecto = db.getSiblingDB(nombreBaseDatos);
const modo = process.env.SUMAQ_VERIFY_MODE || "primary";

function asegurar(condicion, mensaje) {
  if (!condicion) throw new Error(`VERIFICACION FALLIDA: ${mensaje}`);
}

function centimos(valorDecimal) {
  asegurar(valorDecimal && valorDecimal._bsontype === "Decimal128", "Se esperaba un Decimal128.");
  const texto = valorDecimal.toString();
  const negativo = texto.startsWith("-");
  const absoluto = negativo ? texto.substring(1) : texto;
  const partes = absoluto.split(".");
  const enteros = Number(partes[0]);
  const decimales = (partes[1] || "").padEnd(2, "0").substring(0, 2);
  const resultado = enteros * 100 + Number(decimales);
  return negativo ? -resultado : resultado;
}

function incrementar(contadores, clave) {
  contadores[clave] = (contadores[clave] || 0) + 1;
}

if (modo === "secondary") {
  db.getMongo().setReadPref("secondaryPreferred");
  let replicado = false;
  for (let intento = 0; intento < 60; intento += 1) {
    if (baseProyecto.pedidos_s01.countDocuments({}) === 20
      && baseProyecto.pedidos_s02.countDocuments({}) === 20) {
      replicado = true;
      break;
    }
    sleep(500);
  }
  asegurar(replicado, "Los 40 pedidos no aparecieron en el secundario.");
}

const coleccionesEsperadas = ["sedes", "productos", "clientes", "pedidos_s01", "pedidos_s02"];
const informacionColecciones = baseProyecto.getCollectionInfos();
const nombresColecciones = informacionColecciones.map((info) => info.name);

for (const nombre of coleccionesEsperadas) {
  asegurar(nombresColecciones.includes(nombre), `No existe la coleccion ${nombre}.`);
  const informacion = informacionColecciones.find((info) => info.name === nombre);
  asegurar(informacion.options.validationLevel === "strict", `${nombre} no usa validationLevel strict.`);
  asegurar(informacion.options.validationAction === "error", `${nombre} no usa validationAction error.`);
  asegurar(informacion.options.validator && informacion.options.validator.$jsonSchema, `${nombre} no tiene JSON Schema.`);
}
asegurar(!nombresColecciones.includes("pedidos"), "No debe existir una coleccion fisica llamada pedidos.");

const conteosEsperados = {
  sedes: 2,
  productos: 12,
  clientes: 10,
  pedidos_s01: 20,
  pedidos_s02: 20
};

for (const [nombre, esperado] of Object.entries(conteosEsperados)) {
  const obtenido = baseProyecto.getCollection(nombre).countDocuments({});
  asegurar(obtenido === esperado, `${nombre}: esperado=${esperado}, obtenido=${obtenido}.`);
}

asegurar(
  baseProyecto.pedidos_s01.countDocuments({ $or: [{ sede_id: { $ne: "S01" } }, { sede_nombre: { $ne: "Sumaq Centro" } }] }) === 0,
  "pedidos_s01 contiene documentos de otra sede."
);
asegurar(
  baseProyecto.pedidos_s02.countDocuments({ $or: [{ sede_id: { $ne: "S02" } }, { sede_nombre: { $ne: "Sumaq Norte" } }] }) === 0,
  "pedidos_s02 contiene documentos de otra sede."
);

const productos = baseProyecto.productos.find({}).toArray();
const clientes = baseProyecto.clientes.find({}).toArray();
const idsProductos = new Set(productos.map((producto) => producto._id));
const idsClientes = new Set(clientes.map((cliente) => cliente._id.toString()));
const categoriasProductos = {};
for (const producto of productos) {
  incrementar(categoriasProductos, producto.categoria);
  asegurar(centimos(producto.precio) > 0, `${producto._id} no conserva un precio Decimal128 positivo.`);
}
asegurar(
  categoriasProductos.plato === 6 && categoriasProductos.bebida === 3 && categoriasProductos.postre === 3,
  "La distribucion de categorias de productos no es 6/3/3."
);
const pedidos = [
  ...baseProyecto.pedidos_s01.find({}).toArray(),
  ...baseProyecto.pedidos_s02.find({}).toArray()
];
for (const nombreFragmento of ["pedidos_s01", "pedidos_s02"]) {
  const tiposCantidad = baseProyecto.getCollection(nombreFragmento).aggregate([
    { $unwind: "$items" },
    { $group: { _id: { $type: "$items.cantidad" } } }
  ]).toArray();
  asegurar(tiposCantidad.length === 1 && tiposCantidad[0]._id === "int", `${nombreFragmento} no conserva todas las cantidades como Int32.`);
}
const codigos = new Set();
const codigosEsperados = new Set();
for (const sedeId of ["S01", "S02"]) {
  for (let numero = 1; numero <= 20; numero += 1) {
    codigosEsperados.add(`${sedeId}-2026-${String(numero).padStart(4, "0")}`);
  }
}
const inicioJunio = ISODate("2026-06-01T00:00:00.000Z");
const finJunio = ISODate("2026-07-01T00:00:00.000Z");
const modalidades = {};
const estados = {};
const metodosPago = {};
let pedidosS02PagadosMayores50 = 0;
let deliveryS01EnPreparacionOListo = 0;

for (const pedido of pedidos) {
  asegurar(!codigos.has(pedido.codigo_pedido), `Codigo duplicado: ${pedido.codigo_pedido}.`);
  asegurar(codigosEsperados.has(pedido.codigo_pedido), `Codigo fuera del rango esperado: ${pedido.codigo_pedido}.`);
  codigos.add(pedido.codigo_pedido);
  asegurar(pedido.fecha_pedido >= inicioJunio && pedido.fecha_pedido < finJunio, `${pedido.codigo_pedido} esta fuera de junio de 2026.`);
  asegurar(Array.isArray(pedido.items) && pedido.items.length >= 1 && pedido.items.length <= 4, `${pedido.codigo_pedido} tiene items invalidos.`);
  asegurar(idsClientes.has(pedido.cliente.cliente_id.toString()), `${pedido.codigo_pedido} referencia un cliente inexistente.`);

  let sumaItems = 0;
  for (const item of pedido.items) {
    asegurar(idsProductos.has(item.producto_id), `${pedido.codigo_pedido} referencia ${item.producto_id} inexistente.`);
    asegurar(Number.isInteger(item.cantidad) && item.cantidad > 0, `${pedido.codigo_pedido} tiene una cantidad invalida.`);
    const subtotalCalculado = centimos(item.precio_unitario) * Number(item.cantidad.valueOf());
    asegurar(centimos(item.subtotal) === subtotalCalculado, `${pedido.codigo_pedido} tiene un subtotal de item incoherente.`);
    sumaItems += centimos(item.subtotal);
  }

  asegurar(centimos(pedido.subtotal) === sumaItems, `${pedido.codigo_pedido} tiene subtotal incoherente.`);
  asegurar(
    centimos(pedido.total) === centimos(pedido.subtotal) + centimos(pedido.costo_delivery),
    `${pedido.codigo_pedido} tiene total incoherente.`
  );

  if (pedido.modalidad === "delivery") {
    asegurar(typeof pedido.direccion_entrega === "string" && pedido.direccion_entrega.length > 0, `${pedido.codigo_pedido} no tiene direccion.`);
    asegurar(centimos(pedido.costo_delivery) > 0, `${pedido.codigo_pedido} delivery no tiene costo positivo.`);
  } else {
    asegurar(centimos(pedido.costo_delivery) === 0, `${pedido.codigo_pedido} local/recojo tiene costo delivery.`);
  }

  if (pedido.estado === "entregado") asegurar(pedido.pago.estado === "pagado", `${pedido.codigo_pedido} entregado no esta pagado.`);
  if (pedido.estado === "cancelado") asegurar(["pendiente", "anulado"].includes(pedido.pago.estado), `${pedido.codigo_pedido} cancelado tiene pago invalido.`);
  if (pedido.pago.estado === "pagado") asegurar(centimos(pedido.pago.monto) === centimos(pedido.total), `${pedido.codigo_pedido} pago no coincide con total.`);

  incrementar(modalidades, pedido.modalidad);
  incrementar(estados, pedido.estado);
  incrementar(metodosPago, pedido.pago.metodo);
  if (pedido.sede_id === "S02" && pedido.pago.estado === "pagado" && centimos(pedido.total) >= 5000) pedidosS02PagadosMayores50 += 1;
  if (pedido.sede_id === "S01" && pedido.modalidad === "delivery" && ["preparando", "listo"].includes(pedido.estado)) deliveryS01EnPreparacionOListo += 1;
}

asegurar(codigos.size === 40, "No hay exactamente 40 codigos unicos.");
asegurar([...codigosEsperados].every((codigo) => codigos.has(codigo)), "Falta al menos un codigo esperado.");
asegurar(modalidades.local === 14 && modalidades.recojo === 12 && modalidades.delivery === 14, "Distribucion de modalidades incorrecta.");
asegurar(estados.entregado === 26 && estados.preparando === 4 && estados.listo === 4 && estados.registrado === 4 && estados.cancelado === 2, "Distribucion de estados incorrecta.");
asegurar(metodosPago.efectivo === 15 && metodosPago.tarjeta === 12 && metodosPago.billetera_digital === 13, "Distribucion de metodos de pago incorrecta.");
asegurar(deliveryS01EnPreparacionOListo >= 1, "No hay delivery preparando/listo en S01.");
asegurar(pedidosS02PagadosMayores50 >= 3, "No hay suficientes pedidos pagados de S02 con total >= 50.");

for (const modalidad of ["local", "recojo", "delivery"]) {
  asegurar(pedidos.some((pedido) => pedido.modalidad === modalidad && pedido.pago.estado === "pagado" && pedido.estado !== "cancelado"), `No hay ${modalidad} pagado y no cancelado.`);
}
for (const sedeId of ["S01", "S02"]) {
  asegurar(pedidos.filter((pedido) => pedido.sede_id === sedeId && pedido.estado === "entregado" && pedido.pago.estado === "pagado").length >= 10, `${sedeId} no tiene suficientes pedidos entregados y pagados.`);
}

if (modo === "primary") {
  let validacionRechazo = false;
  try {
    baseProyecto.sedes.insertOne({ _id: "INVALIDO_HITO2" });
  } catch (error) {
    validacionRechazo = error.code === 121 || error.codeName === "DocumentValidationFailure";
  } finally {
    baseProyecto.sedes.deleteOne({ _id: "INVALIDO_HITO2" });
  }
  asegurar(validacionRechazo, "El documento invalido no fue rechazado por el validador.");
  print("Documento invalido: rechazado correctamente por JSON Schema.");
}

print(`Verificacion ${modo}: colecciones=5, sedes=2, productos=12, clientes=10, pedidos_s01=20, pedidos_s02=20.`);
print(`Fragmentacion ${modo}: S01=20 correctos, S02=20 correctos, codigos_unicos=40.`);
print(`Distribuciones: modalidades=${JSON.stringify(modalidades)}, estados=${JSON.stringify(estados)}, pagos=${JSON.stringify(metodosPago)}.`);
print(`Coherencia ${modo}: referencias, importes Decimal128, cantidades Int32 y totales correctos.`);
if (modo === "secondary") print("Replicacion: los datos y validadores estan disponibles en el SECONDARY con secondaryPreferred.");
