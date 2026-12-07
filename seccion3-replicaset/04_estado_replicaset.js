// ============================================================================
// Sección III - Ejercicio 3: Inspeccionar estado de miembros tras failover / recuperación
// ============================================================================

// Esperar hasta que haya un PRIMARY activo (por si la elección sigue en curso)
const tInicioEspera = Date.now();
for (let i = 0; i < 60; i++) {
  const s = rs.status();
  if (s.members.some(m => m.stateStr === "PRIMARY")) break;
  sleep(250);
}
const msEsperaObservada = Date.now() - tInicioEspera;

const st = rs.status();
print("=== Reporte de rs.status() en '" + st.set + "' (fecha: " + st.date.toISOString() + ") ===");
if (msEsperaObservada > 50) {
  print("Tiempo adicional esperado hasta detectar nuevo PRIMARY: " + msEsperaObservada + " ms");
}

const detalle = st.members.map(m => ({
  id: m._id,
  servidor: m.name,
  rol: m.stateStr,
  salud_health: m.health,
  electionDate: m.electionDate ? m.electionDate.toISOString() : null,
  lastHeartbeatRecv: m.lastHeartbeatRecv ? m.lastHeartbeatRecv.toISOString() : null
}));

printjson(detalle);

if (st.electionCandidateMetrics) {
  print("\n=== Métricas de la última elección (electionCandidateMetrics) ===");
  printjson({
    lastElectionReason: st.electionCandidateMetrics.lastElectionReason,
    lastElectionDate: st.electionCandidateMetrics.lastElectionDate,
    newTermStartDate: st.electionCandidateMetrics.newTermStartDate,
    wMajorityWriteAvailabilityDate: st.electionCandidateMetrics.wMajorityWriteAvailabilityDate
  });
}
