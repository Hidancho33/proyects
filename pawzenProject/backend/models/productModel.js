const db = require('../config/db');

const Producto = {
    // Obtener todos los activos
    getAll: async () => {
        return db.query('SELECT * FROM productos WHERE activo = 1');
    },

    // ⚡ FUNCIÓN CRÍTICA: Restar stock cuando confirmes el pago
    // Esta función busca la variante específica y le resta la cantidad
    restarStock: async (varianteId, cantidad) => {
        const query = 'UPDATE variantes SET stock = stock - ? WHERE id = ? AND stock >= ?';
        return db.query(query, [cantidad, varianteId, cantidad]);
    }
};

module.exports = Producto;