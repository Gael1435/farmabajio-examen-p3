// ============================================================================
// Sección II - Ejercicio 3: Carga de 10,000 recetas e índice por paciente
// Compara explain("executionStats") ANTES y DESPUÉS de crear el índice.
// ============================================================================

const dbFarma = db.getSiblingDB("farmabajio");

// Asegurar estado limpio de índices secundarios para medir el antes y después
dbFarma.recetas.deleteMany({ folio_receta: { $ne: "REC-000001" } });
dbFarma.recetas.dropIndexes();

const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const nombres = [
  "Juan Pérez", "María López", "Carlos Hernández", "Ana Martínez", "Luis González",
  "Sofía Rodríguez", "Miguel Sánchez", "Laura Ramírez", "Jorge Cruz", "Elena Flores",
  "Fernando Gómez", "Patricia Morales", "Ricardo Vázquez", "Gabriela Castro", "Daniel Ortiz"
];
const medicosCatalogo = [
  { id_medico: "MED-0101", nombre: "Dr. Alejandro Ramírez Torres", cedula_profesional: "7845129" },
  { id_medico: "MED-0102", nombre: "Dra. Valeria Mendoza Silva", cedula_profesional: "8123490" },
  { id_medico: "MED-0103", nombre: "Dr. Roberto Aguilar Nava", cedula_profesional: "6598312" },
  { id_medico: "MED-0104", nombre: "Dra. Claudia Ríos Delgado", cedula_profesional: "9034187" },
  { id_medico: "MED-0105", nombre: "Dr. Héctor Domínguez Peña", cedula_profesional: "7412908" }
];
const catalogoMeds = [
  { codigo: "MED-AMO500", nombre: "Amoxicilina", dosis: "500 mg", frecuencia: "Cada 8 horas", duracion_dias: 7 },
  { codigo: "MED-PAR500", nombre: "Paracetamol", dosis: "500 mg", frecuencia: "Cada 8 horas", duracion_dias: 5 },
  { codigo: "MED-LOS50",  nombre: "Losartán", dosis: "50 mg", frecuencia: "Cada 12 horas", duracion_dias: 30 },
  { codigo: "MED-MET850", nombre: "Metformina", dosis: "850 mg", frecuencia: "Cada 12 horas", duracion_dias: 30 },
  { codigo: "MED-OME20",  nombre: "Omeprazol", dosis: "20 mg", frecuencia: "Cada 24 horas", duracion_dias: 14 },
  { codigo: "MED-IBU400", nombre: "Ibuprofeno", dosis: "400 mg", frecuencia: "Cada 8 horas", duracion_dias: 5 },
  { codigo: "MED-ATO20",  nombre: "Atorvastatina", dosis: "20 mg", frecuencia: "Cada 24 horas", duracion_dias: 30 },
  { codigo: "MED-LOR10",  nombre: "Loratadina", dosis: "10 mg", frecuencia: "Cada 24 horas", duracion_dias: 10 }
];

print("=== 1. Generando e insertando 10,000 recetas de prueba en lotes ===");
const TOTAL = 10000;
const BATCH_SIZE = 2500;
let lote = [];
const inicioCarga = Date.now();

for (let i = 2; i <= TOTAL + 1; i++) {
  // 1,250 pacientes distintos (~8 recetas por paciente en promedio)
  const numPac = ((i * 37) % 1250) + 1;
  const idPac = "PAC-" + String(numPac).padStart(4, "0");
  const nombrePac = nombres[numPac % nombres.length] + " #" + numPac;
  const med = medicosCatalogo[i % medicosCatalogo.length];
  const suc = sucursales[i % sucursales.length];

  // 1 a 3 medicamentos por receta
  const cantMeds = (i % 3) + 1;
  const medsReceta = [];
  for (let m = 0; m < cantMeds; m++) {
    const item = catalogoMeds[(i + m * 3) % catalogoMeds.length];
    medsReceta.push({
      codigo: item.codigo,
      nombre: item.nombre,
      dosis: item.dosis,
      frecuencia: item.frecuencia,
      duracion_dias: Int32(item.duracion_dias)
    });
  }

  // Fecha distribuida durante el año 2026
  const fechaReceta = new Date(Date.UTC(2026, i % 12, (i % 28) + 1, (i % 12) + 8, i % 60));

  lote.push({
    folio_receta: "REC-" + String(i).padStart(6, "0"),
    fecha: fechaReceta,
    sucursal: suc,
    paciente: {
      id_paciente: idPac,
      nombre: nombrePac
    },
    medico: med,
    medicamentos: medsReceta
  });

  if (lote.length === BATCH_SIZE) {
    dbFarma.recetas.insertMany(lote, { ordered: false });
    lote = [];
  }
}
if (lote.length > 0) {
  dbFarma.recetas.insertMany(lote, { ordered: false });
}

const msCarga = Date.now() - inicioCarga;
print("Carga completada en " + msCarga + " ms.");
print("Total de recetas en la colección: " + dbFarma.recetas.countDocuments());

const PACIENTE_BUSCADO = "PAC-0425";

// Búsqueda ANTES del índice
print("\n=== 2. Búsqueda de recetas de '" + PACIENTE_BUSCADO + "' ANTES del índice ===");
const expAntes = dbFarma.recetas
  .find({ "paciente.id_paciente": PACIENTE_BUSCADO })
  .explain("executionStats");

printjson({
  paciente_consultado: PACIENTE_BUSCADO,
  estrategia_winningPlan: expAntes.queryPlanner.winningPlan.stage,
  recetas_encontradas_nReturned: expAntes.executionStats.nReturned,
  documentos_examinados_totalDocsExamined: expAntes.executionStats.totalDocsExamined,
  llaves_examinadas_totalKeysExamined: expAntes.executionStats.totalKeysExamined,
  tiempo_ejecucion_ms: expAntes.executionStats.executionTimeMillis
});

// Crear índice sobre paciente.id_paciente
print("\n=== 3. Creando índice en 'paciente.id_paciente' ===");
const nombreIndice = dbFarma.recetas.createIndex(
  { "paciente.id_paciente": 1 },
  { name: "idx_paciente_id" }
);
print("Índice creado: " + nombreIndice);

// Búsqueda DESPUÉS del índice
print("\n=== 4. Búsqueda de recetas de '" + PACIENTE_BUSCADO + "' DESPUÉS del índice ===");
const expDespues = dbFarma.recetas
  .find({ "paciente.id_paciente": PACIENTE_BUSCADO })
  .explain("executionStats");

printjson({
  paciente_consultado: PACIENTE_BUSCADO,
  estrategia_winningPlan: expDespues.queryPlanner.winningPlan.stage,
  etapa_entrada_indice: expDespues.queryPlanner.winningPlan.inputStage.stage,
  indice_utilizado: expDespues.queryPlanner.winningPlan.inputStage.indexName,
  recetas_encontradas_nReturned: expDespues.executionStats.nReturned,
  documentos_examinados_totalDocsExamined: expDespues.executionStats.totalDocsExamined,
  llaves_examinadas_totalKeysExamined: expDespues.executionStats.totalKeysExamined,
  tiempo_ejecucion_ms: expDespues.executionStats.executionTimeMillis
});
