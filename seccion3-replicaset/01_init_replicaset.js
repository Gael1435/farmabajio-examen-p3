// ============================================================================
// Sección III - Ejercicio 1: Inicializar Replica Set 'rsFarma' (3 servidores)
// ============================================================================

print("=== Inicializando Replica Set 'rsFarma' ===");
try {
  const res = rs.initiate({
    _id: "rsFarma",
    members: [
      { _id: 0, host: "mongo1:27017" },
      { _id: 1, host: "mongo2:27017" },
      { _id: 2, host: "mongo3:27017" }
    ]
  });
  printjson(res);
} catch (e) {
  print("Aviso rs.initiate: " + e.message);
}

// Esperar hasta que exista 1 PRIMARY y 2 SECONDARY
print("Esperando elección de PRIMARY y sincronización de SECONDARY...");
for (let intento = 0; intento < 30; intento++) {
  try {
    const st = rs.status();
    const primarios = st.members.filter(m => m.stateStr === "PRIMARY").length;
    const secundarios = st.members.filter(m => m.stateStr === "SECONDARY").length;
    if (primarios === 1 && secundarios === 2) {
      break;
    }
  } catch (_) {}
  sleep(1000);
}

const estado = rs.status();
print("\n=== Estado actual del Replica Set: " + estado.set + " ===");
const resumen = estado.members.map(m => ({
  id: m._id,
  servidor: m.name,
  rol: m.stateStr,
  salud_health: m.health
}));
printjson(resumen);
