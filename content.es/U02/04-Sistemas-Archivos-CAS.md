---
title: "4. Sistemas de archivos"
weight: 4
---

Un **sistema de archivos** es la forma en que se organizan los datos dentro de un disco, un SSD o una memoria USB. Decide cómo se guardan los archivos, cómo se encuentran y qué información se anota de cada uno: nombre, tamaño, fechas, permisos… A esos datos sobre el archivo se les llama **metadatos**.

En estos apuntes aparecen las palabras **archivo** y **fichero**. Significan lo mismo.

En este apartado se comparan los tres más habituales: **FAT32**, **NTFS** y **ext4**. Antes conviene entender cómo se reparte el espacio del disco.

## 1. Cómo se guarda un archivo en el disco

El disco se divide en **bloques**, todos del mismo tamaño (normalmente 4 KB). Un bloque es la cantidad mínima de datos que se lee o se escribe de una vez. Un archivo ocupa tantos bloques como necesite: uno de 10 KB, por ejemplo, ocupa tres bloques de 4 KB.

El espacio se puede reservar entero al crear el archivo o irse añadiendo a medida que crece, que es lo habitual.

Hay varias maneras de elegir qué bloques se asignan a un archivo. En la **asignación contigua**, el archivo ocupa bloques seguidos. Se lee muy rápido, pero al borrar archivos quedan huecos sueltos que pueden ser demasiado pequeños para los nuevos. A esto se le llama **fragmentación**.

{{< image src="images/46.png" alt="Description" title="Caption" loading="lazy" >}}

En la **asignación encadenada**, los bloques pueden estar en cualquier parte del disco y cada uno indica cuál es el siguiente. Se aprovechan todos los huecos, pero para llegar a la mitad del archivo hay que pasar por todos los bloques anteriores.

{{< image src="images/47.png" alt="Description" title="Caption" loading="lazy" >}}

En la **asignación indexada**, el sistema guarda un **índice** con la dirección de todos los bloques del archivo. También aprovecha todos los huecos y permite ir directamente a cualquier parte. Es el método más utilizado.

{{< image src="images/48.png" alt="Description" title="Caption" loading="lazy" >}}

Para saber qué bloques están libres, el sistema guarda una lista o un **mapa de bits**: un bit por cada bloque, que vale 1 si está ocupado y 0 si está libre.

## 2. FAT32 (File Allocation Table 32)

### 2.1. Definición

**FAT32** es un sistema de archivos de Microsoft, sucesor de FAT12 y FAT16. Lleva la cuenta de los bloques en una tabla, la **tabla de asignación de archivos** (*File Allocation Table*), de donde viene su nombre.

### 2.2. Características

| Atributo                    | Detalle                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------- |
| **Estructura**                  | Una tabla (FAT) que indica qué bloques ocupa cada archivo.                      |
| **Tamaño máximo de archivo**    | **4 GB** (limitación por diseño).                                               |
| **Tamaño máximo de partición**  | **2 TB** (con sectores de 512 bytes). La herramienta de formateo de Windows solo crea volúmenes FAT32 de hasta **32 GB**, pero es un límite de esa herramienta, no del sistema de archivos. |
| **Compatibilidad**              | Muy alta: Windows, macOS, Linux, consolas, televisores, radios de coche…        |
| **Soporte para permisos**       | **No** (no tiene gestión de permisos de usuario).                               |
| **Fragmentación**               | Alta.                                                                           |
| **Journaling**                  | **No**. El *journaling* consiste en anotar los cambios en un diario antes de hacerlos, para poder recuperarse si se corta la luz. |
| **Soporte para nombres largos** | Sí (hasta 255 caracteres, Unicode).                                             |

### 2.3. Ventajas

- **Compatibilidad**: funciona en casi cualquier dispositivo o sistema operativo.
- **Sencillez**: necesita muy pocos recursos, por eso lo usan también aparatos pequeños.

### 2.4. Desventajas

- **Límite de 4 GB por archivo**: no se puede guardar, por ejemplo, una película en alta definición muy larga.
- **Sin permisos**: cualquiera que conecte el disco puede leer y borrar todo.
- **Fragmentación**: con el tiempo, un disco duro con FAT32 va más lento.
- **Sin *journaling***: un apagón o quitar la memoria USB sin expulsarla puede estropear los datos.

### 2.5. Casos de uso

- Memorias USB y tarjetas SD.
- Discos duros externos para compatibilidad entre sistemas.
- Sistemas embebidos o dispositivos antiguos.

## 3. NTFS (New Technology File System)

### 3.1. Definición

**NTFS** es el sistema de archivos principal de Windows. Apareció con Windows NT y lo usan todas las versiones actuales.

### 3.2. Características

| Atributo                    | Detalle                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| **Estructura**                  | Una tabla (*Master File Table*, MFT) con una ficha de cada archivo.                     |
| **Tamaño máximo de archivo**    | **16 EB** en teoría. Un exabyte (EB) es un millón de terabytes.                         |
| **Tamaño máximo de partición**  | **16 EB** (en la práctica, depende del hardware).                                       |
| **Compatibilidad**              | Windows (completo), Linux (lectura/escritura con controladores), macOS (solo lectura).  |
| **Soporte para permisos**       | **Sí** (ACLs: Listas de Control de Acceso).                                             |
| **Fragmentación**               | Menor que en FAT32.                                                                     |
| **Journaling**                  | **Sí** (registra cambios para recuperación ante fallos).                                |
| **Compresión**                  | Soporte nativo para compresión de archivos y carpetas.                                  |
| **Cifrado**                     | Soporte para **EFS (Encrypting File System)**.                                          |
| **Nombres largos**              | Sí (hasta 255 caracteres, Unicode).                                                     |
| **Hard Links y Symbolic Links** | Soporte para enlaces duros y simbólicos.                                                |

### 3.3. Ventajas

- **Seguridad**: permite dar permisos a cada usuario y cifrar archivos.
- ***Journaling***: se recupera mejor de un apagón.
- **Archivos muy grandes**: no tiene el límite de 4 GB de FAT32.
- **Funciones adicionales**: comprimir archivos o limitar el espacio que puede ocupar cada usuario (*cuotas de disco*).

### 3.4. Desventajas

- **Menos compatible**: algunos aparatos (consolas, televisores, cámaras) no lo reconocen, y macOS solo puede leerlo.

### 3.5. Casos de uso

- Discos duros internos en sistemas Windows.
- Servidores con Windows Server.
- Entornos donde se requieren permisos de seguridad y journaling.

## 4. ext4 (Fourth Extended Filesystem)

### 4.1. Definición

**ext4** es el sistema de archivos más usado en **Linux**. Se publicó en 2008 y es la evolución de ext3 y ext2.

### 4.2. Características

| Atributo                    | Detalle                                                                   |
| ------------------------------- | ----------------------------------------------------------------------------- |
| **Estructura**                  | Basada en **inodos** (la ficha de cada archivo, vista en el apartado 2).      |
| **Tamaño máximo de archivo**    | **16 TB** (con bloques de 4 KB).                                              |
| **Tamaño máximo de partición**  | **1 EB** (Exabyte) en teoría.                                                 |
| **Compatibilidad**              | Linux (completo), Android, algunos sistemas embebidos.                        |
| **Soporte para permisos**       | **Sí** (permisos Unix: usuario, grupo, otros).                                |
| **Fragmentación**               | Baja.                                                                         |
| **Journaling**                  | **Sí**.                                                                       |
| **Compresión**                  | No.                                                                           |
| **Cifrado**                     | Sí, por carpetas. Para cifrar la partición entera se usa LUKS.                |
| **Nombres largos**              | Sí (hasta 255 caracteres, UTF-8).                                             |
| **Hard Links y Symbolic Links** | Soporte nativo.                                                               |

### 4.3. Ventajas

- **Fiabilidad**: lleva muchos años en uso y tiene *journaling*.
- **Rendimiento**: es rápido tanto en discos duros como en SSD, y guarda los archivos en bloques seguidos (*extents*) siempre que puede.
- **Tamaño**: admite archivos y particiones muy grandes.
- **Permisos**: usa los permisos de Linux (usuario, grupo y otros).

### 4.4. Desventajas

- **Compatibilidad limitada**: Windows y macOS no lo leen sin programas adicionales.
- **Sin compresión**: si se necesita, hay que usar otro sistema de archivos, como Btrfs.

### 4.5. Casos de uso

- Discos duros y SSDs en sistemas Linux.
- Servidores con Linux.
- Dispositivos embebidos con Linux (ej: Raspberry Pi).

## 5. Comparativa entre FAT32, NTFS y ext4

```mermaid
graph TD
    A[Sistemas de Archivos] --> B[FAT32]
    A --> C[NTFS]
    A --> D[ext4]
    
    B --> B1[Compatibilidad universal]
    B --> B2[Límite: 4 GB por archivo]
    B --> B3[Sin permisos]
    B --> B4[Sin journaling]
    
    C --> C1[Windows]
    C --> C2[Journaling]
    C --> C3[Permisos ACL]
    C --> C4[Soporte para archivos grandes]
    
    D --> D1[Linux]
    D --> D2[Journaling]
    D --> D3[Permisos Unix]
    D --> D4[Alto rendimiento]
```

### 5.1. Tabla comparativa

| Característica              | FAT32           | NTFS                 | ext4                     |
| ------------------------------- | ------------------- | ------------------------ | ---------------------------- |
| **Sistema operativo principal** | Todos (universal)   | Windows                  | Linux                        |
| **Tamaño máximo de archivo**    | 4 GB                | 16 EB                    | 16 TB                        |
| **Tamaño máximo de partición**  | 2 TB (*)            | 16 EB                    | 1 EB                         |
| **Journaling**                  | No                | Sí                     | Sí                         |
| **Permisos de seguridad**       | No                | Sí (ACL)               | Sí (Unix)                  |
| **Compatibilidad con Windows**  | Sí                | Sí                     | No (sin controladores)     |
| **Compatibilidad con Linux**    | Sí                | Sí (lectura/escritura) | Sí                         |
| **Compatibilidad con macOS**    | Sí                  | Solo lectura             | No                           |
| **Fragmentación**               | Alta                | Baja                     | Baja                         |
| **Compresión nativa**           | No                | Sí                     | No                         |
| **Cifrado**                     | No                  | Sí (EFS)                 | Sí, por carpetas             |
| **Enlaces simbólicos**          | No                | Sí                     | Sí                         |
| **Uso típico**                  | USB, tarjetas SD    | Discos duros (Windows)   | Discos duros (Linux)         |

(*) Límite del sistema de archivos con sectores de 512 bytes. El formateador de Windows solo permite crear volúmenes FAT32 de hasta 32 GB; para volúmenes mayores hay que usar otras herramientas (por ejemplo, `mkfs.vfat` en Linux) o elegir exFAT o NTFS.

## 6. ¿Cuál elegir?

| Elige… | Si… |
| --- | --- |
| **FAT32** | Necesitas que funcione en cualquier aparato (memorias USB, tarjetas SD, equipos antiguos) y no vas a guardar archivos de más de 4 GB. |
| **NTFS** | El disco es de un equipo con Windows, necesitas permisos o cifrado, o vas a guardar archivos muy grandes. |
| **ext4** | El disco es de un equipo con Linux. |
| **exFAT** | Quieres una memoria USB compatible con todos los sistemas y sin el límite de 4 GB (se explica a continuación). |

## 7. Otros sistemas de archivos

### 7.1. exFAT (Extended File Allocation Table)

Es de Microsoft y está pensado para memorias USB y tarjetas SD grandes. Funciona en Windows, macOS y Linux, y no tiene el límite de 4 GB por archivo. Como FAT32, no tiene permisos ni *journaling*.

### 7.2. Btrfs (B-tree File System)

Es un sistema de archivos moderno para Linux. Su función más útil son las **instantáneas** (*snapshots*): guarda el estado del sistema en un momento dado y permite volver a él si algo sale mal, por ejemplo tras una actualización. También puede comprimir los datos y unir varios discos en uno (RAID).

A cambio, es más complejo que ext4 y algunas de sus funciones son menos maduras.

### 7.3. ZFS

Lo creó Sun Microsystems (hoy parte de Oracle) y se usa sobre todo en servidores que guardan muchos datos. Comprueba constantemente que los datos no se han estropeado y, si tiene una copia, los repara. También tiene instantáneas y compresión, y agrupa varios discos en un único espacio (*pool*).

Necesita bastante memoria RAM (se recomiendan 4 GB o más) y no funciona en Windows sin programas adicionales.
