let costoEnvio = 0;

// municipios 
const municipios = {
    valle: ["Cali", "Palmira", "Buga", "Jamundí"],
    antioquia: ["Medellín", "Envigado", "Itagüí"],
    cundinamarca: ["Bogotá", "Chía", "Soacha"]
};

// 1. Cargar municipios
function cargarMunicipios() {
    const depto = document.getElementById('select-departamento').value;
    const comboMuni = document.getElementById('select-municipio');
    comboMuni.innerHTML = '<option value="" selected disabled>Selecciona...</option>';
    if (municipios[depto]) {
        municipios[depto].forEach(m => {
            let opt = document.createElement('option');
            opt.value = m.toLowerCase();
            opt.innerText = m;
            comboMuni.appendChild(opt);
        });
        comboMuni.disabled = false;
    }
}

// 2. Costo envío
function calcularCostoFinal() {
    const muni = document.getElementById('select-municipio').value;
    costoEnvio = (muni === "cali") ? 12000 : 20000;
    document.getElementById('envio-precio').innerText = `$${costoEnvio.toLocaleString()}`;
    renderizarCarrito();
}

// 3. MOSTRAR PRODUCTOS (CON BOTÓN ELIMINAR CORREGIDO)
function renderizarCarrito() {
    const lista = document.getElementById('lista-carrito');
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito.length === 0) {
        lista.innerHTML = `<div class="text-center p-5 bg-white rounded-4 shadow-sm border">
            <h4 class="fw-bold">Tu carrito está vacío 🐾</h4>
            <a href="shop.html" class="btn btn-finalizar-paw mt-2 px-4">Ir a la Tienda</a>
        </div>`;
        return;
    }

    let html = "";
    let subtotal = 0;

    carrito.forEach((item) => {
        subtotal += item.precio * item.cantidad;
        html += `
            <div class="d-flex align-items-center mb-3 p-3 cart-item shadow-sm">
                <img src="${item.imagen || '../assets/img/placeholder.png'}" width="90" height="90" class="rounded me-3">
                <div class="flex-grow-1">
                    <h6 class="mb-1 fw-bold text-dark">${item.nombre}</h6>
                    <small class="text-muted">Cant: ${item.cantidad}</small>
                </div>
                <div class="text-end">
                    <div class="fw-bold h5 mb-1 text-purple">$${(item.precio * item.cantidad).toLocaleString()}</div>
                    <button class="btn btn-sm text-danger" onclick="eliminarDelCarrito(${item.id}, ${item.variante_id || 'null'})">
                        <i class="fas fa-trash-alt"></i> Eliminar
                    </button>
                </div>
            </div>`;
    });

    lista.innerHTML = html;
    document.getElementById('subtotal-carrito').innerText = `$${subtotal.toLocaleString()}`;
    document.getElementById('total-carrito').innerText = `$${(subtotal + costoEnvio).toLocaleString()}`;
}

// 🗑️ ELIMINAR PRODUCTO (CORREGIDO)
window.eliminarDelCarrito = (id, varianteId = null) => {
    // 1. Obtenemos el carrito actual
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    // 2. Filtramos para eliminar SOLO el producto que coincida con ID Y VARIANTE
    // Usamos el índice para estar 100% seguros de borrar solo una unidad si hay repetidos
    const index = carrito.findIndex(item => 
        item.id === id && (item.variante_id == varianteId || (!item.variante_id && !varianteId))
    );

    if (index !== -1) {
        carrito.splice(index, 1); // Elimina solo el elemento encontrado
    }

    // 3. Guardamos los cambios y refrescamos la vista
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderizarCarrito();
    
    // Actualizamos el contador del menú si existe la función
    if (typeof actualizarContadorCarrito === 'function') {
        actualizarContadorCarrito();
    }
};

// 4. FINALIZAR COMPRA (CON VENTANA FLOTANTE Y NOMBRES DE DB)
async function finalizarCompra() {
    const nombre = document.getElementById('cliente-nombre').value;
    const whatsapp = document.getElementById('cliente-whatsapp').value;
    const depto = document.getElementById('select-departamento').value;
    const muni = document.getElementById('select-municipio').value;
    const direccion = document.getElementById('cliente-direccion').value; // 👈 CRÍTICO

    if (!nombre || !whatsapp || !depto || !muni || !direccion) {
        return Swal.fire('¡Faltan datos!', 'Llena la dirección de envío para continuar.', 'warning');
    }

    const datosPedido = {
        cliente: { nombre, whatsapp, departamento: depto, municipio: muni, direccion },
        carrito: JSON.parse(localStorage.getItem('carrito')) || [],
        total: parseInt(document.getElementById('total-carrito').innerText.replace(/[^0-9]/g, "")),
        metodo: "WhatsApp/Transferencia"
    };

    try {
        const response = await fetch('http://localhost:3000/api/orders/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosPedido)
        });
        const res = await response.json();
        if (res.success) {
            document.getElementById('final-animation-container').style.display = 'flex'; 
            localStorage.removeItem('carrito');
            setTimeout(() => { window.location.href = '../index.html'; }, 5000);
        }
    } catch (error) { Swal.fire('Error', 'Error de conexión', 'error'); }
}

// Inicializar
document.getElementById('btn-finalizar').addEventListener('click', finalizarCompra);
renderizarCarrito();