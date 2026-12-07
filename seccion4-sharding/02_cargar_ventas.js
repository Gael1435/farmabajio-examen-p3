// ============================================================================
// Sección IV - Ejercicio 2: Sharding en farmabajio.ventas con { folio: "hashed" }
// Carga de 50,000 ventas de prueba y conteo por cada shard.
// ============================================================================

print("=== 1. Habilitando sharding en la base 'farmabajio' y colección 'ventas' ===");
printjson(sh.enableSharding("farmabajio"));

const dbFarma = db.getSiblingDB("farmabajio");
dbFarma.ventas.drop();

// Definir shard key por hash sobre el campo 'folio'
printjson(sh.shardCollection("farmabajio.ventas", { folio: "hashed" }));

print("\n=== 2. Insertando 50,000 ventas de prueba en lotes ===");
const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const clientes = [
  "Cliente General", "Carlos Méndez", "Lucía Herrera", "Pedro Jiménez",
  "Sofía Vargas", "Miguel Ángel Luna", "Daniela Ríos", "Arturo Campos",
  "Valeria Navarro", "Jorge Alberto Soto", "Fernanda Salazar", "Raúl Delgado"
];

const TOTAL_VENTAS = 50000;
const TAM_LOTE = 5000;
let lote = [];
const t0 = Date.now();

for (let i = 1; i <= TOTAL_VENTAS; i++) {
  const folioStr = "VTA-" + String(i).padStart(6, "0");
  const sucursal = sucursales[i % sucursales.length];
  const cliente = clientes[i % clientes.length] + " (" + ((i % 4000) + 1) + ")";
  const fecha = new Date(Date.UTC(2026, i % 12, (i % 28) + 1, (i % 14) + 8, i % 60));
  const total = Math.round((85 + ((i * 73) % 1850) + (i % 100) / 100) * 100) / 100;

  lote.push({
    folio: folioStr,
    sucursal: sucursal,
    fecha: fecha,
    cliente: cliente,
    total: total
  });

  if (lote.length === TAM_LOTE) {
    dbFarma.ventas.insertMany(lote, { ordered: false });
    lote = [];
  }
}
if (lote.length > 0) {
  dbFarma.ventas.insertMany(lote, { ordered: false });
}

const duracionMs = Date.now() - t0;
print("50,000 ventas cargadas en " + duracionMs + " ms.");
print("Total global en farmabajio.ventas: " + dbFarma.ventas.countDocuments());

print("\n=== 3. Conteo de ventas almacenadas en cada shard ($collStats) ===");
const porShard = dbFarma.ventas.aggregate([
  { $collStats: { storageStats: {} } },
  {
    $project: {
      shard: 1,
      documentos: "$storageStats.count",
      tamano_MB: { $round: [{ $divide: ["$storageStats.size", 1048576] }, 2] }
    }
  },
  { $sort: { shard: 1 } }
]).toArray();

porShard.forEach(s => {
  s.porcentaje = ((s.documentos / TOTAL_VENTAS) * 100).toFixed(2) + "%";
});
printjson(porShard);

