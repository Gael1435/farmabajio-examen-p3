// ============================================================================
// Sección II - Ejercicio 2: Validación de esquema en farmabajio.recetas
// Regla: No aceptar ninguna receta sin paciente o sin medicamentos.
// ============================================================================

const dbFarma = db.getSiblingDB("farmabajio");

// Limpiar colección previa si existe para ejecución reproducible
dbFarma.recetas.drop();
dbFarma.pacientes.drop();
dbFarma.medicos.drop();

// Insertar catálogos base de referencia (colecciones separadas según diseño II.1)
dbFarma.pacientes.insertOne({
  _id: "PAC-0001",
  nombre: "María Fernanda López Ruiz",
  fecha_nacimiento: ISODate("1988-05-14T00:00:00Z"),
  telefono: "449-123-4567",
  alergias: ["Penicilina"],
  ciudad: "Aguascalientes"
});

dbFarma.medicos.insertOne({
  _id: "MED-0101",
  nombre: "Dr. Alejandro Ramírez Torres",
  cedula_profesional: "7845129",
  especialidad: "Medicina Interna",
  institucion: "Hospital Hidalgo"
});

// Crear colección 'recetas' con validación estricta mediante $jsonSchema
dbFarma.createCollection("recetas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["folio_receta", "fecha", "sucursal", "paciente", "medico", "medicamentos"],
      properties: {
        folio_receta: {
          bsonType: "string",
          description: "Folio único de la receta médica"
        },
        fecha: {
          bsonType: "date",
          description: "Fecha y hora en que se surtió la receta"
        },
        sucursal: {
          enum: ["Aguascalientes", "Zacatecas", "Jalisco"],
          description: "Sucursal de FarmaBajío donde se surtió"
        },
        paciente: {
          bsonType: "object",
          required: ["id_paciente", "nombre"],
          properties: {
            id_paciente: { bsonType: "string" },
            nombre: { bsonType: "string" }
          },
          description: "Datos esenciales del paciente (obligatorio)"
        },
        medico: {
          bsonType: "object",
          required: ["id_medico", "nombre", "cedula_profesional"],
          properties: {
            id_medico: { bsonType: "string" },
            nombre: { bsonType: "string" },
            cedula_profesional: { bsonType: "string" }
          }
        },
        medicamentos: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["codigo", "nombre", "dosis", "frecuencia", "duracion_dias"],
            properties: {
              codigo: { bsonType: "string" },
              nombre: { bsonType: "string" },
              dosis: { bsonType: "string" },
              frecuencia: { bsonType: "string" },
              duracion_dias: { bsonType: "int", minimum: 1 }
            }
          },
          description: "Lista de al menos un medicamento con su dosis (obligatorio)"
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

print("=== 1. Colección 'farmabajio.recetas' creada con $jsonSchema ===");

// Demostración A: Intentar guardar una receta SIN paciente
print("\n=== 2. Prueba A: Insertar receta INCOMPLETA (sin paciente) ===");
try {
  dbFarma.recetas.insertOne({
    folio_receta: "REC-ERR-001",
    fecha: new Date("2026-12-06T10:30:00Z"),
    sucursal: "Aguascalientes",
    medico: {
      id_medico: "MED-0101",
      nombre: "Dr. Alejandro Ramírez Torres",
      cedula_profesional: "7845129"
    },
    medicamentos: [
      {
        codigo: "MED-LOS50",
        nombre: "Losartán",
        dosis: "50 mg",
        frecuencia: "Cada 12 horas",
        duracion_dias: Int32(30)
      }
    ]
  });
} catch (err) {
  print("RECHAZADA CORRECTAMENTE -> " + err.name + " (code " + err.code + "): " + err.message);
  printjson(err.errInfo.details);
}

// Demostración B: Intentar guardar una receta SIN medicamentos (arreglo vacío)
print("\n=== 3. Prueba B: Insertar receta INCOMPLETA (sin medicamentos: []) ===");
try {
  dbFarma.recetas.insertOne({
    folio_receta: "REC-ERR-002",
    fecha: new Date("2026-12-06T11:00:00Z"),
    sucursal: "Zacatecas",
    paciente: {
      id_paciente: "PAC-0001",
      nombre: "María Fernanda López Ruiz"
    },
    medico: {
      id_medico: "MED-0101",
      nombre: "Dr. Alejandro Ramírez Torres",
      cedula_profesional: "7845129"
    },
    medicamentos: []
  });
} catch (err) {
  print("RECHAZADA CORRECTAMENTE -> " + err.name + " (code " + err.code + "): " + err.message);
  printjson(err.errInfo.details);
}

// Demostración C: Insertar una receta COMPLETA y válida
print("\n=== 4. Prueba C: Insertar receta COMPLETA y válida ===");
const resOk = dbFarma.recetas.insertOne({
  folio_receta: "REC-000001",
  fecha: new Date("2026-12-06T12:15:00Z"),
  sucursal: "Aguascalientes",
  paciente: {
    id_paciente: "PAC-0001",
    nombre: "María Fernanda López Ruiz"
  },
  medico: {
    id_medico: "MED-0101",
    nombre: "Dr. Alejandro Ramírez Torres",
    cedula_profesional: "7845129"
  },
  medicamentos: [
    {
      codigo: "MED-LOS50",
      nombre: "Losartán",
      dosis: "50 mg",
      frecuencia: "Cada 12 horas",
      duracion_dias: Int32(30)
    },
    {
      codigo: "MED-OME20",
      nombre: "Omeprazol",
      dosis: "20 mg",
      frecuencia: "Cada 24 horas en ayunas",
      duracion_dias: Int32(14)
    }
  ]
});

print("INSERTADA CORRECTAMENTE -> insertedId: " + resOk.insertedId);
print("Total de documentos válidos en 'recetas': " + dbFarma.recetas.countDocuments());
