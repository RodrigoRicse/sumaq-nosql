const estado = rs.status();
const primario = estado.members.find((miembro) => miembro.stateStr === "PRIMARY");
const secundario = estado.members.find((miembro) => miembro.stateStr === "SECONDARY");
const topologiaValida = primario
  && primario.name === "mongo-primary:27017"
  && secundario
  && secundario.name === "mongo-secondary:27017";

quit(topologiaValida ? 0 : 3);
