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
docker run <imagen>
# Descarga solo la imagen de Docker
docker pull <imagen>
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
docker exec <docker_id> <orden>
## Ejemplo: abrimos una sesión interactiva con terminal y lanzamos la shell sh
docker exec -it <docker_id> sh
# Detener un contenedor
docker stop <docker_id>
# Ejecuta un contenedor en segundo plano
docker run -d <imagen>
```

## Ejemplo de Dockerfile

Vamos a crear la imagen de una aplicación de ejemplo hecha con Node.js. Primero, descarga el código:

[https://github.com/docker/getting-started-app](https://github.com/docker/getting-started-app)

Puedes bajarlo con `git clone https://github.com/docker/getting-started-app.git` o con el botón **Code → Download ZIP** de la página.

Dentro de la carpeta del código, crea un archivo llamado `Dockerfile` (sin extensión).

Todos los Dockerfile empiezan con `FROM`, que indica la imagen de la que se parte:

```
FROM node:26-alpine

WORKDIR /app
COPY . .
RUN npm install --omit=dev

CMD ["node", "src/index.js"]
```

Para el **FROM**, busca en Docker Hub una imagen que ya tenga lo que necesita tu aplicación, en este caso Node.js. Indica siempre la **etiqueta** (*tag*), lo que va detrás de los dos puntos: así fijas la versión y la imagen seguirá funcionando igual dentro de un año. Muchas imágenes tienen una variante basada en **Alpine**, una distribución de Linux muy pequeña que ocupa poco espacio.

**WORKDIR** crea el directorio de trabajo dentro de la imagen. Las instrucciones siguientes se ejecutan en ese directorio.

**COPY** copia archivos de tu equipo a la imagen. El primer punto es el origen (la carpeta desde la que construyes la imagen) y el segundo, el destino (el directorio que has indicado en `WORKDIR`).

**RUN** ejecuta una orden mientras se construye la imagen. En este caso, instala las bibliotecas que necesita la aplicación. `npm` es el gestor de paquetes de Node.js y `--omit=dev` evita instalar las que solo se usan durante el desarrollo.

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
docker run -d -p 3000:3000 \
  -v <carpeta_del_equipo>:<carpeta_del_contenedor> \
  <nombre_imagen>
```

La barra `\` del final indica que la orden sigue en la línea siguiente. Tiene que ser el último carácter de la línea, sin espacios detrás. En PowerShell se usa el acento grave (`` ` ``) o se escribe todo en una línea.

La aplicación de ejemplo guarda sus datos en `/etc/todos`.

También se puede conectar la carpeta del código. Así puedes modificar la aplicación sin construir la imagen de nuevo cada vez:

```
# Ejemplo: una carpeta para los datos y otra para el código
docker run -d -p 3000:3000 \
  -v /home/usuario/getting-started-app/datos:/etc/todos \
  -v /home/usuario/getting-started-app/src:/app/src \
  <nombre_imagen>
```

En Windows, las rutas se escriben de otra manera:
```powershell
docker run -d -p 3000:3000 -v C:\Users\Usuario\getting-started-app\datos:/etc/todos -v C:\Users\Usuario\getting-started-app\src:/app/src <nombre_imagen>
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

Primero se arranca la base de datos, MySQL, con el alias `mysql`:

```
docker run -d \
  --network <nombre_red> --network-alias mysql \
  -v todo-mysql-data:/var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=todos \
  mysql:9.7
```

- **`-v todo-mysql-data:/var/lib/mysql`**: guarda los datos en un volumen llamado `todo-mysql-data`.
- **`MYSQL_ROOT_PASSWORD`**: la contraseña del administrador de la base de datos.
- **`MYSQL_DATABASE`**: la base de datos que se crea al arrancar por primera vez.

Después se arranca la aplicación en la misma red. En `MYSQL_HOST` se escribe el alias de la base de datos:

```
docker run -dp 3000:3000 \
  --network <nombre_red> \
  -e MYSQL_HOST=mysql \
  -e MYSQL_USER=root \
  -e MYSQL_PASSWORD=secret \
  -e MYSQL_DB=todos \
  <nombre_imagen>
```

MySQL tarda un poco en estar listo la primera vez. Si la aplicación se detiene, espera medio minuto y arráncala de nuevo con `docker start`.

> Las contraseñas de estos ejemplos (`secret`) solo sirven para practicar.

Para comprobar que los contenedores se ven entre ellos, se puede usar `nicolaka/netshoot`, una imagen con herramientas de red. Dentro de ella, `dig mysql` muestra la dirección IP de la base de datos:

```
docker run -it --network <nombre_red> nicolaka/netshoot
```

## Docker Compose

Escribir órdenes tan largas cada vez es incómodo y es fácil equivocarse. Con **Docker Compose** se describe todo en un archivo llamado `compose.yaml`. Los contenedores del mismo archivo se conectan automáticamente a la misma red.

```yaml
services:
  app:
    build: .                       # Construye la imagen con el Dockerfile de esta carpeta
    ports:
      - "3000:3000"
    environment:
      MYSQL_HOST: mysql            # Nombre del servicio de la base de datos
      MYSQL_USER: root
      MYSQL_PASSWORD: secret
      MYSQL_DB: todos
    depends_on:
      - mysql                      # Arranca primero la base de datos
    restart: on-failure            # Si falla, vuelve a arrancar

  mysql:
    image: mysql:9.7
    volumes:
      - todo-mysql-data:/var/lib/mysql
    environment:
      MYSQL_ROOT_PASSWORD: secret
      MYSQL_DATABASE: todos

volumes:
  todo-mysql-data:
```

Este archivo hace lo mismo que las dos órdenes `docker run` anteriores. Cada servicio encuentra a los demás por su nombre, así que no hay que crear la red ni el alias. MySQL tarda un poco en estar listo la primera vez: si la aplicación falla mientras tanto, `restart: on-failure` la vuelve a arrancar.

Guárdalo en la misma carpeta que el Dockerfile. Si tienes en marcha los contenedores anteriores, detenlos antes, porque usan el mismo puerto. Después, todo se arranca con una sola orden:

```
docker compose up -d
```
