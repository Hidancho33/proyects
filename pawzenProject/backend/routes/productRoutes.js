const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const upload = require('../config/multerConfig');

// Rutas de Obtención
router.get('/all', productController.getAllProducts);
router.get('/variantes/:id', productController.getVariantesByProduct);
router.get('/images/:id', productController.getProductImages)

// Ruta de Borrado
router.delete('/delete/:id', productController.deleteProduct);

// Ruta de Estado (Switch)
router.put('/toggle-status/:id', productController.toggleStatus);

// --- AQUÍ LAS RUTAS CORRECTAS CON IMÁGENES ---

// RUTA PARA AÑADIR (Solo una vez)
router.post('/add', upload.fields([
    { name: 'imagen_portada', maxCount: 1 },
    { name: 'imagenes_galeria', maxCount: 4 }
]), productController.addProduct);

// RUTA PARA ACTUALIZAR (Solo una vez)
router.put('/update/:id', upload.fields([
    { name: 'imagen_portada', maxCount: 1 },
    { name: 'imagenes_galeria', maxCount: 4 }
]), productController.updateProduct);

module.exports = router;