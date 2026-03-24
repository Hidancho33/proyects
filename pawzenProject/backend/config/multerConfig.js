const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Esta ruta sube un nivel para salir de 'config' y entrar a 'uploads/productos'
        cb(null, path.join(__dirname, '../../uploads/productos'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

// Filtro de seguridad para aceptar solo imágenes
const fileFilter = (req, file, cb) => {
    const allowedTypes = /webp/;
    const mimetype = allowedTypes.test(file.mimetype);
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
        return cb(null, true);
    }
    cb(new Error('❌ Solo se permiten imágenes (WEBP)'));
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 1024 * 1024 * 5 } // Límite de 5MB por imagen
});

module.exports = upload;