document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Manejo de Scroll
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            nav.classList.add('shadow-sm');
        } else {
            nav.classList.remove('shadow-sm');
        }
    });

    // 2. Inicializar Huellas
    inicializarHuellas();

    console.log("✅ Sistema de Interfaz PawZen: Inicializado");
});

function inicializarHuellas() {
    const canvas = document.getElementById('canvas-huellas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let huellas = [];
    const numHuellas = 15; // Ajusta cuántas quieres volando
    const imgHuella = new Image();
    imgHuella.src = '../assets/img/huellas.png'; // O la ruta exacta donde tengas tu archivo huella.pngo

    const mouse = { x: null, y: null, radius: 120 };
    window.addEventListener('mousemove', (e) => { mouse.x = e.x; mouse.y = e.y; });

    class Huella {
        constructor() {
            this.size = Math.random() * 30 + 20;
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.velX = (Math.random() - 0.5) * 2; // Movimiento autónomo
            this.velY = (Math.random() - 0.5) * 2;
            this.mass = this.size; 
        }

        dibujar() {
            ctx.save();
            ctx.translate(this.x, this.y);
            // Dibujamos la imagen del logo (puedes ajustar el crop si es necesario)
            ctx.drawImage(imgHuella, -this.size/2, -this.size/2, this.size, this.size);
            ctx.restore();
        }

        update() {
            // 1. Rebotar en paredes
            if (this.x > canvas.width || this.x < 0) this.velX *= -1;
            if (this.y > canvas.height || this.y < 0) this.velY *= -1;

            // 2. Huir del mouse
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx*dx + dy*dy);
            if (distance < mouse.radius) {
                const force = (mouse.radius - distance) / mouse.radius;
                this.x -= (dx / distance) * force * 10;
                this.y -= (dy / distance) * force * 10;
            }

            this.x += this.velX;
            this.y += this.velY;
        }
    }

    // Lógica de choque entre ellas
    function resolverColisiones() {
        for (let i = 0; i < huellas.length; i++) {
            for (let j = i + 1; j < huellas.length; j++) {
                let dx = huellas[j].x - huellas[i].x;
                let dy = huellas[j].y - huellas[i].y;
                let distance = Math.sqrt(dx*dx + dy*dy);
                let minDistance = (huellas[i].size / 2) + (huellas[j].size / 2);

                if (distance < minDistance) {
                    // Chocaron: invertimos velocidades para el rebote
                    [huellas[i].velX, huellas[j].velX] = [huellas[j].velX, huellas[i].velX];
                    [huellas[i].velY, huellas[j].velY] = [huellas[j].velY, huellas[i].velY];
                }
            }
        }
    }

    function animar() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        resolverColisiones();
        huellas.forEach(h => {
            h.update();
            h.dibujar();
        });
        requestAnimationFrame(animar);
    }

    imgHuella.onload = () => {
        for (let i = 0; i < numHuellas; i++) huellas.push(new Huella());
        animar();
    };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();
}

function actualizarContador() {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const badge = document.getElementById('cart-count');
    if (badge) {
        badge.innerText = carrito.length;
        badge.style.display = carrito.length > 0 ? 'flex' : 'none';
    }
}
// Ejecutar al cargar cualquier página
document.addEventListener('DOMContentLoaded', actualizarContador);