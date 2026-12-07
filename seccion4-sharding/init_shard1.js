try {
  rs.initiate({
    _id: "shard1ReplSet",
    members: [{ _id: 0, host: "shard1:27018" }]
  });
} catch (e) {
  print("Aviso shard1: " + e.message);
}
for (let i = 0; i < 30; i++) {
  if (db.hello().isWritablePrimary) break;
  sleep(1000);
}
print("Shard 1 listo -> PRIMARY: " + db.hello().me);
