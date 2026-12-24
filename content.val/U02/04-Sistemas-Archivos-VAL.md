---
title: "4. Sistemes de fitxers"
weight: 4
---

Un **sistema de fitxers** és la manera en què s'organitzen les dades dins d'un disc, un SSD o una memòria USB. Decidix com es guarden els fitxers, com es troben i quina informació s'anota de cadascun: nom, mida, dates, permisos… Aquestes dades sobre el fitxer s'anomenen **metadades**.

En aquest apartat es comparen els tres més habituals: **FAT32**, **NTFS** i **ext4**. Abans convé entendre com es repartix l'espai del disc.

## 1. Com es guarda un fitxer en el disc

El disc es dividix en **blocs**, tots de la mateixa mida (normalment 4 KB). Un bloc és la quantitat mínima de dades que es llig o s'escriu d'una vegada. Un fitxer ocupa tants blocs com necessite: un de 10 KB, per exemple, ocupa tres blocs de 4 KB.

L'espai es pot reservar sencer en crear el fitxer o anar-se afegint a mesura que creix, que és l'habitual.

Hi ha diverses maneres de triar quins blocs s'assignen a un fitxer. En l'**assignació contigua**, el fitxer ocupa blocs seguits. Es llig molt ràpid, però en esborrar fitxers queden buits solts que poden ser massa xicotets per als nous. D'això se'n diu **fragmentació**.

{{< image src="images/46.png" alt="Description" title="Caption" loading="lazy" >}}

En l'**assignació encadenada**, els blocs poden estar en qualsevol part del disc i cadascun indica quin és el següent. S'aprofiten tots els buits, però per a arribar a la mitat del fitxer cal passar per tots els blocs anteriors.

{{< image src="images/47.png" alt="Description" title="Caption" loading="lazy" >}}

En l'**assignació indexada**, el sistema guarda un **índex** amb l'adreça de tots els blocs del fitxer. També aprofita tots els buits i permet anar directament a qualsevol part. És el mètode més utilitzat.

{{< image src="images/48.png" alt="Description" title="Caption" loading="lazy" >}}

Per a saber quins blocs estan lliures, el sistema guarda una llista o un **mapa de bits**: un bit per cada bloc, que val 1 si està ocupat i 0 si està lliure.

## 2. FAT32 (File Allocation Table 32)

### 2.1. Definició

**FAT32** és un sistema de fitxers de Microsoft, successor de FAT12 i FAT16. Porta el compte dels blocs en una taula, la **taula d'assignació de fitxers** (*File Allocation Table*), d'on ve el seu nom.

### 2.2. Característiques

| Atribut                    | Detall                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------- |
| **Estructura**                  | Una taula (FAT) que indica quins blocs ocupa cada fitxer.                       |
| **Mida màxima de fitxer**    | **4 GB** (limitació de disseny).                                               |
| **Mida màxima de partició**  | **2 TB** (amb sectors de 512 bytes). L'eina de formatació de Windows només crea volums FAT32 de fins a **32 GB**, però és un límit d'aquesta eina, no del sistema de fitxers. |
| **Compatibilitat**              | Molt alta: Windows, macOS, Linux, consoles, televisors, ràdios de cotxe…        |
| **Suport per a permisos**       | **No** (no té gestió de permisos d'usuari).                               |
| **Fragmentació**                | Alta.                                                                           |
| **Journaling**                  | **No**. El *journaling* consistix a anotar els canvis en un diari abans de fer-los, per a poder recuperar-se si se'n va la llum. |
| **Suport per a noms llargs** | Sí (fins a 255 caràcters, Unicode).                                             |

### 2.3. Avantatges

- **Compatibilitat**: funciona en quasi qualsevol dispositiu o sistema operatiu.
- **Senzillesa**: necessita molt pocs recursos, per això l'utilitzen també aparells xicotets.

### 2.4. Inconvenients

- **Límit de 4 GB per fitxer**: no s'hi pot guardar, per exemple, una pel·lícula en alta definició molt llarga.
- **Sense permisos**: qualsevol que connecte el disc pot llegir i esborrar-ho tot.
- **Fragmentació**: amb el temps, un disc dur amb FAT32 va més lent.
- **Sense *journaling***: una apagada o llevar la memòria USB sense expulsar-la pot espatlar les dades.

### 2.5. Casos d'ús

- Memòries USB i targetes SD.
- Discs durs externs, per compatibilitat entre sistemes.
- Sistemes encastats o dispositius antics.

## 3. NTFS (New Technology File System)

### 3.1. Definició

**NTFS** és el sistema de fitxers principal de Windows. Va aparéixer amb Windows NT i l'utilitzen totes les versions actuals.

### 3.2. Característiques

| Atribut                    | Detall                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| **Estructura**                  | Una taula (*Master File Table*, MFT) amb una fitxa de cada fitxer.                      |
| **Mida màxima de fitxer**       | **16 EB** en teoria. Un exabyte (EB) és un milió de terabytes.                          |
| **Mida màxima de partició**  | **16 EB** (a la pràctica, depén del maquinari).                                       |
| **Compatibilitat**              | Windows (completa), Linux (lectura/escriptura amb controladors), macOS (només lectura).  |
| **Suport per a permisos**       | **Sí** (ACL: llistes de control d'accés).                                             |
| **Fragmentació**                | Menor que en FAT32.                                                                     |
| **Journaling**                  | **Sí** (registra els canvis per a recuperar-se de fallades).                                |
| **Compressió**                  | Suport natiu per a la compressió de fitxers i carpetes.                                  |
| **Xifratge**                     | Suport per a **EFS (Encrypting File System)**.                                          |
| **Noms llargs**              | Sí (fins a 255 caràcters, Unicode).                                                     |
| **Hard Links i Symbolic Links** | Suport per a enllaços durs i simbòlics.                                                |

### 3.3. Avantatges

- **Seguretat**: permet donar permisos a cada usuari i xifrar fitxers.
- ***Journaling***: es recupera millor d'una apagada.
- **Fitxers molt grans**: no té el límit de 4 GB de FAT32.
- **Funcions addicionals**: comprimir fitxers o limitar l'espai que pot ocupar cada usuari (*quotes de disc*).

### 3.4. Inconvenients

- **Menys compatible**: alguns aparells (consoles, televisors, càmeres) no el reconeixen, i macOS només pot llegir-lo.

### 3.5. Casos d'ús

- Discs durs interns en sistemes Windows.
- Servidors amb Windows Server.
- Entorns on es requerixen permisos de seguretat i journaling.

## 4. ext4 (Fourth Extended Filesystem)

### 4.1. Definició

**ext4** és el sistema de fitxers més utilitzat en **Linux**. Es va publicar el 2008 i és l'evolució d'ext3 i ext2.

### 4.2. Característiques

| Atribut                    | Detall                                                                   |
| ------------------------------- | ----------------------------------------------------------------------------- |
| **Estructura**                  | Basada en **inodes** (la fitxa de cada fitxer, vista en l'apartat 2).         |
| **Mida màxima de fitxer**    | **16 TB** (amb blocs de 4 KB).                                              |
| **Mida màxima de partició**  | **1 EB** (exabyte) en teoria.                                                 |
| **Compatibilitat**              | Linux (completa), Android, alguns sistemes encastats.                        |
| **Suport per a permisos**       | **Sí** (permisos Unix: usuari, grup, altres).                                |
| **Fragmentació**                | Baixa.                                                                        |
| **Journaling**                  | **Sí**.                                                                       |
| **Compressió**                  | No.                                                                           |
| **Xifratge**                    | Sí, per carpetes. Per a xifrar la partició sencera s'utilitza LUKS.           |
| **Noms llargs**              | Sí (fins a 255 caràcters, UTF-8).                                             |
| **Hard Links i Symbolic Links** | Suport natiu.                                                               |

### 4.3. Avantatges

- **Fiabilitat**: porta molts anys en ús i té *journaling*.
- **Rendiment**: és ràpid tant en discos durs com en SSD, i guarda els fitxers en blocs seguits (*extents*) sempre que pot.
- **Mida**: admet fitxers i particions molt grans.
- **Permisos**: utilitza els permisos de Linux (usuari, grup i altres).

### 4.4. Inconvenients

- **Compatibilitat limitada**: Windows i macOS no el lligen sense programes addicionals.
- **Sense compressió**: si es necessita, cal utilitzar un altre sistema de fitxers, com Btrfs.

### 4.5. Casos d'ús

- Discs durs i SSD en sistemes Linux.
- Servidors amb Linux.
- Dispositius encastats amb Linux (p. ex.: Raspberry Pi).

## 5. Comparativa entre FAT32, NTFS i ext4

```mermaid
graph TD
    A[Sistemes de Fitxers] --> B[FAT32]
    A --> C[NTFS]
    A --> D[ext4]
    
    B --> B1[Compatibilitat universal]
    B --> B2[Límit: 4 GB per fitxer]
    B --> B3[Sense permisos]
    B --> B4[Sense journaling]
    
    C --> C1[Windows]
    C --> C2[Journaling]
    C --> C3[Permisos ACL]
    C --> C4[Suport per a fitxers grans]
    
    D --> D1[Linux]
    D --> D2[Journaling]
    D --> D3[Permisos Unix]
    D --> D4[Alt rendiment]
```

### 5.1. Taula comparativa

| Característica              | FAT32           | NTFS                 | ext4                     |
| ------------------------------- | ------------------- | ------------------------ | ---------------------------- |
| **Sistema Operatiu Principal** | Tots (universal)   | Windows                  | Linux                        |
| **Mida màxima de fitxer**    | 4 GB                | 16 EB                    | 16 TB                        |
| **Mida màxima de partició**  | 2 TB (*)            | 16 EB                    | 1 EB                         |
| **Journaling**                  | No                | Sí                     | Sí                         |
| **Permisos de seguretat**       | No                | Sí (ACL)               | Sí (Unix)                  |
| **Compatibilitat amb Windows**  | Sí                | Sí                     | No (sense controladors)     |
| **Compatibilitat amb Linux**    | Sí                | Sí (lectura/escriptura) | Sí                         |
| **Compatibilitat amb macOS**    | Sí                  | Només lectura            | No                           |
| **Fragmentació**               | Alta                | Baixa                     | Baixa                         |
| **Compressió nativa**           | No                | Sí                     | No                         |
| **Xifratge**                    | No                  | Sí (EFS)                 | Sí, per carpetes             |
| **Enllaços simbòlics**          | No                | Sí                     | Sí                         |
| **Ús típic**                  | USB, targetes SD    | Discs durs (Windows)   | Discs durs (Linux)         |

(*) Límit del sistema de fitxers amb sectors de 512 bytes. El formatador de Windows només permet crear volums FAT32 de fins a 32 GB; per a volums més grans cal utilitzar altres eines (per exemple, `mkfs.vfat` en Linux) o triar exFAT o NTFS.

## 6. Quin triar?

| Tria… | Si… |
| --- | --- |
| **FAT32** | Necessites que funcione en qualsevol aparell (memòries USB, targetes SD, equips antics) i no guardaràs fitxers de més de 4 GB. |
| **NTFS** | El disc és d'un equip amb Windows, necessites permisos o xifratge, o guardaràs fitxers molt grans. |
| **ext4** | El disc és d'un equip amb Linux. |
| **exFAT** | Vols una memòria USB compatible amb tots els sistemes i sense el límit de 4 GB (s'explica a continuació). |

## 7. Altres sistemes de fitxers

### 7.1. exFAT (Extended File Allocation Table)

És de Microsoft i està pensat per a memòries USB i targetes SD grans. Funciona en Windows, macOS i Linux, i no té el límit de 4 GB per fitxer. Com FAT32, no té permisos ni *journaling*.

### 7.2. Btrfs (B-tree File System)

És un sistema de fitxers modern per a Linux. La seua funció més útil són les **instantànies** (*snapshots*): guarda l'estat del sistema en un moment donat i permet tornar-hi si alguna cosa ix malament, per exemple després d'una actualització. També pot comprimir les dades i unir diversos discos en un (RAID).

A canvi, és més complex que ext4 i algunes de les seues funcions són menys madures.

### 7.3. ZFS

El va crear Sun Microsystems (hui part d'Oracle) i s'utilitza sobretot en servidors que guarden moltes dades. Comprova constantment que les dades no s'han espatlat i, si en té una còpia, les repara. També té instantànies i compressió, i agrupa diversos discos en un únic espai (*pool*).

Necessita prou memòria RAM (es recomanen 4 GB o més) i no funciona en Windows sense programes addicionals.
