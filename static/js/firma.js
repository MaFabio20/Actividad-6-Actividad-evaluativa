
document.addEventListener("DOMContentLoaded", () => {

    console.log("Módulo Firma Digital cargado");

    // Obtener elementos del HTML
    const privadaFirma = document.getElementById("privadaFirma");
    const publicaVerificar = document.getElementById("publicaVerificar");
    const documentoFirma = document.getElementById("documentoFirma");
    const firmaResultado = document.getElementById("firmaResultado");
    const documentoVerificar = document.getElementById("documentoVerificar");
    const firmaVerificar = document.getElementById("firmaVerificar");
    const resultadoVerificacion = document.getElementById("resultadoVerificacion");

    const btnFirmar = document.getElementById("btnFirmar");
    const btnVerificar = document.getElementById("btnVerificar");

    // Comprobar que los elementos existan
    const elementos = {
        privadaFirma,
        publicaVerificar,
        documentoFirma,
        firmaResultado,
        documentoVerificar,
        firmaVerificar,
        resultadoVerificacion,
        btnFirmar,
        btnVerificar
    };

    for (const [nombre, elemento] of Object.entries(elementos)) {
        if (!elemento) {
            console.error("No se encontró el elemento HTML:", nombre);
            return;
        }
    }

    // Cargar claves generadas desde RSA
    const privada = sessionStorage.getItem("rsa_privada");
    const publica = sessionStorage.getItem("rsa_publica");

    if (privada && publica) {
        privadaFirma.value = privada;
        publicaVerificar.value = publica;
        console.log("Claves RSA cargadas correctamente");
    } else {
        console.warn("No se encontraron claves RSA en sessionStorage");
    }

    // FIRMAR DOCUMENTO
    btnFirmar.addEventListener("click", async () => {

        console.log("Botón Firmar presionado");

        const documento = documentoFirma.value.trim();
        const clavePrivada = privadaFirma.value.trim();

        if (!documento || !clavePrivada) {
            alert("Escribe el documento y genera primero las claves RSA.");
            return;
        }

        btnFirmar.disabled = true;

        try {
            const respuesta = await fetch("/api/firma/firmar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    documento: documento,
                    clave_privada: clavePrivada
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error || "Error al firmar");
            }

            firmaResultado.value = datos.firma;

            documentoVerificar.value = documento;
            firmaVerificar.value = datos.firma;

            alert("Documento firmado correctamente.");

        } catch (error) {
            console.error("Error al firmar:", error);
            alert("No se pudo firmar: " + error.message);

        } finally {
            btnFirmar.disabled = false;
        }
    });

    // VERIFICAR FIRMA
    btnVerificar.addEventListener("click", async () => {

        const documento = documentoVerificar.value.trim();
        const firma = firmaVerificar.value.trim();
        const clavePublica = publicaVerificar.value.trim();

        if (!documento || !firma || !clavePublica) {
            alert("Faltan datos para verificar la firma.");
            return;
        }

        btnVerificar.disabled = true;

        try {
            const respuesta = await fetch("/api/firma/verificar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    documento: documento,
                    firma: firma,
                    clave_publica: clavePublica
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error || "Error al verificar");
            }

            resultadoVerificacion.textContent = datos.valida
                ? "Firma válida: el documento no ha sido alterado."
                : "Firma inválida: el documento fue alterado o la clave no corresponde.";

        } catch (error) {
            console.error("Error al verificar:", error);
            alert("No se pudo verificar: " + error.message);

        } finally {
            btnVerificar.disabled = false;
        }
    });

});
