/**
 * 🐾 PAWZEN - SHOP.JS (FILTROS DINÁMICOS Y DISEÑO MÓVIL)
 */
let todosLosProductos = []; 
let productosFiltrados = [];

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('grid-productos');
    if (!grid) return;

    try {
        // 1. Obtener datos del backend
        const res = await fetch('http://localhost:3000/api/products/all');
        todosLosProductos = await res.json();
        
        // Copia inicial para no perder los datos originales al filtrar
        productosFiltrados = [...todosLosProductos]; 

        // 2. Ejecutar funciones iniciales
        generarBotonesCategorias();
        renderizarProductos(productosFiltrados);

    } catch (err) {
        console.error("Error cargando productos:", err);
        grid.innerHTML = '<p class="text-center">No se pudieron cargar los productos.</p>';
    }
});

/**
 * Genera automáticamente los botones de categoría basados en los productos existentes
 */
function generarBotonesCategorias() {
    const contenedor = document.getElementById('filtro-categorias');
    if (!contenedor) return;

    const categoriasUnicas = [...new Set(todosLosProductos.map(p => p.categoria))];
    const categoriasParaBotones = ['Todos', ...categoriasUnicas];

    contenedor.innerHTML = ''; 
    
    categoriasParaBotones.forEach(cat => {
        const btn = document.createElement('button');
        // Cambiamos 'btn-outline-purple' para que tome tu nuevo estilo
        btn.className = `btn btn-outline-purple rounded-pill px-4 me-2 mb-2 ${cat === 'Todos' ? 'active' : ''}`;
        btn.innerText = cat;
        btn.onclick = () => filtrarPorCategoria(cat, btn);
        contenedor.appendChild(btn);
    });
}

/**
 * Filtra la lista actual por la categoría seleccionada
 */
function filtrarPorCategoria(categoria, boton) {
    // Ajuste visual de botones
    document.querySelectorAll('#filtro-categorias .btn').forEach(b => b.classList.remove('active'));
    boton.classList.add('active');

    if (categoria === 'Todos') {
        productosFiltrados = [...todosLosProductos];
    } else {
        productosFiltrados = todosLosProductos.filter(p => p.categoria === categoria);
    }
    
    // Aplicar el orden que esté seleccionado actualmente en el select
    ordenarProductos(); 
}

/**
 * Ordena la lista filtrada por Precio o Relevancia
 */
window.ordenarProductos = () => {
    const selector = document.getElementById('orden-precio');
    if (!selector) return;
    
    const orden = selector.value;

    if (orden === 'menor') {
        productosFiltrados.sort((a, b) => (a.precio_desde || 0) - (b.precio_desde || 0));
    } else if (orden === 'mayor') {
        productosFiltrados.sort((a, b) => (b.precio_desde || 0) - (a.precio_desde || 0));
    } else {
        // Relevancia: Orden por ID (como vienen de la DB)
        productosFiltrados.sort((a, b) => a.id - b.id);
    }

    renderizarProductos(productosFiltrados);
};

/**
 * Dibuja las tarjetas en el HTML (Ajustado para Móvil col-6)
 */
function renderizarProductos(lista) {
    const grid = document.getElementById('grid-productos');
    grid.innerHTML = ''; 

    if (lista.length === 0) {
        grid.innerHTML = '<p class="text-center w-100 mt-4">No hay productos en esta categoría.</p>';
        return;
    }

    lista.forEach(p => {
        const card = document.createElement('div');
        // col-6 en móvil (2 por fila), col-md-4 en tablet, col-lg-3 en desktop
        card.className = 'col-6 col-md-4 col-lg-3 mb-4';

        let textoPrecio = p.precio_desde 
            ? (p.tiene_variantes == 1 
                ? `<span style="font-size: 0.75rem; color: #666; font-weight: 400;">Desde</span> $${Number(p.precio_desde).toLocaleString()}` 
                : `$${Number(p.precio_desde).toLocaleString()}`)
            : "Consultar";

        card.innerHTML = `
            <div class="card h-100 shadow-sm border-0 product-card" 
                 onclick="location.href='producto-detalle.html?id=${p.id}'" 
                 style="cursor:pointer; border-radius: 20px; overflow: hidden; transition: transform 0.3s;">
                
                <div style="aspect-ratio: 1/1; overflow: hidden; background: #fdfdfd; display: flex; align-items: center; justify-content: center;">
                    <img src="http://localhost:3000/uploads/productos/${p.imagen_portada}" 
                         class="card-img-top" 
                         style="width: 100%; height: 100%; object-fit: contain;"
                         onerror="this.src='http://localhost:3000/uploads/productos/default.webp'">
                </div>
                
                <div class="card-body text-center p-2 p-md-3">
                    <small class="text-muted text-uppercase d-block mb-1" style="font-size: 9px; letter-spacing: 0.5px;">${p.categoria}</small>
                    <h6 class="fw-bold mb-1 text-truncate-2" style="font-size: 0.9rem; min-height: 2.4em;">${p.nombre}</h6>
                    
                    <p class="precio-card fw-bold mb-2" style="color: #ec802d; font-size: 1.1rem;">
                        ${textoPrecio}
                    </p>
                    
                    <p class="text-purple fw-bold mb-0 d-none d-md-block" style="color: #672e8c; font-size: 0.85rem;">Ver producto</p>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}