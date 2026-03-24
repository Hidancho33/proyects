const db = require('../config/db');

exports.getAllTestimonios = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM testimonios ORDER BY fecha DESC');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: "Error al traer testimonios" });
    }
};

exports.updateTestimonio = async (req, res) => {
    const { id } = req.params;
    const { activo, respuesta_admin } = req.body;
    try {
        await db.query(
            'UPDATE testimonios SET activo = ?, respuesta_admin = ? WHERE id = ?',
            [activo, respuesta_admin, id]
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar" });
    }
};

exports.deleteTestimonio = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM testimonios WHERE id = ?', [id]);
        res.json({ success: true, message: "Testimonio eliminado" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};