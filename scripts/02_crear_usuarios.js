const variablesRequeridas = [
  "MONGO_DATABASE",
  "MONGO_ADMIN_USERNAME",
  "MONGO_ADMIN_PASSWORD",
  "MONGO_READONLY_USERNAME",
  "MONGO_READONLY_PASSWORD"
];

for (const variable of variablesRequeridas) {
  if (!process.env[variable]) {
    throw new Error(`Falta la variable requerida ${variable}.`);
  }
}

const baseProyecto = db.getSiblingDB(process.env.MONGO_DATABASE);

function crearOActualizarUsuario(nombre, clave, roles) {
  if (baseProyecto.getUser(nombre) === null) {
    baseProyecto.createUser({ user: nombre, pwd: clave, roles });
    print(`Usuario ${nombre} creado.`);
    return;
  }

  baseProyecto.updateUser(nombre, { pwd: clave, roles });
  print(`Usuario ${nombre} actualizado de forma idempotente.`);
}

crearOActualizarUsuario(
  process.env.MONGO_ADMIN_USERNAME,
  process.env.MONGO_ADMIN_PASSWORD,
  [
    { role: "readWrite", db: process.env.MONGO_DATABASE },
    { role: "dbAdmin", db: process.env.MONGO_DATABASE }
  ]
);
crearOActualizarUsuario(
  process.env.MONGO_READONLY_USERNAME,
  process.env.MONGO_READONLY_PASSWORD,
  [{ role: "read", db: process.env.MONGO_DATABASE }]
);
