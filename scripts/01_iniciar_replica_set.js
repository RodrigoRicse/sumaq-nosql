const nombreReplicaSet = process.env.MONGO_REPLICA_SET || "rsSumaq";
const miembrosEsperados = ["mongo-primary:27017", "mongo-secondary:27017"];

const configuracionDeseada = {
  _id: nombreReplicaSet,
  members: [
    { _id: 0, host: miembrosEsperados[0], priority: 2 },
    { _id: 1, host: miembrosEsperados[1], priority: 1 }
  ]
};

let configuracionActual = null;
try {
  configuracionActual = rs.conf();
} catch (error) {
  if (error.code !== 94 && error.codeName !== "NotYetInitialized") {
    throw error;
  }
}
if (configuracionActual === null) {
  const resultado = rs.initiate(configuracionDeseada);
  if (resultado.ok !== 1) {
    throw new Error(`No se pudo iniciar el replica set: ${tojson(resultado)}`);
  }
  print(`Replica set ${nombreReplicaSet} iniciado con dos miembros.`);
} else {
  const hostsActuales = configuracionActual.members.map((miembro) => miembro.host).sort();
  const hostsEsperados = [...miembrosEsperados].sort();
  const coincide = configuracionActual._id === nombreReplicaSet
    && hostsActuales.length === hostsEsperados.length
    && hostsActuales.every((host, indice) => host === hostsEsperados[indice])
    && configuracionActual.members.every((miembro) => miembro.arbiterOnly !== true);

  if (!coincide) {
    throw new Error(`La configuración existente no coincide con el diseño esperado: ${tojson(configuracionActual)}`);
  }
  print(`Replica set ${nombreReplicaSet} ya estaba configurado correctamente.`);
}
