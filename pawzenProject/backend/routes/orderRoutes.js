const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// 1. Ruta para crear el pedido (Carrito)
router.post('/create', orderController.crearPedido);

// 2. Ruta para el OJITO (Detalles) - ¡ESTA ES LA QUE FALTABA!
router.get('/details/:pedidoId', orderController.obtenerDetallesPedido);

// 3. Ruta para actualizar el estado y descontar inventario
router.put('/update-status/:pedidoId', orderController.actualizarEstado);

// 4. Ruta para confirmar el pago
router.put('/confirm-payment/:pedidoId', orderController.confirmarPago);

// 5. Ruta para listar todos los pedidos en el Dashboard
router.get('/all', async (req, res) => {
    const db = require('../config/db');
    try {
        const [rows] = await db.query('SELECT * FROM pedidos ORDER BY creado_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: "Error al traer pedidos" });
    }
});

module.exports = router;