-- 1. Tabla para el Staff (Para que el admin-login.html funcione)
CREATE TABLE IF NOT EXISTS staff (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100),
    rol ENUM('admin', 'editor') DEFAULT 'admin'
);

-- 2. Tabla para los Testimonios (Para la tabla que ves en el Dashboard)
CREATE TABLE IF NOT EXISTS testimonios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_cliente VARCHAR(100) NOT NULL,
    mascota_nombre VARCHAR(50),
    comentario TEXT NOT NULL,
    calificacion INT CHECK (calificacion >= 1 AND calificacion <= 5),
    estado ENUM('pendiente', 'visible', 'oculto') DEFAULT 'pendiente',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla para Citas (Para la sección de "Citas Zen")
CREATE TABLE IF NOT EXISTS citas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_tutor VARCHAR(100) NOT NULL,
    nombre_mascota VARCHAR(50) NOT NULL,
    servicio_interes VARCHAR(100),
    fecha_cita DATE,
    mensaje TEXT,
    leido TINYINT(1) DEFAULT 0
);

-- Insertamos el usuario inicial para que puedas entrar al sistema
INSERT INTO staff (usuario, password, nombre) 
VALUES ('AdminPaw', '123456', 'Admin Principal');