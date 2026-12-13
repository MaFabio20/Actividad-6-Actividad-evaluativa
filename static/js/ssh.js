
document.addEventListener("DOMContentLoaded", () => {
    const btnGenerar = document.getElementById("btnGenerarSSH");
    const formVerificar = document.getElementById("formVerificarSSH");

    btnGenerar.addEventListener("click", async () => {
        btnGenerar.disabled = true;
        btnGenerar.textContent = "Generando...";
        try {
            const respuesta = await fetch("/api/ssh/generar-claves", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({})
            });
            const datos = await respuesta.json();
            if (!respuesta.ok || !datos.success) throw new Error(datos.error || "No fue posible generar las claves.");
            document.getElementById("clavePublicaSSH").value = datos.clave_publica;
            document.getElementById("clavePrivadaSSH").value = datos.clave_privada;
            document.getElementById("fingerprintSSH").value = datos.fingerprint;
            document.getElementById("resultadoSSH").classList.remove("hidden");
            document.getElementById("privadaVerificarSSH").value = datos.clave_privada;
            document.getElementById("publicaVerificarSSH").value = datos.clave_publica;
        } catch (error) {
            alert(error.message);
        } finally {
            btnGenerar.disabled = false;
            btnGenerar.textContent = "Generar par de claves";
        }
    });

    formVerificar.addEventListener("submit", async (e) => {
        e.preventDefault();
        const resultado = document.getElementById("resultadoVerificacionSSH");
        resultado.classList.remove("hidden");
        resultado.textContent = "Verificando...";
        try {
            const respuesta = await fetch("/api/ssh/verificar-claves", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    clave_privada: document.getElementById("privadaVerificarSSH").value,
                    clave_publica: document.getElementById("publicaVerificarSSH").value
                })
            });
            const datos = await respuesta.json();
            if (!respuesta.ok || !datos.success) throw new Error(datos.error || "No fue posible verificar las claves.");
            resultado.textContent = datos.mensaje;
            resultado.classList.toggle("status-success", datos.valida);
            resultado.classList.toggle("status-error", !datos.valida);
        } catch (error) {
            resultado.textContent = error.message;
            resultado.classList.add("status-error");
        }
    });
});

function copiarClavePublicaSSH() {
    const clave = document.getElementById("clavePublicaSSH").value;
    navigator.clipboard.writeText(clave).then(() => alert("Clave pública copiada."));
}

function descargarClavePrivadaSSH() {
    const clave = document.getElementById("clavePrivadaSSH").value;
    const archivo = new Blob([clave], {type: "text/plain"});
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = "id_rsa";
    enlace.click();
    URL.revokeObjectURL(enlace.href);
}
