#!/bin/sh
set -e
# Sustituye el destino del proxy (contenedor "api", host, etc.)
API_UPSTREAM="${API_UPSTREAM:-http://host.docker.internal:8000}"
sed -i "s#___API_UPSTREAM___#${API_UPSTREAM}#g" /etc/nginx/conf.d/default.conf
