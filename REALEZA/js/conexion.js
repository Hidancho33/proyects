var carrito = [];
    var ENVIO = 10000;

    function agregarAlCarrito(btn, nombre, precio, img) {
        var existente = carrito.find(function(p){ return p.nombre === nombre; });
        if (existente) {
            existente.cantidad++;
        } else {
            carrito.push({ nombre: nombre, precio: precio, img: img, cantidad: 1 });
        }
        actualizarBadge();
        mostrarModal(nombre, precio, img);
    }

    function mostrarModal(nombre, precio, img) {
        document.getElementById("modalImg").src = img;
        document.getElementById("modalNombre").textContent = nombre;
        document.getElementById("modalPrecio").textContent = "$ " + precio.toLocaleString("es-CO");
        document.getElementById("modalCantidad").textContent = "Cantidad: 1";

        var totalProductos = carrito.reduce(function(s,p){ return s + p.precio * p.cantidad; }, 0);
        var totalArticulos  = carrito.reduce(function(s,p){ return s + p.cantidad; }, 0);

        document.getElementById("modalArticulos").textContent =
            "Hay " + totalArticulos + " artículo" + (totalArticulos !== 1 ? "s" : "") + " en su carrito.";
        document.getElementById("modalTotalProd").innerHTML =
            "Total de productos: <strong>$ " + totalProductos.toLocaleString("es-CO") + "</strong>";
        document.getElementById("modalTotal").textContent =
            "Total: $ " + (totalProductos + ENVIO).toLocaleString("es-CO") + " (impuestos inc.)";

        document.getElementById("modalCarrito").classList.add("show");
    }

    function cerrarModal() {
        document.getElementById("modalCarrito").classList.remove("show");
    }

    document.addEventListener("DOMContentLoaded", function() {
        document.getElementById("modalCarrito").addEventListener("click", function(e) {
            if (e.target === this) cerrarModal();
        });
    });

    function togglePanel() {
        cerrarModal();
        renderPanel();
        document.getElementById("panelCarrito").classList.toggle("show");
    }

    function renderPanel() {
        var container = document.getElementById("panelItems");
        if (carrito.length === 0) {
            container.innerHTML = "<p class='panel-vacio'>Tu carrito está vacío</p>";
            document.getElementById("panelTotal").textContent = "Total: $ 0";
            return;
        }
        var totalProductos = carrito.reduce(function(s,p){ return s + p.precio * p.cantidad; }, 0);
        container.innerHTML = carrito.map(function(p, i) {
            return "<div class='panel-item'>" +
                "<img src='" + p.img + "' alt='" + p.nombre + "'>" +
                "<div class='panel-item-info'>" +
                    "<strong>" + p.nombre + "</strong><br>" +
                    "<span>$ " + p.precio.toLocaleString("es-CO") + " × " + p.cantidad + "</span><br>" +
                    "<strong>$ " + (p.precio * p.cantidad).toLocaleString("es-CO") + "</strong>" +
                "</div>" +
                "<button class='panel-item-remove' onclick='eliminarItem(" + i + ")' title='Eliminar'>🗑</button>" +
            "</div>";
        }).join("");
        document.getElementById("panelTotal").textContent =
            "Total: $ " + (totalProductos + ENVIO).toLocaleString("es-CO");
    }

    function eliminarItem(index) {
        carrito.splice(index, 1);
        actualizarBadge();
        renderPanel();
    }

    function vaciarCarrito() {
        carrito = [];
        actualizarBadge();
        renderPanel();
    }

    function actualizarBadge() {
        var total = carrito.reduce(function(s,p){ return s + p.cantidad; }, 0);
        document.getElementById("badgeCount").textContent = total;
    }

    function finalizarCompra() {
        cerrarModal();
        var totalProductos = carrito.reduce(function(s,p){ return s + p.precio * p.cantidad; }, 0);
        var totalFinal = totalProductos + ENVIO;
        var lista = carrito.map(function(p){
            return "• " + p.nombre + " x" + p.cantidad + ": $" + (p.precio * p.cantidad).toLocaleString("es-CO");
        }).join("%0A");
        var msg = "Hola, quiero finalizar mi compra en REALEZA 💎%0A%0A" + lista + "%0A%0ATotal (con envío): $" + totalFinal.toLocaleString("es-CO");
        window.open("https://wa.me/573215733923?text=" + msg, "_blank");
    }