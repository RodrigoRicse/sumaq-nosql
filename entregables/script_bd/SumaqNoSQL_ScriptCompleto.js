// Sumaq NoSQL - Script completo de base de datos
// Archivo generado desde las fuentes canonicas mediante construir-script-completo.ps1.
// No contiene contrasenas, keyfiles ni configuracion de infraestructura.

const SUMAQ_DATABASE = process.env.MONGO_DATABASE || process.env.MONGO_RUN_DATABASE || "sumaq_nosql";
db = db.getSiblingDB(SUMAQ_DATABASE);
print(`Base de datos seleccionada: ${SUMAQ_DATABASE}`);

// ============================================================================
// 1-3. Colecciones y validadores JSON Schema
// Fuente canonica: scripts/03_crear_colecciones.js
// ============================================================================
(() => {
const nombreBaseDatos = process.env.MONGO_DATABASE || "sumaq_nosql";
const baseProyecto = db.getSiblingDB(nombreBaseDatos);

const esquemaSedes = {
  bsonType: "object",
  additionalProperties: false,
  required: ["_id", "nombre", "direccion", "distrito", "activa"],
  properties: {
    _id: { bsonType: "string", pattern: "^S0[12]$" },
    nombre: { bsonType: "string", minLength: 1 },
    direccion: { bsonType: "string", minLength: 1 },
    distrito: { bsonType: "string", minLength: 1 },
    telefono: { bsonType: "string", minLength: 1 },
    activa: { bsonType: "bool" }
  }
};

const esquemaProductos = {
  bsonType: "object",
  additionalProperties: false,
  required: ["_id", "nombre", "categoria", "precio", "disponible", "fecha_registro"],
  properties: {
    _id: { bsonType: "string", pattern: "^P[0-9]{3}$" },
    nombre: { bsonType: "string", minLength: 1 },
    descripcion: { bsonType: "string" },
    categoria: { enum: ["plato", "bebida", "postre"] },
    precio: { bsonType: "decimal", minimum: NumberDecimal("0.01") },
    disponible: { bsonType: "bool" },
    fecha_registro: { bsonType: "date" }
  }
};

const esquemaClientes = {
  bsonType: "object",
  additionalProperties: false,
  required: ["_id", "nombres", "telefono", "fecha_registro", "activo"],
  properties: {
    _id: { bsonType: "objectId" },
    nombres: { bsonType: "string", minLength: 1 },
    apellidos: { bsonType: "string" },
    telefono: { bsonType: "string", minLength: 1 },
    correo: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
    direccion_principal: { bsonType: "string" },
    fecha_registro: { bsonType: "date" },
    activo: { bsonType: "bool" }
  }
};

function esquemaPedidos(sedeId, sedeNombre) {
  return {
    bsonType: "object",
    additionalProperties: false,
    required: [
      "_id", "codigo_pedido", "fecha_pedido", "sede_id", "sede_nombre", "cliente",
      "items", "modalidad", "estado", "pago", "subtotal", "costo_delivery", "total",
      "fecha_actualizacion"
    ],
    properties: {
      _id: { bsonType: "objectId" },
      codigo_pedido: { bsonType: "string", pattern: `^${sedeId}-2026-[0-9]{4}$` },
      fecha_pedido: { bsonType: "date" },
      sede_id: { enum: [sedeId] },
      sede_nombre: { enum: [sedeNombre] },
      cliente: {
        bsonType: "object",
        additionalProperties: false,
        required: ["cliente_id", "nombre_completo", "telefono"],
        properties: {
          cliente_id: { bsonType: "objectId" },
          nombre_completo: { bsonType: "string", minLength: 1 },
          telefono: { bsonType: "string", minLength: 1 }
        }
      },
      items: {
        bsonType: "array",
        minItems: 1,
        maxItems: 4,
        items: {
          bsonType: "object",
          additionalProperties: false,
          required: ["producto_id", "nombre", "categoria", "precio_unitario", "cantidad", "subtotal"],
          properties: {
            producto_id: { bsonType: "string", pattern: "^P[0-9]{3}$" },
            nombre: { bsonType: "string", minLength: 1 },
            categoria: { enum: ["plato", "bebida", "postre"] },
            precio_unitario: { bsonType: "decimal", minimum: NumberDecimal("0.01") },
            cantidad: { bsonType: "int", minimum: 1 },
            subtotal: { bsonType: "decimal", minimum: NumberDecimal("0.01") },
            indicaciones: { bsonType: "string" }
          }
        }
      },
      modalidad: { enum: ["local", "recojo", "delivery"] },
      direccion_entrega: { bsonType: "string", minLength: 1 },
      estado: { enum: ["registrado", "preparando", "listo", "entregado", "cancelado"] },
      pago: {
        bsonType: "object",
        additionalProperties: false,
        required: ["metodo", "estado", "monto"],
        properties: {
          metodo: { enum: ["efectivo", "tarjeta", "billetera_digital"] },
          estado: { enum: ["pendiente", "pagado", "anulado"] },
          monto: { bsonType: "decimal", minimum: NumberDecimal("0.00") },
          referencia: { bsonType: "string" },
          fecha_pago: { bsonType: "date" }
        }
      },
      subtotal: { bsonType: "decimal", minimum: NumberDecimal("0.01") },
      costo_delivery: { bsonType: "decimal", minimum: NumberDecimal("0.00") },
      total: { bsonType: "decimal", minimum: NumberDecimal("0.01") },
      observaciones: { bsonType: "string" },
      fecha_actualizacion: { bsonType: "date" }
    }
  };
}

const definiciones = [
  { nombre: "sedes", esquema: esquemaSedes },
  { nombre: "productos", esquema: esquemaProductos },
  { nombre: "clientes", esquema: esquemaClientes },
  { nombre: "pedidos_s01", esquema: esquemaPedidos("S01", "Sumaq Centro") },
  { nombre: "pedidos_s02", esquema: esquemaPedidos("S02", "Sumaq Norte") }
];

for (const definicion of definiciones) {
  const opciones = {
    validator: { $jsonSchema: definicion.esquema },
    validationLevel: "strict",
    validationAction: "error"
  };
  const existe = baseProyecto.getCollectionInfos({ name: definicion.nombre }).length === 1;

  if (existe) {
    const resultado = baseProyecto.runCommand({ collMod: definicion.nombre, ...opciones });
    if (resultado.ok !== 1) throw new Error(`No se pudo actualizar ${definicion.nombre}.`);
    print(`Coleccion ${definicion.nombre}: validacion actualizada.`);
  } else {
    baseProyecto.createCollection(definicion.nombre, opciones);
    print(`Coleccion ${definicion.nombre}: creada con validacion.`);
  }
}

print(`Esquema documental listo en ${nombreBaseDatos}.`);

})();

// ============================================================================
// 4-8. Datos deterministas de sedes, productos, clientes y pedidos
// Fuente canonica: scripts/04_datos_prueba.js
// ============================================================================
(() => {
const nombreBaseDatos = process.env.MONGO_DATABASE || "sumaq_nosql";
const baseProyecto = db.getSiblingDB(nombreBaseDatos);

function idDeterministico(prefijoHex, numero) {
  return ObjectId(prefijoHex + numero.toString(16).padStart(22, "0"));
}

function decimalDesdeCentimos(centimos) {
  return NumberDecimal((centimos / 100).toFixed(2));
}

const sedes = [
  {
    _id: "S01",
    nombre: "Sumaq Centro",
    direccion: "Av. Principal 101",
    distrito: "Cercado de Lima",
    telefono: "01-555-0101",
    activa: true
  },
  {
    _id: "S02",
    nombre: "Sumaq Norte",
    direccion: "Av. Los Jardines 202",
    distrito: "Los Olivos",
    telefono: "01-555-0202",
    activa: true
  }
];

const productosBase = [
  ["P001", "Lomo saltado", "Salteado de res con papas y arroz", "plato", 3200],
  ["P002", "Ají de gallina", "Pollo en crema de ají amarillo", "plato", 2800],
  ["P003", "Arroz con pollo", "Arroz verde con presa de pollo", "plato", 2500],
  ["P004", "Tallarines verdes", "Pasta con salsa de albahaca", "plato", 2600],
  ["P005", "Pollo a la plancha", "Pechuga con guarnición del día", "plato", 2400],
  ["P006", "Chaufa especial", "Arroz salteado con pollo y cerdo", "plato", 2900],
  ["P007", "Chicha morada", "Bebida tradicional de maíz morado", "bebida", 800],
  ["P008", "Limonada", "Limonada natural", "bebida", 700],
  ["P009", "Gaseosa", "Bebida gasificada personal", "bebida", 600],
  ["P010", "Mazamorra morada", "Postre tradicional de maíz morado", "postre", 1000],
  ["P011", "Arroz con leche", "Postre de arroz, leche y canela", "postre", 1000],
  ["P012", "Torta de chocolate", "Porción de torta de chocolate", "postre", 1200]
];

const fechaRegistroProductos = ISODate("2026-05-15T15:00:00.000Z");
const productos = productosBase.map(([id, nombre, descripcion, categoria, precioCentimos]) => ({
  _id: id,
  nombre,
  descripcion,
  categoria,
  precio: decimalDesdeCentimos(precioCentimos),
  disponible: true,
  fecha_registro: fechaRegistroProductos
}));

const clientesBase = [
  ["Valeria", "Quispe Rojas", "900000001", "valeria.qu@ejemplo.test", "Jr. Los Sauces 101"],
  ["Mateo", "Flores Vega", "900000002", "mateo.fl@ejemplo.test", "Calle Las Flores 202"],
  ["Camila", "Torres Díaz", "900000003", "camila.to@ejemplo.test", "Av. Los Pinos 303"],
  ["Santiago", "Mendoza Ruiz", "900000004", "santiago.me@ejemplo.test", "Jr. Las Palmeras 404"],
  ["Luciana", "Castro León", "900000005", "luciana.ca@ejemplo.test", "Calle El Sol 505"],
  ["Thiago", "Ramírez Soto", "900000006", "thiago.ra@ejemplo.test", "Av. La Luna 606"],
  ["Daniela", "Paredes Silva", "900000007", "daniela.pa@ejemplo.test", "Jr. Los Olivos 707"],
  ["Nicolás", "Herrera Paz", "900000008", "nicolas.he@ejemplo.test", "Calle El Parque 808"],
  ["Adriana", "Vargas Cruz", "900000009", "adriana.va@ejemplo.test", "Av. Central 909"],
  ["Gabriel", "Navarro Peña", "900000010", "gabriel.na@ejemplo.test", "Jr. La Unión 110"]
];

const clientes = clientesBase.map(([nombres, apellidos, telefono, correo, direccion], indice) => ({
  _id: idDeterministico("65", indice + 1),
  nombres,
  apellidos,
  telefono,
  correo,
  direccion_principal: direccion,
  fecha_registro: ISODate(`2026-05-${String(indice + 1).padStart(2, "0")}T14:00:00.000Z`),
  activo: true
}));

const modalidadesPorSede = [
  "local", "recojo", "delivery", "local", "delivery",
  "recojo", "local", "delivery", "recojo", "local",
  "delivery", "recojo", "local", "delivery", "recojo",
  "local", "delivery", "recojo", "local", "delivery"
];

const estadosPorSede = [
  ...Array(13).fill("entregado"),
  "preparando", "preparando", "listo", "listo", "registrado", "registrado", "cancelado"
];

const metodosS01 = [
  ...Array(8).fill("efectivo"),
  ...Array(6).fill("tarjeta"),
  ...Array(6).fill("billetera_digital")
];

const metodosS02 = [
  ...Array(7).fill("efectivo"),
  ...Array(6).fill("tarjeta"),
  ...Array(7).fill("billetera_digital")
];

function crearPedidos(sedeId, sedeNombre, desplazamientoProducto, desplazamientoCliente, metodosPago) {
  const pedidos = [];

  for (let numero = 1; numero <= 20; numero += 1) {
    const modalidad = modalidadesPorSede[numero - 1];
    const estado = estadosPorSede[numero - 1];
    const cliente = clientes[(numero - 1 + desplazamientoCliente) % clientes.length];
    const cantidadItems = ((numero - 1) % 4) + 1;
    const items = [];
    let subtotalCentimos = 0;

    for (let indiceItem = 0; indiceItem < cantidadItems; indiceItem += 1) {
      const productoBase = productosBase[(numero - 1 + indiceItem * 3 + desplazamientoProducto) % productosBase.length];
      const cantidad = ((numero + indiceItem) % 3) + 1;
      const subtotalItemCentimos = productoBase[4] * cantidad;
      const item = {
        producto_id: productoBase[0],
        nombre: productoBase[1],
        categoria: productoBase[3],
        precio_unitario: decimalDesdeCentimos(productoBase[4]),
        cantidad: NumberInt(cantidad),
        subtotal: decimalDesdeCentimos(subtotalItemCentimos)
      };
      if ((numero + indiceItem) % 5 === 0) item.indicaciones = "Sin ají";
      items.push(item);
      subtotalCentimos += subtotalItemCentimos;
    }

    const costoDeliveryCentimos = modalidad === "delivery" ? 600 : 0;
    const totalCentimos = subtotalCentimos + costoDeliveryCentimos;
    const estadoPago = estado === "cancelado" ? "anulado" : (numero === 18 ? "pendiente" : "pagado");
    const dia = sedeId === "S01" ? numero : numero + 10;
    const fechaPedido = ISODate(`2026-06-${String(dia).padStart(2, "0")}T${String(12 + (numero % 8)).padStart(2, "0")}:00:00.000Z`);
    const pedido = {
      _id: idDeterministico("67", (sedeId === "S01" ? 0 : 100) + numero),
      codigo_pedido: `${sedeId}-2026-${String(numero).padStart(4, "0")}`,
      fecha_pedido: fechaPedido,
      sede_id: sedeId,
      sede_nombre: sedeNombre,
      cliente: {
        cliente_id: cliente._id,
        nombre_completo: `${cliente.nombres} ${cliente.apellidos}`,
        telefono: cliente.telefono
      },
      items,
      modalidad,
      estado,
      pago: {
        metodo: metodosPago[numero - 1],
        estado: estadoPago,
        monto: decimalDesdeCentimos(estadoPago === "pagado" ? totalCentimos : 0)
      },
      subtotal: decimalDesdeCentimos(subtotalCentimos),
      costo_delivery: decimalDesdeCentimos(costoDeliveryCentimos),
      total: decimalDesdeCentimos(totalCentimos),
      fecha_actualizacion: fechaPedido
    };

    if (modalidad === "delivery") {
      pedido.direccion_entrega = cliente.direccion_principal;
    }
    if (estadoPago === "pagado") {
      pedido.pago.fecha_pago = new Date(fechaPedido.getTime() + 15 * 60 * 1000);
      if (pedido.pago.metodo !== "efectivo") {
        pedido.pago.referencia = `REF-${sedeId}-${String(numero).padStart(4, "0")}`;
      }
    }
    if (numero % 7 === 0) pedido.observaciones = "Pedido de prueba académica";
    pedidos.push(pedido);
  }

  return pedidos;
}

const pedidosS01 = crearPedidos("S01", "Sumaq Centro", 0, 0, metodosS01);
const pedidosS02 = crearPedidos("S02", "Sumaq Norte", 4, 5, metodosS02);

function sincronizarColeccion(nombre, documentos) {
  const coleccion = baseProyecto.getCollection(nombre);
  const operaciones = documentos.map((documento) => ({
    replaceOne: {
      filter: { _id: documento._id },
      replacement: documento,
      upsert: true
    }
  }));
  const resultado = coleccion.bulkWrite(operaciones, { ordered: true });
  const idsEsperados = documentos.map((documento) => documento._id);
  const extrasPreservados = coleccion.countDocuments({ _id: { $nin: idsEsperados } });
  print(
    `${nombre}: esperados=${documentos.length}, insertados=${resultado.upsertedCount}, `
      + `actualizados=${resultado.modifiedCount}, conservados=${resultado.matchedCount - resultado.modifiedCount}, `
      + `extras_preservados=${extrasPreservados}`
  );
}

sincronizarColeccion("sedes", sedes);
sincronizarColeccion("productos", productos);
sincronizarColeccion("clientes", clientes);
sincronizarColeccion("pedidos_s01", pedidosS01);
sincronizarColeccion("pedidos_s02", pedidosS02);

print("Carga deterministica del Hito 2 completada.");

})();

// ============================================================================
// 9. Validacion de fragmentacion horizontal
// ============================================================================
{
  const baseFragmentacion = db.getSiblingDB(SUMAQ_DATABASE);
  const s01Correctos = baseFragmentacion.pedidos_s01.countDocuments({ sede_id: "S01", sede_nombre: "Sumaq Centro" });
  const s01Incorrectos = baseFragmentacion.pedidos_s01.countDocuments({ $or: [{ sede_id: { $ne: "S01" } }, { sede_nombre: { $ne: "Sumaq Centro" } }] });
  const s02Correctos = baseFragmentacion.pedidos_s02.countDocuments({ sede_id: "S02", sede_nombre: "Sumaq Norte" });
  const s02Incorrectos = baseFragmentacion.pedidos_s02.countDocuments({ $or: [{ sede_id: { $ne: "S02" } }, { sede_nombre: { $ne: "Sumaq Norte" } }] });
  if (s01Correctos !== 20 || s02Correctos !== 20 || s01Incorrectos !== 0 || s02Incorrectos !== 0) {
    throw new Error("La fragmentacion horizontal no coincide con 20 pedidos correctos por sede.");
  }
  printjson({ fragmentacion: { S01_correctos: s01Correctos, S01_incorrectos: s01Incorrectos, S02_correctos: s02Correctos, S02_incorrectos: s02Incorrectos } });
}

// ============================================================================
// 10. Tres consultas NoSQL
// Fuente canonica: scripts/05_consultas.js
// ============================================================================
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

// ============================================================================
// 11. Tres funciones con Aggregation Pipelines
// Fuente canonica: scripts/06_funciones_reportes.js
// ============================================================================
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

// ============================================================================
// 12-13. Creacion y verificacion de indices
// Fuente canonica: scripts/07_indices.js
// ============================================================================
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

// ============================================================================
// 14-15. Creacion o comprobacion segura de usuarios del proyecto
// ============================================================================
{
  const baseUsuarios = db.getSiblingDB(SUMAQ_DATABASE);
  const definicionesUsuarios = [
    {
      variableNombre: "MONGO_ADMIN_USERNAME",
      variableClave: "MONGO_ADMIN_PASSWORD",
      roles: [{ role: "readWrite", db: SUMAQ_DATABASE }, { role: "dbAdmin", db: SUMAQ_DATABASE }]
    },
    {
      variableNombre: "MONGO_READONLY_USERNAME",
      variableClave: "MONGO_READONLY_PASSWORD",
      roles: [{ role: "read", db: SUMAQ_DATABASE }]
    }
  ];

  for (const definicion of definicionesUsuarios) {
    const nombre = process.env[definicion.variableNombre];
    if (!nombre) throw new Error(`Falta ${definicion.variableNombre}.`);
    const existente = baseUsuarios.getUser(nombre);
    if (existente === null) {
      const clave = process.env[definicion.variableClave];
      if (!clave) throw new Error(`Falta ${definicion.variableClave} para crear ${nombre}.`);
      baseUsuarios.createUser({ user: nombre, pwd: clave, roles: definicion.roles });
      print(`Usuario ${nombre}: creado.`);
    } else {
      const rolesCorrectos = definicion.roles.every((esperado) => existente.roles.some((actual) => actual.role === esperado.role && actual.db === esperado.db));
      if (!rolesCorrectos) throw new Error(`Usuario ${nombre}: roles existentes no coinciden con el diseno.`);
      print(`Usuario ${nombre}: ya existia con los roles requeridos.`);
    }
  }
}

// ============================================================================
// 16. Resumen final de conteos
// ============================================================================
{
  const baseResumen = db.getSiblingDB(SUMAQ_DATABASE);
  const conteos = {};
  const esperados = { sedes: 2, productos: 12, clientes: 10, pedidos_s01: 20, pedidos_s02: 20 };
  for (const [coleccion, esperado] of Object.entries(esperados)) {
    conteos[coleccion] = baseResumen.getCollection(coleccion).countDocuments({});
    if (conteos[coleccion] !== esperado) throw new Error(`${coleccion}: esperado=${esperado}, obtenido=${conteos[coleccion]}.`);
  }
  print("Resumen final del script completo:");
  printjson(conteos);
  print("SumaqNoSQL_ScriptCompleto.js finalizo correctamente.");
}
