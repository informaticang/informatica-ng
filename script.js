// =========================================
// CONFIGURACIÓN Y ESTADO GLOBAL
// =========================================
const STORAGE_KEY = "informaticaNG_carrito";
const API_URL = "https://dummyjson.com/products/category/laptops?limit=6";

// Productos de respaldo por si la API no responde o no hay conexión
const PRODUCTOS_RESPALDO = [
    {
        id: 101,
        titulo: "Laptop Gamer Pro 15\"",
        descripcion: "Procesador de alta potencia, 16GB RAM y tarjeta gráfica dedicada.",
        precio: 899.00,
        imagen: "laptop.jpg"
    },
    {
        id: 102,
        titulo: "Monitor LED 24\" Full HD",
        descripcion: "Pantalla IPS de alta definición, ideal para trabajo y diseño.",
        precio: 199.00,
        imagen: "monitor.jpg"
    },
    {
        id: 103,
        titulo: "Teclado Mecánico RGB",
        descripcion: "Switches mecánicos de alta durabilidad e iluminación personalizable.",
        precio: 65.00,
        imagen: "teclado.jpg"
    }
];

let productosDisponibles = [];
let carrito = cargarCarritoStorage();

// Referencias al DOM
const contenedorProductos = document.getElementById("contenedor-productos");
const estadoProductos = document.getElementById("estado-productos");
const contadorCarrito = document.getElementById("contador-carrito");
const panelCarrito = document.getElementById("panel-carrito");
const overlayCarrito = document.getElementById("overlay-carrito");
const btnAbrirCarrito = document.getElementById("btn-abrir-carrito");
const btnCerrarCarrito = document.getElementById("btn-cerrar-carrito");
const btnVaciarCarrito = document.getElementById("btn-vaciar-carrito");
const btnFinalizarCompra = document.getElementById("btn-finalizar-compra");
const itemsCarritoContenedor = document.getElementById("items-carrito");
const totalCarritoEl = document.getElementById("total-carrito");
const mensajeCarritoEl = document.getElementById("mensaje-carrito");

const formContacto = document.getElementById("form-contacto");
const mensajeFormularioEl = document.getElementById("mensaje-formulario");

// =========================================
// INICIALIZACIÓN
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    obtenerProductosAPI();
    actualizarUIcarrito();
    configurarEventos();
});

function configurarEventos() {
    // Abrir y cerrar panel del carrito
    btnAbrirCarrito.addEventListener("click", abrirCarrito);
    btnCerrarCarrito.addEventListener("click", cerrarCarrito);
    overlayCarrito.addEventListener("click", cerrarCarrito);

    // Acciones del carrito
    btnVaciarCarrito.addEventListener("click", vaciarCarrito);
    btnFinalizarCompra.addEventListener("click", finalizarConsultaCarrito);

    // Validación y envío del formulario de contacto
    formContacto.addEventListener("submit", manejarEnvioFormulario);
}

// =========================================
// FETCH API Y VISUALIZACIÓN DE PRODUCTOS
// =========================================
async function obtenerProductosAPI() {
    try {
        estadoProductos.textContent = "Cargando productos desde la API...";
        const respuesta = await fetch(API_URL);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        if (!datos.products || !Array.isArray(datos.products)) {
            throw new Error("Formato de datos inesperado en la API.");
        }

        productosDisponibles = datos.products.map((item) => ({
            id: item.id,
            titulo: item.title,
            descripcion: item.description,
            precio: Number(item.price),
            imagen: item.thumbnail || (item.images && item.images[0]) || "laptop.jpg"
        }));

        estadoProductos.textContent = `Mostrando ${productosDisponibles.length} productos disponibles:`;
        renderizarProductos(productosDisponibles);
    } catch (error) {
        console.warn("No se pudo cargar desde la API, usando catálogo local:", error);
        productosDisponibles = PRODUCTOS_RESPALDO;
        estadoProductos.textContent = "Mostrando catálogo destacado:";
        renderizarProductos(productosDisponibles);
    }
}

function renderizarProductos(productos) {
    contenedorProductos.innerHTML = "";

    productos.forEach((producto) => {
        const card = document.createElement("article");
        card.className = "card-producto";

        const img = document.createElement("img");
        img.src = producto.imagen;
        img.alt = producto.titulo;
        img.className = "producto-img";
        img.loading = "lazy";
        img.addEventListener("error", () => {
            img.src = "laptop.jpg";
        });

        const info = document.createElement("div");
        info.className = "producto-info";

        const titulo = document.createElement("h4");
        titulo.textContent = producto.titulo;

        const descripcion = document.createElement("p");
        descripcion.className = "descripcion";
        descripcion.textContent = producto.descripcion;

        const precio = document.createElement("span");
        precio.className = "precio";
        precio.textContent = `$${producto.precio.toFixed(2)}`;

        const botonAgregar = document.createElement("button");
        botonAgregar.type = "button";
        botonAgregar.className = "btn-comprar";
        botonAgregar.innerHTML = `<i class="fa-solid fa-cart-plus"></i> Agregar al carrito`;
        botonAgregar.addEventListener("click", () => {
            agregarAlCarrito(producto.id);
        });

        info.append(titulo, descripcion, precio, botonAgregar);
        card.append(img, info);
        contenedorProductos.appendChild(card);
    });
}

// =========================================
// CARRITO DE COMPRAS Y LOCALSTORAGE
// =========================================
function cargarCarritoStorage() {
    try {
        const guardado = localStorage.getItem(STORAGE_KEY);
        return guardado ? JSON.parse(guardado) : [];
    } catch (error) {
        console.error("Error al leer localStorage:", error);
        return [];
    }
}

function guardarCarritoStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
    } catch (error) {
        console.error("Error al guardar en localStorage:", error);
    }
}

function agregarAlCarrito(productoId) {
    const producto = productosDisponibles.find((p) => p.id === productoId);
    if (!producto) return;

    const itemExistente = carrito.find((item) => item.id === productoId);

    if (itemExistente) {
        itemExistente.cantidad += 1;
    } else {
        carrito.push({
            id: producto.id,
            titulo: producto.titulo,
            precio: producto.precio,
            imagen: producto.imagen,
            cantidad: 1
        });
    }

    guardarCarritoStorage();
    actualizarUIcarrito();
    mostrarMensajeCarrito(`"${producto.titulo}" se agregó al carrito.`, "exito");
}

function cambiarCantidad(productoId, delta) {
    const item = carrito.find((i) => i.id === productoId);
    if (!item) return;

    item.cantidad += delta;

    if (item.cantidad <= 0) {
        carrito = carrito.filter((i) => i.id !== productoId);
    }

    guardarCarritoStorage();
    actualizarUIcarrito();
}

function eliminarDelCarrito(productoId) {
    carrito = carrito.filter((item) => item.id !== productoId);
    guardarCarritoStorage();
    actualizarUIcarrito();
}

function vaciarCarrito() {
    carrito = [];
    guardarCarritoStorage();
    actualizarUIcarrito();
    mostrarMensajeCarrito("El carrito se vació.", "info");
}

function finalizarConsultaCarrito() {
    if (carrito.length === 0) {
        mostrarMensajeCarrito("Agregá al menos un producto antes de continuar.", "error");
        return;
    }

    const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    const totalPrecio = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    mostrarMensajeCarrito(
        `Consulta lista: ${totalUnidades} producto(s) por un total de $${totalPrecio.toFixed(2)}. Podés escribirnos en Contacto.`,
        "exito"
    );
}

function actualizarUIcarrito() {
    // Contador dinámico en tiempo real
    const totalCantidad = carrito.reduce((acumulador, item) => acumulador + item.cantidad, 0);
    contadorCarrito.textContent = totalCantidad;

    // Total en dinero
    const totalMonto = carrito.reduce((acumulador, item) => acumulador + item.precio * item.cantidad, 0);
    totalCarritoEl.textContent = `$${totalMonto.toFixed(2)}`;

    // Renderizar lista de ítems dentro del panel
    itemsCarritoContenedor.innerHTML = "";

    if (carrito.length === 0) {
        const vacio = document.createElement("p");
        vacio.className = "carrito-vacio";
        vacio.textContent = "Tu carrito está vacío.";
        itemsCarritoContenedor.appendChild(vacio);
        return;
    }

    carrito.forEach((item) => {
        const fila = document.createElement("div");
        fila.className = "item-carrito";

        const img = document.createElement("img");
        img.src = item.imagen;
        img.alt = item.titulo;
        img.className = "item-carrito-img";

        const detalles = document.createElement("div");
        detalles.className = "item-carrito-detalles";

        const nombre = document.createElement("h4");
        nombre.textContent = item.titulo;

        const subtotal = document.createElement("span");
        subtotal.textContent = `$${(item.precio * item.cantidad).toFixed(2)}`;

        const controles = document.createElement("div");
        controles.className = "controles-cantidad";

        const btnMenos = document.createElement("button");
        btnMenos.type = "button";
        btnMenos.textContent = "-";
        btnMenos.setAttribute("aria-label", `Restar cantidad de ${item.titulo}`);
        btnMenos.addEventListener("click", () => cambiarCantidad(item.id, -1));

        const cantSpan = document.createElement("span");
        cantSpan.textContent = item.cantidad;

        const btnMas = document.createElement("button");
        btnMas.type = "button";
        btnMas.textContent = "+";
        btnMas.setAttribute("aria-label", `Sumar cantidad de ${item.titulo}`);
        btnMas.addEventListener("click", () => cambiarCantidad(item.id, 1));

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "btn-eliminar-item";
        btnEliminar.innerHTML = `<i class="fa-solid fa-trash"></i>`;
        btnEliminar.setAttribute("aria-label", `Eliminar ${item.titulo}`);
        btnEliminar.addEventListener("click", () => eliminarDelCarrito(item.id));

        controles.append(btnMenos, cantSpan, btnMas, btnEliminar);
        detalles.append(nombre, subtotal, controles);
        fila.append(img, detalles);
        itemsCarritoContenedor.appendChild(fila);
    });
}

function abrirCarrito() {
    panelCarrito.classList.remove("oculto");
    overlayCarrito.classList.remove("oculto");
}

function cerrarCarrito() {
    panelCarrito.classList.add("oculto");
    overlayCarrito.classList.add("oculto");
    mensajeCarritoEl.textContent = "";
    mensajeCarritoEl.className = "mensaje-feedback";
}

function mostrarMensajeCarrito(texto, tipo) {
    mensajeCarritoEl.textContent = texto;
    mensajeCarritoEl.className = `mensaje-feedback mensaje-${tipo}`;
}

// =========================================
// VALIDACIÓN DE FORMULARIO EN EL DOM
// =========================================
function esEmailValido(correo) {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return regexEmail.test(correo.trim());
}

function validarFormularioContacto(nombre, email, mensaje) {
    const errores = [];

    if (!nombre.trim()) {
        errores.push("El campo Nombre es obligatorio.");
    }

    if (!email.trim()) {
        errores.push("El campo Correo electrónico es obligatorio.");
    } else if (!esEmailValido(email)) {
        errores.push("Ingresá un formato de correo electrónico válido (ej: usuario@correo.com).");
    }

    if (!mensaje.trim()) {
        errores.push("El campo Mensaje es obligatorio.");
    } else if (mensaje.trim().length < 10) {
        errores.push("El mensaje debe tener al menos 10 caracteres.");
    }

    return errores;
}

function manejarEnvioFormulario(evento) {
    evento.preventDefault();

    const inputNombre = document.getElementById("nombre");
    const inputEmail = document.getElementById("email");
    const inputMensaje = document.getElementById("mensaje");

    const errores = validarFormularioContacto(
        inputNombre.value,
        inputEmail.value,
        inputMensaje.value
    );

    // Limpiar estados visuales previos
    [inputNombre, inputEmail, inputMensaje].forEach((campo) => {
        campo.classList.remove("input-error");
    });

    if (errores.length > 0) {
        if (!inputNombre.value.trim()) inputNombre.classList.add("input-error");
        if (!inputEmail.value.trim() || !esEmailValido(inputEmail.value)) {
            inputEmail.classList.add("input-error");
        }
        if (!inputMensaje.value.trim() || inputMensaje.value.trim().length < 10) {
            inputMensaje.classList.add("input-error");
        }

        mensajeFormularioEl.textContent = errores.join(" ");
        mensajeFormularioEl.className = "mensaje-feedback mensaje-error";
        return;
    }

    // Éxito en la validación
    mensajeFormularioEl.textContent = `¡Gracias, ${inputNombre.value.trim()}! Recibimos tu consulta y te responderemos a ${inputEmail.value.trim()}.`;
    mensajeFormularioEl.className = "mensaje-feedback mensaje-exito";
    formContacto.reset();
}