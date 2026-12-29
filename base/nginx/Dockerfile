FROM nginx:alpine
# Patch OS packages, then run as the unprivileged nginx user
RUN apk upgrade --no-cache \
 && rm /etc/nginx/conf.d/default.conf \
 && sed -i -e '/^user /d' -e 's#^pid .*#pid /tmp/nginx.pid;#' /etc/nginx/nginx.conf \
 && chown -R nginx:nginx /var/cache/nginx
USER 101
