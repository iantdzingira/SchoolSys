const sql = require("mssql");
require("dotenv").config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function createDB() {
  try {
    const pool = await sql.connect(config);

    const dbName = "NashSMS_DB";

    const result = await pool.request().query(`
      IF NOT EXISTS (
        SELECT name FROM sys.databases WHERE name = '${dbName}'
      )
      BEGIN
        CREATE DATABASE ${dbName}
      END
    `);

    console.log(`Database '${dbName}' is ready ✅`);
  } catch (err) {
    console.error("Error creating database ❌:", err);
  } finally {
    await sql.close();
  }
}

createDB();
