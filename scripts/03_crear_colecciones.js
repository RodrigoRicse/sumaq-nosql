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
