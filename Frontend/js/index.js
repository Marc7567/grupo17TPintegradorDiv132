const URL_BASE = "http://localhost:3000/"
const API_BASE_URL = URL_BASE + "api/productos";

const prodPorPag = 8;
let todasLasRopas = {};
let carrito = [];
let paginaActual = 1
sessionStorage.setItem("categoriaActual", "todos")
sessionStorage.setItem("ordenActual", "")

function verificarNombreIngresado() {
    if (!sessionStorage.getItem("nombreCliente")) {
        location.href = "bienvenido.html"
    }
}

async function obtenerRopas(limit, offset, tipo = "todos", orderBy = "") {
    try {
        const reqParams = `?limit=${limit}&offset=${offset}&soloActivos=true&categoria=${tipo}&orderBy=${orderBy}`
        const respuesta = await fetch(`${API_BASE_URL}${reqParams}`);
        const datos = await respuesta.json();

        console.log("Datos API:", datos);

        if (datos.payload && datos.payload.rows) {
            return datos.payload;
        }

        return { rows: [], total: 0 };

    } catch (error) {
        console.error("Hubo un error al obtener la Ropa:", error);
        return { rows: [], total: 0 };
    }
}


function guardarCarritosessionStorage() {
    sessionStorage.setItem("carritoRopas", JSON.stringify(carrito));
}

function cargarCarritosessionStorage() {
    const carritoGuardado = sessionStorage.getItem("carritoRopas");
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
    }
}


//**************************variables globales*****************************//

let contenedorRopa = document.getElementById("contenedor-productos");

const botonOrdenarNombre = document.getElementById("ordenar-por-nombre");

const botonOrdenarPrecio = document.getElementById("ordenar-por-precio");

const botonCategoria = document.getElementById("catProducto");

const h1 = document.getElementById('bienvenido');

let paginaActualIndice = document.getElementById("paginaActual")

const linkCarrito = document.getElementById("link-carrito")

//*************************************************************************//
async function filtrarProductos(tipo) {
    let { rows } = await obtenerRopas(prodPorPag, (paginaActual - 1) * prodPorPag, tipo);
    mostrarProductosAnimacion(rows);
}

function mostrarNombreBienvenidaCliente() {

    const nombre = sessionStorage.getItem('nombreCliente');

    h1.textContent = `Bienvenido ${nombre}!`;
}

function mostrarProductos(array) {
    todasLasRopas.rows = array;

    let cartaProducto = "";
    array.forEach((ropa) => {
        cartaProducto += `
        <div class="card-producto">
            <img src="${URL_BASE+'img/'+ropa.img_url}" alt="${ropa.nombre}" class="img-producto">
            <h3>${ropa.nombre}</h3>
            <p>${ropa.tipo.toUpperCase()}</p>
            <p>$ ${ropa.precio}</p>
            <button class="boton-agregar-a-carrito" onclick="agregarACarrito(${ropa.id})">
                Agregar al carrito
            </button>
        </div>`;
    });
    contenedorRopa.innerHTML = cartaProducto;
}

function mostrarProductosAnimacion(productos) {
    const contenedor = document.getElementById("contenedor-productos");
    // desaparecer los productos
    contenedor.classList.add("fade-out");
    setTimeout(() => {
        // mostrar productos desaparecidos
        mostrarProductos(productos);
        // aparecer productos ordenados
        contenedor.classList.remove("fade-out");
    }, 400);
}

function agregarACarrito(id) {
    console.log(todasLasRopas);

    const ropa = todasLasRopas.rows.find((r) => r.id === id);

    const itemExistente = carrito.find((item) => item.id === id);

    if (itemExistente) {
        itemExistente.cantidad += 1;
    } else {
        carrito.push({
            id: ropa.id,
            nombre: ropa.nombre,
            tipo: ropa.tipo,
            precio: ropa.precio,
            img_url: ropa.img_url,
            cantidad: 1,
        });
    }
    linkCarrito.classList.remove("rotate");
    linkCarrito.classList.add("rotate");
    setTimeout(() => linkCarrito.classList.remove("rotate"), 250);

    guardarCarritosessionStorage();
}


//****************** Ordenamiento *******************//
function ordenarPorPrecio() {
    mostrarProductosAnimacion(
        [...todasLasRopas.rows].sort((a, b) => a.precio - b.precio)
    );
}

function ordenarPorNombre() {
    mostrarProductosAnimacion(
        [...todasLasRopas.rows].sort((a, b) => a.nombre.localeCompare(b.nombre))
    );
}

async function pasarDePagina() {
    const { rows, total } = await obtenerRopas(1, 0, sessionStorage.getItem("categoriaActual")); // solo para obtener total  
    let maximasPagDisp = total / prodPorPag
    if (paginaActual < maximasPagDisp) {
        init(prodPorPag, paginaActual * prodPorPag, sessionStorage.getItem("categoriaActual"), sessionStorage.getItem("ordenActual"))
        paginaActual++;
        paginaActualIndice.innerHTML = `${paginaActual}`
    }
    console.log(paginaActual);

}
async function volverPaginaAtras() {
    if (paginaActual > 1) {
        paginaActual -= 1;
        init(prodPorPag, paginaActual * prodPorPag - prodPorPag, sessionStorage.getItem("categoriaActual"), sessionStorage.getItem("ordenActual"))
        paginaActualIndice.innerHTML = `${paginaActual}`
    }
    console.log(paginaActual);

}

//******************************************************************************************************** *//
async function init(limit = prodPorPag, offset = 0, tipo = "todos", orderBy = "") {
    verificarNombreIngresado()
    mostrarNombreBienvenidaCliente();
    cargarCarritosessionStorage();
    const { rows, total } = await obtenerRopas(limit, offset, tipo, orderBy);
    console.log(rows)
    if (rows && rows.length > 0) {
        todasLasRopas = { rows, total };
        mostrarProductosAnimacion(rows);
    } else {
        console.error("No se pudo obtener o el array está vacío.");
    }
}

init(prodPorPag, 0);

botonCategoria.addEventListener("click", event => {
    if (event.target.value !== sessionStorage.getItem("categoriaActual")) {
        sessionStorage.setItem("categoriaActual", event.target.value)
        for (let i = 0; i < paginaActual; i++) {
            volverPaginaAtras()
        }
        filtrarProductos(event.target.value);
        console.log(event.target.value);
    }
});

botonOrdenarNombre.addEventListener("click", () => {
    sessionStorage.setItem("ordenActual", "nombre")
    init(prodPorPag, (paginaActual - 1) * prodPorPag, sessionStorage.getItem("categoriaActual"), "nombre")
});

botonOrdenarPrecio.addEventListener("click", () => {
    sessionStorage.setItem("ordenActual", "precio")
    init(prodPorPag, (paginaActual - 1) * prodPorPag, sessionStorage.getItem("categoriaActual"), "precio")
});
