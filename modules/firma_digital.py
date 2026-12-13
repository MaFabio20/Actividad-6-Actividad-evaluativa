
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.exceptions import InvalidSignature


def firmar_documento(documento, clave_privada_pem):

    clave_privada = serialization.load_pem_private_key(
        clave_privada_pem.encode("utf-8"),
        password=None
    )

    firma = clave_privada.sign(
        documento.encode("utf-8"),
        padding.PSS(
            mgf=padding.MGF1(hashes.SHA256()),
            salt_length=padding.PSS.MAX_LENGTH
        ),
        hashes.SHA256()
    )

    return firma.hex()


def verificar_firma(documento, firma_hex, clave_publica_pem):

    clave_publica = serialization.load_pem_public_key(
        clave_publica_pem.encode("utf-8")
    )

    firma = bytes.fromhex(firma_hex)

    try:
        clave_publica.verify(
            firma,
            documento.encode("utf-8"),
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH
            ),
            hashes.SHA256()
        )

        return True

    except InvalidSignature:
        return False
