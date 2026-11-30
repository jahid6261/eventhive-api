
import app from "./app";
import config from "./config";
import { pool } from "./config/db";
import { initDb } from "./config/initDb";


console.log("Database URL loaded:", !!config.connection_string);
console.log("Database URL starts with:", config.connection_string?.slice(0, 12));
const startServer = async () => {
  try {
    const time = await pool.query("SELECT NOW()");

    console.log(
      "Database connected successfully on:",
      time.rows[0].now
    );

    await initDb();

    app.listen(config.port, () => {
      console.log(`Server listening on PORT: ${config.port}`);
    });

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
