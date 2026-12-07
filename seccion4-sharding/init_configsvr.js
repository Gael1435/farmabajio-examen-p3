try {
  rs.initiate({
    _id: "configReplSet",
    configsvr: true,
    members: [{ _id: 0, host: "configsvr:27019" }]
  });
} catch (e) {
  print("Aviso configsvr: " + e.message);
}
for (let i = 0; i < 30; i++) {
  if (db.hello().isWritablePrimary) break;
  sleep(1000);
}
print("Config Server listo -> PRIMARY: " + db.hello().me);
