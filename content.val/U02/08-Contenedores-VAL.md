---
title: "8. Contenidors"
weight: 8
---

## 1. Què és Docker?

Potser t'ha passat: un programa funciona en el teu ordinador i falla en el d'un company, perquè té una altra versió de Java o li falta una biblioteca. Els **contenidors** resolen aquest problema: són paquets que inclouen l'aplicació i tot el que necessita per a funcionar (biblioteques, eines i configuració). **Docker** és el programa més utilitzat per a crear i executar contenidors.

### 1.1 Característiques principals

- **Aïllament**: cada contenidor funciona separat dels altres i de la resta de l'equip.
- **Portabilitat**: el mateix contenidor funciona en qualsevol equip que tinga Docker.
- **Lleugeresa**: els contenidors utilitzen el nucli del sistema operatiu de l'equip, així que no necessiten un sistema operatiu complet cadascun.
- **Escalabilitat**: si una aplicació rep moltes visites, es poden arrancar diverses còpies del mateix contenidor.
- **Automatització**: la recepta per a crear un contenidor s'escriu en un fitxer de text, el `Dockerfile`. Qualsevol que tinga aquest fitxer pot crear-ne un d'igual.

## 2. Contenidors i màquines virtuals

Una **màquina virtual** imita un ordinador complet i porta dins el seu propi sistema operatiu. Un **contenidor** només porta l'aplicació i les seues dependències, i utilitza el nucli de l'equip en què s'executa. En aquesta taula es veuen les conseqüències:

| | Contenidors | Màquines virtuals |
| --- | --- | --- |
| Sistema operatiu | Compartixen el nucli de l'equip | Cadascuna té el seu complet |
| Memòria i disc | Poc | Molt |
| Temps d'arrancada | Segons | Prop d'un minut o més |
| Aïllament | Menor: compartixen el nucli | Major: cadascuna té el seu maquinari virtual |
| Quan utilitzar-los | Per a provar i desplegar aplicacions | Per a provar un altre sistema operatiu o quan fa falta més separació |

## 3. Conceptes de Docker

Abans de continuar cal distingir dues paraules que es confonen sovint:

- Una **imatge** és la plantilla: un paquet que no canvia, amb l'aplicació ja preparada.
- Un **contenidor** és una imatge en funcionament. A partir d'una sola imatge es poden arrancar molts contenidors.

### 3.1 Publicar ports

Un programa que rep connexions de la xarxa, com un servidor web, *escolta* en un **port**, un número que l'identifica dins de l'equip. Els ports d'un contenidor no es veuen des de fora. Per a accedir-hi cal **publicar-los**, és a dir, associar un port de l'equip amb un del contenidor.

**Exemple:**

```bash
# Associar el port 80 del contenidor al port 8080 de l'amfitrió
docker run -p 8080:80 nginx
```

- **`-p 8080:80`**: el que arriba al port `8080` de l'equip s'envia al port `80` del contenidor. L'ordre és sempre `equip:contenidor`. En aquest exemple, la web s'obri en `http://localhost:8080`.

S'utilitza, per exemple, per a obrir en el navegador un servidor web o per a connectar el teu programa a una base de dades que està en un contenidor.

### 3.2 Volums

Quan s'esborra un contenidor, s'esborra tot el que hi ha dins. Un **volum** és un espai d'emmagatzematge que està **fora** del contenidor. El que s'hi guarda es conserva encara que el contenidor desaparega.

**Exemple:**

```bash
# Crear un volum i muntar-lo en un contenidor
docker volume create my_volume
docker run -v my_volume:/data my_image
```

- **`-v my_volume:/data`**: el volum `my_volume` apareix dins del contenidor com el directori `/data`.

S'utilitza per a guardar les dades d'una base de dades o per a compartir fitxers entre diversos contenidors.

### 3.3 Xarxes

Docker crea xarxes virtuals perquè els contenidors es comuniquen entre ells i amb l'exterior. Si no s'indica una altra cosa, els connecta a una xarxa anomenada `bridge`. També es poden crear xarxes pròpies. En aquestes, un contenidor pot trobar-ne un altre **pel seu nom**, sense saber la seua adreça IP.

**Exemple:**

```bash
# Crear una xarxa personalitzada
docker network create my_network

# Executar contenidors en la mateixa xarxa
docker run --network my_network --name container1 nginx
docker run --network my_network --name container2 nginx
```

- **`--network my_network`**: connecta el contenidor a la xarxa `my_network`.

S'utilitza quan una aplicació està repartida en diversos contenidors, per exemple la web en un i la base de dades en un altre, i per a separar uns grups de contenidors d'uns altres.

### 3.4 Entrar en un contenidor

Es pot obrir un terminal dins d'un contenidor que està funcionant, per exemple per a veure per què falla.

**Exemple:**

```bash
# Accedir al terminal d'un contenidor en execució
docker exec -it my_container bash
```

- **`exec -it`**: executa una ordre dins del contenidor (`exec`) i et permet escriure-hi (`-it`).
- **`bash`**: l'ordre que s'executa, en aquest cas la shell Bash. Algunes imatges molt xicotetes, com les basades en Alpine Linux, no la tenen: utilitza `sh` en el seu lloc.

Els canvis que faces a mà dins d'un contenidor es perden en esborrar-lo. Si vols conservar-los, has de canviar la imatge, com s'explica a continuació.

### 3.5 Crear imatges pròpies

Per a crear una imatge s'escriu un fitxer anomenat **`Dockerfile`**, que conté els passos: de quina imatge es partix, què s'instal·la, quins fitxers es copien i quin programa s'executa.

**Exemple de `Dockerfile`:**

```dockerfile
# Utilitzar una imatge base
FROM ubuntu:26.04

# Instal·lar dependències
RUN apt-get update && apt-get install -y python3

# Copiar fitxers locals al contenidor
COPY app.py /app/

# Definir l'ordre per defecte
CMD ["python3", "/app/app.py"]
```

**Passos per a construir la imatge:**

```bash
# Construir la imatge a partir del Dockerfile
docker build -t my_custom_image .

# Executar un contenidor a partir de la imatge
docker run my_custom_image
```

- **`docker build -t my_custom_image .`**: construïx la imatge i li posa el nom `my_custom_image`. El punt del final indica que el `Dockerfile` està en el directori actual.

Així pots preparar un entorn de desenvolupament igual per a tot l'equip o distribuir una aplicació amb tot el que necessita.

## 4. Esquemes

```mermaid
graph TD
    A[Sistema Amfitrió] --> B[Docker Engine]
    B --> C[Contenidor 1]
    B --> D[Contenidor 2]
    B --> E[Contenidor N]
    C --> F[Kernel de l'Amfitrió]
    D --> F
    E --> F
    
    A --> G[Hipervisor]
    G --> H[VM 1]
    G --> I[VM 2]
    G --> J[VM N]
    H --> K[SO Convidat 1]
    I --> L[SO Convidat 2]
    J --> M[SO Convidat N]
    
    style C fill:#e1f5fe
    style D fill:#e1f5fe
    style E fill:#e1f5fe
    style H fill:#fff3e0
    style I fill:#fff3e0
    style J fill:#fff3e0
```

Els contenidors compartixen el nucli de l'equip. En canvi, cada màquina virtual porta el seu sistema operatiu complet i per això consumix més.

### 4.1 Passos per a treballar amb Docker

```mermaid
flowchart TD
    A[Escriure el Dockerfile] --> B[Construir la Imatge]
    B --> C[Executar el Contenidor]
    C --> D[Vincular Ports]
    C --> E[Muntar Volums]
    C --> F[Connectar a la Xarxa]
    D --> G[Accedir des de l'Amfitrió]
    E --> H[Fer Persistents les Dades]
    F --> I[Comunicació entre Contenidors]
```

1. S'escriu un `Dockerfile`.
2. Es construïx la imatge amb `docker build`.
3. S'arranca un contenidor amb `docker run`.
4. En arrancar-lo, s'indiquen els ports, els volums i les xarxes que necessita.

## 5. Què és Docker Compose?

Una aplicació sol necessitar diversos contenidors, per exemple una web i la seua base de dades. Arrancar-los un per un amb `docker run`, cadascun amb les seues opcions, és lent i és fàcil equivocar-se. **Docker Compose** permet descriure'ls tots en un sol fitxer de text i arrancar-los amb una sola ordre. El fitxer s'escriu en **YAML**, un format en què el sagnat (els espais al principi de la línia) indica què està dins de què.

### 5.1 Com s'utilitza

1. **Escriure el fitxer `compose.yaml`.** Cada contenidor de l'aplicació s'anomena ací **servei**. De cadascun s'indica la imatge, els ports, els volums i les variables d'entorn.

**Exemple bàsic**:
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

- **`services`**: els contenidors de l'aplicació. Ací n'hi ha dos, `web` i `db`.
- **`ports`**: els ports que es publiquen.
- **`volumes`**: els volums o carpetes que es connecten al contenidor.
- **`environment`**: les **variables d'entorn**, valors de configuració que rep el programa en arrancar, com una contrasenya.

> En Internet veuràs exemples amb el nom antic del fitxer (`docker-compose.yml`), amb una línia `version:` al principi i amb l'ordre `docker-compose`, amb guionet. Són de la versió 1 de Compose, que ja no es manté. Ara s'escriu `docker compose`, amb un espai, i la línia `version:` no fa falta.

2. **Arrancar els serveis.** En el directori on està el fitxer s'executa:

```bash
docker compose up -d
```

- **`-d`** (*detached*): els contenidors funcionen en segon pla i el terminal queda lliure.

3. **Gestionar els serveis**:
    
- Aturar-los i esborrar els contenidors:
```bash
docker compose down
```
        
- Veure els registres (*logs*), on cada programa anota el que fa i els errors:
```bash
docker compose logs
```
        
- Arrancar diverses còpies d'un servei, en aquest cas 3 de `web`:
```bash
docker compose up -d --scale web=3
```

  Amb `"8080:80"` aquesta ordre falla, perquè les tres còpies no poden utilitzar alhora el port 8080. Escriu només `"80"` en `ports` i Docker assignarà a cada còpia un port lliure. Per a veure quins són, utilitza `docker compose ps`.
        
4. **Reconstruir les imatges** quan canvia el `Dockerfile`:
```bash
docker compose build
``` 

### 5.2 Per a què s'utilitza

- **Desenvolupament**: arrancar en el teu equip l'aplicació completa (web, base de dades…) amb una ordre.
- **Proves**: crear un entorn net, fer les proves i esborrar-lo.
- **Servidors xicotets**: publicar una aplicació en un sol servidor. Per a repartir-la entre molts servidors s'utilitzen eines més complexes, com Kubernetes.

## 6. Resum d'ordres

| Categoria                    | Ordre o instrucció                        | Descripció                                                                         |
| ---------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| **Contenidors**              | `docker run [imatge]`                     | Crea i arranca un contenidor a partir d'una imatge.                                |
|                              | `docker run -d [imatge]`                  | L'arranca en segon pla.                                                            |
|                              | `docker run -p 8080:80 [imatge]`          | Publica el port 80 del contenidor en el 8080 de l'equip.                           |
|                              | `docker run -v /host:/container [imatge]` | Connecta una carpeta de l'equip a una carpeta del contenidor.                      |
|                              | `docker ps`                               | Llista els contenidors en execució.                                               |
|                              | `docker ps -a`                            | Llista tots els contenidors, també els aturats.                                    |
|                              | `docker stop [id/nom]`                 | Atura un contenidor.                                                             |
|                              | `docker start [id/nom]`                | Inicia un contenidor aturat.                                                     |
|                              | `docker rm [id/nom]`                   | Elimina un contenidor.                                                             |
|                              | `docker exec -it [id] bash`               | Obri un terminal dins d'un contenidor.                                             |
| **Imatges**                  | `docker build -t [nom] .`                 | Construïx una imatge amb el `Dockerfile` del directori actual.                     |
|                              | `docker images`                           | Llista les imatges descarregades en l'equip.                                       |
|                              | `docker pull [imatge]`                    | Descarrega una imatge de Docker Hub.                                               |
|                              | `docker push [imatge]`                    | Puja una imatge a un registre, com Docker Hub.                                     |
|                              | `docker rmi [imatge]`                     | Esborra una imatge de l'equip.                                                     |
| **Xarxes i volums**          | `docker network ls`                       | Llista les xarxes de Docker.                                                       |
|                              | `docker network create [nom]`             | Crea una xarxa.                                                                    |
|                              | `docker volume ls`                        | Llista els volums.                                                                 |
|                              | `docker volume create [nom]`           | Crea un volum.                                                                   |
| **Docker Compose**           | `docker compose up -d`                    | Arranca en segon pla els serveis del fitxer.                                       |
|                              | `docker compose down`                     | Atura els serveis i esborra els seus contenidors i xarxes. Els volums es conserven. |
|                              | `docker compose logs`                     | Mostra els registres dels serveis.                                                 |
|                              | `docker compose build`                    | Reconstruïx les imatges si ha canviat algun `Dockerfile`.                          |
| **Dockerfile**               | `FROM [imatge]`                           | Imatge de la qual es partix.                                                       |
|                              | `RUN [ordre]`                             | Executa una ordre en construir la imatge, per exemple per a instal·lar un programa. |
|                              | `COPY [origen] [destinació]`              | Copia fitxers de l'equip a la imatge.                                              |
|                              | `ADD [origen] [destinació]`               | Com `COPY`, però també descarrega des d'una URL i descomprimix fitxers.            |
|                              | `WORKDIR [directori]`                     | Directori de treball dins de la imatge.                                            |
|                              | `ENV [variable]=valor`                    | Definix una variable d'entorn.                                                     |
|                              | `CMD [ordre]`                             | Ordre que s'executa en arrancar el contenidor. Es pot canviar en `docker run`.     |
|                              | `ENTRYPOINT [ordre]`                      | Programa que s'executa sempre en arrancar. El que s'escriga al final de `docker run` se li passa com a argument. |
|                              | `EXPOSE [port]`                           | Indica en quin port escolta l'aplicació. No el publica.                            |
|                              | `VOLUME [directori]`                      | Indica que un directori s'ha de guardar en un volum.                               |
