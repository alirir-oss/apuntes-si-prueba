---
title: "5. Particionament de discos"
weight: 5
---

# Particionament de discos

## 1. Què és particionar un disc?

**Particionar** és dividir un disc en parts independents, anomenades **particions**. El sistema operatiu tracta cada partició com si fora un disc diferent: en Windows apareixen com `C:`, `D:`… i en Linux s'associen a directoris com `/` o `/home`. Cadascuna té el seu propi sistema de fitxers.

Servix per a:

- instal·lar diversos sistemes operatius en un mateix disc;
- separar el sistema de les dades personals. Així es pot reinstal·lar el sistema sense perdre els documents;
- fer còpies de seguretat només de la part que interessa.

Una partició no protegix d'una avaria: si el disc es trenca, es perden totes.

## 2. Tipus de particions

Quantes particions es poden crear, i de quin tipus, depén de com estiga organitzat el disc. Hi ha dos esquemes, **MBR** (l'antic) i **GPT** (l'actual), que es comparen en l'apartat 3.

### 2.1. Particions primàries

Són les normals: poden contindre un sistema operatiu o dades.

- En un disc **MBR** n'hi pot haver **4** com a màxim.
- En un disc **GPT** n'hi pot haver fins a **128**, i totes són d'aquest tipus.

### 2.2. Partició estesa

Només existix en discos **MBR** i es va inventar per a superar el límit de 4 particions. És una partició especial que no guarda dades: funciona com una caixa en la qual es creen altres particions, les lògiques.

Ocupa un dels 4 llocs disponibles i només n'hi pot haver una per disc.

### 2.3. Particions lògiques

Són les que es creen **dins de la partició estesa**. N'hi pot haver moltes més de 4, i se solen utilitzar per a dades: `D:` en Windows, o `/home` i `swap` en Linux.

En Linux es numeren a partir del **5** (`/dev/sda5`, `/dev/sda6`…), perquè els números de l'1 al 4 estan reservats per a les primàries i l'estesa.

La BIOS no pot arrancar directament des d'una partició lògica. Cal un gestor d'arrancada, com GRUB, que sí que sap llegir-les.

## 3. Esquemes de particionament

### 3.1. MBR (Master Boot Record)

- La taula de particions està en el primer sector del disc, que ocupa **512 bytes**.
- Admet discos de fins a **2 TB**.
- Permet 4 particions primàries, o 3 primàries i 1 estesa amb diverses lògiques dins.
- S'utilitza en equips amb **BIOS**, o amb UEFI en mode de compatibilitat (**CSM**). Windows només arranca des d'un disc MBR en mode BIOS.
- Hui es troba en equips antics, discos xicotets i memòries USB.

### 3.2. GPT (GUID Partition Table)

- Cada partició té un identificador únic, anomenat **GUID**.
- Admet discos de fins a **8 ZiB**, moltíssim més grans que els que hi ha hui.
- Permet fins a **128** particions, sense necessitat d'esteses ni lògiques.
- Guarda una **còpia de la taula de particions** al final del disc, per si s'espatla la primera.
- Al principi inclou un **MBR protector**, perquè els programes antics no creguen que el disc està buit.
- És l'esquema que utilitza la **UEFI**. Windows només arranca des d'un disc GPT en mode UEFI, i Windows 11 ho exigix.
- Linux pot arrancar des de GPT tant amb UEFI com amb BIOS. En aquest últim cas, GRUB necessita una xicoteta partició **BIOS boot** d'1 MB.

## 4. Particionament habitual en Windows

### 4.1. Disc MBR (amb BIOS)

 | Partició | Tipus       | Sistema de Fitxers | Ús                                   |
 |-----------|------------|---------------------|---------------------------------------|
 | 1         | Primària   | NTFS                | Reservada per al sistema (activa)    |
 | 2         | Primària   | NTFS                | Sistema (C:)                          |
 | 3         | Primària   | NTFS                | Recuperació (oculta)                 |
 | 4         | Estesa     | -                   | Contenidor                            |
 | 5         | Lògica     | NTFS                | Dades (D:)                            |

- **Notes:**
  - L'instal·lador de Windows crea ell mateix la partició **Reservada per al sistema** (uns quants centenars de MB, segons la versió), que conté els fitxers d'arrancada, i una partició **oculta de recuperació**.
  - La partició des de la qual arranca la BIOS (l'**activa**) **ha de ser primària**.
  - Com que ja hi ha 3 primàries, per a afegir més d'una partició de dades cal utilitzar una **estesa** amb particions **lògiques** dins.

### 4.2. Disc GPT (amb UEFI)
 | Partició | Tipus       | Sistema de Fitxers | Ús                     |
 |-----------|------------|---------------------|-------------------------|
 | 1         | Primària   | FAT32               | EFI System Partition (ESP) |
 | 2         | Primària   | -                   | MSR (Reservada)        |
 | 3         | Primària   | NTFS                | Sistema (C:)           |
 | 4         | Primària   | NTFS                | Recuperació (oculta)  |
 | 5         | Primària   | NTFS                | Dades (D:)             |

- **Notes:**
  - Aquest és l'ordre en què l'instal·lador de Windows crea les particions: **ESP → MSR → Windows → Recuperació**. La partició de dades s'afig després.
  - **EFI System Partition (ESP):** conté els fitxers d'arrancada (obligatòria en UEFI). Sol ocupar entre 100 i 300 MB.
  - **MSR (Microsoft Reserved):** 16 MB reservats per a ús intern de Windows. No té sistema de fitxers i no apareix en l'*Administrador de discos*.
  - En GPT no existixen esteses ni lògiques: la paraula «primària» s'utilitza ací només per a comparar-ho amb MBR.

## 5. Particionament habitual en Linux

### 5.1. Disc MBR (amb BIOS)
 | Partició | Tipus       | Sistema de Fitxers | Punt de Muntatge | Ús                     |
 |-----------|------------|---------------------|------------------|-------------------------|
 | 1         | Primària   | ext4                | /boot            | Nucli i arrancada       |
 | 2         | Estesa     | -                   | -                | Contenidor             |
 | 5         | Lògica     | ext4                | /                | Sistema arrel           |
 | 6         | Lògica     | ext4                | /home            | Dades d'usuari        |
 | 7         | Lògica     | swap                | -                | Memòria virtual        |

- **Notes:**
  - `/boot` sol ser primària per a evitar problemes amb la BIOS.
  - `swap` és opcional. Convé crear-la si l'equip té poca RAM.

### 5.2. Disc GPT (amb UEFI)
 | Partició | Tipus       | Sistema de Fitxers | Punt de Muntatge | Ús                     |
 |-----------|------------|---------------------|------------------|-------------------------|
 | 1         | Primària   | FAT32               | /boot/efi        | EFI System Partition    |
 | 2         | Primària   | ext4                | /boot            | Nucli                 |
 | 3         | Primària   | ext4                | /                | Sistema arrel           |
 | 4         | Primària   | ext4                | /home            | Dades d'usuari        |
 | 5         | Primària   | swap                | -                | Memòria virtual        |

- **Notes:**
  - **ESP (`/boot/efi`)**: obligatòria en UEFI. Si també està instal·lat Windows, els dos sistemes compartixen la mateixa.
  - No totes són imprescindibles. Moltes instal·lacions de Linux només tenen l'ESP i `/`.

## 6. Eines per a particionar
 | Sistema   | En el terminal           | Amb interfície gràfica     |
 |-----------|--------------------------|----------------------------|
 | Windows   | `diskpart`               | Administrador de discos    |
 | Linux     | `fdisk`, `gdisk`, `parted` | GParted, KDE Partition Manager |
