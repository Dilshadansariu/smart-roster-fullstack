require('./db').seedDb(true).then(() => { console.log('Database seeded with sample data'); process.exit(0); })
  .catch((e) => { console.error(e.message); process.exit(1); });
