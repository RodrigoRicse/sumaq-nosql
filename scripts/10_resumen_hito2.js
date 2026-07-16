const nombreBaseDatos = process.env.MONGO_DATABASE || "sumaq_nosql";
const baseProyecto = db.getSiblingDB(nombreBaseDatos);
const modo = process.env.SUMAQ_REPORT_MODE;

if (modo === "conteos") {
  for (const nombre of ["sedes", "productos", "clientes", "pedidos_s01", "pedidos_s02"]) {
    print(`${nombre}=${baseProyecto.getCollection(nombre).countDocuments({})}`);
  }
} else if (modo === "fragmentos") {
  print(`S01_correctos=${baseProyecto.pedidos_s01.countDocuments({ sede_id: "S01", sede_nombre: "Sumaq Centro" })}`);
  print(`S01_incorrectos=${baseProyecto.pedidos_s01.countDocuments({ $or: [{ sede_id: { $ne: "S01" } }, { sede_nombre: { $ne: "Sumaq Centro" } }] })}`);
  print(`S02_correctos=${baseProyecto.pedidos_s02.countDocuments({ sede_id: "S02", sede_nombre: "Sumaq Norte" })}`);
  print(`S02_incorrectos=${baseProyecto.pedidos_s02.countDocuments({ $or: [{ sede_id: { $ne: "S02" } }, { sede_nombre: { $ne: "Sumaq Norte" } }] })}`);
} else if (modo === "secundario") {
  db.getMongo().setReadPref("secondaryPreferred");
  const pedido = baseProyecto.pedidos_s01.findOne(
    {},
    { _id: 0, codigo_pedido: 1, sede_id: 1, sede_nombre: 1, modalidad: 1, total: 1 }
  );
  if (pedido === null) throw new Error("No se encontro un pedido replicado en el secundario.");
  print("Pedido leido directamente desde SECONDARY con secondaryPreferred:");
  printjson(pedido);
} else {
  throw new Error("SUMAQ_REPORT_MODE debe ser conteos, fragmentos o secundario.");
}
