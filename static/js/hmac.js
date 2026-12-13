
function mostrarResultadoHmac(contenedor, contenido) {
    contenedor.classList.remove("hidden");
    contenedor.innerHTML = contenido;
}

function copiarHmac(id) {
    const texto = document.getElementById(id).textContent;

    navigator.clipboard.writeText(texto)
        .then(() => alert("Copiado correctamente."))
        .catch(() => alert("No fue posible copiar."));
}


// =====================================
// GENERAR CLAVE SECRETA
// =====================================

document.getElementById("btnGenerarClave")
    .addEventListener("click", async function() {

    const resultado = document.getElementById("resultadoClave");

    try {

        const response = await fetch("/api/hmac/generar-clave", {
            method: "POST"
        });

        const datos = await response.json();

        if (!response.ok) {
            throw new Error(datos.error || "Error generando clave.");
        }

        document.getElementById("claveGenerada").textContent =
            datos.clave;

        resultado.classList.remove("hidden");

        document.getElementById("claveHmac").value =
            datos.clave;

        document.getElementById("claveVerificar").value =
            datos.clave;

    } catch(error) {
        mostrarResultadoHmac(
            resultado,
            `<p class="status-error">${error.message}</p>`
        );
    }
});


// =====================================
// GENERAR HMAC
// =====================================

document.getElementById("formHmac")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const mensaje = document.getElementById("mensajeHmac").value;
    const clave = document.getElementById("claveHmac").value.trim();

    const resultado = document.getElementById("resultadoHmac");

    try {

        const response = await fetch("/api/hmac/generar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                mensaje,
                clave
            })
        });

        const datos = await response.json();

        if (!response.ok) {
            throw new Error(datos.error);
        }

        document.getElementById("codigoHmac").textContent =
            datos.hmac;

        resultado.classList.remove("hidden");

        // Preparar los campos de verificación
        document.getElementById("mensajeVerificar").value =
            mensaje;

        document.getElementById("claveVerificar").value =
            clave;

        document.getElementById("codigoVerificar").value =
            datos.hmac;

    } catch(error) {
        mostrarResultadoHmac(
            resultado,
            `<p class="status-error">${error.message}</p>`
        );
    }
});


// =====================================
// VERIFICAR HMAC
// =====================================

document.getElementById("formVerificarHmac")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const mensaje = document.getElementById("mensajeVerificar").value;
    const clave = document.getElementById("claveVerificar").value.trim();
    const codigo = document.getElementById("codigoVerificar").value.trim();

    const resultado = document.getElementById("resultadoVerificar");

    try {

        const response = await fetch("/api/hmac/verificar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                mensaje,
                clave,
                codigo
            })
        });

        const datos = await response.json();

        if (!response.ok) {
            throw new Error(datos.error);
        }

        resultado.innerHTML = `
            <div class="result-box">

                <h3 class="${datos.valido ? 'status-success' : 'status-error'}">
                    ${datos.valido
                        ? '✓ Autenticación exitosa'
                        : '✕ Autenticación fallida'}
                </h3>

                <p>${datos.mensaje}</p>

            </div>
        `;

    } catch(error) {

        resultado.innerHTML =
            `<p class="status-error">${error.message}</p>`;

    }
});
