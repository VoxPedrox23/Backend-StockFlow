const { Router } = require("express");
const { PrismaClient } = require("@prisma/client");

const router = Router();
const prisma = new PrismaClient();

// GET /api/stats
router.get("/", async (_req, res) => {
  try {
    const productos = await prisma.producto.findMany();
    const movimientos = await prisma.movimiento.findMany();

    const totalProductos = productos.length;
    const stockTotal = productos.reduce((sum, p) => sum + p.stock, 0);

    const entradas = movimientos
      .filter((m) => m.tipo === "ENTRADA")
      .reduce((sum, m) => sum + m.cantidad, 0);

    const salidas = movimientos
      .filter((m) => m.tipo === "SALIDA")
      .reduce((sum, m) => sum + m.cantidad, 0);

    res.json({ totalProductos, stockTotal, entradas, salidas });
  } catch (err) {
    console.error("[stats] GET error:", err.message);
    res.status(500).json({ error: "Error al obtener estadísticas" });
  }
});

module.exports = router;
