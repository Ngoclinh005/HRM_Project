
import os
import hashlib

from js import crypto, Uint8Array
from pyodide.ffi import run_sync, to_js

from django.core.wsgi import get_wsgi_application
from workers import WorkerEntrypoint, wsgi


# ================= PASSWORD HASHING =================

async def derive_pbkdf2(hash_name, password, salt, iterations, dklen):

    algorithms = {
        "sha1": "SHA-1",
        "sha256": "SHA-256",
        "sha384": "SHA-384",
        "sha512": "SHA-512",
    }

    algorithm = algorithms[hash_name.lower()]

    if dklen is None:
        dklen = hashlib.new(hash_name).digest_size

    key = await crypto.subtle.importKey(
        "raw",
        Uint8Array.new(to_js(list(password))),
        "PBKDF2",
        False,
        to_js(["deriveBits"])
    )

    params = to_js(
        {
            "name": "PBKDF2",
            "hash": algorithm,
            "salt": Uint8Array.new(to_js(list(salt))),
            "iterations": iterations,
        },
        dict_converter=__import__("js").Object.fromEntries
    )

    result = await crypto.subtle.deriveBits(
        params,
        key,
        dklen * 8
    )

    return bytes(Uint8Array.new(result).to_py())


def worker_pbkdf2_hmac(
    hash_name, password, salt, iterations, dklen=None
):
    return run_sync(
        derive_pbkdf2(
            hash_name,
            password,
            salt,
            iterations,
            dklen
        )
    )


if not hasattr(hashlib, "pbkdf2_hmac"):
    hashlib.pbkdf2_hmac = worker_pbkdf2_hmac


# ================= DJANGO =================

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings"
)

os.environ.setdefault(
    "DJANGO_ALLOW_ASYNC_UNSAFE",
    "1"
)

application = get_wsgi_application()

class Default(WorkerEntrypoint):

    async def fetch(self, request):

        if request.url.endswith("/argon2-test/"):
            from workers import Response

            try:
                from argon2 import PasswordHasher
                ph = PasswordHasher(
                    time_cost=2,
                    memory_cost=19456,
                    parallelism=1
                )

                hashed = ph.hash("test-only")
                result = ph.verify(hashed, "test-only")

                return Response(
                    "Argon2 verification: " + str(result)
                )

            except Exception:
                import logging
                logging.exception("Argon2 test failed")

                return Response(
                    "Argon2 test failed",
                    status=500
                )

        return await wsgi.fetch(
            application,
            request,
            self.env
        )