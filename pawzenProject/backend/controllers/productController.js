/**
 * 🐾 PAWZEN - PRODUCTCONTROLLER.JS
 */
const db = require('../config/db');

// 1. Obtener todos los productos
exports.getAllProducts = async (req, res) => {
    try {
        // Esta consulta es la que trae el precio 'Desde' usando la tabla de variantes
        const sql = `
            SELECT p.*, MIN(v.precio_variante) AS precio_desde 
            FROM productos p
            LEFT JOIN variantes v ON p.id = v.producto_id
            WHERE p.activo = 1
            GROUP BY p.id
        `;
        const [rows] = await db.query(sql);

        // --- LÍNEA DE PRUEBA ---
        console.log("Datos enviados al frontend:", rows); 
        
        res.status(200).json(rows);
    } catch (error) {
        console.error("❌ Error al traer productos:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};

// 2. Obtener variantes de un producto
exports.getVariantesByProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const [rows] = await db.query('SELECT * FROM variantes WHERE producto_id = ?', [productId]);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: "Error al traer variantes" });
    }
};

// 3. AGREGAR PRODUCTO (Corregido con Logística y Tabla de Imágenes)
exports.addProduct = async (req, res) => {
    try {
        const { nombre, sku, categoria, descripcion, video_url_1, video_url_2, video_url_3, tiene_variantes, variantes, peso_kg, alto_m, ancho_m, largo_m } = req.body;

        const imagen_portada = req.files && req.files['imagen_portada'] ? req.files['imagen_portada'][0].filename : 'default.webp';

        // 2. Insertamos con LOGÍSTICA
        const [result] = await db.query(
            `INSERT INTO productos (nombre, sku, categoria, descripcion, imagen_portada, video_url_1, video_url_2, video_url_3, tiene_variantes, peso_kg, alto_m, ancho_m, largo_m, activo) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [nombre, sku, categoria, descripcion, imagen_portada, video_url_1, video_url_2, video_url_3, tiene_variantes, peso_kg || 0, alto_m || 0, ancho_m || 0, largo_m || 0]
        );

        const nuevoProductoId = result.insertId;

        // 3. GALERÍA: Usando el nombre correcto: producto_imagenes
        if (req.files && req.files['imagenes_galeria']) {
            const galeria = req.files['imagenes_galeria'];
            for (let foto of galeria) {
                await db.query(`INSERT INTO producto_imagenes (producto_id, ruta_imagen) VALUES (?, ?)`, 
                    [nuevoProductoId, foto.filename]);
            }
        }

        // 4. VARIANTES
        if (tiene_variantes == 1 && variantes) {
            const vars = JSON.parse(variantes);
            for (let v of vars) {
                await db.query(
                    `INSERT INTO variantes (producto_id, nombre_variante, sku_variante, precio_variante, stock_variante) 
                     VALUES (?, ?, ?, ?, ?)`,
                    [nuevoProductoId, v.nombre, v.sku, v.precio, v.stock]
                );
            }
        }

        res.json({ success: true, message: '¡Producto creado con éxito, Betty!', id: nuevoProductoId });

    } catch (error) {
        console.error("❌ Error en addProduct:", error);
        res.status(500).json({ success: false, message: 'Error al guardar en la base de datos' });
    }
};

// 4. ACTUALIZAR PRODUCTO (Corregido con Logística y Tabla de Imágenes)
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body || {}; 
        const { nombre, sku, categoria, descripcion, video_url_1, video_url_2, video_url_3, tiene_variantes, variantes, peso_kg, alto_m, ancho_m, largo_m } = data;

        // 1. Actualizamos con LOGÍSTICA
        await db.query(`
            UPDATE productos 
            SET nombre=?, sku=?, categoria=?, descripcion=?, video_url_1=?, video_url_2=?, video_url_3=?, tiene_variantes=?, peso_kg=?, alto_m=?, ancho_m=?, largo_m=?
            WHERE id=?`, 
            [nombre, sku, categoria, descripcion, video_url_1, video_url_2, video_url_3, tiene_variantes, peso_kg || 0, alto_m || 0, ancho_m || 0, largo_m || 0, id]
        );

        // 2. GALERÍA: Usando el nombre correcto: producto_imagenes
        if (req.files && req.files['imagenes_galeria']) {
            const nuevasFotos = req.files['imagenes_galeria'];
            for (let foto of nuevasFotos) {
                await db.query(`INSERT INTO producto_imagenes (producto_id, ruta_imagen) VALUES (?, ?)`, 
                    [id, foto.filename]);
            }
        }

        // 3. VARIANTES
        if (tiene_variantes == 1 && variantes) {
            await db.query('DELETE FROM variantes WHERE producto_id = ?', [id]);
            const vars = JSON.parse(variantes);
            for (let v of vars) {
                await db.query(`
                    INSERT INTO variantes (producto_id, nombre_variante, sku_variante, precio_variante, stock_variante) 
                    VALUES (?, ?, ?, ?, ?)`, 
                    [id, v.nombre, v.sku, v.precio, v.stock]
                );
            }
        }

        res.json({ success: true, message: 'Producto actualizado con éxito' });

    } catch (error) {
        console.error("❌ Error en updateProduct:", error);
        res.status(500).json({ success: false, message: 'Error interno en el servidor' });
    }
};

// 5. ELIMINAR PRODUCTO
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM variantes WHERE producto_id = ?', [id]);
        await db.query('DELETE FROM producto_imagenes WHERE producto_id = ?', [id]);
        await db.query('DELETE FROM productos WHERE id = ?', [id]);
        res.json({ success: true, message: 'Producto eliminado con éxito' });
    } catch (error) {
        console.error("Error en el controlador al eliminar:", error);
        res.status(500).json({ success: false, message: 'Error al eliminar el producto' });
    }
};

// 6. TOGGLE STATUS
exports.toggleStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { activo } = req.body;
        await db.query('UPDATE productos SET activo = ? WHERE id = ?', [activo, id]);
        res.json({ success: true, message: 'Estado actualizado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al cambiar estado' });
    }
};

exports.getProductImages = async (req, res) => {
    const [rows] = await db.query('SELECT ruta_imagen FROM producto_imagenes WHERE producto_id = ?', [req.params.id]);
    res.json(rows);
};