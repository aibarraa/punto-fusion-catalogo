// =========================================================================
// CONFIGURACIÓN DE PUNTO FUSIÓN
// =========================================================================
// Reemplazá este número por el WhatsApp del local (código país 54 + 9 + área + número, sin + ni espacios)
const TELEFONO_WHATSAPP = "5491112345678";

// =========================================================================
// CATÁLOGO DE PRODUCTOS (Editá, agregá o quitá tus productos acá)
// =========================================================================
const PRODUCTOS = [
    {
        id: 1,
        nombre: "Perfume Importado Eau de Parfum 100ml",
        categoria: "Perfumes",
        precio: 38500,
        descripcion: "Fragancia intensa de larga duración, presentación en caja sellada.",
        imagen: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        nombre: "Reloj Pulsera Acero Inoxidable",
        categoria: "Accesorios",
        precio: 24000,
        descripcion: "Malla metálica ajustable, resistente a salpicaduras.",
        imagen: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        nombre: "Remera Algodón Peinado Unisex",
        categoria: "Ropa",
        precio: 14500,
        descripcion: "Talles S al XXL. Varios colores disponibles.",
        imagen: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        nombre: "Set Bloques de Construcción Didácticos",
        categoria: "Juguetes",
        precio: 18900,
        descripcion: "Incluye 120 piezas encastrables de colores. Ideal +3 años.",
        imagen: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 5,
        nombre: "Body Splash Floral 250ml",
        categoria: "Perfumes",
        precio: 12000,
        descripcion: "Aroma fresco ideal para uso diario.",
        imagen: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 6,
        nombre: "Anteojos de Sol Filtro UV400",
        categoria: "Accesorios",
        precio: 15500,
        descripcion: "Armazón liviano con estuche protector incluido.",
        imagen: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 7,
        nombre: "Buzo Canguro Frisado",
        categoria: "Ropa",
        precio: 29000,
        descripcion: "Abrigo suave con capucha y bolsillo delantero.",
        imagen: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 8,
        nombre: "Auto a Control Remoto Recargable",
        categoria: "Juguetes",
        precio: 27500,
        descripcion: "Incluye batería USB y control inalámbrico.",
        imagen: "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=600&q=80"
    }
];

// =========================================================================
// LÓGICA DEL CATÁLOGO Y CARRITO
// =========================================================================
let categoriaActual = "Todas";
let textoBusqueda = "";
let carrito = [];

const gridProductos = document.getElementById("grid-productos");
const mensajeVacio = document.getElementById("mensaje-vacio");
const inputBusqueda = document.getElementById("input-busqueda");
const tabsCategorias = document.querySelectorAll(".tab-btn");

const modalCarrito = document.getElementById("modal-carrito");
const btnAbrirCarrito = document.getElementById("btn-abrir-carrito");
const btnCerrarCarrito = document.getElementById("btn-cerrar-carrito");
const listaCarrito = document.getElementById("lista-carrito");
const contadorCarrito = document.getElementById("contador-carrito");
const totalCarrito = document.getElementById("total-carrito");
const btnEnviarWhatsapp = document.getElementById("btn-enviar-whatsapp");

function formatearPesos(valor) {
    return "$" + valor.toLocaleString("es-AR");
}

function renderizarProductos() {
    const filtrados = PRODUCTOS.filter(prod => {
        const coincideCat = categoriaActual === "Todas" || prod.categoria === categoriaActual;
        const coincideTexto = prod.nombre.toLowerCase().includes(textoBusqueda) ||
                              prod.descripcion.toLowerCase().includes(textoBusqueda);
        return coincideCat && coincideTexto;
    });

    gridProductos.innerHTML = "";

    if (filtrados.length === 0) {
        mensajeVacio.classList.remove("oculto");
        return;
    }

    mensajeVacio.classList.add("oculto");

    filtrados.forEach(prod => {
        const card = document.createElement("article");
        card.className = "card-producto";
        card.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}" class="card-img" loading="lazy">
            <div class="card-body">
                <span class="badge-cat">${prod.categoria}</span>
                <h3 class="card-title">${prod.nombre}</h3>
                <p class="card-desc">${prod.descripcion}</p>
                <div class="card-footer">
                    <span class="precio">${formatearPesos(prod.precio)}</span>
                    <button class="btn-agregar" onclick="agregarAlCarrito(${prod.id})">+ Agregar</button>
                </div>
            </div>
        `;
        gridProductos.appendChild(card);
    });
}

function agregarAlCarrito(idProducto) {
    const producto = PRODUCTOS.find(p => p.id === idProducto);
    if (!producto) return;

    const itemExistente = carrito.find(item => item.id === idProducto);
    if (itemExistente) {
        itemExistente.cantidad += 1;
    } else {
        carrito.push({ ...producto, cantidad: 1 });
    }

    actualizarCarritoUI();
}

function cambiarCantidad(idProducto, delta) {
    const index = carrito.findIndex(item => item.id === idProducto);
    if (index === -1) return;

    carrito[index].cantidad += delta;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }

    actualizarCarritoUI();
}

function actualizarCarritoUI() {
    const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    const totalMonto = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

    contadorCarrito.textContent = totalUnidades;
    totalCarrito.textContent = formatearPesos(totalMonto);

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<p class="carrito-vacio-txt">Tu carrito está vacío.</p>';
        btnEnviarWhatsapp.disabled = true;
        return;
    }

    btnEnviarWhatsapp.disabled = false;
    listaCarrito.innerHTML = "";

    carrito.forEach(item => {
        const div = document.createElement("div");
        div.className = "item-carrito";
        div.innerHTML = `
            <div class="item-info">
                <h4>${item.nombre}</h4>
                <span>${formatearPesos(item.precio)} c/u</span>
            </div>
            <div class="item-controles">
                <button class="btn-qty" onclick="cambiarCantidad(${item.id}, -1)">-</button>
                <span>${item.cantidad}</span>
                <button class="btn-qty" onclick="cambiarCantidad(${item.id}, 1)">+</button>
            </div>
        `;
        listaCarrito.appendChild(div);
    });
}

function enviarPedidoWhatsApp() {
    if (carrito.length === 0) return;

    const nombreCliente = document.getElementById("cliente-nombre").value.trim();
    const metodoEntrega = document.getElementById("metodo-entrega").value;
    const totalMonto = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

    let mensaje = "Hola *Punto Fusión*! Quisiera realizar el siguiente pedido:%0A%0A";

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        mensaje += `• ${item.cantidad}x ${item.nombre} (${formatearPesos(subtotal)})%0A`;
    });

    mensaje += `%0A*Total estimado:* ${formatearPesos(totalMonto)}%0A`;
    mensaje += `*Entrega:* ${metodoEntrega}%0A`;
    if (nombreCliente) {
        mensaje += `*Cliente:* ${nombreCliente}%0A`;
    }

    const url = `https://wa.me/${TELEFONO_WHATSAPP}?text=${mensaje}`;
    window.open(url, "_blank");
}

// Eventos
tabsCategorias.forEach(btn => {
    btn.addEventListener("click", () => {
        tabsCategorias.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        categoriaActual = btn.dataset.categoria;
        renderizarProductos();
    });
});

inputBusqueda.addEventListener("input", (e) => {
    textoBusqueda = e.target.value.trim().toLowerCase();
    renderizarProductos();
});

btnAbrirCarrito.addEventListener("click", () => modalCarrito.classList.remove("oculto"));
btnCerrarCarrito.addEventListener("click", () => modalCarrito.classList.add("oculto"));
modalCarrito.addEventListener("click", (e) => {
    if (e.target === modalCarrito) modalCarrito.classList.add("oculto");
});
btnEnviarWhatsapp.addEventListener("click", enviarPedidoWhatsApp);

// Inicializar
renderizarProductos();
