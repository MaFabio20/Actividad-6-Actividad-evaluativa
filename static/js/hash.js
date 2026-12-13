
async function procesarRespuesta(response) {
    const datos = await response.json();

    if (!response.ok) {
        throw new Error(datos.error || "Error en la operación.");
    }

    return datos;
}

function mostrarError(contenedor, error) {
    contenedor.classList.remove("hidden");
    contenedor.innerHTML =
        `<p class="status-error">${error.message}</p>`;
}

function copiarHash(id) {
    const texto = document.getElementById(id).textContent;

    navigator.clipboard.writeText(texto)
        .then(() => alert("Hash copiado correctamente."))
        .catch(() => alert("No fue posible copiar el hash."));
}


// =====================================
// GENERAR HASH DE TEXTO
// =====================================

document.getElementById("formTexto")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const texto = document.getElementById("texto").value;
    const resultado = document.getElementById("resultadoTexto");

    try {
        const response = await fetch("/api/hash/texto", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ texto })
        });

        const datos = await procesarRespuesta(response);

        document.getElementById("hashTexto").textContent = datos.hash;
        resultado.classList.remove("hidden");

    } catch(error) {
        mostrarError(resultado, error);
    }
});


// =====================================
// GENERAR HASH DE ARCHIVO
// =====================================

document.getElementById("formArchivo")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const archivo = document.getElementById("archivo").files[0];
    const resultado = document.getElementById("resultadoArchivo");

    const formData = new FormData();
    formData.append("archivo", archivo);

    try {
        const response = await fetch("/api/hash/archivo", {
            method: "POST",
            body: formData
        });

        const datos = await procesarRespuesta(response);

        document.getElementById("hashArchivo").textContent = datos.hash;
        resultado.classList.remove("hidden");

    } catch(error) {
        mostrarError(resultado, error);
    }
});


// =====================================
// VERIFICAR INTEGRIDAD
// =====================================

document.getElementById("formVerificar")
    .addEventListener("submit", async function(e) {

    e.preventDefault();

    const archivo = document.getElementById("archivoVerificar").files[0];
    const hash = document.getElementById("hashOriginal").value.trim();

    const resultado = document.getElementById("resultadoVerificacion");

    const formData = new FormData();

    formData.append("archivo", archivo);
    formData.append("hash_original", hash);

    try {
        const response = await fetch("/api/hash/verificar", {
            method: "POST",
            body: formData
        });

        const datos = await procesarRespuesta(response);

        resultado.innerHTML = `
            <div class="result-box">
                <h3 class="${datos.integro ? 'status-success' : 'status-error'}">
                    ${datos.integro ? '✓ Integridad verificada' : '✕ Integridad comprometida'}
                </h3>

                <p>${datos.mensaje}</p>

                <label>Hash calculado:</label>
                <div class="hash-value">${datos.hash_actual}</div>
            </div>
        `;

    } catch(error) {
        resultado.innerHTML =
            `<p class="status-error">${error.message}</p>`;
    }
});


// =====================================
// PRUEBA DE MANIPULACIÓN
// =====================================

document.getElementById("btnManipular")
    .addEventListener("click", async function() {

    const texto = document.getElementById("texto").value;
    const resultado = document.getElementById("resultadoManipulacion");

    if (!texto.trim()) {
        resultado.innerHTML =
            '<p class="status-error">Primero escribe un mensaje.</p>';
        return;
    }

    try {
        const response = await fetch("/api/hash/manipular", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ texto })
        });

        const datos = await procesarRespuesta(response);

        resultado.innerHTML = `
            <div class="result-box">
                <h3>Hash original</h3>
                <div class="hash-value">${datos.original}</div>

                <h3>Hash modificado</h3>
                <div class="hash-value">${datos.modificado}</div>

                <p class="status-success">
                    ✓ Los hashes son diferentes.
                </p>

                <p>Mensaje alterado: ${escapeHTML(datos.texto_modificado)}</p>
            </div>
        `;

    } catch(error) {
        resultado.innerHTML =
            `<p class="status-error">${error.message}</p>`;
    }
});

function escapeHTML(texto) {
    const elemento = document.createElement("div");
    elemento.textContent = texto;
    return elemento.innerHTML;
}
