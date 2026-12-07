// ============================================================================
// Sección III - Ejercicio 2a: Guardar recetas en el servidor PRIMARIO
// ============================================================================

const infoNodo = db.hello();
print("=== Conectado al nodo: " + infoNodo.me + " | isWritablePrimary: " + infoNodo.isWritablePrimary + " ===");

const dbFarma = db.getSiblingDB("farmabajio");
dbFarma.recetas.drop();

const recetasReplica = [
  {
    folio_receta: "REC-RS-001",
    fecha: new Date("2026-12-06T14:00:00Z"),
    sucursal: "Aguascalientes",
    paciente: { id_paciente: "PAC-0101", nombre: "Mariana Torres Vega" },
    medico: { id_medico: "MED-0201", nombre: "Dr. Esteban Solís", cedula_profesional: "7712304" },
    medicamentos: [
      { codigo: "MED-AMO500", nombre: "Amoxicilina", dosis: "500 mg cada 8 h por 7 días" }
    ]
  },
  {
    folio_receta: "REC-RS-002",
    fecha: new Date("2026-12-06T14:10:00Z"),
    sucursal: "Zacatecas",
    paciente: { id_paciente: "PAC-0102", nombre: "Rodrigo Pinedo Lara" },
    medico: { id_medico: "MED-0202", nombre: "Dra. Lucía Navarro", cedula_profesional: "8841209" },
    medicamentos: [
      { codigo: "MED-LOS50", nombre: "Losartán", dosis: "50 mg cada 12 h por 30 días" },
      { codigo: "MED-ATO20", nombre: "Atorvastatina", dosis: "20 mg cada 24 h por 30 días" }
    ]
  },
  {
    folio_receta: "REC-RS-003",
    fecha: new Date("2026-12-06T14:20:00Z"),
    sucursal: "Jalisco",
    paciente: { id_paciente: "PAC-0103", nombre: "Carmen Estrada Ríos" },
    medico: { id_medico: "MED-0203", nombre: "Dr. Mauricio Beltrán", cedula_profesional: "6910455" },
    medicamentos: [
      { codigo: "MED-MET850", nombre: "Metformina", dosis: "850 mg cada 12 h por 30 días" }
    ]
  }
];

const resultado = dbFarma.recetas.insertMany(recetasReplica, {
  writeConcern: { w: "majority", wtimeout: 5000 }
});

print("Recetas guardadas exitosamente en el PRIMARIO:");
printjson(resultado);
print("Total en PRIMARIO (" + infoNodo.me + "): " + dbFarma.recetas.countDocuments());
