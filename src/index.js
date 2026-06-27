const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const productosRouter = require("./routes/productos");
const movimientosRouter = require("./routes/movimientos");
const statsRouter = require("./routes/stats");

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/productos", productosRouter);
app.use("/api/movimientos", movimientosRouter);
app.use("/api/stats", statsRouter);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, db: "postgresql" });
});

app.use((err, _req, res, _next) => {
  console.error("[server] Error:", err.message);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "La imagen no debe superar 5MB" });
  }
  res.status(500).json({ error: "Error interno del servidor" });
});

async function main() {
  try {
    await prisma.$connect();
    console.log(" Conectado a PostgreSQL (Supabase)");
    app.listen(PORT, () => {
      console.log(` Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(" Error al conectar con la base de datos:", err.message);
    process.exit(1);
  }
}

main();
