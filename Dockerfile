FROM nginx:alpine

COPY index.html /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY Doxi_Hero.svg /usr/share/nginx/html/
COPY icons /usr/share/nginx/html/icons

EXPOSE 80
