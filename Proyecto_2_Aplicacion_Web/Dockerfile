# Imagen base de nginx alpine (super liviana)
FROM nginx:alpine

# Copiar todos los archivos del frontend al directorio de nginx
COPY . /usr/share/nginx/html

# Crear configuración personalizada de nginx
RUN echo 'server { \
    listen 80; \
    listen [::]:80; \
    server_name _; \
    root /usr/share/nginx/html; \
    index index.html home.html; \
    \
    # Logs \
    access_log /var/log/nginx/access.log; \
    error_log /var/log/nginx/error.log; \
    \
    # Configuración para archivos estáticos \
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ { \
        expires 1y; \
        add_header Cache-Control "public, immutable"; \
    } \
    \
    # Redirigir todas las rutas a sus respectivos HTML \
    location = / { \
        return 301 /Pages/Home/home.html; \
    } \
    \
    location / { \
        try_files $uri $uri/ $uri.html =404; \
    } \
    \
    # Comprimir respuestas \
    gzip on; \
    gzip_vary on; \
    gzip_min_length 1024; \
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json; \
}' > /etc/nginx/conf.d/default.conf

# Exponer puerto 80
EXPOSE 80

# Comando para iniciar nginx
CMD ["nginx", "-g", "daemon off;"]