---
title: "9. Tutorial de Docker"
weight: 9
---

## Antes de empezar

A diferencia de una máquina virtual, un contenedor no reserva memoria ni procesador al arrancar: usa el núcleo del equipo y solo los recursos que necesita en cada momento. Por eso en un mismo ordenador caben muchos más contenedores que máquinas virtuales.

### El Dockerfile

El **Dockerfile** es un archivo de texto con las instrucciones para crear una **imagen**. La imagen contiene lo necesario para que funcione nuestra aplicación: los archivos básicos del sistema, las bibliotecas y el código.

Con el Dockerfile se construye la imagen, y con la imagen se arranca el contenedor: Dockerfile → imagen → contenedor.

## Órdenes de Docker

Para arrancar un contenedor a partir de una imagen se usa `docker run`:

```bash
docker run <nombre imagen>
docker run postgres
```

Los nombres de las imágenes se pueden consultar en Docker Hub:

[https://hub.docker.com/](https://hub.docker.com/)

```bash
docker run <imagen>
```

Si la imagen no está en el equipo, `docker run` la descarga primero.

Algunas imágenes necesitan **variables de entorno**, es decir, valores de configuración que se les pasan al arrancar. La de PostgreSQL, por ejemplo, exige la contraseña de la base de datos:

```bash
docker run -e POSTGRES_PASSWORD=password postgres
```

### Otras órdenes

```bash
# Descarga y ejecuta una imagen de Docker
docker run 
# Descarga solo la imagen de Docker
docker pull
# Muestra todas las imágenes descargadas en la máquina
docker images
# mostrar los contenedores corriendo o el listado de los antiguos
docker ps
docker ps -a
# Arranca un contenedor parado
docker start <docker_id>
# Ver los logs de un contenedor
docker logs <docker_id>
# Ver los logs en tiempo real
docker logs -f <docker_id>
# Ejecuta una orden dentro de un contenedor que está en marcha
docker exec <docker_id>
## Ejemplo: abrimos una sesión interactiva con terminal y lanzamos la shell sh
docker exec -it <docker_id> sh
# Detener un contenedor
docker stop <docker_id>
# Ejecuta un contenedor en segundo plano
docker run -d <imagen>
```

## Ejemplo de Dockerfile

Vamos a crear la imagen de una aplicación de ejemplo hecha con Node.js. Primero, descarga el código:

[https://github.com/pablokbs/peladonerd/tree/master/docker/12/app](https://github.com/pablokbs/peladonerd/tree/master/docker/12/app)

Dentro de la carpeta del código, crea un archivo llamado `Dockerfile` (sin extensión).

Todos los Dockerfile empiezan con `FROM`, que indica la imagen de la que se parte:

```
FROM node:12.22.1-alpine3.11

WORKDIR /app
COPY . .
RUN yarn install --production

CMD ["node", "/app/src/index.js"]
```

Para el **FROM**, busca en Docker Hub una imagen que ya tenga lo que necesita tu aplicación, en este caso Node.js. Indica siempre la **etiqueta** (*tag*), lo que va detrás de los dos puntos: así fijas la versión y la imagen seguirá funcionando igual dentro de un año. Muchas imágenes tienen una variante basada en **Alpine**, una distribución de Linux muy pequeña que ocupa poco espacio.

**WORKDIR** crea el directorio de trabajo dentro de la imagen. Las instrucciones siguientes se ejecutan en ese directorio.

**COPY** copia archivos de tu equipo a la imagen. El primer punto es el origen (la carpeta desde la que construyes la imagen) y el segundo, el destino (el directorio que has indicado en `WORKDIR`).

**RUN** ejecuta una orden mientras se construye la imagen. En este caso, instala las bibliotecas que necesita la aplicación.

**CMD** indica qué se ejecuta al arrancar el contenedor. En este caso, el archivo `index.js` de la carpeta `src`.

En lugar de `CMD` se puede usar **ENTRYPOINT**. La diferencia es que lo que escribas al final de `docker run` se pasa como argumento a ese programa. Es útil para contenedores que se comportan como una orden de la terminal.

Para construir la imagen, ejecuta esta orden en la carpeta donde está el Dockerfile:

```
docker build -t <nombre_imagen> .
```

La aplicación usa el puerto 3000. En el siguiente apartado verás cómo arrancarla y abrirla en el navegador.

## Puertos en Docker

Los contenedores funcionan en una red interna de Docker, separada de la red de tu equipo. Para poder abrir la aplicación hay que unir un puerto del equipo con uno del contenedor.

En este ejemplo, unimos el puerto 3000 de tu equipo con el puerto 3000 del contenedor. Después, abre `http://localhost:3000` en el navegador.

```
# -d hace que se ejecute en segundo plano
# el -p es para asignar el puerto que queremos vincular
docker run -dp 3000:3000 <nombre_imagen>
```

## Conservar los datos

Lo que se guarda dentro de un contenedor se pierde cuando este se borra. Para conservarlo, se conecta una carpeta de tu equipo con una carpeta del contenedor: todo lo que la aplicación escriba en ella quedará guardado en tu equipo.

```
docker run -d -v <ruta local de persistencia de datos>:<ruta interna del contenedor>
        -p 3000:3000 <nombre_imagen>
```

También se puede conectar la carpeta del código. Así puedes modificar la aplicación sin construir la imagen de nuevo cada vez:

```
#Ejemplo
sudo docker run -d -v /home/usuario/cursos/curso-docker/app/etc/:/etc/todos 
                -p 3000:3000 
                -v /home/usuario/cursos/curso-docker/app/src:/app/src primera_imagen
```

En Windows, las rutas se escriben de otra manera:
```powershell
docker run -d -v C:\Users\Usuario\Downloads\tutorial-docker\app\etc:/etc/todos -p 3000:3000 -v C:\Users\Usuario\Downloads\tutorial-docker\app\src:/app/src tutorial
```

Con este ejemplo, cualquier cambio que hagas en la carpeta `src` de tu equipo aparece también dentro del contenedor. Según la aplicación, puede que tengas que reiniciarlo para verlo.

Cuando termines los cambios, construye la imagen otra vez para que los incluya. Conviene ponerle una etiqueta nueva y no perder la versión anterior:

```
docker build -t <nombre_imagen>:v2 .
```

## Compartir imágenes

Igual que el código se comparte en GitHub, las imágenes se comparten en un **registro**. El más usado es Docker Hub.

```
# Para iniciar sesión basta con esta orden
docker login
# Para subir una imagen hay que etiquetarla y después publicarla (push)
docker tag <id_imagen> <nombre_user/nombre_img:version>
# Finalmente se sube la imagen
docker push <tag_imagen:version>
```

## Varios contenedores

Lo recomendable es que cada contenedor haga una sola cosa: uno para la aplicación, otro para la base de datos, etc. Para que se comuniquen, se crea una red de Docker y se conectan todos a ella.

```
# Creamos una red de Docker
docker network create <nombre_red>
```

Al arrancar un contenedor se le puede indicar la red y un **alias**, que es el nombre con el que lo encontrarán los demás. Así no hace falta saber su dirección IP.

```
docker run -d
        --network <nombre_red> --network-alias <alias_red>
        -v <volumen_local>:<volumen:container>
        -e MYSQL_ROOT_PASSWORD=secret
        -e MYSQL_DATABASE=todos
        mysql:5.7
# El resto de parámetros que se muestran son un ejemplo para lanzar una base de datos SQL
```

```
# Otro contenedor que se puede lanzar en este ejemplo es el siguiente
docker run -it --network <nombre_red> nicolaka/netshoot
# Este contenedor nos permite hacer pruebas de conexión dentro de la red
```

```
# Para conectar una app a la base de datos que hemos creado antes se puede hacer así
docker run -dp 3000:3000
          --network <nombre_red>
          -e MYSQL_HOST=mysql
          -e MYSQL_USER=root
          -e MYSQL_PASSWORD=secret
          -e MYSQL_DB=todos
          <nombre_imagen:version>
```

## Docker Compose

Escribir órdenes tan largas cada vez es incómodo y es fácil equivocarse. Con **Docker Compose** se describe todo en un archivo llamado `docker-compose.yml`. Los contenedores del mismo archivo se conectan automáticamente a la misma red.

```
# Versión de la sintaxis de docker-compose
version: "3.7"

services:

#docker run -dp 3000:3000 --network todo-app -e MYSQL_HOST=mysql -e MYSQL_USER=root -e MYSQL_PASSWORD=secret -e MYSQL_DB=todos getting-started:v2

  app:
    image: pablokbs/getting-started:v2
    ports:
      - 3000:3000
    environment:
      MYSQL_HOST: mysql
      MYSQL_USER: root
      MYSQL_PASSWORD: secret
      MYSQL_DB: todos
  
# docker run -d     --network todo-app --network-alias mysql     -v todo-mysql-data:/var/lib/mysql     -e MYSQL_ROOT_PASSWORD=secret     -e MYSQL_DATABASE=todos     mysql:5.7

  mysql:
    image: mysql:5.7
    volumes:
      - ./todo-mysql-data:/var/lib/mysql
    environment:
      MYSQL_ROOT_PASSWORD: secret
      MYSQL_DATABASE: todos
```

Con el archivo ya escrito, todo se arranca con una sola orden:

```
docker-compose up -d
```