// =========================================================================
// CONFIGURACIÓN DE PUNTO FUSIÓN
// =========================================================================
// Reemplazá este número por el WhatsApp del local (código país 54 + 9 + área + número, sin + ni espacios)
const TELEFONO_WHATSAPP = "5491162663352";

// Link CSV público de Google Sheets
const URL_CSV_PRODUCTOS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRSyhEUPp4hPFNqkwMygah2XZPxhZTTuaAU7oRlYX-sMhOnvwMdfPk0gB39WNNo7581Yqq8wy19eCHg/pub?output=csv";

// =========================================================================
// CARGA DE PRODUCTOS DESDE GOOGLE SHEETS
// =========================================================================
let PRODUCTOS = [];

function parsearLineaCSV(linea) {
    const resultado = [];
    let actual = "";
    let entreComillas = false;

    for (let i = 0; i < linea.length; i++) {
        const char = linea[i];
        if (char === '"') {
            if (entreComillas && linea[i + 1] === '"') {
                actual += '"';
                i++;
            } else {
                entreComillas = !entreComillas;
            }
        } else if (char === "," && !entreComillas) {
            resultado.push(actual.trim());
            actual = "";
        } else {
            actual += char;
        }
    }
    resultado.push(actual.trim());
    return resultado;
}

async function cargarProductosDesdeCSV() {
    try {
        const respuesta = await fetch(URL_CSV_PRODUCTOS);
        const texto = await respuesta.text();
        const lineas = texto.split(/\r?\n/).filter(l => l.trim() !== "");

        if (lineas.length <= 1) {
            PRODUCTOS = [];
            renderizarProductos();
            return;
        }

        const encabezados = parsearLineaCSV(lineas[0]).map(h => h.toLowerCase());

        PRODUCTOS = lineas.slice(1).map((linea, idx) => {
            const cols = parsearLineaCSV(linea);
            const fila = {};
            encabezados.forEach((campo, i) => {
                fila[campo] = cols[i] ?? "";
            });

            return {
                id: Number(fila.id) || idx + 1,
                nombre: fila.nombre || "Producto sin nombre",
                categoria: fila.categoria || "General",
                precio: Number(String(fila.precio).replace(/[^\d.-]/g, "")) || 0,
                descripcion: fila.descripcion || "",
                imagen: fila.imagen || ""
            };
        });

        renderizarProductos();
    } catch (error) {
        console.error("Error al cargar productos desde CSV:", error);
        mensajeVacio.classList.remove("oculto");
    }
}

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
cargarProductosDesdeCSV();
