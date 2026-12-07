// ============================================================================
// Sección III - Ejercicio 2b: Comprobar recetas replicadas en un SECUNDARIO
// ============================================================================

// Permitir lecturas explícitas en nodo secundario
db.getMongo().setReadPref("secondary");

const infoNodo = db.hello();
print("=== Conectado al nodo: " + infoNodo.me + " ===");
print("isWritablePrimary: " + infoNodo.isWritablePrimary + " | secondary: " + infoNodo.secondary);

const dbFarma = db.getSiblingDB("farmabajio");
const docs = dbFarma.recetas.find({}, { _id: 0, folio_receta: 1, sucursal: 1, "paciente.nombre": 1, medicamentos: 1 }).toArray();

print("\nTotal de recetas encontradas en el SECUNDARIO: " + docs.length);
printjson(docs);
