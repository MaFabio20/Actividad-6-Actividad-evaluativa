
import hmac
import hashlib
import secrets


def generar_clave():
    """
    Genera una clave secreta criptográficamente segura.
    """
    return secrets.token_bytes(32)


def generar_hmac(mensaje, clave):
    """
    Genera un código HMAC utilizando SHA-256.
    """
    if isinstance(clave, str):
        clave = bytes.fromhex(clave)

    if isinstance(mensaje, str):
        mensaje = mensaje.encode("utf-8")

    resultado = hmac.new(
        clave,
        mensaje,
        hashlib.sha256
    )

    return resultado.hexdigest()


def verificar_hmac(mensaje, clave, codigo_original):
    """
    Verifica la autenticidad e integridad del mensaje.
    """
    codigo_actual = generar_hmac(mensaje, clave)

    return hmac.compare_digest(
        codigo_actual,
        codigo_original.lower()
    )
