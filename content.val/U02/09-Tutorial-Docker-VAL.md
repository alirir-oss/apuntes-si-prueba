---
title: "9. Tutorial de Docker"
weight: 9
---

## Abans de començar

A diferència d'una màquina virtual, un contenidor no reserva memòria ni processador en arrancar: utilitza el nucli de l'equip i només els recursos que necessita en cada moment. Per això en un mateix ordinador caben molts més contenidors que màquines virtuals.

### El Dockerfile

El **Dockerfile** és un fitxer de text amb les instruccions per a crear una **imatge**. La imatge conté el necessari perquè funcione la nostra aplicació: els fitxers bàsics del sistema, les biblioteques i el codi.

Amb el Dockerfile es construïx la imatge, i amb la imatge s'arranca el contenidor: Dockerfile → imatge → contenidor.

## Ordres de Docker

Per a arrancar un contenidor a partir d'una imatge s'utilitza `docker run`:

```bash
docker run <nom imatge>
docker run postgres
```

Els noms de les imatges es poden consultar en Docker Hub:

[https://hub.docker.com/](https://hub.docker.com/)

```bash
docker run <imatge>
```

Si la imatge no està en l'equip, `docker run` la descarrega primer.

Algunes imatges necessiten **variables d'entorn**, és a dir, valors de configuració que se'ls passen en arrancar. La de PostgreSQL, per exemple, exigix la contrasenya de la base de dades:

```bash
docker run -e POSTGRES_PASSWORD=password postgres
```

### Altres ordres

```bash
# descarrega i executa una imatge de Docker
docker run <imatge>
# descarrega només la imatge de Docker
docker pull <imatge>
# llistar totes les imatges descarregades en la màquina
docker images
# mostrar els contenidors en execució o el llistat dels antics
docker ps
docker ps -a
# Arranca un contenidor parat
docker start <docker_id>
# Veure els registres (logs) d'un contenidor
docker logs <docker_id>
# Per a veure com s'actualitzen els registres
docker logs -f <docker_id>
# Executar una ordre dins d'un contenidor que està en execució
docker exec <docker_id> <ordre>
## Exemple: Generem una sessió interactiva amb un terminal i llancem un shell sh
docker exec -it <docker_id> sh
# Aturar un contenidor
docker stop <docker_id>
# Executar un contenidor en segon pla (background)
docker run -d <imatge>
```

## Exemple de Dockerfile

Crearem la imatge d'una aplicació d'exemple feta amb Node.js. Primer, descarrega el codi:

[https://github.com/docker/getting-started-app](https://github.com/docker/getting-started-app)

Pots baixar-lo amb `git clone https://github.com/docker/getting-started-app.git` o amb el botó **Code → Download ZIP** de la pàgina.

Dins de la carpeta del codi, crea un fitxer anomenat `Dockerfile` (sense extensió).

Tots els Dockerfile comencen amb `FROM`, que indica la imatge de la qual es partix:

```
FROM node:26-alpine

WORKDIR /app
COPY . .
RUN npm install --omit=dev

CMD ["node", "src/index.js"]
```

Per al **FROM**, busca en Docker Hub una imatge que ja tinga el que necessita la teua aplicació, en aquest cas Node.js. Indica sempre l'**etiqueta** (*tag*), el que va darrere dels dos punts: així fixes la versió i la imatge continuarà funcionant igual d'ací a un any. Moltes imatges tenen una variant basada en **Alpine**, una distribució de Linux molt xicoteta que ocupa poc espai.

**WORKDIR** crea el directori de treball dins de la imatge. Les instruccions següents s'executen en aquest directori.

**COPY** copia fitxers del teu equip a la imatge. El primer punt és l'origen (la carpeta des de la qual construïxes la imatge) i el segon, la destinació (el directori que has indicat en `WORKDIR`).

**RUN** executa una ordre mentre es construïx la imatge. En aquest cas, instal·la les biblioteques que necessita l'aplicació. `npm` és el gestor de paquets de Node.js i `--omit=dev` evita instal·lar les que només s'utilitzen durant el desenvolupament.

**CMD** indica què s'executa en arrancar el contenidor. En aquest cas, el fitxer `index.js` de la carpeta `src`.

En lloc de `CMD` es pot utilitzar **ENTRYPOINT**. La diferència és que el que escrigues al final de `docker run` es passa com a argument a aquest programa. És útil per a contenidors que es comporten com una ordre del terminal.

Per a construir la imatge, executa aquesta ordre en la carpeta on està el Dockerfile:

```
docker build -t <nom_imatge> .
```

L'aplicació utilitza el port 3000. En el següent apartat veuràs com arrancar-la i obrir-la en el navegador.

## Ports en Docker

Els contenidors funcionen en una xarxa interna de Docker, separada de la xarxa del teu equip. Per a poder obrir l'aplicació cal unir un port de l'equip amb un del contenidor.

En aquest exemple, unim el port 3000 del teu equip amb el port 3000 del contenidor. Després, obri `http://localhost:3000` en el navegador.

```
# Hi afegim el -d perquè s'execute en segon pla (background)
# el -p és per a assignar el port que volem vincular
docker run -dp 3000:3000 <nom_imatge>
```

## Conservar les dades

El que es guarda dins d'un contenidor es perd quan aquest s'esborra. Per a conservar-ho, es connecta una carpeta del teu equip amb una carpeta del contenidor: tot el que l'aplicació hi escriga quedarà guardat en el teu equip.

```
docker run -d -p 3000:3000 \
  -v <carpeta_de_l_equip>:<carpeta_del_contenidor> \
  <nom_imatge>
```

La barra `\` del final indica que l'ordre continua en la línia següent. Ha de ser l'últim caràcter de la línia, sense espais darrere. En PowerShell s'utilitza l'accent greu (`` ` ``) o s'escriu tot en una línia.

L'aplicació d'exemple guarda les seues dades en `/etc/todos`.

També es pot connectar la carpeta del codi. Així pots modificar l'aplicació sense construir la imatge de nou cada vegada:

```
# Exemple: una carpeta per a les dades i una altra per al codi
docker run -d -p 3000:3000 \
  -v /home/usuario/getting-started-app/dades:/etc/todos \
  -v /home/usuario/getting-started-app/src:/app/src \
  <nom_imatge>
```

En Windows, les rutes s'escriuen d'una altra manera:
```powershell
docker run -d -p 3000:3000 -v C:\Users\Usuario\getting-started-app\dades:/etc/todos -v C:\Users\Usuario\getting-started-app\src:/app/src <nom_imatge>
```

Amb aquest exemple, qualsevol canvi que faces en la carpeta `src` del teu equip apareix també dins del contenidor. Segons l'aplicació, potser l'hages de reiniciar per a veure'l.

Quan acabes els canvis, construïx la imatge una altra vegada perquè els incloga. Convé posar-li una etiqueta nova i no perdre la versió anterior:

```
docker build -t <nom_imatge>:v2 .
```

## Compartir imatges

Igual que el codi es compartix en GitHub, les imatges es compartixen en un **registre**. El més utilitzat és Docker Hub.

```
# Per a iniciar sessió n'hi ha prou amb l'ordre
docker login
# Per a pujar les imatges cal etiquetar-les i fer un push
docker tag <id_imatge> <nom_usuari/nom_imatge:versio>
# Finalment es puja la imatge
docker push <etiqueta_imatge:versio>
```

## Diversos contenidors

El recomanable és que cada contenidor faça una sola cosa: un per a l'aplicació, un altre per a la base de dades, etc. Perquè es comuniquen, es crea una xarxa de Docker i s'hi connecten tots.

```
# Creem una xarxa de Docker
docker network create <nom_xarxa>
```

En arrancar un contenidor se li pot indicar la xarxa i un **àlies**, que és el nom amb què el trobaran els altres. Així no cal saber la seua adreça IP.

Primer s'arranca la base de dades, MySQL, amb l'àlies `mysql`:

```
docker run -d \
  --network <nom_xarxa> --network-alias mysql \
  -v todo-mysql-data:/var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=todos \
  mysql:9.7
```

- **`-v todo-mysql-data:/var/lib/mysql`**: guarda les dades en un volum anomenat `todo-mysql-data`.
- **`MYSQL_ROOT_PASSWORD`**: la contrasenya de l'administrador de la base de dades.
- **`MYSQL_DATABASE`**: la base de dades que es crea en arrancar per primera vegada.

Després s'arranca l'aplicació en la mateixa xarxa. En `MYSQL_HOST` s'escriu l'àlies de la base de dades:

```
docker run -dp 3000:3000 \
  --network <nom_xarxa> \
  -e MYSQL_HOST=mysql \
  -e MYSQL_USER=root \
  -e MYSQL_PASSWORD=secret \
  -e MYSQL_DB=todos \
  <nom_imatge>
```

MySQL tarda un poc a estar a punt la primera vegada. Si l'aplicació es para, espera mig minut i arranca-la de nou amb `docker start`.

> Les contrasenyes d'aquests exemples (`secret`) només servixen per a practicar.

Per a comprovar que els contenidors es veuen entre ells, es pot utilitzar `nicolaka/netshoot`, una imatge amb eines de xarxa. Dins d'ella, `dig mysql` mostra l'adreça IP de la base de dades:

```
docker run -it --network <nom_xarxa> nicolaka/netshoot
```

## Docker Compose

Escriure ordres tan llargues cada vegada és incòmode i és fàcil equivocar-se. Amb **Docker Compose** es descriu tot en un fitxer anomenat `compose.yaml`. Els contenidors del mateix fitxer es connecten automàticament a la mateixa xarxa.

```yaml
services:
  app:
    build: .                       # Construïx la imatge amb el Dockerfile d'aquesta carpeta
    ports:
      - "3000:3000"
    environment:
      MYSQL_HOST: mysql            # Nom del servei de la base de dades
      MYSQL_USER: root
      MYSQL_PASSWORD: secret
      MYSQL_DB: todos
    depends_on:
      - mysql                      # Arranca primer la base de dades
    restart: on-failure            # Si falla, torna a arrancar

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

Aquest fitxer fa el mateix que les dues ordres `docker run` anteriors. Cada servei troba els altres pel seu nom, així que no cal crear la xarxa ni l'àlies. MySQL tarda un poc a estar a punt la primera vegada: si l'aplicació falla mentrestant, `restart: on-failure` la torna a arrancar.

Guarda'l en la mateixa carpeta que el Dockerfile. Si tens en marxa els contenidors anteriors, para'ls abans, perquè utilitzen el mateix port. Després, tot s'arranca amb una sola ordre:

```
docker compose up -d
```
