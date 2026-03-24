const multer = require('multer');
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();


// Importación de Rutas
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const testimonioRoutes = require('./routes/testimonioRoutes');
const serviceRoutes = require('./routes/serviceRoutes'); // 1. Importar
const reservaRoutes = require('./routes/reservaRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// --- Rutas API ---
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/testimonios', testimonioRoutes);
app.use('/api/services', serviceRoutes); // 2. Usar
app.use('/api/reservas', reservaRoutes); // Debajo de las otras rutas

// Manejo de Error 404 para API (Debe ir después de todas las rutas)
app.use('/api', (req, res) => {
    res.status(404).json({ error: "Ruta API no encontrada en PawZen" });
});

// Inicio del Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor PawZen corriendo en http://localhost:${PORT}`);
});

// Middleware para capturar errores de Multer
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError || err.message === 'Solo se permiten imágenes en formato .webp') {
        return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
});


