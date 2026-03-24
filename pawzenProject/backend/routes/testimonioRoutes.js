const express = require('express');
const router = express.Router();
const testimonioController = require('../controllers/testimonioController'); // <-- Aquí no tiene "s"

// --- RUTAS DE TESTIMONIOS ---

router.get('/', testimonioController.getAllTestimonios);

router.put('/update/:id', testimonioController.updateTestimonio);

// CORRECCIÓN AQUÍ: Quitar la "s" para que coincida con la constante de arriba
router.delete('/delete/:id', testimonioController.deleteTestimonio); 

module.exports = router;