
document.addEventListener("DOMContentLoaded", () => {

    const formCifrar = document.getElementById("formCifradoHibrido");
    const formDescifrar = document.getElementById("formDescifradoHibrido");

    formCifrar.addEventListener("submit", async (event) => {

        event.preventDefault();

        const mensaje = document.getElementById("mensajeHibrido").value;
        const publica = document.getElementById("publicaHibrido").value.trim();

        const boton = document.getElementById("btnCifrarHibrido");

        boton.disabled = true;
        boton.textContent = "Cifrando...";

        try {

            const respuesta = await fetch("/api/hibrido/cifrar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    mensaje: mensaje,
                    clave_publica: publica
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error);
            }

            const paquete = {
                cifrado: datos.cifrado,
                clave_protegida: datos.clave_protegida,
                nonce: datos.nonce
            };

            const json = JSON.stringify(paquete, null, 2);

            document.getElementById("paqueteHibrido").value = json;
            document.getElementById("paqueteDescifrarHibrido").value =
                JSON.stringify(paquete);

            document.getElementById("resultadoHibrido")
                .classList.remove("hidden");

            alert("Información cifrada correctamente.");

        } catch (error) {

            alert(error.message);
            console.error(error);

        } finally {

            boton.disabled = false;
            boton.textContent = "Cifrar información";

        }

    });


    formDescifrar.addEventListener("submit", async (event) => {

        event.preventDefault();

        const contenido = document.getElementById("paqueteDescifrarHibrido").value;
        const privada = document.getElementById("privadaHibrido").value.trim();

        const boton = document.getElementById("btnDescifrarHibrido");

        boton.disabled = true;
        boton.textContent = "Descifrando...";

        try {

            const paquete = JSON.parse(contenido);

            const respuesta = await fetch("/api/hibrido/descifrar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    ...paquete,
                    clave_privada: privada
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(datos.error);
            }

            document.getElementById("mensajeDescifradoHibrido").value =
                datos.mensaje;

            document.getElementById("resultadoDescifradoHibrido")
                .classList.remove("hidden");

            alert("Información descifrada correctamente.");

        } catch (error) {

            alert(error.message);
            console.error(error);

        } finally {

            boton.disabled = false;
            boton.textContent = "Descifrar información";

        }

    });

});


function copiarPaqueteHibrido() {

    const paquete = document.getElementById("paqueteHibrido").value;

    navigator.clipboard.writeText(paquete)
        .then(() => alert("Paquete cifrado copiado correctamente."))
        .catch(() => alert("No se pudo copiar el paquete."));

}
