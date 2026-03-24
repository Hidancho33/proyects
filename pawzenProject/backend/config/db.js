const mysql = require('mysql2');
require('dotenv').config(); // Carga variables desde .env para seguridad

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pawzen_db',
    waitForConnections: true,
    connectionLimit: 10, 
    queueLimit: 0
});

(async () => {
    try {
        const connection = await pool.promise().getConnection();
        console.log('✅ PawZen DB: Conexión establecida con éxito.');
        connection.release(); 
    } catch (err) {
        console.error('❌ PawZen DB: Error crítico de conexión:', err.message);
    }
})();

module.exports = pool.promise();