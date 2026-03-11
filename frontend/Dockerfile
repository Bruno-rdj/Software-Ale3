FROM nginx:alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY index.html /usr/share/nginx/html/
COPY post.html /usr/share/nginx/html/
COPY novo-post.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/

RUN apk add --no-cache wget

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
