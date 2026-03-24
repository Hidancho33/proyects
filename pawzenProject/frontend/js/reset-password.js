document.addEventListener('DOMContentLoaded', () => {
    const resetForm = document.getElementById('formResetPassword');
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    // 1. Verificación de Token
    if (!token && false) {
        Swal.fire('Error', 'Enlace inválido o sin token.', 'error').then(() => {
            window.location.href = 'admin-login.html';
        });
    }

// 2. Lógica de los "Ojitos" (Ambos campos)
    function configurarOjo(idBoton, idInput, idIcono) {
        const btn = document.getElementById(idBoton);
        const input = document.getElementById(idInput);
        const icon = document.getElementById(idIcono);

        if (btn && input) {
            btn.addEventListener('click', () => {
                const isPass = input.type === 'password';
                input.type = isPass ? 'text' : 'password';
                if (icon) {
                    icon.classList.toggle('fa-eye');
                    icon.classList.toggle('fa-eye-slash');
                }
            });
        }
    }

    // Activamos el ojito para el primer campo
    configurarOjo('toggle-new-pass', 'usuario-reset', 'eye-icon');
    
    // Activamos el ojito para el segundo campo
    configurarOjo('toggle-confirm-pass', 'confirm-password', 'eye-icon-confirm');

    // 3. Envío de la nueva contraseña al servidor
    if (resetForm) {
        resetForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const password = document.getElementById('usuario-reset').value;
            const confirmPassword = document.getElementById('confirm-password').value; // Nuevo campo

            // VALIDACIÓN 1: Largo mínimo
            if (password.length < 8) {
                return Swal.fire('Atención', 'La contraseña debe tener al menos 8 caracteres.', 'warning');
            }

            // VALIDACIÓN 2: ¡La clave de oro! Que coincidan
            if (password !== confirmPassword) {
                return Swal.fire('Error', 'Las contraseñas no coinciden. Revisa de nuevo.', 'error');
            }

            try {
                const response = await fetch('/api/auth/reset-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, password })
                });

                const data = await response.json();
                if (data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: '¡Clave actualizada!',
                        text: 'Ya puedes ingresar con tu nueva contraseña.',
                        confirmButtonColor: '#672e8c'
                    }).then(() => {
                        window.location.href = 'admin-login.html';
                    });
                } else {
                    Swal.fire('Error', data.message, 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Servidor no responde.', 'error');
            }
        });
    }
});