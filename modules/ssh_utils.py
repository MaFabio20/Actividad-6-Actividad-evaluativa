
import paramiko
import io
import base64
import hashlib
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

def generar_claves_ssh():
    clave = paramiko.RSAKey.generate(2048)
    archivo_privado = io.StringIO()
    clave.write_private_key(archivo_privado)
    clave_privada = archivo_privado.getvalue()
    clave_publica = f"{clave.get_name()} {clave.get_base64()}"
    huella = generar_fingerprint(clave.asbytes())
    return {
        "clave_privada": clave_privada,
        "clave_publica": clave_publica,
        "fingerprint": huella
    }

def generar_fingerprint(clave_publica_bytes):
    digest = hashlib.sha256(clave_publica_bytes).digest()
    huella = base64.b64encode(digest).decode("utf-8").rstrip("=")
    return f"SHA256:{huella}"

def verificar_par_claves(clave_privada_pem, clave_publica_ssh):
    try:
        privada = serialization.load_pem_private_key(
            clave_privada_pem.encode("utf-8"),
            password=None
        )
        publica = serialization.load_ssh_public_key(
            clave_publica_ssh.encode("utf-8")
        )
        if not isinstance(privada, rsa.RSAPrivateKey):
            return {"valida": False, "mensaje": "La clave privada no es RSA."}
        if not isinstance(publica, rsa.RSAPublicKey):
            return {"valida": False, "mensaje": "La clave pública no es RSA."}
        coincide = privada.public_key().public_numbers() == publica.public_numbers()
        return {
            "valida": coincide,
            "mensaje": "Las claves corresponden al mismo par." if coincide else "La clave pública no corresponde a la clave privada."
        }
    except Exception:
        return {
            "valida": False,
            "mensaje": "No fue posible validar las claves. Verifica su formato."
        }
