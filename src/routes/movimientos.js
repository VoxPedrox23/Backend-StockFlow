const { Router } = require("express");
const { PrismaClient } = require("@prisma/client");

const router = Router();
const prisma = new PrismaClient();

// GET /api/movimientos
router.get("/", async (_req, res) => {
  try {
    const movimientos = await prisma.movimiento.findMany({
      include: { producto: { select: { nombre: true } } },
      orderBy: { fecha: "desc" },
    });
    const mapped = movimientos.map((m) => ({
      id: m.id_movimiento,
      productoId: m.id_producto,
      producto: m.producto.nombre,
      tipo: m.tipo.toLowerCase(),
      cantidad: m.cantidad,
      fecha: m.fecha,
      usuario: "Ana Torres",
    }));
    res.json(mapped);
  } catch (err) {
    console.error("[movimientos] GET error:", err.message);
    res.status(500).json({ error: "Error al obtener movimientos" });
  }
});

// POST /api/movimientos
router.post("/", async (req, res) => {
  try {
    const { productoId, tipo, cantidad, observacion } = req.body;
    const producto = await prisma.producto.findUnique({
      where: { id_producto: Number(productoId) },
    });
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const c = Number(cantidad);
    if (tipo === "salida" && producto.stock < c) {
      return res.status(400).json({ error: "Stock insuficiente" });
    }

    const [movimiento] = await prisma.$transaction([
      prisma.movimiento.create({
        data: {
          id_producto: Number(productoId),
          tipo: tipo.toUpperCase(),
          cantidad: c,
          observacion: observacion || null,
        },
      }),
      prisma.producto.update({
        where: { id_producto: Number(productoId) },
        data: {
          stock: tipo === "entrada"
            ? { increment: c }
            : { decrement: c },
          fecha_actualizacion: new Date(),
        },
      }),
    ]);

    res.status(201).json({
      id: movimiento.id_movimiento,
      productoId: movimiento.id_producto,
      producto: producto.nombre,
      tipo: movimiento.tipo.toLowerCase(),
      cantidad: movimiento.cantidad,
      fecha: movimiento.fecha,
      usuario: "Ana Torres",
    });
  } catch (err) {
    console.error("[movimientos] POST error:", err.message);
    res.status(500).json({ error: "No se pudo registrar el movimiento" });
  }
});

module.exports = router;
