# Examen 3er Parcial — Ingeniería de Datos I (Caso FarmaBajío)

Repositorio con las configuraciones de **Docker Compose** y scripts en **JavaScript (`mongosh`)** para montar y ejecutar los escenarios prácticos de MongoDB de la cadena de farmacias **FarmaBajío** (base de datos `farmabajio`).

## Requisitos previos

- **Docker Desktop** con Docker Compose activo (`docker compose version`).
- No es necesario instalar `mongosh` en el equipo anfitrión: todos los scripts se montan automáticamente en `/scripts` dentro de los contenedores oficiales `mongo:7.0`.

---

## Estructura del repositorio

```text
.
├── seccion2-recetas/        # Validación $jsonSchema, 10,000 recetas e índices
├── seccion3-replicaset/     # Replica Set de 3 nodos (rsFarma) y prueba de failover
└── seccion4-sharding/       # Clúster Sharded (2 shards + configsvr + mongos) y 50,000 ventas
```

---

## Cómo usar cada sección

### Sección II — Colección `recetas`, validación e índices

1. Levantar el contenedor de MongoDB:
   ```powershell
   docker compose -f seccion2-recetas/docker-compose.yml up -d
   ```
2. Crear la colección con `$jsonSchema` y demostrar el rechazo de recetas sin paciente o sin medicamentos:
   ```powershell
   docker exec mongo-farmabajio mongosh --quiet /scripts/01_validacion_recetas.js
   ```
3. Generar 10,000 recetas de prueba, medir búsqueda sin índice (`COLLSCAN`), crear índice por paciente y volver a medir (`IXSCAN`):
   ```powershell
   docker exec mongo-farmabajio mongosh --quiet /scripts/02_carga_e_indice.js
   ```
4. Apagar al finalizar:
   ```powershell
   docker compose -f seccion2-recetas/docker-compose.yml down -v
   ```

---

### Sección III — Replicación con Replica Set (`rsFarma`)

1. Levantar los tres servidores (`mongo1`, `mongo2`, `mongo3`):
   ```powershell
   docker compose -f seccion3-replicaset/docker-compose.yml up -d
   ```
2. Inicializar el Replica Set y mostrar qué nodo es `PRIMARY` y cuáles son `SECONDARY`:
   ```powershell
   docker exec farma-mongo1 mongosh --quiet /scripts/01_init_replicaset.js
   ```
3. Guardar recetas en el primario y comprobar su replicación en un secundario:
   ```powershell
   docker exec farma-mongo1 mongosh --quiet /scripts/02_insertar_primario.js
   docker exec farma-mongo2 mongosh --quiet /scripts/03_leer_secundario.js
   ```
4. Simular caída del primario, observar la nueva elección y volver a encenderlo:
   ```powershell
   docker stop farma-mongo1
   # Esperar ~11 segundos a que finalice la elección automática
   docker exec farma-mongo2 mongosh --quiet /scripts/04_estado_replicaset.js

   docker start farma-mongo1
   # Verificar que regresa como SECONDARY
   docker exec farma-mongo2 mongosh --quiet /scripts/04_estado_replicaset.js
   ```
5. Apagar al finalizar:
   ```powershell
   docker compose -f seccion3-replicaset/docker-compose.yml down -v
   ```

---

### Sección IV — Sharding (`2 shards + configsvr + mongos`)

1. Levantar todos los contenedores del clúster:
   ```powershell
   docker compose -f seccion4-sharding/docker-compose.yml up -d
   ```
2. Inicializar el servidor de configuración y cada shard:
   ```powershell
   docker exec farma-configsvr mongosh --port 27019 --quiet /scripts/init_configsvr.js
   docker exec farma-shard1 mongosh --port 27018 --quiet /scripts/init_shard1.js
   docker exec farma-shard2 mongosh --port 27018 --quiet /scripts/init_shard2.js
   ```
3. Registrar ambos shards en `mongos` y verificar el clúster:
   ```powershell
   docker exec farma-mongos mongosh --quiet /scripts/01_agregar_shards.js
   ```
4. Habilitar sharding con `{ folio: "hashed" }`, insertar 50,000 ventas y revisar cuántas quedaron en cada shard:
   ```powershell
   docker exec farma-mongos mongosh --quiet /scripts/02_cargar_ventas.js
   ```
5. Comparar búsqueda por `folio` (1 shard) vs búsqueda por `sucursal` (2 shards):
   ```powershell
   docker exec farma-mongos mongosh --quiet /scripts/03_consultas_sharding.js
   ```
6. Apagar al finalizar:
   ```powershell
   docker compose -f seccion4-sharding/docker-compose.yml down -v
   ```
