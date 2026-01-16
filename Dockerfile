FROM nginx:alpine

# Copy HTML files to nginx default serving directory
COPY index.html /usr/share/nginx/html/
COPY admin.html /usr/share/nginx/html/
COPY user.html /usr/share/nginx/html/
COPY history.html /usr/share/nginx/html/

# Copy CSS and JavaScript directories
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/

# Copy favicon if exists
COPY favicon.ico /usr/share/nginx/html/

# Expose port 80 for HTTP traffic
EXPOSE 80

# Run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
