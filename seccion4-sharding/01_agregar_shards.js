// ============================================================================
// Sección IV - Ejercicio 1: Registrar los dos shards en mongos y verificarlos
// ============================================================================

print("=== Agregando Shard 1 y Shard 2 al router mongos ===");
printjson(sh.addShard("shard1ReplSet/shard1:27018"));
printjson(sh.addShard("shard2ReplSet/shard2:27018"));

print("\n=== Verificación de shards reconocidos por el clúster (listShards) ===");
const lista = db.adminCommand({ listShards: 1 });
printjson({
  ok: lista.ok,
  total_shards: lista.shards.length,
  shards: lista.shards
});
