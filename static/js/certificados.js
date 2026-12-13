
document.addEventListener("DOMContentLoaded", () => {

    const formGenerar = document.getElementById("formCertificado");
    const formVerificar = document.getElementById("formVerificarCertificado");


    formGenerar.addEventListener("submit", async (event) => {

        event.preventDefault();

        const nombre = document.getElementById("nombreCertificado").value.trim();
        const organizacion = document.getElementById("organizacionCertificado").value.trim();
        const dias = Number(document.getElementById("diasCertificado").value);

        const boton = document.getElementById("btnGenerarCertificado");

        boton.disabled = true;
        boton.textContent = "Generando...";

        try {

            const respuesta = await fetch("/api/certificados/generar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    nombre,
                    organizacion,
                    dias
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error);
            }

            document.getElementById("certificadoGenerado").value =
                datos.certificado;

            document.getElementById("clavePrivadaCertificado").value =
                datos.clave_privada;

            document.getElementById("certificadoVerificar").value =
                datos.certificado;

            document.getElementById("resultadoCertificado")
                .classList.remove("hidden");

            window.certificadoActual = datos.certificado;
            window.claveCertificadoActual = datos.clave_privada;

            alert("Certificado generado correctamente.");

        } catch (error) {

            alert(error.message);
            console.error(error);

        } finally {

            boton.disabled = false;
            boton.textContent = "Generar certificado";

        }

    });



    formVerificar.addEventListener("submit", async (event) => {

        event.preventDefault();

        const certificado = document.getElementById("certificadoVerificar").value.trim();

        const boton = document.getElementById("btnVerificarCertificado");
        const resultado = document.getElementById("resultadoVerificacionCertificado");

        boton.disabled = true;
        boton.textContent = "Verificando...";

        try {

            const respuesta = await fetch("/api/certificados/verificar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({certificado})
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error);
            }

            resultado.innerHTML = `
                <div class="result-box">
                    <h3 class="${datos.valido ? 'status-success' : 'status-error'}">
                        ${datos.valido ? '✓ Certificado válido' : '✕ Certificado no válido'}
                    </h3>
                    <p><strong>Titular:</strong> ${datos.titular || 'No disponible'}</p>
                    <p><strong>Emisor:</strong> ${datos.emisor || 'No disponible'}</p>
                    <p><strong>Número de serie:</strong> ${datos.numero_serie || 'No disponible'}</p>
                    <p><strong>Firma:</strong> ${datos.firma_valida ? 'Correcta' : 'Incorrecta'}</p>
                    <p><strong>Vigencia:</strong> ${datos.vigente ? 'Vigente' : 'No vigente'}</p>
                    <p>${datos.mensaje}</p>
                </div>
            `;

        } catch (error) {

            resultado.innerHTML = `
                <div class="result-box">
                    <h3 class="status-error">Error de verificación</h3>
                    <p>${error.message}</p>
                </div>
            `;

        } finally {

            boton.disabled = false;
            boton.textContent = "Verificar certificado";

        }

    });

});



function descargarCertificado() {

    const contenido = document.getElementById("certificadoGenerado").value;

    descargarArchivo(contenido, "certificado_colviseg.pem");

}



function descargarClaveCertificado() {

    const contenido = document.getElementById("clavePrivadaCertificado").value;

    descargarArchivo(contenido, "clave_privada_colviseg.pem");

}



function descargarArchivo(contenido, nombre) {

    const archivo = new Blob([contenido], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;

    enlace.click();

    URL.revokeObjectURL(url);

}
