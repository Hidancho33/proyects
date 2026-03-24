/**
 * 🐾 PAWZEN - ADMIN CENTRALIZED ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. VERIFICACIÓN DE SEGURIDAD ---
    const rol = localStorage.getItem('pawzen_rol');
    const path = window.location.pathname;

    if (path.includes('admin-dashboard.html') && rol !== 'admin') {
        window.location.href = 'admin-login.html';
        return;
    }

    // --- 2. LÓGICA DE LOGIN ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const usuario = document.getElementById('usuario').value;
            const password = document.getElementById('password').value;

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ usuario, password })
                });
                const data = await response.json();

                if (data.success) {
                    localStorage.setItem('pawzen_user', data.user);
                    localStorage.setItem('pawzen_rol', data.rol);
                    window.location.href = 'admin-dashboard.html';
                } else {
                    Swal.fire('Error', data.message, 'error');
                }
            } catch (error) {
                alert('🚀 El servidor no responde.');
            }
        });
    }

    // --- 3. LÓGICA DEL "OJITO" (RESTAURADO) ---
    const btnVerClave = document.getElementById('btn-ver-clave');
    const inputPassword = document.getElementById('password');
    const iconoOjo = document.getElementById('icono-ojo');

    if (btnVerClave && inputPassword) {
        btnVerClave.addEventListener('click', () => {
            const esPassword = inputPassword.type === 'password';
            inputPassword.type = esPassword ? 'text' : 'password';
            if (iconoOjo) {
                iconoOjo.classList.toggle('fa-eye');
                iconoOjo.classList.toggle('fa-eye-slash');
            }
        });
    }

    // --- 4. GESTIÓN DE PRODUCTOS ---
    const checkVariantes = document.getElementById('check-variantes');
    const contenedorVariantes = document.getElementById('contenedor-variantes');
    const formProducto = document.getElementById('formProducto');

    if (checkVariantes) {
        checkVariantes.addEventListener('change', (e) => {
            contenedorVariantes.style.display = e.target.checked ? 'block' : 'none';
        });
    }

    if (formProducto) {
    formProducto.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = formProducto.dataset.editId;
        const url = editId ? `/api/products/update/${editId}` : '/api/products/add';
        const method = editId ? 'PUT' : 'POST';

        const formData = new FormData(formProducto);
        const tieneVariantes = checkVariantes.checked ? 1 : 0;
        formData.set('tiene_variantes', tieneVariantes);

        if (tieneVariantes === 1) {
            const variantesArr = [];
            document.querySelectorAll('.variante-fila').forEach(fila => {
                const n = fila.querySelector('.var-nombre').value;
                const sk = fila.querySelector('.var-sku').value;
                const p = fila.querySelector('.var-precio').value;
                const s = fila.querySelector('.var-stock').value;
                if (n) variantesArr.push({ nombre: n, sku: sk, precio: p, stock: s });
            });
            formData.set('variantes', JSON.stringify(variantesArr));
        }

        try {
            const res = await fetch(url, { method, body: formData });
            const result = await res.json();
            
            if (result.success) {
                Swal.fire('✨ ¡Éxito!', editId ? 'Producto Actualizado' : 'Producto Guardado', 'success');
                
                // --- LAS TRES LÍNEAS QUE FALTABAN ---
                limpiarFormulario(); // Limpia los campos
                const modalEl = document.getElementById('modalProducto');
                bootstrap.Modal.getOrCreateInstance(modalEl).hide(); // CIERRA LA VENTANA
                cargarProductos(); // RECARGA LA LISTA PARA QUE APAREZCA EL NUEVO
                actualizarContadoresHome();
            } else {
                Swal.fire('Error', result.message || 'No se pudo guardar', 'error');
            }
        } catch (error) {
            Swal.fire('Error', 'No se pudo conectar con el servidor.', 'error');
        }
    });
}

    if (path.includes('admin-dashboard.html')) {
        actualizarContadoresHome();
        cargarProductos();
    }
});

// --- NAVEGACIÓN ---
window.showSection = (sectionId) => {
    // Añadimos 'reservas' a la lista oficial
    const sections = ['inicio', 'testimonios', 'productos', 'pedidos', 'reservas'];
    
    sections.forEach(sec => {
        const el = document.getElementById('section-' + sec);
        const link = document.getElementById('link-' + sec);
        
        if (el) {
            // Si la sección coincide con el clic, se muestra, si no, se oculta
            el.style.display = (sec === sectionId) ? 'block' : 'none';
        }
        
        if (link) {
            // Iluminamos el botón activo
            if (sec === sectionId) link.classList.add('active-admin');
            else link.classList.remove('active-admin');
        }
    });

    // Títulos de la parte superior
    const titles = { 
        'inicio': 'Resumen Operativo', 
        'pedidos': 'Gestión de Pedidos', 
        'productos': 'Inventario de Productos', 
        'testimonios': 'Moderación de Comentarios',
        'reservas': 'Administración de Servicios' 
    };
    
    const titleEl = document.getElementById('section-title');
    if (titleEl) titleEl.innerText = titles[sectionId];

    // Carga de datos automática al entrar a cada sección
    if (sectionId === 'inicio') actualizarContadoresHome();
    if (sectionId === 'productos') cargarProductos();
    if (sectionId === 'pedidos') cargarPedidos();
    if (sectionId === 'testimonios') cargarTestimonios();
    if (sectionId === 'reservas') {
        cargarCatalogoServicios();
        cargarGestionReservas();
    }
};

// --- TESTIMONIOS (MANTENIENDO TU CONFIGURACIÓN) ---
async function cargarTestimonios() {
    try {
        const res = await fetch('/api/testimonios');
        const testimonios = await res.json();
        const tabla = document.getElementById('tabla-testimonios-cuerpo');
        if (!tabla) return;
        tabla.innerHTML = '';
        testimonios.forEach(t => {
            let stars = '';
            for (let i = 1; i <= 5; i++) stars += `<i class="${i <= t.estrellas ? 'fas' : 'far'} fa-star text-warning small"></i>`;
            tabla.innerHTML += `
                <tr class="align-middle">
                    <td><div class="fw-bold">${t.nombre_cliente}</div><div>${stars}</div></td>
                    <td><div class="small">${t.comentario}</div>
                        ${t.respuesta_admin ? `<div class="mt-1 p-2 bg-light border-start border-3 border-primary small italic"><strong>Respuesta:</strong> ${t.respuesta_admin}</div>` : ''}
                    </td>
                    <td>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" ${t.activo ? 'checked' : ''} onchange="moderarTestimonio(${t.id}, this.checked, '${t.respuesta_admin || ''}')">
                        </div>
                    </td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-primary" onclick="abrirModalRespuesta(${t.id}, '${t.respuesta_admin || ''}', ${t.activo})"><i class="fas fa-reply"></i></button>
                        <button class="btn btn-sm btn-outline-danger" onclick="eliminarTestimonio(${t.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>`;
        });
    } catch (e) { console.error(e); }
}

window.moderarTestimonio = async (id, activo, respuesta = '') => {
    try {
        await fetch(`/api/testimonios/update/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ activo: activo ? 1 : 0, respuesta_admin: respuesta })
        });
        cargarTestimonios();
    } catch (e) { }
};

window.abrirModalRespuesta = async (id, respuestaActual, activoActual) => {
    const { value: texto } = await Swal.fire({
        title: 'Responder',
        input: 'textarea',
        inputValue: respuestaActual,
        showCancelButton: true,
        confirmButtonColor: '#672e8c'
    });
    if (texto !== undefined) window.moderarTestimonio(id, activoActual, texto);
};

// --- PRODUCTOS (CON LOGÍSTICA E IMÁGENES COMPLEMENTARIAS) ---
async function cargarProductos() {
    try {
        const res = await fetch('/api/products/all');
        const productos = await res.json();
        const tabla = document.getElementById('tabla-productos-cuerpo');
        if (!tabla) return;
        
        tabla.innerHTML = ''; // Limpiamos la tabla

        for (const p of productos) {
            // Obtenemos variantes para calcular stock y estados
            const resV = await fetch(`/api/products/variantes/${p.id}`);
            const vars = await resV.json();
            
            let stockTotal = vars.reduce((acc, v) => acc + Number(v.stock_variante || 0), 0);
            let variantesEnCero = vars.filter(v => Number(v.stock_variante) === 0).length;
            let algunaBajoStock = vars.some(v => Number(v.stock_variante) < 10 && Number(v.stock_variante) > 0);

            // 1. Lógica de etiquetas (Badges) para la vista
            let badgeStock = '';
            let estadoFiltro = '';

            if (stockTotal === 0) {
                badgeStock = '<span class="badge bg-danger">🚫 Agotado (Todas)</span>';
                estadoFiltro = 'agotado';
            } else if (variantesEnCero > 0) {
                badgeStock = `<span class="badge bg-warning text-dark">⚠️ Agotadas algunas (${variantesEnCero})</span>`;
                estadoFiltro = 'parcial';
            } else if (algunaBajoStock) {
                badgeStock = '<span class="badge bg-warning text-dark">📉 Bajo Stock (<10)</span>';
                estadoFiltro = 'bajo';
            } else {
                badgeStock = `<span class="badge bg-success">✅ Stock: ${stockTotal}</span>`;
                estadoFiltro = 'bueno';
            }

            // 2. Insertamos la fila con los DATA necesarios para filtrar
            tabla.innerHTML += `
                <tr class="align-middle producto-item" 
                    data-nombre="${p.nombre.toLowerCase()}" 
                    data-sku="${p.sku ? p.sku.toLowerCase() : ''}" 
                    data-cat="${p.categoria}" 
                    data-status="${estadoFiltro}">
                    
                    <td><img src="/uploads/productos/${p.imagen_portada}" width="45" class="rounded" onerror="this.src='../assets/img/logo-solo.webp'"></td>
                    <td class="small">${p.sku || '---'}</td>
                    <td>
                        <div class="fw-bold">${p.nombre}</div>
                        <div class="mt-1">${badgeStock}</div>
                    </td>
                    <td><span class="badge bg-light text-dark border">${p.categoria || 'Sin categoría'}</span></td>
                    <td class="text-center">
                        <div class="form-check form-switch d-inline-block">
                            <input class="form-check-input" type="checkbox" ${p.activo ? 'checked' : ''} 
                                onchange="window.toggleEstadoProducto(${p.id}, this.checked)">
                        </div>
                    </td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-primary" onclick="window.prepararEdicion(${p.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="window.eliminarProducto(${p.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>`;
        }
    } catch (e) {
        console.error("Error cargando productos:", e);
    }
};

window.prepararEdicion = async (id) => {
    try {
        const res = await fetch('/api/products/all');
        const productos = await res.json();
        const p = productos.find(item => item.id == id);
        
        if (!p) return Swal.fire('Error', 'No se encontró el producto', 'error');

        limpiarFormulario();
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Llenamos los campos (verifica que estos IDs existan en tu HTML)
        document.getElementById('prod-nombre').value = p.nombre || '';
        document.getElementById('prod-sku').value = p.sku || '';
        document.getElementById('prod-categoria').value = p.categoria || '';
        document.getElementById('prod-desc').value = p.descripcion || '';
        
        // Videos
        if(document.getElementById('prod-vid-1')) document.getElementById('prod-vid-1').value = p.video_url_1 || '';
        if(document.getElementById('prod-vid-2')) document.getElementById('prod-vid-2').value = p.video_url_2 || '';
        if(document.getElementById('prod-vid-3')) document.getElementById('prod-vid-3').value = p.video_url_3 || '';

        // Variantes
        const checkVar = document.getElementById('check-variantes');
        if (p.tiene_variantes) {
            checkVar.checked = true;
            document.getElementById('contenedor-variantes').style.display = 'block';
            const resV = await fetch(`/api/products/variantes/${id}`);
            const vars = await resV.json();
            const lista = document.getElementById('lista-variantes');
            lista.innerHTML = '';
            vars.forEach(v => {
                window.agregarFilaVariante(v.nombre_variante, v.sku_variante, v.precio_variante, v.stock_variante);
            });
        }

        formProducto.dataset.editId = id;
        document.getElementById('btn-submit-producto').innerText = "Actualizar Producto";

        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalProducto')).show();
    } catch (e) { 
        console.error(e);
        Swal.fire('Error', 'No se pudo cargar la edición', 'error');
    }
};

window.agregarFilaVariante = (nombre = '', sku = '', precio = '', stock = '') => {
    const lista = document.getElementById('lista-variantes');
    if (!lista) return;
    const div = document.createElement('div');
    div.className = 'row g-2 mb-2 variante-fila';
    div.innerHTML = `
        <div class="col-4"><input type="text" class="form-control form-control-sm var-nombre" value="${nombre}" required></div>
        <div class="col-3"><input type="text" class="form-control form-control-sm var-sku" value="${sku}"></div>
        <div class="col-3"><input type="number" class="form-control form-control-sm var-precio" value="${precio}" required></div>
        <div class="col-1"><input type="number" class="form-control form-control-sm var-stock" value="${stock}" required></div>
        <div class="col-1"><button type="button" class="btn btn-sm btn-danger w-100" onclick="this.parentElement.parentElement.remove()">×</button></div>`;
    lista.appendChild(div);
};

// --- UTILIDADES ---
// --- ACTUALIZACIÓN DE ESTADÍSTICAS DETALLADAS ---
async function actualizarContadoresHome() {
    try {
        const response = await fetch('/api/auth/dashboard/stats');
        const result = await response.json();

        if (result.success) {
            const stats = result.data;

            // Función de seguridad: solo escribe si el ID existe en el HTML
            const setTxt = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.innerText = val || 0;
            };

            // 🛒 Pedidos
            setTxt('pedidos-totales', stats.pedidos.totales);
            setTxt('pedidos-pendientes', stats.pedidos.pendientes);
            setTxt('pedidos-pagados', stats.pedidos.pagados);

            // 📦 Inventario
            setTxt('productos-totales', stats.productos.totales);
            setTxt('productos-agotados', stats.productos.con_agotados);
            setTxt('productos-bajo-stock', stats.productos.bajo_stock);

            // 🐕 Reservas (Sincronizado con tus nuevos IDs y estados)
            if (stats.servicios) {
                const s = stats.servicios;
                setTxt('servicios-totales', s.totales);
                setTxt('serv-posibles', s.posibles);
                setTxt('serv-confirmadas', s.confirmadas);
                setTxt('serv-finalizadas', s.finalizadas);
                setTxt('serv-canceladas', s.canceladas);
            }

            // 💬 Testimonios
            setTxt('testimonios-totales', stats.testimonios.totales);
            setTxt('testimonios-pendientes', stats.testimonios.pendientes);
            setTxt('testimonios-respondidos', stats.testimonios.respondidos);
        }
    } catch (e) {
        console.error("Error al actualizar indicadores:", e);
    }
}

function limpiarFormulario() {

    const f = document.getElementById('formProducto'); 

    if (f) {

        f.reset();

        // Limpiamos el ID de edición para que no crea que está editando siempre

        f.removeAttribute('data-edit-id'); 

        if (f.dataset) delete f.dataset.editId;

    }

    

    // Cambiamos el texto del botón al original

    const btnSubmit = document.getElementById('btn-submit-producto');

    if (btnSubmit) btnSubmit.innerText = "Guardar en Inventario";

    

    // Ocultamos la sección de variantes

    const contenedorVars = document.getElementById('contenedor-variantes');

    if (contenedorVars) contenedorVars.style.display = 'none';

    

    // Limpiamos la lista de variantes visuales

    const listaVars = document.getElementById('lista-variantes');

    if (listaVars) listaVars.innerHTML = '';



    // Desmarcamos el check de variantes

    const checkVar = document.getElementById('check-variantes');

    if (checkVar) checkVar.checked = false;

}

window.cerrarSesion = () => { localStorage.clear(); window.location.href = 'admin-login.html'; };

// --- FUNCIÓN RECUPERAR CONTRASEÑA (NODEMAILER) ---
window.solicitarRecuperacion = async () => {
    const { value: email } = await Swal.fire({
        title: 'Recuperar Acceso Staff',
        text: 'Ingresa tu correo vinculado para enviarte el link de acceso.',
        input: 'email',
        inputPlaceholder: 'tu-correo@pawzen.co',
        showCancelButton: true,
        confirmButtonColor: '#672e8c',
        cancelButtonText: 'Cancelar',
        confirmButtonText: 'Enviar Link'
    });

    if (email) {
        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();

            if (data.success) {
                Swal.fire('¡Enviado!', 'Revisa tu bandeja de entrada', 'success');
            } else {
                Swal.fire('Error', data.message || 'No se pudo procesar', 'error');
            }
        } catch (e) {
            Swal.fire('Error', 'El servidor de correo no responde.', 'error');
        }
    }
};

window.cambiarEstadoPedido = async (pedidoId, nuevoEstado) => {
    try {
        const res = await fetch(`/api/orders/update-status/${pedidoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });
        const data = await res.json();
        if (data.success) {
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: `Estado: ${nuevoEstado}`, showConfirmButton: false, timer: 2000 });
            actualizarContadoresHome();
        }
    } catch (error) { Swal.fire('Error', 'No se pudo actualizar.', 'error'); }
};

// --- 👁️ EL OJITO AHORA SÍ FUNCIONA (DETALLE REAL) ---
window.verDetallePedido = async (id, numero) => {
    Swal.fire({
        title: 'Buscando datos...',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
    });

    try {
        const res = await fetch(`/api/orders/details/${id}`);
        const datos = await res.json();

        if (!datos || datos.length === 0) {
            return Swal.fire('Atención', 'No hay productos registrados para este pedido.', 'warning');
        }

        // Extraemos la dirección del primer registro (todos tienen la misma)
        const direccionReal = datos[0].direccion || 'No especificada';
        const ciudadReal = datos[0].ciudad || '';
        const deptoReal = datos[0].departamento || '';

        // Construimos la lista de artículos
        let articulosHtml = '<div class="text-start">';
        datos.forEach(item => {
            articulosHtml += `
                <div class="mb-2 p-2 border-bottom">
                    <div class="fw-bold text-purple">${item.nombre_producto}</div>
                    <div class="small text-muted">Variante: ${item.nombre_variante || 'Estándar'}</div>
                    <div class="d-flex justify-content-between mt-1">
                        <span>Cant: ${item.cantidad}</span>
                        <span class="fw-bold">$${parseFloat(item.precio_unitario * item.cantidad).toLocaleString()}</span>
                    </div>
                </div>`;
        });
        articulosHtml += '</div>';

        // Mostramos la ventana final con TODO
        Swal.fire({
            title: `PEDIDO ${numero}`,
            html: `
            <div class="p-2">
                <div class="text-start mb-4 p-3 bg-light rounded border-start border-4 border-success">
                    <h6 class="fw-bold mb-1 text-success">
                        <i class="fas fa-truck me-2"></i>DATOS DE DESPACHO:
                    </h6>
                    <p class="mb-0 text-dark"><strong>Dirección:</strong> ${direccionReal}</p>
                    <p class="mb-0 text-muted small">${ciudadReal}, ${deptoReal}</p>
                </div>
                
                <h6 class="text-start fw-bold mb-2">Artículos:</h6>
                ${articulosHtml}
            </div>
        `,
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#672e8c'
        });

    } catch (error) {
        console.error("Error al ver detalle:", error);
        Swal.fire('Error', 'No pudimos conectar con el servidor para ver el detalle.', 'error');
    }
};

// FUNCIÓN PARA FILTRAR
window.filtrarPedidosPorEstado = () => {
    const filtro = document.getElementById('filtro-estado-pedidos').value;
    const filas = document.querySelectorAll('.pedido-fila');

    filas.forEach(fila => {
        const estadoFila = fila.getAttribute('data-estado'); // Lee el data-estado que pusimos arriba
        
        if (filtro === 'todos' || estadoFila === filtro) {
            fila.style.display = '';
        } else {
            fila.style.display = 'none';
        }
    });
};

async function cargarReservas() {
    const tabla = document.getElementById('tabla-reservas-cuerpo');
    if (tabla) tabla.innerHTML = '<tr><td colspan="6" class="text-center">Cargando reservas...</td></tr>';
    console.log("Sección de reservas lista.");
}

window.mostrarModalNuevoServicio = () => {
    // Esto busca el modal por su ID y le dice a Bootstrap que lo abra
    const modalEl = document.getElementById('modalServicio');
    if (modalEl) {
        const modal = new bootstrap.Modal(modalEl);
        document.getElementById('formServicio').reset(); // Limpia los campos
        modal.show();
    } else {
        console.error("No encontré el modal con ID 'modalServicio'");
    }
};

// --- LÓGICA PARA ENVIAR EL FORMULARIO AL BACKEND ---
document.getElementById('formServicio').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const form = e.target;
    const editId = form.dataset.editId; 
    
    const url = editId ? `/api/services/update/${editId}` : '/api/services/add';
    const method = 'POST'; 

    const formData = new FormData(form);

    try {
        const res = await fetch(url, { method, body: formData });
        const result = await res.json();

        if (result.success) {
            Swal.fire('✨ ¡Éxito!', editId ? 'Servicio actualizado' : 'Servicio guardado', 'success');
            
            // LIMPIEZA: Devolvemos el modal a su estado original
            form.reset();
            delete form.dataset.editId; 
            document.getElementById('modalServicioLabel').innerText = "🐾 Nuevo Servicio";
            
            const modalEl = document.getElementById('modalServicio');
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
            
            cargarCatalogoServicios();
        } else {
            Swal.fire('Error', result.message || 'Error en la operación', 'error');
        }
    } catch (error) {
        console.error("Error:", error);
        Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
});


async function cargarCatalogoServicios() {
    try {
        const res = await fetch('/api/services/all');
        const servicios = await res.json();
        const tabla = document.getElementById('tabla-reservas-cuerpo');

        if (!tabla) return;
        tabla.innerHTML = ''; // Limpia la tabla para no duplicar datos

        servicios.forEach(s => {
            // Empaquetamos los datos para el botón de Editar
            const servicioData = encodeURIComponent(JSON.stringify(s));
            
            // Definimos la ruta de la imagen antes para evitar errores de comillas en el HTML
            const rutaImagen = s.imagen_servicio ? `/uploads/servicios/${s.imagen_servicio}` : '../assets/img/logo-solo.webp';

            tabla.innerHTML += `
                <tr class="align-middle" data-especie="${s.especie}">
                    <td>
                        <img src="${rutaImagen}" 
                             width="50" height="50" class="rounded-circle shadow-sm" 
                             onerror="this.src='../assets/img/logo-solo.webp'">
                    </td>
                    <td class="fw-bold">${s.nombre}</td>
                    <td>
                        <div class="small text-muted">${s.descripcion}</div>
                        <span class="badge bg-light text-dark border small">${s.especie}</span>
                    </td>
                    <td class="fw-bold text-success">
                        $${parseFloat(s.precio_base || 0).toLocaleString()}
                    </td>
                    <td class="text-end">
                        <div class="d-flex gap-2 justify-content-end">
                            <button class="btn btn-sm btn-outline-primary" onclick="editarServicio('${servicioData}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="eliminarServicio(${s.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>`;
        });
    } catch (e) {
        console.error("Error al cargar el catálogo de servicios:", e);
    }
}

// --- FILTRAR SERVICIOS EN LA TABLA ---
window.filtrarServicios = () => {
    const filtro = document.getElementById('filtro-especie-servicios').value;
    const filas = document.querySelectorAll('#tabla-reservas-cuerpo tr');

    filas.forEach(fila => {
        const especieFila = fila.dataset.especie;
        if (filtro === "Todos" || especieFila === filtro) {
            fila.style.display = '';
        } else {
            fila.style.display = 'none';
        }
    });
};

// --- ELIMINAR SERVICIO ---
window.eliminarServicio = async (id) => {
    const confirmacion = await Swal.fire({
        title: '¿Estás seguro?',
        text: "El servicio se desactivará del catálogo",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });

    if (confirmacion.isConfirmed) {
        try {
            const res = await fetch(`/api/services/delete/${id}`, { method: 'DELETE' });
            const result = await res.json();
            if (result.success) {
                Swal.fire('Eliminado', 'Servicio quitado con éxito', 'success');
                cargarCatalogoServicios(); 
            }
        } catch (error) {
            Swal.fire('Error', 'No se pudo eliminar el servicio', 'error');
        }
    }
};

// --- PREPARAR EDICIÓN (Cargar datos en el modal) ---
window.editarServicio = (servicioJson) => {
    const s = JSON.parse(decodeURIComponent(servicioJson));
    
    document.getElementById('modalServicioLabel').innerText = "✏️ Editar Servicio";
    document.getElementById('ser-nombre').value = s.nombre;
    document.getElementById('ser-desc').value = s.descripcion;
    document.getElementById('ser-especie').value = s.especie;
    document.getElementById('ser-precio').value = s.precio_base;
    
    // Guardamos el ID en el formulario para que el submit sepa que es EDITAR
    document.getElementById('formServicio').dataset.editId = s.id.toString().replace(':', '');
    
    const modalEl = document.getElementById('modalServicio');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
};

async function cargarGestionReservas() {
    try {
        const res = await fetch('/api/reservas/all');
        const reservas = await res.json();
        const tabla = document.getElementById('tabla-gestion-reservas');
        if (!tabla) return;

        tabla.innerHTML = '';

        reservas.forEach(r => {
            // Formatear fechas para que se vean bonitas
            const fInicio = new Date(r.fecha_inicio).toLocaleDateString();
            const fFin = new Date(r.fecha_fin).toLocaleDateString();

            tabla.innerHTML += `
                <tr>
                    <td>
                        <div class="fw-bold">${r.cliente_nombre}</div>
                        <a href="https://wa.me/${r.cliente_whatsapp}" target="_blank" class="badge bg-success text-decoration-none">
                            <i class="fab fa-whatsapp"></i> WhatsApp
                        </a>
                    </td>
                    <td>${r.mascota_nombre} <span class="badge bg-light text-dark border small">${r.mascota_especie}</span></td>
                    <td>${r.servicio_nombre}</td>
                    <td><small>${fInicio} al ${fFin}</small></td>
                    <td class="fw-bold">$${parseFloat(r.total_estimado).toLocaleString()}</td>
                    <td>
                        <select class="form-select form-select-sm" onchange="cambiarEstadoReserva(${r.id}, this.value)">
                            <option value="Pendiente" ${r.estado === 'Pendiente' ? 'selected' : ''}>⏳ Pendiente</option>
                            <option value="Confirmada" ${r.estado === 'Confirmada' ? 'selected' : ''}>✅ Confirmada</option>
                            <option value="Finalizada" ${r.estado === 'Finalizada' ? 'selected' : ''}>🏁 Finalizada</option>
                            <option value="Cancelada" ${r.estado === 'Cancelada' ? 'selected' : ''}>❌ Cancelada</option>
                        </select>
                    </td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-info" onclick="verDetalleReserva(${r.id})"><i class="fas fa-eye"></i></button>
                    </td>
                </tr>`;
        });
    } catch (e) {
        console.error("Error cargando gestión de reservas:", e);
    }
}

// Función para cambiar el estado desde el selector
window.cambiarEstadoReserva = async (id, nuevoEstado) => {
    try {
        await fetch(`/api/reservas/update/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });
        Swal.fire('Actualizado', `Reserva marcada como ${nuevoEstado}`, 'success');
        actualizarContadoresHome(); // Para que el Dashboard se refresque también
    } catch (e) {
        Swal.fire('Error', 'No se pudo cambiar el estado', 'error');
    }
};

// LÓGICA PARA FILTRAR LAS SOLICITUDES
window.filtrarGestionReservas = () => {
    const busqueda = document.getElementById('buscar-reserva-cliente').value.toLowerCase();
    const estado = document.getElementById('filtro-reserva-estado').value;
    const filas = document.querySelectorAll('#tabla-gestion-reservas tr');

    filas.forEach(fila => {
        const nombreCliente = fila.querySelector('td:first-child').innerText.toLowerCase();
        const estadoReserva = fila.querySelector('select').value;
        
        const coincideNombre = nombreCliente.includes(busqueda);
        const coincideEstado = (estado === 'todos' || estadoReserva === estado);

        fila.style.display = (coincideNombre && coincideEstado) ? '' : 'none';
    });
};

// LÓGICA PARA EL OJITO (VER DETALLE)
window.verDetalleReserva = async (id) => {
    try {
        const res = await fetch('/api/reservas/all');
        const reservas = await res.json();
        const r = reservas.find(item => item.id == id);

        Swal.fire({
            title: `📋 Detalle de Reserva #${r.id}`,
            html: `
                <div class="text-start">
                    <p><strong>Cliente:</strong> ${r.cliente_nombre}</p>
                    <p><strong>Mascota:</strong> ${r.mascota_nombre} (${r.mascota_especie})</p>
                    <p><strong>Servicio:</strong> ${r.servicio_nombre}</p>
                    <p><strong>Notas:</strong> ${r.notas_adicionales || 'Sin notas'}</p>
                    <p class="text-center fw-bold text-primary">Total: $${parseFloat(r.total_estimado).toLocaleString()}</p>
                </div>
            `,
            confirmButtonColor: '#672e8c'
        });
    } catch (e) {
        console.error(e);
    }
};

// Agrega "window." al principio para que el HTML pueda "verla"
window.eliminarTestimonio = async (id) => {
    const confirmacion = await Swal.fire({
        title: '¿Estás seguro?',
        text: "¡El testimonio se borrará para siempre!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar'
    });

    if (confirmacion.isConfirmed) {
        try {
            // REVISA ESTA RUTA: Debe coincidir con tu Backend
            const res = await fetch(`/api/testimonios/delete/${id}`, { method: 'DELETE' });
            const result = await res.json();
            
            if (result.success) {
                Swal.fire('¡Borrado!', 'El testimonio ha sido eliminado.', 'success');
                cargarTestimonios();
                actualizarContadoresHome();
            } else {
                Swal.fire('Error', 'No se pudo eliminar el dato.', 'error');
            }
        } catch (e) {
            Swal.fire('Error', 'El servidor no responde.', 'error');
        }
    }
};

// --- 💬 TESTIMONIOS ---
window.filtrarTestimonios = () => {
    const busqueda = document.getElementById('buscar-testimonio').value.toLowerCase();
    const filas = document.querySelectorAll('#tabla-testimonios-cuerpo tr');
    filas.forEach(fila => {
        const nombre = fila.querySelector('td:first-child').innerText.toLowerCase();
        fila.style.display = nombre.includes(busqueda) ? '' : 'none';
    });
};

// --- 📦 PRODUCTOS ---
window.eliminarProducto = async (id) => {
    const confirmacion = await Swal.fire({
        title: '¿Eliminar producto?',
        text: "Se borrará permanentemente del inventario.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar'
    });

    if (confirmacion.isConfirmed) {
        try {
            const res = await fetch(`/api/products/delete/${id}`, { method: 'DELETE' });
            const result = await res.json();
            if (result.success) {
                Swal.fire('Eliminado', 'Producto borrado con éxito', 'success');
                cargarProductos();
                actualizarContadoresHome();
            }
        } catch (e) {
            Swal.fire('Error', 'No se pudo eliminar el producto', 'error');
        }
    }
};

// ESTE ES EL FILTRO NUEVO CON BUSCADOR Y NIVEL DE STOCK
window.filtrarProductosAdmin = () => {
    const busqueda = document.getElementById('admin-filtro-nombre').value.toLowerCase();
    const filtroStock = document.getElementById('admin-filtro-stock').value;
    
    document.querySelectorAll('.producto-item').forEach(fila => {
        const nombre = (fila.dataset.nombre || "").toLowerCase();
        const sku = (fila.dataset.sku || "").toLowerCase();
        const estadoStock = fila.dataset.status || ""; // Este lo creamos en cargarProductos

        const coincideBusqueda = nombre.includes(busqueda) || sku.includes(busqueda);
        const coincideStock = (filtroStock === 'todos' || estadoStock === filtroStock);

        if (coincideBusqueda && coincideStock) {
            fila.style.display = "";
        } else {
            fila.style.display = "none";
        }
    });
};

// Función para abrir el modal (Agrégala también)
window.mostrarModalNuevoProducto = () => {
    limpiarFormulario();
    const modalEl = document.getElementById('modalProducto');
    if (modalEl) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    }
};

window.toggleEstadoProducto = async (id, activo) => {
    try {
        const res = await fetch(`/api/products/toggle-status/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ activo: activo ? 1 : 0 })
        });
        const result = await res.json();
        
        if (result.success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: activo ? 'Producto activado' : 'Producto desactivado',
                showConfirmButton: false,
                timer: 1500
            });
        }
    } catch (e) {
        console.error("Error al cambiar estado:", e);
        Swal.fire('Error', 'No se pudo cambiar el estado del producto', 'error');
    }
};

window.cambiarEstadoPedido = async (pedidoId, nuevoEstado) => {
    try {
        const res = await fetch(`/api/orders/update-status/${pedidoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });
        const data = await res.json();

        if (data.success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: `Pedido marcado como ${nuevoEstado}`,
                showConfirmButton: false,
                timer: 2000
            });
            actualizarContadoresHome(); // Para que el resumen de arriba se actualice
        }
    } catch (error) {
        Swal.fire('Error', 'No se pudo actualizar el estado', 'error');
    }
};

async function cargarPedidos() {
    try {
        const res = await fetch('/api/orders/all'); 
        const pedidos = await res.json();
        const tablaPedidos = document.getElementById('tabla-pedidos-cuerpo');
        if (!tablaPedidos) return;
        
        tablaPedidos.innerHTML = ''; 

        pedidos.forEach(p => {
            const estadoLimpio = (p.estado) ? p.estado.trim() : 'Pendiente';

            tablaPedidos.innerHTML += `
                <tr class="pedido-fila" data-estado="${estadoLimpio}">
                    <td class="fw-bold">${p.numero_pedido}</td>
                    <td>
                        <div class="fw-bold">${p.cliente_nombre}</div>
                        <a href="https://wa.me/57${p.cliente_whatsapp}" target="_blank" class="text-decoration-none small">
                            <i class="fab fa-whatsapp text-success"></i> ${p.cliente_whatsapp}
                        </a>
                    </td>
                    <td>
                        <div class="small fw-bold">${p.ciudad}</div>
                        <div class="small text-muted">${p.departamento}</div>
                    </td>
                    <td class="text-center">1</td>
                    <td class="fw-bold">$${parseFloat(p.total).toLocaleString()}</td>
                    <td>
                        <select class="form-select form-select-sm" onchange="window.cambiarEstadoPedido(${p.id}, this.value)">
                            <option value="Pendiente" ${estadoLimpio === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                            <option value="Pagado" ${estadoLimpio === 'Pagado' ? 'selected' : ''}>Pagado</option>
                        </select>
                    </td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-primary" onclick="window.verDetallePedido(${p.id}, '${p.numero_pedido}')">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>`;
        });
    } catch (e) { console.error("Error:", e); }
}

window.verDetallePedido = async (id, numero) => {
    Swal.fire({ title: 'Cargando...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const res = await fetch(`/api/orders/details/${id}`);
        const datos = await res.json();

        if (!datos.length) return Swal.fire('Aviso', 'Sin detalles', 'info');

        let htmlProd = '';
        datos.forEach(item => {
            htmlProd += `
                <div class="d-flex justify-content-between border-bottom py-2">
                    <span>${item.nombre_producto} (x${item.cantidad})</span>
                    <span class="fw-bold">$${(item.precio_unitario * item.cantidad).toLocaleString()}</span>
                </div>`;
        });

        Swal.fire({
            title: `Pedido ${numero}`,
            html: `
                <div class="text-start">
                    <div class="bg-light p-3 rounded mb-3">
                        <h6 class="fw-bold text-success">🏠 Dirección de envío:</h6>
                        <p class="mb-0">${datos[0].direccion || 'No registrada'}</p>
                        <small>${datos[0].ciudad}, ${datos[0].departamento}</small>
                    </div>
                    <h6>🛒 Productos:</h6>
                    ${htmlProd}
                </div>`,
            confirmButtonColor: '#672e8c'
        });
    } catch (error) { Swal.fire('Error', 'No se pudo conectar', 'error'); }
};