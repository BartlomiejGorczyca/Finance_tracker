#!/bin/sh
set -e

# Migracje przy każdym starcie — idempotentne (już zastosowane są pomijane).
python manage.py migrate --noinput

# Pliki statyczne dla admina i Browsable API.
python manage.py collectstatic --noinput

exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 2
