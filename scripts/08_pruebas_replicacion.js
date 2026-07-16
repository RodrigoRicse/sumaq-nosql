const baseProyecto = db.getSiblingDB(process.env.MONGO_DATABASE);
const coleccion = baseProyecto.pruebas_hito1;
const modo = process.env.SUMAQ_TEST_MODE;
const idPrueba = "replicacion-hito1";

if (modo === "write") {
  const resultado = coleccion.updateOne(
    { _id: idPrueba },
    { $set: { descripcion: "Prueba de replicación del Hito 1", fecha_actualizacion: new Date() } },
    { upsert: true }
  );
  if (resultado.acknowledged !== true) {
    throw new Error(`La escritura no fue confirmada: ${tojson(resultado)}`);
  }
  print(`Documento ${idPrueba} escrito en el PRIMARY.`);
} else if (modo === "read-secondary" || modo === "read-primary") {
  if (modo === "read-secondary") {
    db.getMongo().setReadPref("secondaryPreferred");
  }
  let documento = null;
  for (let intento = 0; intento < 60 && documento === null; intento += 1) {
    documento = coleccion.findOne({ _id: idPrueba });
    if (documento === null) sleep(500);
  }
  if (documento === null) {
    throw new Error(`El documento ${idPrueba} no apareció en el SECONDARY.`);
  }
  const origen = modo === "read-secondary" ? "SECONDARY con secondaryPreferred" : "PRIMARY";
  print(`Documento ${idPrueba} leído desde el ${origen}.`);
  printjson(documento);
} else {
  throw new Error("Defina SUMAQ_TEST_MODE como write, read-primary o read-secondary.");
}
