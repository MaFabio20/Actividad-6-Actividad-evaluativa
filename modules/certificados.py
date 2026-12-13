
import os
from datetime import datetime, timedelta, timezone

from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa


def generar_certificado(nombre, organizacion, dias=365):

    if not nombre or not organizacion:
        raise ValueError("Debes ingresar el nombre y la organización.")

    if not isinstance(dias, int) or not 1 <= dias <= 3650:
        raise ValueError("La vigencia debe estar entre 1 y 3650 días.")

    clave_privada = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048
    )

    sujeto = emisor = x509.Name([
        x509.NameAttribute(NameOID.COMMON_NAME, nombre),
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, organizacion),
        x509.NameAttribute(NameOID.COUNTRY_NAME, "CO")
    ])

    ahora = datetime.now(timezone.utc)

    certificado = (
        x509.CertificateBuilder()
        .subject_name(sujeto)
        .issuer_name(emisor)
        .public_key(clave_privada.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(ahora)
        .not_valid_after(ahora + timedelta(days=dias))
        .add_extension(
            x509.BasicConstraints(ca=False, path_length=None),
            critical=True
        )
        .sign(clave_privada, hashes.SHA256())
    )

    certificado_pem = certificado.public_bytes(
        serialization.Encoding.PEM
    ).decode("utf-8")

    clave_pem = clave_privada.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption()
    ).decode("utf-8")

    return {
        "certificado": certificado_pem,
        "clave_privada": clave_pem,
        "numero_serie": str(certificado.serial_number),
        "titular": nombre,
        "organizacion": organizacion,
        "fecha_inicio": certificado.not_valid_before_utc.isoformat(),
        "fecha_fin": certificado.not_valid_after_utc.isoformat()
    }


def verificar_certificado(certificado_pem):

    try:
        certificado = x509.load_pem_x509_certificate(
            certificado_pem.encode("utf-8")
        )

        clave_publica = certificado.public_key()

        if not isinstance(clave_publica, rsa.RSAPublicKey):
            return {
                "valido": False,
                "mensaje": "El certificado no utiliza una clave RSA."
            }

        ahora = datetime.now(timezone.utc)

        vigente = (
            certificado.not_valid_before_utc <= ahora
            <= certificado.not_valid_after_utc
        )

        try:
            clave_publica.verify(
                certificado.signature,
                certificado.tbs_certificate_bytes,
                __import__(
                    "cryptography.hazmat.primitives.asymmetric.padding",
                    fromlist=["PKCS1v15"]
                ).PKCS1v15(),
                certificado.signature_hash_algorithm
            )
            firma_valida = True

        except Exception:
            firma_valida = False

        valido = vigente and firma_valida

        return {
            "valido": valido,
            "firma_valida": firma_valida,
            "vigente": vigente,
            "titular": certificado.subject.rfc4514_string(),
            "emisor": certificado.issuer.rfc4514_string(),
            "numero_serie": str(certificado.serial_number),
            "fecha_inicio": certificado.not_valid_before_utc.isoformat(),
            "fecha_fin": certificado.not_valid_after_utc.isoformat(),
            "mensaje": (
                "Certificado válido y vigente."
                if valido else
                "El certificado no es válido o está vencido."
            )
        }

    except Exception:
        return {
            "valido": False,
            "mensaje": "El certificado PEM no es válido."
        }
