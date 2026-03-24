const db = require('../config/db');

const Testimonio = {
    getAll: (callback) => {
        db.query('SELECT * FROM testimonios ORDER BY fecha DESC', callback);
    },
    updateEstado: (id, activo, callback) => {
        db.query('UPDATE testimonios SET activo = ? WHERE id = ?', [activo, id], callback);
    },
    delete: (id, callback) => {
        db.query('DELETE FROM testimonios WHERE id = ?', [id], callback);
    }
};

module.exports = Testimonio;