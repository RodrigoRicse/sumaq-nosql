const nombreBaseDatosSoloLectura = process.env.MONGO_DATABASE || process.env.MONGO_RUN_DATABASE || "sumaq_nosql";
const baseSoloLectura = db.getSiblingDB(nombreBaseDatosSoloLectura);

try {
  baseSoloLectura.sedes.insertOne({
    _id: "S01",
    nombre: "Documento que nunca debe insertarse",
    direccion: "No aplica",
    distrito: "No aplica",
    activa: true
  });
  throw new Error("consulta_sumaq pudo escribir inesperadamente.");
} catch (error) {
  if (error.code !== 13 && error.codeName !== "Unauthorized") {
    throw new Error(`Se esperaba Unauthorized y se obtuvo ${error.codeName || error.message}.`);
  }
  print("consulta_sumaq: escritura rechazada correctamente con Unauthorized.");
}
