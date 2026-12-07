try {
  rs.initiate({
    _id: "shard2ReplSet",
    members: [{ _id: 0, host: "shard2:27018" }]
  });
} catch (e) {
  print("Aviso shard2: " + e.message);
}
for (let i = 0; i < 30; i++) {
  if (db.hello().isWritablePrimary) break;
  sleep(1000);
}
print("Shard 2 listo -> PRIMARY: " + db.hello().me);
