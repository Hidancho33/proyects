const User = require('../models/userModel');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // Usamos TLS en lugar de SSL directo
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

// --- LOGIN ---
exports.login = async (req, res) => {
    const { usuario, password } = req.body;
    try {
        const [results] = await User.findByUsername(usuario);
        if (results.length > 0) {
            const user = results[0];
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                res.json({ success: true, message: 'Bienvenido', user: user.nombre, rol: user.rol });
            } else {
                res.status(401).json({ success: false, message: 'Contraseña incorrecta' });
            }
        } else {
            res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// --- REGISTRO CON RESTRICCIÓN DE ADMIN ---
exports.register = async (req, res) => {
    const { nombre, email, usuario, password, isAdminCreation, adminSecret } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        let rolAsignado = 'cliente';

        if (isAdminCreation) {
            if (adminSecret === process.env.ADMIN_SECRET) {
                rolAsignado = 'admin';
            } else {
                return res.status(403).json({ success: false, message: 'Código de administrador inválido.' });
            }
        }

        await User.create({
            nombre, email, usuario,
            password: hashedPassword,
            rol: rolAsignado
        });

        res.status(201).json({ success: true, message: `Cuenta de ${rolAsignado} creada.` });
    } catch (err) {
        res.status(500).json({ error: 'Error al registrar.' });
    }
};

// --- OLVIDÉ MI CONTRASEÑA ---
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const [results] = await User.findByEmail(email);
        if (results.length === 0) return res.status(404).json({ message: 'Correo no registrado.' });

        const token = crypto.randomBytes(20).toString('hex');
        const expires = new Date(Date.now() + 3600000); 

        await User.saveResetToken(email, token, expires);
        const resetUrl = `http://localhost:3000/pages/reset-password.html?token=${token}`;

        await transporter.sendMail({
            to: email,
            from: `"Soporte PawZen" <${process.env.EMAIL_USER}>`, // Usamos tu correo del .env
            subject: '🐾 Recuperación de Contraseña - PawZen',
            html: `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #672e8c; border-radius: 10px;">
                    <h2 style="color: #672e8c;">Restablecer Contraseña</h2>
                    <p>Haz clic en el botón para cambiar tu clave (Vence en 1 hora):</p>
                    <a href="${resetUrl}" style="background:#672e8c; color:white; padding:10px 20px; text-decoration:none; border-radius:5px; display:inline-block;">Cambiar mi contraseña</a>
                </div>`
        });

        res.json({ success: true, message: '✨ Correo enviado con éxito.' });
    } catch (err) {
        console.error("❌ ERROR DETALLADO DE NODEMAILER:", err);
        res.status(500).json({ error: 'Error en el proceso.', detalle: err.message });
    }
};

// --- RESTABLECER CONTRASEÑA (ACTUALIZADO) ---
exports.resetPassword = async (req, res) => {
    const { token, password } = req.body;
    try {
        // 1. Verificamos si el token es válido y no ha expirado
        const [results] = await User.findByResetToken(token);
        
        if (results.length === 0) {
            return res.status(400).json({ success: false, message: 'El enlace ha expirado o es inválido.' });
        }

        const user = results[0];

        // 2. Encriptamos la nueva contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Actualizamos en la BD y limpiamos el token para que no se use de nuevo
        await User.updatePassword(user.id, hashedPassword);

        res.json({ success: true, message: '✨ Contraseña actualizada. Ya puedes iniciar sesión.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al restablecer la contraseña.' });
    }
};