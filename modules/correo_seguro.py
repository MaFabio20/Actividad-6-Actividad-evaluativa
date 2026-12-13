
import os
import base64
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def derivar_clave(contrasena, salt):
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=600000
    )
    return kdf.derive(contrasena.encode("utf-8"))

def cifrar_correo(mensaje, contrasena):
    if not mensaje or not contrasena:
        raise ValueError("El mensaje y la contraseña son obligatorios.")
    salt = os.urandom(16)
    nonce = os.urandom(12)
    clave = derivar_clave(contrasena, salt)
    cifrado = AESGCM(clave).encrypt(nonce, mensaje.encode("utf-8"), None)
    return {
        "cifrado": base64.b64encode(cifrado).decode("utf-8"),
        "salt": base64.b64encode(salt).decode("utf-8"),
        "nonce": base64.b64encode(nonce).decode("utf-8")
    }

def descifrar_correo(datos, contrasena):
    try:
        cifrado = base64.b64decode(datos["cifrado"], validate=True)
        salt = base64.b64decode(datos["salt"], validate=True)
        nonce = base64.b64decode(datos["nonce"], validate=True)
        if len(salt) != 16 or len(nonce) != 12:
            raise ValueError()
        clave = derivar_clave(contrasena, salt)
        mensaje = AESGCM(clave).decrypt(nonce, cifrado, None)
        return mensaje.decode("utf-8")
    except Exception:
        raise ValueError("No se pudo descifrar el mensaje. Verifica la contraseña y los datos.")
