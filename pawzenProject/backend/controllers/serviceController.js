const db = require('../config/db');

// Función para guardar el servicio
exports.addService = async (req, res) => {
    try {
        const { nombre, descripcion, especie, precio_base } = req.body;
        // Si subiste imagen, tomamos el nombre del archivo
        const imagen = req.file ? req.file.filename : 'default-servicio.png';

        const query = `INSERT INTO catalogo_servicios (nombre, descripcion, especie, precio_base, imagen_servicio) VALUES (?, ?, ?, ?, ?)`;
        await db.query(query, [nombre, descripcion, especie, precio_base, imagen]);

        res.json({ success: true, message: 'Servicio creado con éxito' });
    } catch (error) {
        console.error("Error en addService:", error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
};

// Función para listar todos los servicios
exports.getServices = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM catalogo_servicios ORDER BY creado_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        // Usamos DELETE para borrarlo físicamente o UPDATE para desactivarlo
        await db.query('DELETE FROM catalogo_servicios WHERE id = ?', [id]);
        res.json({ success: true, message: 'Servicio eliminado' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// backend/controllers/serviceController.js
exports.updateService = async (req, res) => {
    try {
        const id = req.params.id.replace(':', ''); // Por si acaso llega un ":" lo borramos
        const { nombre, descripcion, especie, precio_base } = req.body;
        
        let query, params;

        if (req.file) {
            query = `UPDATE catalogo_servicios SET nombre=?, descripcion=?, especie=?, precio_base=?, imagen_servicio=? WHERE id=?`;
            params = [nombre, descripcion, especie, precio_base, req.file.filename, id];
        } else {
            query = `UPDATE catalogo_servicios SET nombre=?, descripcion=?, especie=?, precio_base=? WHERE id=?`;
            params = [nombre, descripcion, especie, precio_base, id];
        }

        await db.query(query, params);
        res.json({ success: true, message: 'Servicio actualizado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error interno' });
    }
};