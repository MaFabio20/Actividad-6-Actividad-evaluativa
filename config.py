
import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

SECRET_KEY = os.environ.get(
    "FLASK_SECRET_KEY",
    "clave-temporal-solo-desarrollo"
)

KEYS_DIR = os.path.join(BASE_DIR, "keys")
CERTIFICATES_DIR = os.path.join(BASE_DIR, "certificates")
FILES_DIR = os.path.join(BASE_DIR, "archivos")
EVIDENCES_DIR = os.path.join(BASE_DIR, "evidencias")

for directory in [
    KEYS_DIR,
    CERTIFICATES_DIR,
    FILES_DIR,
    EVIDENCES_DIR
]:
    os.makedirs(directory, exist_ok=True)
