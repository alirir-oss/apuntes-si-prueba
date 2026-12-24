---
title: "8. Contenedores"
weight: 8
---

## 1. ¿Qué es Docker?

Quizá te haya pasado: un programa funciona en tu ordenador y falla en el de un compañero, porque tiene otra versión de Java o le falta una biblioteca. Los **contenedores** resuelven ese problema: son paquetes que incluyen la aplicación y todo lo que necesita para funcionar (bibliotecas, herramientas y configuración). **Docker** es el programa más utilizado para crear y ejecutar contenedores.

### 1.1 Características principales

- **Aislamiento**: cada contenedor funciona separado de los demás y del resto del equipo.
- **Portabilidad**: el mismo contenedor funciona en cualquier equipo que tenga Docker.
- **Ligereza**: los contenedores usan el núcleo del sistema operativo del equipo, así que no necesitan un sistema operativo completo cada uno.
- **Escalabilidad**: si una aplicación recibe muchas visitas, se pueden arrancar varias copias del mismo contenedor.
- **Automatización**: la receta para crear un contenedor se escribe en un archivo de texto, el `Dockerfile`. Cualquiera que tenga ese archivo puede crear uno igual.

## 2. Contenedores y máquinas virtuales

Una **máquina virtual** imita un ordenador completo y lleva dentro su propio sistema operativo. Un **contenedor** solo lleva la aplicación y sus dependencias, y utiliza el núcleo del equipo en el que se ejecuta. En esta tabla se ven las consecuencias:

| | Contenedores | Máquinas virtuales |
| --- | --- | --- |
| Sistema operativo | Comparten el núcleo del equipo | Cada una tiene el suyo completo |
| Memoria y disco | Poco | Mucho |
| Tiempo de arranque | Segundos | Cerca de un minuto o más |
| Aislamiento | Menor: comparten el núcleo | Mayor: cada una tiene su hardware virtual |
| Cuándo usarlos | Para probar y desplegar aplicaciones | Para probar otro sistema operativo o cuando hace falta más separación |

## 3. Conceptos de Docker

Antes de seguir hay que distinguir dos palabras que se confunden a menudo:

- Una **imagen** es la plantilla: un paquete que no cambia, con la aplicación ya preparada.
- Un **contenedor** es una imagen en funcionamiento. A partir de una sola imagen se pueden arrancar muchos contenedores.

### 3.1 Publicar puertos

Un programa que recibe conexiones de la red, como un servidor web, *escucha* en un **puerto**, un número que lo identifica dentro del equipo. Los puertos de un contenedor no se ven desde fuera. Para acceder a ellos hay que **publicarlos**, es decir, asociar un puerto del equipo con uno del contenedor.

**Ejemplo:**

```bash
# Mapear el puerto 80 del contenedor al puerto 8080 del anfitrión
docker run -p 8080:80 nginx
```

- **`-p 8080:80`**: lo que llega al puerto `8080` del equipo se envía al puerto `80` del contenedor. El orden es siempre `equipo:contenedor`. En este ejemplo, la web se abre en `http://localhost:8080`.

Se usa, por ejemplo, para abrir en el navegador un servidor web o para conectar tu programa a una base de datos que está en un contenedor.

### 3.2 Volúmenes

Cuando se borra un contenedor, se borra todo lo que hay dentro. Un **volumen** es un espacio de almacenamiento que está **fuera** del contenedor. Lo que se guarda en él se conserva aunque el contenedor desaparezca.

**Ejemplo:**

```bash
# Crear un volumen y montarlo en un contenedor
docker volume create my_volume
docker run -v my_volume:/data my_image
```

- **`-v my_volume:/data`**: el volumen `my_volume` aparece dentro del contenedor como el directorio `/data`.

Se usa para guardar los datos de una base de datos o para compartir archivos entre varios contenedores.

### 3.3 Redes

Docker crea redes virtuales para que los contenedores se comuniquen entre ellos y con el exterior. Si no se indica otra cosa, los conecta a una red llamada `bridge`. También se pueden crear redes propias. En ellas, un contenedor puede encontrar a otro **por su nombre**, sin saber su dirección IP.

**Ejemplo:**

```bash
# Crear una red personalizada
docker network create my_network

# Ejecutar contenedores en la misma red
docker run --network my_network --name container1 nginx
docker run --network my_network --name container2 nginx
```

- **`--network my_network`**: conecta el contenedor a la red `my_network`.

Se usa cuando una aplicación está repartida en varios contenedores, por ejemplo la web en uno y la base de datos en otro, y para separar unos grupos de contenedores de otros.

### 3.4 Entrar en un contenedor

Se puede abrir una terminal dentro de un contenedor que está funcionando, por ejemplo para ver por qué falla.

**Ejemplo:**

```bash
# Acceder a la terminal de un contenedor en ejecución
docker exec -it my_container bash
```

- **`exec -it`**: ejecuta una orden dentro del contenedor (`exec`) y te permite escribir en ella (`-it`).
- **`bash`**: la orden que se ejecuta, en este caso la shell Bash. Algunas imágenes muy pequeñas, como las basadas en Alpine Linux, no la tienen: usa `sh` en su lugar.

Los cambios que hagas a mano dentro de un contenedor se pierden al borrarlo. Si quieres conservarlos, tienes que cambiar la imagen, como se explica a continuación.

### 3.5 Crear imágenes propias

Para crear una imagen se escribe un archivo llamado **`Dockerfile`**, que contiene los pasos: de qué imagen se parte, qué se instala, qué archivos se copian y qué programa se ejecuta.

**Ejemplo de `Dockerfile`:**

```dockerfile
# Usar una imagen base
FROM ubuntu:26.04

# Instalar dependencias
RUN apt-get update && apt-get install -y python3

# Copiar archivos locales al contenedor
COPY app.py /app/

# Definir el comando por defecto
CMD ["python3", "/app/app.py"]
```

**Pasos para construir la imagen:**

```bash
# Construir la imagen desde el Dockerfile
docker build -t my_custom_image .

# Ejecutar un contenedor desde la imagen
docker run my_custom_image
```

- **`docker build -t my_custom_image .`**: construye la imagen y le pone el nombre `my_custom_image`. El punto del final indica que el `Dockerfile` está en el directorio actual.

Así puedes preparar un entorno de desarrollo igual para todo el equipo o distribuir una aplicación con todo lo que necesita.

## 4. Esquemas

```mermaid
graph TD
    A[Sistema Anfitrión] --> B[Docker Engine]
    B --> C[Contenedor 1]
    B --> D[Contenedor 2]
    B --> E[Contenedor N]
    C --> F[Kernel del Anfitrión]
    D --> F
    E --> F
    
    A --> G[Hipervisor]
    G --> H[VM 1]
    G --> I[VM 2]
    G --> J[VM N]
    H --> K[SO Guest 1]
    I --> L[SO Guest 2]
    J --> M[SO Guest N]
    
    style C fill:#e1f5fe
    style D fill:#e1f5fe
    style E fill:#e1f5fe
    style H fill:#fff3e0
    style I fill:#fff3e0
    style J fill:#fff3e0
```

Los contenedores comparten el núcleo del equipo. En cambio, cada máquina virtual lleva su sistema operativo completo y por eso consume más.

### 4.1 Pasos para trabajar con Docker

```mermaid
flowchart TD
    A[Escribir Dockerfile] --> B[Construir Imagen]
    B --> C[Ejecutar Contenedor]
    C --> D[Bindear Puertos]
    C --> E[Montar Volúmenes]
    C --> F[Conectar a Red]
    D --> G[Acceder desde el Anfitrión]
    E --> H[Persistir Datos]
    F --> I[Comunicación entre Contenedores]
```

1. Se escribe un `Dockerfile`.
2. Se construye la imagen con `docker build`.
3. Se arranca un contenedor con `docker run`.
4. Al arrancarlo, se indican los puertos, los volúmenes y las redes que necesita.

## 5. ¿Qué es Docker Compose?

Una aplicación suele necesitar varios contenedores, por ejemplo una web y su base de datos. Arrancarlos uno por uno con `docker run`, cada uno con sus opciones, es lento y es fácil equivocarse. **Docker Compose** permite describirlos todos en un solo archivo de texto y arrancarlos con una sola orden. El archivo se escribe en **YAML**, un formato en el que la sangría (los espacios al principio de la línea) indica qué está dentro de qué.

### 5.1 Cómo se utiliza

1. **Escribir el archivo `compose.yaml`.** Cada contenedor de la aplicación se llama aquí **servicio**. De cada uno se indica la imagen, los puertos, los volúmenes y las variables de entorno.

**Ejemplo básico**:
```yaml
   services:
     web:
       image: nginx:1.30
       ports:
         - "8080:80"
       volumes:
         - ./html:/usr/share/nginx/html
     db:
       image: postgres:18
       environment:
         POSTGRES_PASSWORD: mysecretpassword
       volumes:
         - postgres_data:/var/lib/postgresql

   volumes:
     postgres_data:
```

- **`services`**: los contenedores de la aplicación. Aquí hay dos, `web` y `db`.
- **`ports`**: los puertos que se publican.
- **`volumes`**: los volúmenes o carpetas que se conectan al contenedor.
- **`environment`**: las **variables de entorno**, valores de configuración que recibe el programa al arrancar, como una contraseña.

> En Internet verás ejemplos con el nombre antiguo del archivo (`docker-compose.yml`), con una línea `version:` al principio y con la orden `docker-compose`, con guion. Son de la versión 1 de Compose, que ya no se mantiene. Ahora se escribe `docker compose`, con un espacio, y la línea `version:` no hace falta.

2. **Arrancar los servicios.** En el directorio donde está el archivo se ejecuta:

```bash
docker compose up -d
```

- **`-d`** (*detached*): los contenedores funcionan en segundo plano y la terminal queda libre.

3. **Gestionar los servicios**:
    
- Detenerlos y borrar los contenedores:
```bash
docker compose down
```
        
- Ver los registros (*logs*), donde cada programa anota lo que hace y los errores:
```bash
docker compose logs
```
        
- Arrancar varias copias de un servicio, en este caso 3 de `web`:
```bash
docker compose up -d --scale web=3
```

  Con `"8080:80"` esta orden falla, porque las tres copias no pueden usar a la vez el puerto 8080. Escribe solo `"80"` en `ports` y Docker asignará a cada copia un puerto libre. Para ver cuáles son, usa `docker compose ps`.
        
4. **Reconstruir las imágenes** cuando cambia el `Dockerfile`:
```bash
docker compose build
``` 

### 5.2 Para qué se utiliza

- **Desarrollo**: arrancar en tu equipo la aplicación completa (web, base de datos…) con una orden.
- **Pruebas**: crear un entorno limpio, hacer las pruebas y borrarlo.
- **Servidores pequeños**: publicar una aplicación en un solo servidor. Para repartirla entre muchos servidores se usan herramientas más complejas, como Kubernetes.

## 6. Resumen de órdenes

| Categoría                    | Orden o instrucción                       | Descripción                                                                        |
| ---------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| **Contenedores**             | `docker run [imagen]`                     | Crea y arranca un contenedor a partir de una imagen.                               |
|                              | `docker run -d [imagen]`                  | Lo arranca en segundo plano.                                                       |
|                              | `docker run -p 8080:80 [imagen]`          | Publica el puerto 80 del contenedor en el 8080 del equipo.                         |
|                              | `docker run -v /host:/container [imagen]` | Conecta una carpeta del equipo a una carpeta del contenedor.                       |
|                              | `docker ps`                               | Lista los contenedores en ejecución.                                               |
|                              | `docker ps -a`                            | Lista todos los contenedores, también los detenidos.                               |
|                              | `docker stop [id/nombre]`                 | Detiene un contenedor.                                                             |
|                              | `docker start [id/nombre]`                | Inicia un contenedor detenido.                                                     |
|                              | `docker rm [id/nombre]`                   | Elimina un contenedor.                                                             |
|                              | `docker exec -it [id] bash`               | Abre una terminal dentro de un contenedor.                                         |
| **Imágenes**                 | `docker build -t [nombre] .`              | Construye una imagen con el `Dockerfile` del directorio actual.                    |
|                              | `docker images`                           | Lista las imágenes descargadas en el equipo.                                       |
|                              | `docker pull [imagen]`                    | Descarga una imagen de Docker Hub.                                                 |
|                              | `docker push [imagen]`                    | Sube una imagen a un registro, como Docker Hub.                                    |
|                              | `docker rmi [imagen]`                     | Borra una imagen del equipo.                                                       |
| **Redes y volúmenes**        | `docker network ls`                       | Lista las redes de Docker.                                                         |
|                              | `docker network create [nombre]`          | Crea una red.                                                                      |
|                              | `docker volume ls`                        | Lista los volúmenes.                                                               |
|                              | `docker volume create [nombre]`           | Crea un volumen.                                                                   |
| **Docker Compose**           | `docker compose up -d`                    | Arranca en segundo plano los servicios del archivo.                                |
|                              | `docker compose down`                     | Detiene los servicios y borra sus contenedores y redes. Los volúmenes se conservan. |
|                              | `docker compose logs`                     | Muestra los registros de los servicios.                                            |
|                              | `docker compose build`                    | Reconstruye las imágenes si ha cambiado algún `Dockerfile`.                        |
| **Dockerfile**               | `FROM [imagen]`                           | Imagen de la que se parte.                                                         |
|                              | `RUN [comando]`                           | Ejecuta una orden al construir la imagen, por ejemplo para instalar un programa.   |
|                              | `COPY [origen] [destino]`                 | Copia archivos del equipo a la imagen.                                             |
|                              | `ADD [origen] [destino]`                  | Como `COPY`, pero también descarga desde una URL y descomprime archivos.           |
|                              | `WORKDIR [directorio]`                    | Directorio de trabajo dentro de la imagen.                                         |
|                              | `ENV [variable]=valor`                    | Define una variable de entorno.                                                    |
|                              | `CMD [comando]`                           | Orden que se ejecuta al arrancar el contenedor. Se puede cambiar en `docker run`.  |
|                              | `ENTRYPOINT [comando]`                    | Programa que se ejecuta siempre al arrancar. Lo que se escriba al final de `docker run` se le pasa como argumento. |
|                              | `EXPOSE [puerto]`                         | Indica en qué puerto escucha la aplicación. No lo publica.                         |
|                              | `VOLUME [directorio]`                     | Indica que un directorio debe guardarse en un volumen.                             |
