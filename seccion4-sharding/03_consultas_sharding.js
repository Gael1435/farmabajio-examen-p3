// ============================================================================
// Sección IV - Ejercicio 3: Comparación de shards consultados
// Búsqueda 1: Por 'folio' (shard key) -> Targeted Query (1 shard)
// Búsqueda 2: Por 'sucursal' (no es shard key) -> Scatter-Gather (2 shards)
// ============================================================================

const dbFarma = db.getSiblingDB("farmabajio");

function resumirExplainShard(titulo, filtro) {
  const exp = dbFarma.ventas.find(filtro).explain("executionStats");
  const wp = exp.queryPlanner.winningPlan;
  const shardsPlan = wp.shards || (exp.executionStats.executionStages && exp.executionStats.executionStages.shards) || [];

  print("\n================================================================");
  print(titulo);
  print("Filtro ejecutado: " + EJSON.stringify(filtro));
  print("================================================================");
  printjson({
    etapa_coordinador_mongos: wp.stage,
    cantidad_shards_consultados: shardsPlan.length,
    shards_involucrados: shardsPlan.map(s => s.shardName),
    documentos_devueltos_nReturned: exp.executionStats.nReturned,
    documentos_examinados_totalDocsExamined: exp.executionStats.totalDocsExamined,
    llaves_examinadas_totalKeysExamined: exp.executionStats.totalKeysExamined,
    tiempo_ejecucion_ms: exp.executionStats.executionTimeMillis
  });
}

resumirExplainShard(
  "BÚSQUEDA 1: Venta específica por su FOLIO (Shard Key Hashed)",
  { folio: "VTA-025000" }
);

resumirExplainShard(
  "BÚSQUEDA 2: Todas las ventas de una SUCURSAL (Campo sin Shard Key)",
  { sucursal: "Aguascalientes" }
);
