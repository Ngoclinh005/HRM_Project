"""
Django settings for config project.
"""
import logging

logger = logging.getLogger(__name__)
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Đọc môi trường Cloudflare Worker
try:
    from workers import env as worker_env
except ImportError:
    worker_env = None

# SECRET_KEY
worker_secret = getattr(worker_env, "DJANGO_SECRET_KEY", None)

SECRET_KEY = worker_secret or os.environ.get(
    "DJANGO_SECRET_KEY",
    "local-development-key-only",
)

# DEBUG
worker_debug = getattr(worker_env, "DJANGO_DEBUG", None)

if worker_debug is not None:
    DEBUG = str(worker_debug).lower() == "true"
else:
    DEBUG = os.environ.get("DJANGO_DEBUG", "True").lower() == "true"

# ALLOWED_HOSTS
worker_hosts = getattr(worker_env, "DJANGO_ALLOWED_HOSTS", None)

if worker_hosts:
    ALLOWED_HOSTS = [
        host.strip()
        for host in str(worker_hosts).split(",")
        if host.strip()
    ]
else:
    ALLOWED_HOSTS = [
        host.strip()
        for host in os.environ.get(
            "DJANGO_ALLOWED_HOSTS",
            "localhost,127.0.0.1",
        ).split(",")
        if host.strip()
    ]
# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

      # HRM Project Apps
    'dashboard',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'


# Database
# https://docs.djangoproject.com/en/6.1/ref/settings/#databases

# ================= DATABASE =================

if worker_env is not None:

    # Database trên Cloudflare Workers

    DATABASES = {
        'default': {
            'ENGINE': 'django_cf.db.backends.d1',
            'CLOUDFLARE_BINDING': 'DB',
        }
    }

else:

    # Database trên máy tính

    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / os.environ.get(
                'DJANGO_DB_NAME', 'db.sqlite3'
            ),
        }
    }


# Password validation
# https://docs.djangoproject.com/en/6.1/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]
# ================= PASSWORD HASHERS =================

PASSWORD_HASHERS = [
    "dashboard.hashers.WorkerArgon2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher",
]


# Internationalization
# https://docs.djangoproject.com/en/6.1/topics/i18n/

LANGUAGE_CODE = 'vi'

TIME_ZONE = 'Asia/Ho_Chi_Minh'

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/6.1/howto/static-files/

STATIC_URL = '/static/'

STATIC_ROOT = BASE_DIR / 'staticfiles'


# Email
# https://docs.djangoproject.com/en/6.1/topics/email/#topic-email-configuration

MAILERS = {
    'default': {
        'BACKEND': 'django.core.mail.backends.console.EmailBackend',
    },
}

# ================= CẤU HÌNH HTTPS =================

worker_origins = getattr(
    worker_env,
    "DJANGO_CSRF_TRUSTED_ORIGINS",
    None
)

CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in str(
        worker_origins or os.environ.get(
            "DJANGO_CSRF_TRUSTED_ORIGINS", ""
        )
    ).split(",")
    if origin.strip()
]
# ================= LOGGING =================

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
        },
    },
    "loggers": {
        "django.request": {
            "handlers": ["console"],
            "level": "ERROR",
            "propagate": False,
        },
    },
}
# ================= SESSION =================

if worker_env is not None:
    SESSION_ENGINE = "django.contrib.sessions.backends.signed_cookies"
else:
    SESSION_ENGINE = "django.contrib.sessions.backends.db"

SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"