
document.addEventListener("DOMContentLoaded", () => {
    const formCifrar = document.getElementById("formCifrarCorreo");
    const formDescifrar = document.getElementById("formDescifrarCorreo");

    formCifrar.addEventListener("submit", async (e) => {
        e.preventDefault();
        const boton = document.getElementById("btnCifrarCorreo");
        boton.disabled = true;
        boton.textContent = "Cifrando...";
        try {
            const contenido = {
                destinatario: document.getElementById("destinatarioCorreo").value,
                asunto: document.getElementById("asuntoCorreo").value,
                mensaje: document.getElementById("mensajeCorreo").value
            };
            const respuesta = await fetch("/api/correo/cifrar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    mensaje: JSON.stringify(contenido),
                    contrasena: document.getElementById("claveCorreo").value
                })
            });
            const datos = await respuesta.json();
            if (!respuesta.ok || !datos.success) throw new Error(datos.error || "No se pudo cifrar el mensaje.");
            const paquete = {
                cifrado: datos.cifrado,
                salt: datos.salt,
                nonce: datos.nonce
            };
            document.getElementById("paqueteCorreo").value = JSON.stringify(paquete, null, 2);
            document.getElementById("resultadoCifradoCorreo").classList.remove("hidden");
        } catch (error) {
            alert(error.message);
        } finally {
            boton.disabled = false;
            boton.textContent = "🔒 Cifrar mensaje";
        }
    });

    formDescifrar.addEventListener("submit", async (e) => {
        e.preventDefault();
        const boton = document.getElementById("btnDescifrarCorreo");
        boton.disabled = true;
        boton.textContent = "Descifrando...";
        try {
            const paquete = JSON.parse(document.getElementById("paqueteRecibidoCorreo").value);
            paquete.contrasena = document.getElementById("claveDescifrarCorreo").value;
            const respuesta = await fetch("/api/correo/descifrar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(paquete)
            });
            const datos = await respuesta.json();
            if (!respuesta.ok || !datos.success) throw new Error(datos.error || "No se pudo descifrar el mensaje.");
            let contenido;
            try {
                contenido = JSON.parse(datos.mensaje);
                document.getElementById("mensajeDescifradoCorreo").value =
                    "Destinatario: " + (contenido.destinatario || "") +
                    "\nAsunto: " + (contenido.asunto || "") +
                    "\n\nMensaje:\n" + (contenido.mensaje || "");
            } catch {
                document.getElementById("mensajeDescifradoCorreo").value = datos.mensaje;
            }
            document.getElementById("resultadoDescifradoCorreo").classList.remove("hidden");
        } catch (error) {
            alert(error.message === "Unexpected end of JSON input" ? "El paquete cifrado está vacío o incompleto." : error.message);
        } finally {
            boton.disabled = false;
            boton.textContent = "🔓 Descifrar mensaje";
        }
    });
});

function copiarPaqueteCorreo() {
    const paquete = document.getElementById("paqueteCorreo").value;
    navigator.clipboard.writeText(paquete).then(() => alert("Paquete copiado correctamente."));
}

function descargarPaqueteCorreo() {
    const paquete = document.getElementById("paqueteCorreo").value;
    const archivo = new Blob([paquete], {type: "application/json"});
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = "correo_cifrado.json";
    enlace.click();
    URL.revokeObjectURL(enlace.href);
}
