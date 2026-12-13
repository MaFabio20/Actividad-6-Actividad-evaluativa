
from flask import (
    Flask, render_template, request, jsonify
)
from modules.hash_utils import (
    generar_hash_texto,
    generar_hash_archivo,
    verificar_integridad,
    modificar_texto
)

from modules.hmac_utils import (
    generar_clave,
    generar_hmac,
    verificar_hmac
)


from modules.rsa_utils import (
    generar_par_claves,
    cifrar_mensaje,
    descifrar_mensaje
)

from cryptography.exceptions import (
    InvalidKey,
    InvalidSignature
)

from cryptography.hazmat.primitives.serialization import (
    load_pem_public_key,
    load_pem_private_key
)
from cryptography.exceptions import InvalidKey



from modules.firma_digital import (
    firmar_documento,
    verificar_firma
)

from cryptography.exceptions import InvalidKey

from modules.aes_utils import cifrar_mensaje, descifrar_mensaje

from modules.cifrado_hibrido import cifrar_hibrido, descifrar_hibrido

from modules.certificados import generar_certificado, verificar_certificado


from modules.ssh_utils import generar_claves_ssh, verificar_par_claves

from modules.correo_seguro import cifrar_correo, descifrar_correo



import re
import hmac

app = Flask(__name__)

app.config["SECRET_KEY"] = "clave-desarrollo-cambiar-en-produccion"
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@app.route("/modulo/<nombre>")
def modulo(nombre):

    modulos = {
        "hash": "hash.html",
        "hmac": "hmac.html",
        "rsa": "rsa.html",
        "firma": "firma.html",
        "aes": "aes.html",
        "hibrido": "hibrido.html",
        "certificados": "certificados.html",
        "ssh": "ssh.html",
        "correo": "correo.html"
    }

    plantilla = modulos.get(nombre)

    if not plantilla:
        return "Módulo no encontrado", 404

    return render_template(f"modulos/{plantilla}")



@app.route("/api/hash/texto", methods=["POST"])
def api_hash_texto():

    datos = request.get_json(silent=True) or {}
    texto = datos.get("texto", "")

    if not isinstance(texto, str) or not texto.strip():
        return jsonify({
            "error": "Debes ingresar un texto válido."
        }), 400

    resultado = generar_hash_texto(texto)

    return jsonify({
        "hash": resultado,
        "algoritmo": "SHA-256"
    })


@app.route("/api/hash/archivo", methods=["POST"])
def api_hash_archivo():

    archivo = request.files.get("archivo")

    if not archivo or not archivo.filename:
        return jsonify({
            "error": "Debes seleccionar un archivo."
        }), 400

    resultado = generar_hash_archivo_stream(archivo)

    return jsonify({
        "hash": resultado,
        "nombre": archivo.filename,
        "algoritmo": "SHA-256"
    })


@app.route("/api/hash/verificar", methods=["POST"])
def api_verificar():

    archivo = request.files.get("archivo")
    hash_original = request.form.get("hash_original", "").strip()

    if not archivo or not archivo.filename:
        return jsonify({
            "error": "Debes seleccionar un archivo."
        }), 400

    if not re.fullmatch(r"[a-fA-F0-9]{64}", hash_original):
        return jsonify({
            "error": "El hash debe contener 64 caracteres hexadecimales."
        }), 400

    hash_actual = generar_hash_archivo_stream(archivo)

    valido = hmac.compare_digest(
        hash_original.lower(),
        hash_actual
    )

    return jsonify({
        "integro": valido,
        "hash_original": hash_original.lower(),
        "hash_actual": hash_actual,
        "mensaje": (
            "La información conserva su integridad."
            if valido else
            "Se detectaron modificaciones en la información."
        )
    })


@app.route("/api/hash/manipular", methods=["POST"])
def api_manipular():

    datos = request.get_json(silent=True) or {}
    texto = datos.get("texto", "")

    if not isinstance(texto, str) or not texto.strip():
        return jsonify({
            "error": "Ingresa un mensaje para realizar la prueba."
        }), 400

    texto_modificado = modificar_texto(texto)

    hash_original = generar_hash_texto(texto)
    hash_modificado = generar_hash_texto(texto_modificado)

    return jsonify({
        "original": hash_original,
        "modificado": hash_modificado,
        "texto_modificado": texto_modificado,
        "coinciden": verificar_integridad(
            hash_original, hash_modificado
        )
    })


def generar_hash_archivo_stream(archivo):
    import hashlib

    sha256 = hashlib.sha256()

    while True:
        bloque = archivo.stream.read(4096)

        if not bloque:
            break

        sha256.update(bloque)

    return sha256.hexdigest()


@app.errorhandler(413)
def archivo_demasiado_grande(error):
    return jsonify({
        "error": "El archivo supera el límite de 10 MB."
    }), 413



@app.route("/api/hmac/generar-clave", methods=["POST"])
def api_hmac_clave():

    clave = generar_clave()

    return jsonify({
        "clave": clave.hex(),
        "mensaje": "Clave secreta generada correctamente."
    })


@app.route("/api/hmac/generar", methods=["POST"])
def api_hmac_generar():

    datos = request.get_json(silent=True) or {}

    mensaje = datos.get("mensaje", "")
    clave = datos.get("clave", "")

    if not isinstance(mensaje, str) or not mensaje.strip():
        return jsonify({
            "error": "Debes ingresar un mensaje."
        }), 400

    try:
        clave_bytes = bytes.fromhex(clave)

        if len(clave_bytes) != 32:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "error": "La clave debe contener 64 caracteres hexadecimales."
        }), 400

    codigo = generar_hmac(mensaje, clave_bytes)

    return jsonify({
        "hmac": codigo,
        "algoritmo": "HMAC-SHA256",
        "mensaje": "Código HMAC generado correctamente."
    })


@app.route("/api/hmac/verificar", methods=["POST"])
def api_hmac_verificar():

    datos = request.get_json(silent=True) or {}

    mensaje = datos.get("mensaje", "")
    clave = datos.get("clave", "")
    codigo = datos.get("codigo", "")

    if not all(isinstance(x, str) for x in [mensaje, clave, codigo]):
        return jsonify({
            "error": "Los datos deben ser textos válidos."
        }), 400

    try:
        clave_bytes = bytes.fromhex(clave)

        if len(clave_bytes) != 32:
            raise ValueError()

    except ValueError:
        return jsonify({
            "error": "La clave secreta no es válida."
        }), 400

    if len(codigo) != 64 or any(
        c not in "0123456789abcdefABCDEF" for c in codigo
    ):
        return jsonify({
            "error": "El código HMAC debe tener 64 caracteres hexadecimales."
        }), 400

    valido = verificar_hmac(
        mensaje,
        clave_bytes,
        codigo
    )

    return jsonify({
        "valido": valido,
        "mensaje": (
            "Autenticidad e integridad verificadas."
            if valido else
            "Autenticación fallida: mensaje o clave incorrectos."
        )
    })



# ==========================================
# API RSA - GENERACION DE CLAVES
# ==========================================

@app.route("/api/rsa/generar-claves", methods=["POST"])
def api_rsa_generar():

    try:
        publica, privada = generar_par_claves()

        return jsonify({
            "publica": publica,
            "privada": privada,
            "algoritmo": "RSA-2048",
            "mensaje": "Par de claves generado correctamente."
        })

    except Exception:
        app.logger.exception("Error generando claves RSA")

        return jsonify({
            "error": "No fue posible generar el par de claves."
        }), 500


# ==========================================
# API RSA - CIFRAR MENSAJE
# ==========================================

@app.route("/api/rsa/cifrar", methods=["POST"])
def api_rsa_cifrar():

    datos = request.get_json(silent=True) or {}

    mensaje = datos.get("mensaje")
    publica = datos.get("publica")

    if not isinstance(mensaje, str) or not mensaje.strip():
        return jsonify({
            "error": "Debes ingresar un mensaje."
        }), 400

    if not isinstance(publica, str) or not publica.strip():
        return jsonify({
            "error": "Debes proporcionar la clave pública."
        }), 400

    try:
        cifrado = cifrar_mensaje(mensaje, publica)

        return jsonify({
            "cifrado": cifrado,
            "mensaje": "Información cifrada correctamente."
        })

    except ValueError:
        return jsonify({
            "error": "No fue posible cifrar. Verifica la clave pública y el tamaño del mensaje."
        }), 400

    except Exception:
        app.logger.exception("Error cifrando con RSA")

        return jsonify({
            "error": "Error al procesar el cifrado RSA."
        }), 400


# ==========================================
# API RSA - DESCIFRAR MENSAJE
# ==========================================

@app.route("/api/rsa/descifrar", methods=["POST"])
def api_rsa_descifrar():

    datos = request.get_json(silent=True) or {}

    cifrado = datos.get("cifrado")
    privada = datos.get("privada")

    if not isinstance(cifrado, str) or not cifrado.strip():
        return jsonify({
            "error": "Debes ingresar el mensaje cifrado."
        }), 400

    if not isinstance(privada, str) or not privada.strip():
        return jsonify({
            "error": "Debes proporcionar la clave privada."
        }), 400

    try:
        mensaje = descifrar_mensaje(cifrado, privada)

        return jsonify({
            "mensaje": mensaje,
            "estado": "correcto"
        })

    except (ValueError, TypeError, UnicodeDecodeError, InvalidKey):
        return jsonify({
            "error": "No fue posible descifrar. Verifica la clave privada y el mensaje cifrado."
        }), 400

    except Exception:
        app.logger.exception("Error descifrando con RSA")

        return jsonify({
            "error": "Error al procesar el descifrado RSA."
        }), 400


# ==========================================
# API FIRMA DIGITAL RSA-PSS
# ==========================================

@app.route("/api/firma/firmar", methods=["POST"])
def api_firmar():

    try:
        datos = request.get_json(silent=True) or {}

        documento = datos.get("documento", "").strip()
        clave_privada = datos.get("clave_privada", "").strip()

        print("Documento recibido:", bool(documento))
        print("Clave privada recibida:", bool(clave_privada))

        if not documento:
            return jsonify({
                "error": "Debes proporcionar el documento."
            }), 400

        if not clave_privada:
            return jsonify({
                "error": "Debes proporcionar la clave privada."
            }), 400

        firma = firmar_documento(documento, clave_privada)

        return jsonify({
            "firma": firma,
            "mensaje": "Documento firmado correctamente."
        })

    except Exception as error:
        print("Error al firmar:", str(error))

        return jsonify({
            "error": str(error)
        }), 400

@app.route("/api/firma/verificar", methods=["POST"])
def api_verificar_firma():

    datos = request.get_json(silent=True) or {}

    documento = datos.get("documento")
    firma = datos.get("firma")
    publica = datos.get("publica")

    if not all(
        isinstance(x, str) and x.strip()
        for x in [documento, firma, publica]
    ):
        return jsonify({
            "error": "Completa el documento, la firma y la clave pública."
        }), 400

    if len(firma) != 512 or any(
        c not in "0123456789abcdefABCDEF" for c in firma
    ):
        return jsonify({
            "error": "El formato de la firma RSA no es válido."
        }), 400

    try:
        valido = verificar_firma(
            documento,
            firma,
            publica
        )

        return jsonify({
            "valida": valido,
            "mensaje": (
                "Firma válida. El documento conserva su integridad."
                if valido else
                "Firma inválida. El documento fue modificado o la firma no corresponde."
            )
        })

    except (ValueError, TypeError, InvalidKey):
        return jsonify({
            "error": "La clave pública o los datos proporcionados no son válidos."
        }), 400

    except Exception:
        app.logger.exception("Error verificando firma")

        return jsonify({
            "error": "No fue posible verificar la firma."
        }), 500


@app.route("/api/aes/cifrar", methods=["POST"])
def api_cifrar_aes():

    try:
        datos = request.get_json(silent=True) or {}

        mensaje = datos.get("mensaje", "").strip()
        clave = datos.get("clave", "")

        if not mensaje or not clave:
            return jsonify({
                "error": "Debes proporcionar el mensaje y la clave secreta."
            }), 400

        resultado = cifrar_mensaje(mensaje, clave)

        return jsonify({
            "success": True,
            "cifrado": resultado["cifrado"],
            "salt": resultado["salt"],
            "nonce": resultado["nonce"],
            "mensaje": "Mensaje cifrado correctamente."
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 400


@app.route("/api/aes/descifrar", methods=["POST"])
def api_descifrar_aes():

    try:
        datos = request.get_json(silent=True) or {}

        cifrado = datos.get("cifrado", "")
        salt = datos.get("salt", "")
        nonce = datos.get("nonce", "")
        clave = datos.get("clave", "")

        if not all([cifrado, salt, nonce, clave]):
            return jsonify({
                "error": "Faltan datos para descifrar el mensaje."
            }), 400

        mensaje = descifrar_mensaje({
            "cifrado": cifrado,
            "salt": salt,
            "nonce": nonce
        }, clave)

        return jsonify({
            "success": True,
            "mensaje": mensaje
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 400


@app.route("/api/hibrido/cifrar", methods=["POST"])
def api_cifrar_hibrido():

    try:
        datos = request.get_json(silent=True) or {}

        mensaje = datos.get("mensaje", "").strip()
        publica = datos.get("clave_publica", "")

        if not mensaje or not publica:
            return jsonify({
                "error": "Debes ingresar el mensaje y la clave pública."
            }), 400

        resultado = cifrar_hibrido(mensaje, publica)

        return jsonify({
            "success": True,
            **resultado
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 400


@app.route("/api/hibrido/descifrar", methods=["POST"])
def api_descifrar_hibrido():

    try:
        datos = request.get_json(silent=True) or {}

        paquete = {
            "cifrado": datos.get("cifrado", ""),
            "clave_protegida": datos.get("clave_protegida", ""),
            "nonce": datos.get("nonce", "")
        }

        privada = datos.get("clave_privada", "")

        if not all(paquete.values()) or not privada:
            return jsonify({
                "error": "Faltan datos para descifrar."
            }), 400

        mensaje = descifrar_hibrido(paquete, privada)

        return jsonify({
            "success": True,
            "mensaje": mensaje
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 400


@app.route("/api/certificados/generar", methods=["POST"])
def api_generar_certificado():

    try:
        datos = request.get_json(silent=True) or {}

        nombre = datos.get("nombre", "").strip()
        organizacion = datos.get("organizacion", "").strip()
        dias = datos.get("dias", 365)

        if not nombre or not organizacion:
            return jsonify({
                "error": "Debes ingresar el titular y la organización."
            }), 400

        resultado = generar_certificado(
            nombre,
            organizacion,
            dias
        )

        return jsonify({
            "success": True,
            **resultado
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 400


@app.route("/api/certificados/verificar", methods=["POST"])
def api_verificar_certificado():

    try:
        datos = request.get_json(silent=True) or {}

        certificado = datos.get("certificado", "").strip()

        if not certificado:
            return jsonify({
                "error": "Debes proporcionar un certificado."
            }), 400

        resultado = verificar_certificado(certificado)

        return jsonify(resultado)

    except Exception as error:
        return jsonify({"error": str(error)}), 400

@app.route("/api/ssh/generar-claves", methods=["POST"])
def api_ssh_generar_claves():
    try:
        resultado = generar_claves_ssh()
        return jsonify({"success": True, **resultado})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/api/ssh/verificar-claves", methods=["POST"])
def api_ssh_verificar_claves():
    datos = request.get_json()
    clave_privada = datos.get("clave_privada", "")
    clave_publica = datos.get("clave_publica", "")
    if not clave_privada or not clave_publica:
        return jsonify({"success": False, "error": "Debes ingresar ambas claves."}), 400
    resultado = verificar_par_claves(clave_privada, clave_publica)
    return jsonify({"success": True, **resultado})


@app.route("/api/correo/cifrar", methods=["POST"])
def api_correo_cifrar():
    try:
        datos = request.get_json()
        resultado = cifrar_correo(datos.get("mensaje", ""), datos.get("contrasena", ""))
        return jsonify({"success": True, **resultado})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400
    except Exception:
        return jsonify({"success": False, "error": "Error al cifrar el mensaje."}), 500

@app.route("/api/correo/descifrar", methods=["POST"])
def api_correo_descifrar():
    try:
        datos = request.get_json()
        mensaje = descifrar_correo(datos, datos.get("contrasena", ""))
        return jsonify({"success": True, "mensaje": mensaje})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400
    except Exception:
        return jsonify({"success": False, "error": "Error al descifrar el mensaje."}), 500


if __name__ == "__main__":
    app.run(debug=True)
