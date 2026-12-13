
import os
import base64
import json

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def cifrar_hibrido(mensaje, clave_publica_pem):

    try:
        clave_publica = serialization.load_pem_public_key(
            clave_publica_pem.encode("utf-8")
        )

        if not isinstance(clave_publica, rsa.RSAPublicKey):
            raise ValueError("Se requiere una clave pública RSA.")

        clave_aes = AESGCM.generate_key(bit_length=256)
        nonce = os.urandom(12)

        aesgcm = AESGCM(clave_aes)

        cifrado = aesgcm.encrypt(
            nonce,
            mensaje.encode("utf-8"),
            None
        )

        clave_protegida = clave_publica.encrypt(
            clave_aes,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None
            )
        )

        return {
            "cifrado": base64.b64encode(cifrado).decode("utf-8"),
            "clave_protegida": base64.b64encode(clave_protegida).decode("utf-8"),
            "nonce": base64.b64encode(nonce).decode("utf-8")
        }

    except (ValueError, TypeError) as error:
        raise ValueError("No se pudo cifrar: " + str(error))


def descifrar_hibrido(datos, clave_privada_pem):

    try:
        clave_privada = serialization.load_pem_private_key(
            clave_privada_pem.encode("utf-8"),
            password=None
        )

        if not isinstance(clave_privada, rsa.RSAPrivateKey):
            raise ValueError("Se requiere una clave privada RSA.")

        cifrado = base64.b64decode(datos["cifrado"], validate=True)
        clave_protegida = base64.b64decode(
            datos["clave_protegida"], validate=True
        )
        nonce = base64.b64decode(datos["nonce"], validate=True)

        if len(nonce) != 12:
            raise ValueError("El nonce no es válido.")

        clave_aes = clave_privada.decrypt(
            clave_protegida,
            padding.OAEP(
                mgf=padding.MGF1(algorithm=hashes.SHA256()),
                algorithm=hashes.SHA256(),
                label=None
            )
        )

        aesgcm = AESGCM(clave_aes)

        mensaje = aesgcm.decrypt(
            nonce,
            cifrado,
            None
        )

        return mensaje.decode("utf-8")

    except Exception:
        raise ValueError(
            "No se pudo descifrar. Verifica la clave privada "
            "y que el paquete cifrado no haya sido alterado."
        )
