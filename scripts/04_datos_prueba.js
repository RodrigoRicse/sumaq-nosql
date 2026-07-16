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
