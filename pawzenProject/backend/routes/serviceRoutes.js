const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');

const multer = require('multer');
const path = require('path');

// Configuración básica para guardar las fotos de los servicios
// Configuración de almacenamiento
const storage = multer.diskStorage({
    destination: 'uploads/servicios/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Filtro de archivos (AQUÍ ESTÁ EL TRUCO)
const upload = multer({storage,
    fileFilter: (req, file, cb) => {
        // Verificamos si el tipo de archivo es webp
        if (file.mimetype === 'image/webp') {
            cb(null, true);
        } else {
            // Si no es webp, rechazamos y mandamos un error
            cb(new Error('Solo se permiten imágenes en formato .webp'), false);
        }
    }
});


router.post('/add', upload.single('imagen_servicio'), serviceController.addService);
router.get('/all', serviceController.getServices);
router.delete('/delete/:id', serviceController.deleteService);
router.post('/update/:id', upload.single('imagen_servicio'), serviceController.updateService);

module.exports = router;