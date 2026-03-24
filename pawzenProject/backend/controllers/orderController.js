const db = require('../config/db');

exports.crearPedido = async (req, res) => {
    const { cliente, carrito, total, metodo } = req.body;
    const numeroPedido = 'PWZ-' + Math.floor(100000 + Math.random() * 900000);

    try {
        const [result] = await db.query(
            'INSERT INTO pedidos (numero_pedido, cliente_nombre, cliente_whatsapp, direccion, departamento, ciudad, total, estado, metodo_pago) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [numeroPedido, cliente.nombre, cliente.whatsapp, cliente.direccion, cliente.departamento, cliente.municipio, total, 'Pendiente', metodo]
        );
        
        const pedidoId = result.insertId;

        for (const item of carrito) {
            await db.query(
                'INSERT INTO pedido_detalles (pedido_id, producto_id, variante_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?, ?)',
                [pedidoId, item.id, item.variante_id || null, item.cantidad, item.precio]
            );
        }
        res.json({ success: true, numeroPedido });
    } catch (error) {
        console.error("❌ Error al crear pedido:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.actualizarEstado = async (req, res) => {
    const { pedidoId } = req.params;
    const { estado } = req.body;

    try {
        await db.query('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, pedidoId]);

        if (estado === 'Pagado') {
            const [items] = await db.query('SELECT variante_id, cantidad FROM pedido_detalles WHERE pedido_id = ?', [pedidoId]);
            for (const item of items) {
                if (item.variante_id) {
                    await db.query('UPDATE variantes SET stock_variante = stock_variante - ? WHERE id = ?', [item.cantidad, item.variante_id]);
                }
            }
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.obtenerDetallesPedido = async (req, res) => {
    const { pedidoId } = req.params;
    try {
        const query = `
            SELECT pd.cantidad, pd.precio_unitario, p.nombre AS nombre_producto, v.nombre_variante, pe.direccion, pe.ciudad, pe.departamento
            FROM pedido_detalles pd
            JOIN productos p ON pd.producto_id = p.id
            LEFT JOIN variantes v ON pd.variante_id = v.id
            JOIN pedidos pe ON pd.pedido_id = pe.id
            WHERE pd.pedido_id = ?
        `;
        const [detalles] = await db.query(query, [pedidoId]);
        res.json(detalles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.confirmarPago = async (req, res) => {
    const { pedidoId } = req.params;
    try {
        await db.query('UPDATE pedidos SET estado = "Pagado" WHERE id = ?', [pedidoId]);
        res.json({ success: true, message: "Pago confirmado" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};