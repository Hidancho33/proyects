const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
// 1. AÑADE ESTA LÍNEA AQUÍ ABAJO:
const dashboardController = require('../controllers/dashboardController');

// Iniciar sesión
router.post('/login', authController.login);

// Registro de usuarios
router.post('/register', authController.register);

// Paso 1: Solicitar link de recuperación
router.post('/forgot-password', authController.forgotPassword);

// Paso 2: Procesar el cambio de contraseña
router.post('/reset-password', authController.resetPassword);

// 2. AÑADE ESTA LÍNEA AL FINAL (Antes del module.exports):
router.get('/dashboard/stats', dashboardController.getStats);

module.exports = router;