quit(db.adminCommand({ ping: 1 }).ok === 1 ? 0 : 4);
