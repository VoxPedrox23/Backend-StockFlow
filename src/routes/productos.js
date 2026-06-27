const { Router } = require("express");
const { PrismaClient } = require("@prisma/client");
const upload = require("../middleware/upload");

const router = Router();
const prisma = new PrismaClient();

// GET /api/productos
router.get("/", async (_req, res) => {
  try {
    const productos = await prisma.producto.findMany({
      orderBy: { id_producto: "asc" },
    });
    const mapped = productos.map((p) => ({
      id: p.id_producto,
      nombre: p.nombre,
      descripcion: p.descripcion ?? "",
      precio: Number(p.precio),
      stock: p.stock,
      imagen: p.imagen || "assets/images/prod-default.png",
      estado: p.estado ? "activo" : "inactivo",
    }));
    res.json(mapped);
  } catch (err) {
    console.error("[productos] GET error:", err.message);
    res.status(500).json({ error: "Error al obtener productos" });
  }
});

// GET /api/productos/:id
router.get("/:id", async (req, res) => {
  try {
    const p = await prisma.producto.findUnique({
      where: { id_producto: Number(req.params.id) },
    });
    if (!p) return res.status(404).json({ error: "Producto no encontrado" });
    res.json({
      id: p.id_producto,
      nombre: p.nombre,
      descripcion: p.descripcion ?? "",
      precio: Number(p.precio),
      stock: p.stock,
      imagen: p.imagen || "assets/images/prod-default.png",
      estado: p.estado ? "activo" : "inactivo",
    });
  } catch (err) {
    console.error("[productos] GET by id error:", err.message);
    res.status(500).json({ error: "Error al obtener producto" });
  }
});

// POST /api/productos
router.post("/", upload.single("imagen"), async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock } = req.body;
    const imagen = req.file?.path || null;
    const producto = await prisma.producto.create({
      data: {
        nombre,
        descripcion: descripcion || null,
        precio: Number(precio),
        stock: Number(stock) || 0,
        imagen,
        estado: true,
      },
    });
    res.status(201).json({
      id: producto.id_producto,
      nombre: producto.nombre,
      descripcion: producto.descripcion ?? "",
      precio: Number(producto.precio),
      stock: producto.stock,
      imagen: producto.imagen || "assets/images/prod-default.png",
      estado: "activo",
    });
  } catch (err) {
    console.error("[productos] POST error:", err.message);
    res.status(500).json({ error: "No se pudo crear el producto" });
  }
});

// PUT /api/productos/:id
router.put("/:id", upload.single("imagen"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existente = await prisma.producto.findUnique({ where: { id_producto: id } });
    if (!existente) return res.status(404).json({ error: "Producto no encontrado" });

    const { nombre, descripcion, precio, stock, estado } = req.body;
    const imagen = req.file?.path || req.body.imagen;
    const producto = await prisma.producto.update({
      where: { id_producto: id },
      data: {
        nombre: nombre ?? existente.nombre,
        descripcion: descripcion !== undefined ? descripcion : existente.descripcion,
        precio: precio !== undefined ? Number(precio) : existente.precio,
        stock: stock !== undefined ? Number(stock) : existente.stock,
        imagen: imagen !== undefined ? imagen : existente.imagen,
        estado: estado !== undefined ? estado === "activo" : existente.estado,
        fecha_actualizacion: new Date(),
      },
    });
    res.json({
      id: producto.id_producto,
      nombre: producto.nombre,
      descripcion: producto.descripcion ?? "",
      precio: Number(producto.precio),
      stock: producto.stock,
      imagen: producto.imagen || "assets/images/prod-default.png",
      estado: producto.estado ? "activo" : "inactivo",
    });
  } catch (err) {
    console.error("[productos] PUT error:", err.message);
    res.status(500).json({ error: "No se pudo actualizar el producto" });
  }
});

// DELETE /api/productos/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existente = await prisma.producto.findUnique({ where: { id_producto: id } });
    if (!existente) return res.status(404).json({ error: "Producto no encontrado" });
    await prisma.producto.delete({ where: { id_producto: id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("[productos] DELETE error:", err.message);
    if (err.code === "P2003") {
      return res.status(409).json({ error: "No se puede eliminar: el producto tiene movimientos asociados" });
    }
    res.status(500).json({ error: "No se pudo eliminar el producto" });
  }
});

module.exports = router;
