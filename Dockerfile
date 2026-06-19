# Self-host option: static files behind nginx.
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
EXPOSE 80
# build:  docker build -t prisma-omni .
# run:    docker run -p 8080:80 prisma-omni   ->  http://localhost:8080
# (Put it behind a TLS-terminating proxy / load balancer — WebCodecs needs HTTPS in production.)
