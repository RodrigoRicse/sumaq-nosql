const estado = rs.status();
estado.members.forEach((miembro) => print(`${miembro.name} => ${miembro.stateStr}`));

const configuracion = rs.conf();
print(`miembros=${configuracion.members.length}`);
configuracion.members.forEach((miembro) => {
  print(`${miembro._id}: ${miembro.host}, arbiterOnly=${miembro.arbiterOnly || false}`);
});

const miembrosDeDatos = configuracion.members.filter((miembro) => miembro.arbiterOnly !== true);
if (configuracion.members.length !== 2 || miembrosDeDatos.length !== 2) {
  throw new Error("La configuracion no contiene exactamente dos miembros de datos.");
}
