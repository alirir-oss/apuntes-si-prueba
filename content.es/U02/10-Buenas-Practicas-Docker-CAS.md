---
title: "10. Buenas prácticas con Docker"
weight: 10
---

# 10. Buenas prácticas con Docker

## Repaso: el Dockerfile
Como has visto en el apartado anterior, el **Dockerfile** contiene las instrucciones para crear una imagen. Se parecen mucho a los pasos que seguirías para configurar un servidor Linux a mano, pero escritos en un archivo.

La primera instrucción es siempre `FROM`, que indica la imagen de la que se parte.

Después se añaden las que adaptan la imagen a lo que necesitamos: instalar programas, copiar archivos, etc.

Las más usadas son:
- **COPY**: copia un archivo del equipo a una ruta dentro de la imagen. Se parece a la orden `cp` de Linux.
- **RUN**: ejecuta una orden dentro de la imagen mientras se construye. Las órdenes dependen de la imagen de la que se parte: en Debian se instala con `apt-get`, por ejemplo, y en Alpine con `apk`.

Este Dockerfile crea la imagen de un servidor web:
```Dockerfile
FROM nginx:1.30
COPY index.html /usr/share/nginx/html/
RUN cat /usr/share/nginx/html/index.html
```

## Construir la imagen
Con el Dockerfile terminado se construye la imagen:

``` bash
docker build --pull -t servidorweb:v1 .
```

## Publicar una imagen
Muchos desarrolladores publican sus proyectos como imágenes de Docker. Quien las descarga puede ejecutar el programa sin instalar nada más.

En Docker Hub se pueden guardar imágenes gratis hasta cierto límite; también tiene planes de pago para empresas. Para subir una imagen:

```bash
# Iniciamos sesión: la orden pide la contraseña o el token
docker login -u <nombre-usuario>

# Ponemos a la imagen local el nombre que tendrá en Docker Hub
docker tag servidorweb:v1 usuario/repositorio:v1

# Subimos la imagen
docker push usuario/repositorio:v1
```

No escribas la contraseña en la propia orden con la opción `-p`: quedaría guardada en el historial de la terminal. Es mejor usar un ***token***, un código que creas en tu cuenta de Docker Hub y que puedes anular cuando quieras.

## Descargar y usar una imagen
Con `docker pull` se descarga la imagen y con `docker run` se arranca un contenedor:
```bash
# Se descarga la imagen
docker pull usuario/repositorio:v1

# Se lanza la imagen en el equipo
docker run -d -p 8080:80 usuario/repositorio:v1
```

## Consejos para escribir un Dockerfile
Docker construye la imagen por **capas**: cada instrucción del Dockerfile añade una. Cuando vuelves a construir la imagen, reutiliza las capas que no han cambiado (las guarda en la **caché**) y solo rehace desde la primera que cambia. Varios de estos consejos sirven para aprovecharlo:
1. **Elige bien la imagen de `FROM`**: cuanto más pequeña, mejor. Busca una que ya incluya lo que necesitas.
2. **Pon primero lo que cambia poco** (instalar programas) y al final lo que cambia a menudo (copiar tu código). Así Docker reutiliza más capas y tarda menos.
3. **Copia solo los archivos necesarios**, no la carpeta entera del proyecto.
4. **Usa `COPY` en lugar de `ADD`.** `ADD` hace más cosas (descarga de Internet, descomprime) y puede dar sorpresas.
5. **Escribe `apt-get update` y `apt-get install` en la misma instrucción `RUN`.** Si van separadas, Docker puede reutilizar una lista de paquetes antigua.
6. En Debian y Ubuntu, añade `--no-install-recommends` para no instalar paquetes opcionales que solo ocupan espacio.
7. **Borra la lista de paquetes** después de instalar, en la misma instrucción:
```Dockerfile
RUN apt-get update && \
    apt-get -y install --no-install-recommends \
    openjdk-21-jdk \
    && rm -rf /var/lib/apt/lists/*
```
8. **Fija la versión de la imagen** en `FROM` (`nginx:1.30` en lugar de `nginx:latest`). Si no, la próxima vez que la construyas puede haber cambiado y dejar de funcionar.
9. **Compila tu proyecto dentro de la imagen**, no en tu equipo. Así el resultado no depende de lo que tenga instalado cada uno.
10. **Usa `WORKDIR`** para indicar el directorio de trabajo. Evita errores con las rutas.
11. **Descarga las dependencias antes de copiar el código.** Si solo cambia el código, no habrá que descargarlas otra vez.

## Construcción en varias etapas (*multi-stage builds*)
Para compilar un programa hacen falta herramientas que luego no se necesitan para ejecutarlo. En Java, por ejemplo, se compila con el JDK y Maven, pero para ejecutar basta con el JRE. Si se dejan en la imagen, esta ocupa mucho más.

La solución es dividir el Dockerfile en dos **etapas**, cada una con su `FROM`. En la primera se compila el programa. La segunda parte de una imagen más pequeña y copia solo el resultado de la primera.

Ejemplo:
```Dockerfile
FROM maven:3.10-eclipse-temurin-25-alpine AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn -e -B dependency:resolve
COPY src ./src
RUN mvn -e -B package

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
CMD ["java", "-jar", "app.jar"]
```

- **`AS builder`** pone nombre a la primera etapa.
- **`COPY --from=builder`** copia el archivo `.jar` (el programa ya compilado) desde esa etapa a la imagen final, con el nombre `app.jar`.
- **Eclipse Temurin** es una distribución gratuita de Java. La imagen oficial `openjdk` que aparece en muchos ejemplos de Internet está abandonada.

## Resumen
1. Usa la imagen más pequeña que te sirva.
2. Ordena las instrucciones para aprovechar la caché.
3. Compila siempre dentro de Docker.
