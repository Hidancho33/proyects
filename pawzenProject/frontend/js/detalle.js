/**
 * 🐾 PAWZEN - DETALLE.JS (VERSIÓN DEFINITIVA CORREGIDA)
 */
let varianteSeleccionada = null;
let cantidadActual = 1;

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    // Punto 4: Opción de volver si no hay ID o si el usuario quiere regresar
    if (!id) { window.location.href = 'shop.html'; return; }

    try {
        // 1. Obtener información general del producto
        const resP = await fetch(`http://localhost:3000/api/products/all`);
        const productos = await resP.json();
        const p = productos.find(item => item.id == id);
        if (!p) return;

        // 2. Cargar variantes
        const resV = await fetch(`http://localhost:3000/api/products/variantes/${id}`);
        const variantes = await resV.json();

        // 3. Cargar imágenes extras (Punto 3: Galería complementaria)
        let imagenesExtra = [];
        try {
            const resI = await fetch(`http://localhost:3000/api/products/images/${id}`);
            if (resI.ok) {
                imagenesExtra = await resI.json();
            }
        } catch (errImg) {
            console.warn("No hay imágenes extra para este producto");
        }

        // --- LLENAR TEXTOS E IMAGEN PRINCIPAL ---
        document.getElementById('txt-nombre').innerText = p.nombre;
        document.getElementById('txt-descripcion').innerText = p.descripcion;
        document.getElementById('txt-cat').innerText = p.categoria;
        document.getElementById('txt-precio').innerText = `$${Number(p.precio_desde || 0).toLocaleString()}`;
        
        const mainImg = document.getElementById('main-img');
        mainImg.src = `http://localhost:3000/uploads/productos/${p.imagen_portada}`;

        // PUNTO 1: Videos de YouTube (Ubicados según el HTML)
        const videoContainer = document.getElementById('container-videos');
        videoContainer.innerHTML = ''; 
        [p.video_url_1, p.video_url_2, p.video_url_3].forEach((url, i) => {
            if (url && url.length > 5) {
                videoContainer.innerHTML += `
                    <a href="${url}" target="_blank" style="color: #FF0000; text-decoration: none; font-size: 0.9rem; margin-bottom: 5px; display: block;">
                        <i class="fab fa-youtube"></i> Ver Video Tutorial ${i+1}
                    </a>`;
            }
        });

        // PUNTO 3: Miniaturas debajo de la foto
        const tContainer = document.getElementById('thumbs-container');
        tContainer.innerHTML = '';
        const listaThumbs = [p.imagen_portada];
        if (Array.isArray(imagenesExtra)) {
            imagenesExtra.forEach(img => listaThumbs.push(img.ruta_imagen));
        }

        listaThumbs.forEach((imgName, index) => {
            const imgBtn = document.createElement('img');
            imgBtn.src = `http://localhost:3000/uploads/productos/${imgName}`;
            imgBtn.className = `thumb-img ${index === 0 ? 'active' : ''}`;
            imgBtn.style = "width: 70px; height: 70px; object-fit: cover; border-radius: 10px; cursor: pointer; border: 2px solid transparent; margin: 5px;";
            
            imgBtn.onclick = () => {
                mainImg.src = imgBtn.src;
                document.querySelectorAll('.thumb-img').forEach(t => t.style.borderColor = 'transparent');
                imgBtn.style.borderColor = '#672e8c';
            };
            tContainer.appendChild(imgBtn);
        });

        // MOSTRAR VARIANTES
        const vContainer = document.getElementById('vars-container');
        vContainer.innerHTML = ''; 
        variantes.forEach(v => {
            const col = document.createElement('div');
            col.className = 'col-6 col-sm-4 mb-2';
            col.innerHTML = `
                <button class="variante-btn w-100 h-100" style="border: 1px solid #ddd; background: white; border-radius: 12px; padding: 10px;">
                    <div class="fw-bold">${v.nombre_variante}</div>
                    <small class="text-muted">${v.stock_variante} disp.</small>
                </button>`;
            const btn = col.querySelector('button');
            
            if (v.stock_variante <= 0) btn.disabled = true;

            btn.onclick = () => {
                document.querySelectorAll('.variante-btn').forEach(b => {
                    b.style.borderColor = '#ddd';
                    b.style.background = 'white';
                });
                btn.style.borderColor = '#672e8c';
                btn.style.background = '#f3e9f7';
                
                varianteSeleccionada = v;
                document.getElementById('txt-precio').innerText = `$${Number(v.precio_variante).toLocaleString()}`;
                
                // PUNTO 2: Activa botón y el hover naranja está en el CSS
                const btnCart = document.getElementById('btn-cart');
                btnCart.disabled = false;
                btnCart.style.backgroundColor = "#672e8c";
            };
            vContainer.appendChild(col);
        });

    } catch (err) { 
        console.error("Error cargando detalle:", err); 
    }
});

window.cambiarCant = (v) => {
    const input = document.getElementById('input-qty');
    let n = parseInt(input.value) + v;
    if (n >= 1) {
        if (varianteSeleccionada && n > varianteSeleccionada.stock_variante) return;
        input.value = n;
        cantidadActual = n;
    }
};

// PUNTO 5: Persistencia en Carrito
document.getElementById('btn-cart').onclick = () => {
    if (!varianteSeleccionada) return;
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    carrito.push({
        varianteId: varianteSeleccionada.id,
        nombre: document.getElementById('txt-nombre').innerText,
        opcion: varianteSeleccionada.nombre_variante,
        precio: Number(varianteSeleccionada.precio_variante),
        imagen: document.getElementById('main-img').src,
        cantidad: cantidadActual
    });
    
    localStorage.setItem('carrito', JSON.stringify(carrito));
    mostrarModalZen();
};

// PUNTO 3: Redirección corregida en el modal
function mostrarModalZen() {
    const modalHTML = `
    <div id="modal-zen" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:10000;padding:20px;">
        <div style="background:white;padding:35px;border-radius:30px;text-align:center;max-width:400px;width:100%; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            <h2 style="color:#672e8c;font-weight:bold;">✨ ¡Añadido!</h2>
            <p>El producto de tu mascota se guardó correctamente.</p>
            <div style="display:flex; flex-direction:column; gap:12px;">
                <button onclick="location.href='carrito.html'" style="background:#672e8c;color:white;width:100%;padding:15px;border:none;border-radius:15px;font-weight:bold;cursor:pointer;">Ir a pagar</button>
                <button onclick="location.href='shop.html'" style="background:#f3f3f3;color:#333;width:100%;padding:15px;border:none;border-radius:15px;font-weight:bold;cursor:pointer;">Seguir viendo (Vitrina)</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}