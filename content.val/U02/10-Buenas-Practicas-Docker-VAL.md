---
title: "10. Bones pràctiques amb Docker"
weight: 10
---

# 10. Bones pràctiques amb Docker

## Repàs: el Dockerfile
Com has vist en l'apartat anterior, el **Dockerfile** conté les instruccions per a crear una imatge. S'assemblen molt als passos que seguiries per a configurar un servidor Linux a mà, però escrits en un fitxer.

La primera instrucció és sempre `FROM`, que indica la imatge de la qual es partix.

Després s'afigen les que adapten la imatge al que necessitem: instal·lar programes, copiar fitxers, etc.

Les més utilitzades són:
- **COPY**: copia un fitxer de l'equip a una ruta dins de la imatge. S'assembla a l'ordre `cp` de Linux.
- **RUN**: executa una ordre dins de la imatge mentre es construïx. Les ordres depenen de la imatge de la qual es partix: en Debian s'instal·la amb `apt-get`, per exemple, i en Alpine amb `apk`.

Aquest Dockerfile crea la imatge d'un servidor web:
```Dockerfile
FROM nginx:1.30
COPY index.html /usr/share/nginx/html/
RUN cat /usr/share/nginx/html/index.html
```

## Construir la imatge
Amb el Dockerfile acabat es construïx la imatge:

``` bash
docker build --pull -t servidorweb:v1 .
```

## Publicar una imatge
Molts desenvolupadors publiquen els seus projectes com a imatges de Docker. Qui les descarrega pot executar el programa sense instal·lar res més.

En Docker Hub es poden guardar imatges gratis fins a un cert límit; també té plans de pagament per a empreses. Per a pujar una imatge:

```bash
# Iniciem sessió: l'ordre demana la contrasenya o el token
docker login -u <nom-usuari>

# Posem a la imatge local el nom que tindrà en Docker Hub
docker tag servidorweb:v1 usuari/repositori:v1

# Pugem la imatge
docker push usuari/repositori:v1
```

No escrigues la contrasenya en la mateixa ordre amb l'opció `-p`: quedaria guardada en l'historial del terminal. És millor utilitzar un ***token***, un codi que crees en el teu compte de Docker Hub i que pots anul·lar quan vulgues.

## Descarregar i utilitzar una imatge
Amb `docker pull` es descarrega la imatge i amb `docker run` s'arranca un contenidor:
```bash
# Es descarrega la imatge
docker pull usuari/repositori:v1

# Es llança la imatge en l'equip
docker run -d -p 8080:80 usuari/repositori:v1
```

## Consells per a escriure un Dockerfile
Docker construïx la imatge per **capes**: cada instrucció del Dockerfile n'afig una. Quan tornes a construir la imatge, reutilitza les capes que no han canviat (les guarda en la **memòria cau**) i només refà des de la primera que canvia. Diversos d'aquests consells servixen per a aprofitar-ho:
1. **Tria bé la imatge de `FROM`**: com més xicoteta, millor. Busca'n una que ja incloga el que necessites.
2. **Posa primer el que canvia poc** (instal·lar programes) i al final el que canvia sovint (copiar el teu codi). Així Docker reutilitza més capes i tarda menys.
3. **Copia només els fitxers necessaris**, no la carpeta sencera del projecte.
4. **Utilitza `COPY` en lloc d'`ADD`.** `ADD` fa més coses (descarrega d'Internet, descomprimix) i pot donar sorpreses.
5. **Escriu `apt-get update` i `apt-get install` en la mateixa instrucció `RUN`.** Si van separades, Docker pot reutilitzar una llista de paquets antiga.
6. En Debian i Ubuntu, afig `--no-install-recommends` per a no instal·lar paquets opcionals que només ocupen espai.
7. **Esborra la llista de paquets** després d'instal·lar, en la mateixa instrucció:
```Dockerfile
RUN apt-get update && \
    apt-get -y install --no-install-recommends \
    openjdk-21-jdk \
    && rm -rf /var/lib/apt/lists/*
```
8. **Fixa la versió de la imatge** en `FROM` (`nginx:1.30` en lloc de `nginx:latest`). Si no, la pròxima vegada que la construïsques pot haver canviat i deixar de funcionar.
9. **Compila el teu projecte dins de la imatge**, no en el teu equip. Així el resultat no depén del que tinga instal·lat cadascú.
10. **Utilitza `WORKDIR`** per a indicar el directori de treball. Evita errors amb les rutes.
11. **Descarrega les dependències abans de copiar el codi.** Si només canvia el codi, no caldrà descarregar-les una altra vegada.

## Construcció en diverses etapes (*multi-stage builds*)
Per a compilar un programa calen eines que després no es necessiten per a executar-lo. En Java, per exemple, es compila amb el JDK i Maven, però per a executar n'hi ha prou amb el JRE. Si es deixen en la imatge, aquesta ocupa molt més.

La solució és dividir el Dockerfile en dues **etapes**, cadascuna amb el seu `FROM`. En la primera es compila el programa. La segona partix d'una imatge més xicoteta i copia només el resultat de la primera.

Exemple:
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

- **`AS builder`** posa nom a la primera etapa.
- **`COPY --from=builder`** copia el fitxer `.jar` (el programa ja compilat) des d'aquesta etapa a la imatge final, amb el nom `app.jar`.
- **Eclipse Temurin** és una distribució gratuïta de Java. La imatge oficial `openjdk` que apareix en molts exemples d'Internet està abandonada.

## Resum
1. Utilitza la imatge més xicoteta que et servisca.
2. Ordena les instruccions per a aprofitar la memòria cau.
3. Compila sempre dins de Docker.
