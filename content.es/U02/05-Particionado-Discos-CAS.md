---
title: "5. Particionado de discos"
weight: 5
---

# Particionado de discos

## 1. ¿Qué es particionar un disco?

**Particionar** es dividir un disco en partes independientes, llamadas **particiones**. El sistema operativo trata cada partición como si fuera un disco distinto: en Windows aparecen como `C:`, `D:`… y en Linux se asocian a directorios como `/` o `/home`. Cada una tiene su propio sistema de archivos.

Sirve para:

- instalar varios sistemas operativos en un mismo disco;
- separar el sistema de los datos personales. Así se puede reinstalar el sistema sin perder los documentos;
- hacer copias de seguridad solo de la parte que interesa.

Una partición no protege de una avería: si el disco se rompe, se pierden todas.

## 2. Tipos de particiones

Cuántas particiones se pueden crear, y de qué tipo, depende de cómo esté organizado el disco. Hay dos esquemas, **MBR** (el antiguo) y **GPT** (el actual), que se comparan en el apartado 3.

### 2.1. Particiones primarias

Son las normales: pueden contener un sistema operativo o datos.

- En un disco **MBR** puede haber **4** como máximo.
- En un disco **GPT** puede haber hasta **128**, y todas son de este tipo.

### 2.2. Partición extendida

Solo existe en discos **MBR** y se inventó para superar el límite de 4 particiones. Es una partición especial que no guarda datos: funciona como una caja en la que se crean otras particiones, las lógicas.

Ocupa uno de los 4 puestos disponibles y solo puede haber una por disco.

### 2.3. Particiones lógicas

Son las que se crean **dentro de la partición extendida**. Puede haber muchas más de 4, y se suelen usar para datos: `D:` en Windows, o `/home` y `swap` en Linux.

En Linux se numeran a partir del **5** (`/dev/sda5`, `/dev/sda6`…), porque los números del 1 al 4 están reservados para las primarias y la extendida.

La BIOS no puede arrancar directamente desde una partición lógica. Hace falta un gestor de arranque, como GRUB, que sí sabe leerlas.

## 3. Esquemas de particionado

### 3.1. MBR (Master Boot Record)

- La tabla de particiones está en el primer sector del disco, que ocupa **512 bytes**.
- Admite discos de hasta **2 TB**.
- Permite 4 particiones primarias, o 3 primarias y 1 extendida con varias lógicas dentro.
- Se usa en equipos con **BIOS**, o con UEFI en modo de compatibilidad (**CSM**). Windows solo arranca desde un disco MBR en modo BIOS.
- Hoy se encuentra en equipos antiguos, discos pequeños y memorias USB.

### 3.2. GPT (GUID Partition Table)

- Cada partición tiene un identificador único, llamado **GUID**.
- Admite discos de hasta **8 ZiB**, muchísimo más grandes que los que existen hoy.
- Permite hasta **128** particiones, sin necesidad de extendidas ni lógicas.
- Guarda una **copia de la tabla de particiones** al final del disco, por si se estropea la primera.
- Al principio incluye un **MBR protector**, para que los programas antiguos no crean que el disco está vacío.
- Es el esquema que utiliza la **UEFI**. Windows solo arranca desde un disco GPT en modo UEFI, y Windows 11 lo exige.
- Linux puede arrancar desde GPT tanto con UEFI como con BIOS. En este último caso, GRUB necesita una pequeña partición **BIOS boot** de 1 MB.

## 4. Particionado habitual en Windows

### 4.1. Disco MBR (con BIOS)

 | Partición | Tipo       | Sistema de Archivos | Uso                                   |
 |-----------|------------|---------------------|---------------------------------------|
 | 1         | Primaria   | NTFS                | Reservada para el sistema (activa)    |
 | 2         | Primaria   | NTFS                | Sistema (C:)                          |
 | 3         | Primaria   | NTFS                | Recuperación (oculta)                 |
 | 4         | Extendida  | -                   | Contenedor                            |
 | 5         | Lógica     | NTFS                | Datos (D:)                            |

- **Notas:**
  - El instalador de Windows crea él mismo la partición **Reservada para el sistema** (unos cientos de MB, según la versión), que contiene los archivos de arranque, y una partición **oculta de recuperación**.
  - La partición desde la que arranca el BIOS (la **activa**) **debe ser primaria**.
  - Como ya hay 3 primarias, para añadir más de una partición de datos hay que usar una **extendida** con particiones **lógicas** dentro.

### 4.2. Disco GPT (con UEFI)
 | Partición | Tipo       | Sistema de Archivos | Uso                     |
 |-----------|------------|---------------------|-------------------------|
 | 1         | Primaria   | FAT32               | EFI System Partition (ESP) |
 | 2         | Primaria   | -                   | MSR (Reservada)        |
 | 3         | Primaria   | NTFS                | Sistema (C:)           |
 | 4         | Primaria   | NTFS                | Recuperación (oculta)  |
 | 5         | Primaria   | NTFS                | Datos (D:)             |

- **Notas:**
  - Este es el orden en que el instalador de Windows crea las particiones: **ESP → MSR → Windows → Recuperación**. La partición de datos se añade después.
  - **EFI System Partition (ESP):** contiene los archivos de arranque (obligatoria en UEFI). Suele ocupar entre 100 y 300 MB.
  - **MSR (Microsoft Reserved):** 16 MB reservados para uso interno de Windows. No tiene sistema de archivos y no aparece en el *Administrador de discos*.
  - En GPT no existen extendidas ni lógicas: la palabra «primaria» se usa aquí solo para compararlo con MBR.

## 5. Particionado habitual en Linux

### 5.1. Disco MBR (con BIOS)
 | Partición | Tipo       | Sistema de Archivos | Punto de Montaje | Uso                     |
 |-----------|------------|---------------------|------------------|-------------------------|
 | 1         | Primaria   | ext4                | /boot            | Núcleo y arranque       |
 | 2         | Extendida  | -                   | -                | Contenedor             |
 | 5         | Lógica     | ext4                | /                | Sistema raíz           |
 | 6         | Lógica     | ext4                | /home            | Datos de usuario        |
 | 7         | Lógica     | swap                | -                | Memoria virtual        |

- **Notas:**
  - `/boot` suele ser primaria para evitar problemas con el BIOS.
  - `swap` es opcional. Conviene crearla si el equipo tiene poca RAM.

### 5.2. Disco GPT (con UEFI)
 | Partición | Tipo       | Sistema de Archivos | Punto de Montaje | Uso                     |
 |-----------|------------|---------------------|------------------|-------------------------|
 | 1         | Primaria   | FAT32               | /boot/efi        | EFI System Partition    |
 | 2         | Primaria   | ext4                | /boot            | Núcleo                 |
 | 3         | Primaria   | ext4                | /                | Sistema raíz           |
 | 4         | Primaria   | ext4                | /home            | Datos de usuario        |
 | 5         | Primaria   | swap                | -                | Memoria virtual        |

- **Notas:**
  - **ESP (`/boot/efi`)**: obligatoria en UEFI. Si también está instalado Windows, los dos sistemas comparten la misma.
  - No todas son imprescindibles. Muchas instalaciones de Linux solo tienen la ESP y `/`.

## 6. Herramientas para particionar
 | Sistema   | En la terminal           | Con interfaz gráfica       |
 |-----------|--------------------------|----------------------------|
 | Windows   | `diskpart`               | Administrador de discos    |
 | Linux     | `fdisk`, `gdisk`, `parted` | GParted, KDE Partition Manager |
