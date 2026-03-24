const db = require('../config/db');

const User = {
    // Buscar por nombre de usuario (Para Login)
    findByUsername: async (username) => {
        const query = 'SELECT * FROM usuarios WHERE usuario = ?';
        return db.query(query, [username]);
    },

    // Buscar por email (Para recuperación de contraseña)
    // Buscar por email (Para recuperación de contraseña)
    findByEmail: (email) => {
        return db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    },

    // Crear nuevo usuario
    create: async (userData) => {
        const { nombre, email, usuario, password, rol } = userData;
        const query = 'INSERT INTO usuarios (nombre, email, usuario, password, rol) VALUES (?, ?, ?, ?, ?)';
        return db.query(query, [nombre, email, usuario, password, rol]);
    },

    // Guardar token de recuperación
    saveResetToken: async (email, token, expires) => {
        const query = 'UPDATE usuarios SET reset_token = ?, reset_expires = ? WHERE email = ?';
        return db.query(query, [token, expires, email]);
    },

    // --- CAMBIO DE NOMBRE AQUÍ PARA COINCIDIR CON EL CONTROLLER ---
    findByResetToken: async (token) => {
        const query = 'SELECT * FROM usuarios WHERE reset_token = ? AND reset_expires > NOW()';
        return db.query(query, [token]);
    },

    // Actualizar contraseña y limpiar token
    updatePassword: async (id, hashedPassword) => {
        const query = 'UPDATE usuarios SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?';
        return db.query(query, [hashedPassword, id]);
    }
};

module.exports = User;