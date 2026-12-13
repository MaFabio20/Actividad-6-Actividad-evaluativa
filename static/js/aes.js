
document.addEventListener("DOMContentLoaded", () => {

    const formCifrar = document.getElementById("formCifrarAES");
    const formDescifrar = document.getElementById("formDescifrarAES");

    // =====================================
    // CIFRAR MENSAJE
    // =====================================

    formCifrar.addEventListener("submit", async (event) => {

        event.preventDefault();

        const mensaje = document.getElementById("mensajeAES").value;
        const clave = document.getElementById("claveAES").value;

        const resultado = document.getElementById("resultadoCifradoAES");
        const textoCifrado = document.getElementById("textoCifradoAES");
        const boton = document.getElementById("btnCifrarAES");

        resultado.classList.add("hidden");

        if (!mensaje.trim() || !clave.trim()) {
            alert("Debes ingresar el mensaje y la clave secreta.");
            return;
        }

        boton.disabled = true;
        boton.textContent = "Cifrando...";

        try {

            const respuesta = await fetch("/api/aes/cifrar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    mensaje: mensaje,
                    clave: clave
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error || "Error al cifrar.");
            }

            // Guardar el paquete completo
            const paquete = {
                cifrado: datos.cifrado,
                salt: datos.salt,
                nonce: datos.nonce
            };

            textoCifrado.value = JSON.stringify(paquete, null, 2);

            resultado.classList.remove("hidden");

            // Preparar el formulario de descifrado
            document.getElementById("cifradoAES").value =
                JSON.stringify(paquete);

            document.getElementById("claveDescifrarAES").value = clave;

            alert("Mensaje cifrado correctamente.");

        } catch (error) {

            console.error("Error AES:", error);
            alert(error.message);

        } finally {

            boton.disabled = false;
            boton.textContent = "🔐 Cifrar mensaje";

        }

    });


    // =====================================
    // DESCIFRAR MENSAJE
    // =====================================

    formDescifrar.addEventListener("submit", async (event) => {

        event.preventDefault();

        const contenido = document.getElementById("cifradoAES").value.trim();
        const clave = document.getElementById("claveDescifrarAES").value;

        const resultado = document.getElementById("resultadoDescifradoAES");
        const textoDescifrado = document.getElementById("textoDescifradoAES");
        const boton = document.getElementById("btnDescifrarAES");

        resultado.classList.add("hidden");

        if (!contenido || !clave) {
            alert("Debes ingresar el mensaje cifrado y la clave.");
            return;
        }

        boton.disabled = true;
        boton.textContent = "Descifrando...";

        try {

            let paquete;

            try {
                paquete = JSON.parse(contenido);
            } catch {
                throw new Error("El paquete cifrado no tiene un formato JSON válido.");
            }

            if (!paquete.cifrado || !paquete.salt || !paquete.nonce) {
                throw new Error("El paquete está incompleto. Necesitas el cifrado, salt y nonce.");
            }

            const respuesta = await fetch("/api/aes/descifrar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    cifrado: paquete.cifrado,
                    salt: paquete.salt,
                    nonce: paquete.nonce,
                    clave: clave
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error || "No se pudo descifrar.");
            }

            textoDescifrado.value = datos.mensaje;
            resultado.classList.remove("hidden");

            alert("Mensaje descifrado correctamente.");

        } catch (error) {

            console.error("Error AES:", error);
            alert(error.message);

        } finally {

            boton.disabled = false;
            boton.textContent = "🔓 Descifrar mensaje";

        }

    });

});



function copiarCifradoAES() {

    const contenido = document.getElementById("textoCifradoAES").value;

    navigator.clipboard.writeText(contenido)
        .then(() => alert("Paquete cifrado copiado correctamente."))
        .catch(() => alert("No fue posible copiar el contenido."));

}
