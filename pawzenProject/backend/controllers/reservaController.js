const db = require('../config/db');

// 1. Crear una nueva reserva (Llamado desde el formulario del cliente)
exports.crearReserva = async (req, res) => {
    try {
        const { 
            cliente_nombre, cliente_whatsapp, mascota_nombre, 
            mascota_especie, servicio_id, fecha_inicio, fecha_fin, notas_adicionales 
        } = req.body;

        // Calculamos los días de estadía
        const inicio = new Date(fecha_inicio);
        const fin = new Date(fecha_fin);
        const diffTime = Math.abs(fin - inicio);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1; // Mínimo 1 día

        // Traemos el precio del servicio para calcular el total
        const [servicio] = await db.query('SELECT precio_base FROM catalogo_servicios WHERE id = ?', [servicio_id]);
        
        if (servicio.length === 0) {
            return res.status(404).json({ success: false, message: 'Servicio no encontrado' });
        }

        const total_estimado = servicio[0].precio_base * diffDays;

        const query = `INSERT INTO reservas_servicios 
            (cliente_nombre, cliente_whatsapp, mascota_nombre, mascota_especie, servicio_id, fecha_inicio, fecha_fin, notas_adicionales, total_estimado) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        await db.query(query, [
            cliente_nombre, cliente_whatsapp, mascota_nombre, 
            mascota_especie, servicio_id, fecha_inicio, fecha_fin, notas_adicionales, total_estimado
        ]);

        res.json({ success: true, message: '¡Reserva enviada! Pronto nos contactaremos contigo.' });
    } catch (error) {
        console.error("Error en crearReserva:", error);
        res.status(500).json({ success: false, message: 'Error al procesar la reserva' });
    }
};

// 2. Obtener todas las reservas (Para el panel administrativo)
exports.getReservas = async (req, res) => {
    try {
        const query = `
            SELECT r.*, s.nombre AS servicio_nombre 
            FROM reservas_servicios r
            JOIN catalogo_servicios s ON r.servicio_id = s.id
            ORDER BY r.creado_at DESC`;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 3. Actualizar estado de la reserva (Pendiente -> Confirmada -> Finalizada)
exports.actualizarEstadoReserva = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body; // Pendiente, Confirmada, Cancelada, Finalizada
        await db.query('UPDATE reservas_servicios SET estado = ? WHERE id = ?', [estado, id]);
        res.json({ success: true, message: 'Estado actualizado' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};