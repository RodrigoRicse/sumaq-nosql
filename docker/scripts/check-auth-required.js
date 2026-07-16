try {
  db.getSiblingDB("admin").getUsers();
  print("ERROR: la operacion administrativa sin credenciales fue permitida.");
  quit(5);
} catch (error) {
  if (error.code !== 13 && error.codeName !== "Unauthorized") {
    throw error;
  }
  print("Autenticacion requerida: operacion sin credenciales rechazada correctamente.");
  quit(0);
}
