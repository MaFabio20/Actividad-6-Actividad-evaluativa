
import hashlib


def generar_hash_texto(texto):
    """
    Genera el hash SHA-256 de un texto.
    """
    contenido = texto.encode("utf-8")

    resultado = hashlib.sha256(contenido).hexdigest()

    return resultado


def generar_hash_archivo(ruta):
    """
    Genera el hash SHA-256 de un archivo.
    Lee el archivo por bloques para evitar
    consumir demasiada memoria.
    """
    sha256 = hashlib.sha256()

    with open(ruta, "rb") as archivo:

        for bloque in iter(
            lambda: archivo.read(4096), b""
        ):
            sha256.update(bloque)

    return sha256.hexdigest()


def verificar_integridad(hash_original, hash_actual):
    """
    Compara dos hashes para verificar integridad.
    """
    return hash_original.lower() == hash_actual.lower()


def modificar_texto(texto):
    """
    Simula una modificación de la información.
    """
    return texto + " - INFORMACION MODIFICADA"
