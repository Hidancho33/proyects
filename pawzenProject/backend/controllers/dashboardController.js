const db = require('../config/db');

exports.getStats = async (req, res) => {
    try {
        // 1. Testimonios (Usamos 'activo' y 'respuesta_admin')
        const [testStats] = await db.query(`
            SELECT 
                COUNT(*) as totales,
                IFNULL(SUM(CASE WHEN activo = 0 THEN 1 ELSE 0 END), 0) as pendientes,
                IFNULL(SUM(CASE WHEN respuesta_admin IS NOT NULL THEN 1 ELSE 0 END), 0) as respondidos
            FROM testimonios
        `);

        // 2. Productos y Stock (Desde variantes)
        const [prodStats] = await db.query(`
            SELECT 
                (SELECT COUNT(*) FROM productos) as totales,
                (SELECT COUNT(*) FROM productos WHERE activo = 0) as apagados,
                (SELECT COUNT(DISTINCT producto_id) FROM variantes WHERE stock_variante = 0) as con_agotados,
                (SELECT COUNT(DISTINCT producto_id) FROM variantes WHERE stock_variante > 0 AND stock_variante <= 5) as bajo_stock
            FROM productos LIMIT 1
        `);

        // 3. Pedidos (Usamos 'estado' que es un ENUM)
        const [pedStats] = await db.query(`
            SELECT 
                COUNT(*) as totales,
                IFNULL(SUM(CASE WHEN estado = 'Pendiente' THEN 1 ELSE 0 END), 0) as pendientes,
                IFNULL(SUM(CASE WHEN estado = 'Pagado' THEN 1 ELSE 0 END), 0) as pagados,
                IFNULL(SUM(CASE WHEN estado = 'Enviado' THEN 1 ELSE 0 END), 0) as despachados
            FROM pedidos
        `);

// 4. Reservas de Servicios (Usando la nueva tabla reservas_servicios)
        const [resStats] = await db.query(`
        SELECT 
            COUNT(*) as totales,
            IFNULL(SUM(CASE WHEN estado = 'Pendiente' THEN 1 ELSE 0 END), 0) as posibles,
            IFNULL(SUM(CASE WHEN estado = 'Confirmada' THEN 1 ELSE 0 END), 0) as confirmadas,
            IFNULL(SUM(CASE WHEN estado = 'Finalizada' THEN 1 ELSE 0 END), 0) as finalizadas,
            IFNULL(SUM(CASE WHEN estado = 'Cancelada' THEN 1 ELSE 0 END), 0) as canceladas
        FROM reservas_servicios
    `);

        res.json({
            success: true,
            data: {
                testimonios: testStats[0],
                productos: prodStats[0],
                pedidos: pedStats[0],
                servicios: resStats[0] // Aquí enviamos los datos de la nueva tabla
            }
        });
        
    } catch (error) {
        console.error("DETALLE DEL ERROR:", error);
        res.status(500).json({ 
            success: false, 
            message: "Error al obtener estadísticas",
            error: error.sqlMessage || error.message 
        });
    }
};