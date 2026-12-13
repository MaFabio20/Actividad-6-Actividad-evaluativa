
async function respuestaRSA(response) {

    const datos = await response.json();

    if (!response.ok) {
        throw new Error(datos.error || "Error en la operación RSA.");
    }

    return datos;
}


// =====================================
// GENERAR CLAVES RSA
// =====================================

document.getElementById("btnGenerarRSA")
    .addEventListener("click", async function() {

    const resultado = document.getElementById("resultadoClaves");

    try {

        const response = await fetch("/api/rsa/generar-claves", {
            method: "POST"
        });

        const datos = await respuestaRSA(response);

        document.getElementById("clavePublica").value =
            datos.publica;

        document.getElementById("clavePrivada").value =
            datos.privada;

        document.getElementById("publicaCifrar").value =
            datos.publica;

        document.getElementById("privadaDescifrar").value =
            datos.privada;

        resultado.classList.remove("hidden");

        alert("Par de claves RSA generado correctamente.");

    } catch(error) {

        resultado.classList.remove("hidden");

        resultado.innerHTML =
            `<p class="status-error">${error.message}</p>`;

        console.error(error);
    }
});


// =====================================
// CIFRAR MENSAJE
// =====================================

document.getElementById("formCifrarRSA")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const mensaje = document.getElementById("mensajeOriginal").value;
    const publica = document.getElementById("publicaCifrar").value;

    const resultado = document.getElementById("resultadoCifrado");

    try {

        const response = await fetch("/api/rsa/cifrar", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                mensaje,
                publica
            })
        });

        const datos = await respuestaRSA(response);

        document.getElementById("mensajeCifrado").textContent =
            datos.cifrado;

        document.getElementById("cifradoDescifrar").value =
            datos.cifrado;

        resultado.classList.remove("hidden");

    } catch(error) {

        resultado.classList.remove("hidden");

        resultado.innerHTML =
            `<p class="status-error">${error.message}</p>`;

    }
});


// =====================================
// DESCIFRAR MENSAJE
// =====================================

document.getElementById("formDescifrarRSA")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const cifrado = document.getElementById("cifradoDescifrar").value;
    const privada = document.getElementById("privadaDescifrar").value;

    const resultado = document.getElementById("resultadoDescifrado");

    try {

        const response = await fetch("/api/rsa/descifrar", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                cifrado,
                privada
            })
        });

        const datos = await respuestaRSA(response);

        resultado.innerHTML = `
            <div class="result-box">

                <h3 class="status-success">
                    ✓ Mensaje descifrado correctamente
                </h3>

                <label>Mensaje original recuperado</label>

                <div class="hash-value">
                    ${escapeHTMLRSA(datos.mensaje)}
                </div>

            </div>
        `;

    } catch(error) {

        resultado.innerHTML = `
            <div class="result-box">
                <p class="status-error">
                    ✕ ${escapeHTMLRSA(error.message)}
                </p>
            </div>
        `;

    }
});


// =====================================
// DESCARGAR CLAVES PEM
// =====================================

function descargarClave(id, nombre) {

    const contenido = document.getElementById(id).value;

    if (!contenido) {
        alert("No existe una clave para descargar.");
        return;
    }

    const blob = new Blob(
        [contenido],
        { type: "application/x-pem-file" }
    );

    const enlace = document.createElement("a");

    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombre;

    enlace.click();

    URL.revokeObjectURL(enlace.href);
}


// =====================================
// COPIAR CONTENIDO
// =====================================

function copiarRSA(id) {

    const contenido =
        document.getElementById(id).textContent;

    navigator.clipboard.writeText(contenido)
        .then(() => alert("Contenido copiado correctamente."))
        .catch(() => alert("No fue posible copiar el contenido."));
}


// =====================================
// PROTEGER SALIDA HTML
// =====================================

function escapeHTMLRSA(texto) {

    const elemento = document.createElement("div");

    elemento.textContent = texto;

    return elemento.innerHTML;
}

async function respuestaRSA(response) {

    const datos = await response.json();

    if (!response.ok) {
        throw new Error(datos.error || "Error en la operación RSA.");
    }

    return datos;
}


// =====================================
// GENERAR CLAVES RSA
// =====================================

document.getElementById("btnGenerarRSA")
    .addEventListener("click", async function() {

    const resultado = document.getElementById("resultadoClaves");

    try {

        const response = await fetch("/api/rsa/generar-claves", {
            method: "POST"
        });

        const datos = await respuestaRSA(response);

        document.getElementById("clavePublica").value =
            datos.publica;

        document.getElementById("clavePrivada").value =
            datos.privada;

        document.getElementById("publicaCifrar").value =
            datos.publica;

        document.getElementById("privadaDescifrar").value =
            datos.privada;

        resultado.classList.remove("hidden");

        alert("Par de claves RSA generado correctamente.");

    } catch(error) {

        resultado.classList.remove("hidden");

        resultado.innerHTML =
            `<p class="status-error">${error.message}</p>`;

        console.error(error);
    }
});


// =====================================
// CIFRAR MENSAJE
// =====================================

document.getElementById("formCifrarRSA")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const mensaje = document.getElementById("mensajeOriginal").value;
    const publica = document.getElementById("publicaCifrar").value;

    const resultado = document.getElementById("resultadoCifrado");

    try {

        const response = await fetch("/api/rsa/cifrar", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                mensaje,
                publica
            })
        });

        const datos = await respuestaRSA(response);

        document.getElementById("mensajeCifrado").textContent =
            datos.cifrado;

        document.getElementById("cifradoDescifrar").value =
            datos.cifrado;

        resultado.classList.remove("hidden");

    } catch(error) {

        resultado.classList.remove("hidden");

        resultado.innerHTML =
            `<p class="status-error">${error.message}</p>`;

    }
});


// =====================================
// DESCIFRAR MENSAJE
// =====================================

document.getElementById("formDescifrarRSA")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const cifrado = document.getElementById("cifradoDescifrar").value;
    const privada = document.getElementById("privadaDescifrar").value;

    const resultado = document.getElementById("resultadoDescifrado");

    try {

        const response = await fetch("/api/rsa/descifrar", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                cifrado,
                privada
            })
        });

        const datos = await respuestaRSA(response);

        resultado.innerHTML = `
            <div class="result-box">

                <h3 class="status-success">
                    ✓ Mensaje descifrado correctamente
                </h3>

                <label>Mensaje original recuperado</label>

                <div class="hash-value">
                    ${escapeHTMLRSA(datos.mensaje)}
                </div>

            </div>
        `;

    } catch(error) {

        resultado.innerHTML = `
            <div class="result-box">
                <p class="status-error">
                    ✕ ${escapeHTMLRSA(error.message)}
                </p>
            </div>
        `;

    }
});


// =====================================
// DESCARGAR CLAVES PEM
// =====================================

function descargarClave(id, nombre) {

    const contenido = document.getElementById(id).value;

    if (!contenido) {
        alert("No existe una clave para descargar.");
        return;
    }

    const blob = new Blob(
        [contenido],
        { type: "application/x-pem-file" }
    );

    const enlace = document.createElement("a");

    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombre;

    enlace.click();

    URL.revokeObjectURL(enlace.href);
}


// =====================================
// COPIAR CONTENIDO
// =====================================

function copiarRSA(id) {

    const contenido =
        document.getElementById(id).textContent;

    navigator.clipboard.writeText(contenido)
        .then(() => alert("Contenido copiado correctamente."))
        .catch(() => alert("No fue posible copiar el contenido."));
}


function escapeHTMLRSA(texto) {

    const elemento = document.createElement("div");

    elemento.textContent = texto;

    return elemento.innerHTML;
}
