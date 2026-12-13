
import os
import base64

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes


def generar_clave(clave_usuario, salt):
    derivador = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=600000
    )

    return derivador.derive(clave_usuario.encode("utf-8"))


def cifrar_mensaje(mensaje, clave_usuario):

    if not mensaje or not clave_usuario:
        raise ValueError("Debes proporcionar el mensaje y la clave.")

    salt = os.urandom(16)
    nonce = os.urandom(12)

    clave = generar_clave(clave_usuario, salt)

    aesgcm = AESGCM(clave)

    cifrado = aesgcm.encrypt(
        nonce,
        mensaje.encode("utf-8"),
        None
    )

    return {
        "cifrado": base64.b64encode(cifrado).decode("utf-8"),
        "salt": base64.b64encode(salt).decode("utf-8"),
        "nonce": base64.b64encode(nonce).decode("utf-8")
    }


def descifrar_mensaje(datos, clave_usuario):

    if not clave_usuario:
        raise ValueError("Debes proporcionar la clave secreta.")

    try:
        cifrado = base64.b64decode(datos["cifrado"], validate=True)
        salt = base64.b64decode(datos["salt"], validate=True)
        nonce = base64.b64decode(datos["nonce"], validate=True)

        if len(salt) != 16 or len(nonce) != 12:
            raise ValueError("Los datos criptográficos no son válidos.")

        clave = generar_clave(clave_usuario, salt)

        aesgcm = AESGCM(clave)

        mensaje = aesgcm.decrypt(
            nonce,
            cifrado,
            None
        )

        return mensaje.decode("utf-8")

    except Exception:
        raise ValueError(
            "No se pudo descifrar. La clave es incorrecta o el mensaje fue alterado."
        )
