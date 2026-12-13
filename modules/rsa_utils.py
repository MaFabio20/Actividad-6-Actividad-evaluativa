
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes, serialization


def generar_par_claves():
    """
    Genera un par de claves RSA de 2048 bits.
    """

    clave_privada = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048
    )

    clave_publica = clave_privada.public_key()

    privada_pem = clave_privada.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption()
    )

    publica_pem = clave_publica.public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo
    )

    return publica_pem.decode("utf-8"), privada_pem.decode("utf-8")


def cifrar_mensaje(mensaje, publica_pem):
    """
    Cifra un mensaje con RSA-OAEP y SHA-256.
    """

    clave_publica = serialization.load_pem_public_key(
        publica_pem.encode("utf-8")
    )

    mensaje_bytes = mensaje.encode("utf-8")

    cifrado = clave_publica.encrypt(
        mensaje_bytes,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )

    return cifrado.hex()


def descifrar_mensaje(cifrado_hex, privada_pem):
    """
    Descifra un mensaje utilizando la clave privada.
    """

    clave_privada = serialization.load_pem_private_key(
        privada_pem.encode("utf-8"),
        password=None
    )

    cifrado = bytes.fromhex(cifrado_hex)

    mensaje = clave_privada.decrypt(
        cifrado,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )

    return mensaje.decode("utf-8")
