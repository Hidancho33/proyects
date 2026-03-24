const express = require('express');
const router = express.Router();
const reservaController = require('../controllers/reservaController');

router.post('/add', reservaController.crearReserva);
router.get('/all', reservaController.getReservas);
router.put('/update/:id', reservaController.actualizarEstadoReserva);

module.exports = router;