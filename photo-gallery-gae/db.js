const mysql = require("mysql2");

const isAppEngine = !!process.env.INSTANCE_CONNECTION_NAME;

const dbConfig = isAppEngine
  ? {
      // Cloud SQL via Unix socket (used on App Engine)
      socketPath: `/cloudsql/${process.env.INSTANCE_CONNECTION_NAME}`,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
    }
  : {
      // Local development fallback
      host: process.env.DB_HOST || "127.0.0.1",
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      ssl: { rejectUnauthorized: false },
    };

const db = mysql.createConnection(dbConfig);

db.connect((err) => {
  if (err) {
    console.error("DB connection failed:", err);
    return;
  }
  console.log("Connected to MySQL");
});

module.exports = db;
