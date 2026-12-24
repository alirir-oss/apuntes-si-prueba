---
title: "1. Arquitectura dels sistemes operatius"
weight: 1
---

## 1. Introducció

En la Unitat 1 vas vore el maquinari. En aquest apartat veuràs el programa que el posa a funcionar: el **sistema operatiu** (SO). Està en els ordinadors, però també en els mòbils, els routers, els televisors o els cotxes. Veuràs què fa, com ha evolucionat i de quines maneres es pot construir per dins.

Aquestes paraules apareixen en tota la unitat:

| Terme | Què significa |
| --- | --- |
| **Nucli** (*kernel*) | La part central del sistema operatiu, la que controla el maquinari. |
| **Procés** | Un programa que s'està executant. |
| **Mode nucli** i **mode usuari** | Dues maneres d'executar codi en la CPU. En mode nucli es pot accedir a tot el maquinari; en mode usuari, no. Les aplicacions s'executen en mode usuari perquè una fallada seua no espatle el sistema. |
| **Servei** | Programa que funciona en segon pla i oferix alguna cosa als altres (la xarxa, el so, la impressió…). |
| **Sistema encastat** | Ordinador integrat en un altre aparell, com una llavadora, un router o un cotxe. |

## 2. Definició i evolució dels sistemes operatius

### 2.1. Què és un sistema operatiu?
Un **sistema operatiu** és el conjunt de programes que fa d'intermediari entre el maquinari i les aplicacions. Té tres tasques principals:

- **Amagar els detalls del maquinari.** Quan un programa guarda un fitxer, només demana «guarda aquestes dades». No necessita saber quina marca de disc hi ha ni com funciona per dins.
- **Repartir els recursos.** Decidix quin programa utilitza la CPU en cada moment, quanta memòria té cadascun i qui pot utilitzar la impressora o la xarxa.
- **Oferir un entorn per a treballar.** Permet obrir programes, organitzar fitxers i tindre diversos usuaris sense que es molesten els uns als altres.

### 2.2. Evolució històrica

Els sistemes operatius han canviat alhora que els ordinadors:

| Període | Què va canviar | Exemples |
| --- | --- | --- |
| 1940-1950 | No hi havia sistema operatiu. Els programes s'escrivien en codi màquina i s'introduïen amb cables o targetes perforades. | ENIAC, UNIVAC |
| 1950-1960 | Primers sistemes operatius. Executaven els treballs **per lots** (*batch*): un darrere de l'altre, sense que ningú intervinguera. | GM-NAA I/O |
| 1960-1970 | **Multiprogramació**: diversos programes en memòria alhora. Mentre un espera, un altre aprofita la CPU. | OS/360, Unix (1969) |
| 1970-1980 | **Temps compartit**: molts usuaris utilitzen alhora un mateix ordinador, cadascun des del seu terminal. | Unix, CP/M |
| 1980-1990 | Arriben els ordinadors personals i la **interfície gràfica**. | MS-DOS, Mac OS, AmigaOS |
| 1990-2000 | Connexió a Internet, multimèdia i primers sistemes de 64 bits. | Windows 95 i NT, Linux, Solaris |
| 2000-2010 | Virtualització i telèfons intel·ligents. | Windows XP, Mac OS X, Android, iOS |
| 2010-actualitat | Serveis en el núvol, contenidors i objectes connectats a Internet (IoT). | Windows 10 i 11, ChromeOS |

### 2.3. Classificació dels sistemes operatius
Els sistemes operatius es poden classificar de diverses maneres.

#### Per la seua estructura

Segons com estiga organitzat el nucli, hi ha sistemes **monolítics**, **per capes**, de **micronucli** i **híbrids**. S'expliquen en l'apartat 3.

#### Pel seu ús

| Tipus | Per a què s'utilitza | Exemples |
| --- | --- | --- |
| De propòsit general | Tot tipus de tasques: oficina, programació, oci | Windows, macOS, Linux |
| De temps real (RTOS) | Aparells que han de respondre sempre dins d'un termini fix, com l'*airbag* d'un cotxe | FreeRTOS, VxWorks, QNX |
| Encastats | Aparells amb poca memòria i poca potència, com electrodomèstics o routers | Linux encastat, FreeRTOS |
| Distribuïts | Diversos ordinadors que treballen com si foren un de sol | Plan 9, Amoeba |
| De xarxa | Equips que gestionen una xarxa, com routers i tallafocs | Cisco IOS, Juniper Junos |
| Per a mòbils | Telèfons i tauletes: baix consum i pantalla tàctil | Android, iOS |

#### Per la seua interfície

- **De text** (CLI, *Command Line Interface*): s'escriuen ordres. Exemple: MS-DOS.
- **Gràfica** (GUI, *Graphical User Interface*): s'utilitzen finestres, icones i menús amb el ratolí o amb el dit.

Els sistemes actuals tenen les dues. En Windows, per exemple, pots treballar des de l'escriptori o des de PowerShell.

## 3. Tipus d'arquitectura

### 3.1. Arquitectura monolítica
Tot el sistema operatiu és **un únic programa gran** que s'executa en mode nucli. La gestió de processos, la memòria, els fitxers i els controladors compartixen el mateix espai de memòria, així que poden cridar-se els uns als altres directament. Exemples: MS-DOS, els primers Unix i Linux.

#### Diagrama de l'arquitectura monolítica
```mermaid
graph TD
    A[Maquinari] --> B[Kernel Monolític]
    B --> C[Gestió de Processos]
    B --> D[Gestió de Memòria]
    B --> E[Gestió de Dispositius]
    B --> F[Sistema de Fitxers]
    B --> G[Interfície d'Usuari]
    C --> H[Aplicacions]
    D --> H
    E --> H
    F --> H
    G --> H
```

#### Avantatges i desavantatges

| Avantatges | Desavantatges |
| --- | --- |
| És ràpid: les parts es comuniquen directament. | Un error en una part pot bloquejar tot el sistema. |
| La idea és senzilla. | Amb el temps creix molt i costa mantindre'l. |

### 3.2. Arquitectura per capes
El sistema operatiu es dividix en **capes**, col·locades una damunt de l'altra. Cada capa utilitza els serveis de la que té davall i oferix serveis a la que té damunt. La més baixa parla amb el maquinari i la més alta, amb les aplicacions. Exemples: THE (el primer que va utilitzar aquest disseny) i, en part, Windows NT.

#### Diagrama de l'arquitectura per capes
```mermaid
graph TD
    A[Capa 0: Maquinari] --> B[Capa 1: Kernel]
    B --> C[Capa 2: Gestió de Processos]
    C --> D[Capa 3: Gestió de Memòria]
    D --> E[Capa 4: Sistema de Fitxers]
    E --> F[Capa 5: Interfície d'Usuari]
    F --> G[Aplicacions]
```

#### Avantatges i desavantatges

| Avantatges | Desavantatges |
| --- | --- |
| Es pot canviar una capa sense tocar les altres. | És més lent: cada petició ha de travessar diverses capes. |
| És més fàcil trobar un error, perquè es revisa capa per capa. | No sempre està clar en quina capa ha d'anar cada funció. |

### 3.3. Micronucli (*microkernel*)
En mode nucli només s'executa **l'imprescindible**: la gestió bàsica de processos i memòria i els missatges entre processos. La resta (el sistema de fitxers, els controladors, la xarxa…) són processos normals en mode usuari. Si un falla, es reinicia i el sistema continua funcionant. Exemples: QNX, MINIX 3 i L4.

#### Diagrama de l'arquitectura de micronucli
```mermaid
graph TD
    A[Maquinari] --> B[Microkernel]
    B --> C[Servei de Processos]
    B --> D[Servei de Memòria]
    B --> E[Servei de Dispositius]
    B --> F[Servei de Fitxers]
    C --> G[Aplicació 1]
    D --> G
    E --> G
    F --> G
    C --> H[Aplicació 2]
    D --> H
    E --> H
    F --> H
```

#### Avantatges i desavantatges

| Avantatges | Desavantatges |
| --- | --- |
| És molt estable: la fallada d'un servei no atura el sistema. | És més lent, perquè els serveis es comuniquen amb missatges en lloc de cridar-se directament. |
| És fàcil afegir o llevar serveis. | És més difícil de dissenyar. |

### 3.4. Arquitectura híbrida

Mescla les anteriors: manté en el nucli les parts que han de ser ràpides i en trau d'altres a mode usuari. És la que utilitzen Windows (des de Windows NT) i macOS.

#### Diagrama de l'arquitectura híbrida (Windows NT)
```mermaid
graph TD
    A[Maquinari] --> B[Kernel Híbrid]
    B --> C[Mode Kernel: Executiu]
    C --> D[Gestor de Processos]
    C --> E[Gestor de Memòria]
    C --> F[Gestor de Dispositius]
    B --> G[Mode Usuari: Subsistema]
    G --> H[Win32]
    G --> I[POSIX]
    G --> J[OS/2]
    D --> K[Aplicacions]
    E --> K
    F --> K
    H --> K
    I --> K
    J --> K
```

#### Avantatges i desavantatges

| Avantatges | Desavantatges |
| --- | --- |
| Combina bon rendiment i una certa separació entre les parts. | És complexa de dissenyar. |
| Pot executar programes pensats per a sistemes diferents. | Bona part del codi continua en el nucli, així que un error ahí afecta tot el sistema. |

## 4. Exemples de sistemes operatius

### 4.1. Linux

El nucli de Linux és **monolític**, però admet **mòduls**: trossos del nucli (fitxers `.ko`), com els controladors, que es carreguen i es descarreguen sense reiniciar l'equip.

- **Sistemes de fitxers**: ext4, XFS i Btrfs, entre altres.
- **Interfície**: terminal (Bash) i escriptoris gràfics (GNOME, KDE).

#### Estructura del nucli de Linux
```mermaid
graph TD
    A[Maquinari] --> B[Kernel de Linux]
    B --> C[Gestor de Processos]
    B --> D[Gestor de Memòria]
    B --> E[Sistema de Fitxers Virtual VFS]
    B --> F[Controladors de Dispositius]
    B --> G[Xarxa]
    C --> H[Mòduls Carregables]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I[Aplicacions]
```

#### Per què s'utilitza tant

- El codi és **obert**: qualsevol persona pot veure'l i modificar-lo.
- Funciona en equips molt diferents, des d'un router fins a un supercomputador.
- El mantenen una gran comunitat i empreses com Red Hat o Canonical.

### 4.2. Windows

El seu nucli és **híbrid**. En mode nucli s'executa l'**Executive**, el conjunt de components que gestiona els processos, la memòria i els dispositius. Les aplicacions i molts serveis s'executen en mode usuari.

- **Sistemes de fitxers**: NTFS, ReFS i FAT32.
- **Interfície**: escriptori i, per a escriure ordres, PowerShell i CMD.

#### Estructura de Windows NT
```mermaid
graph TD
    A[Maquinari] --> B[Kernel de Windows]
    B --> C[Mode Kernel: Executive]
    C --> D[Gestor d'Objectes]
    C --> E[Gestor de Processos]
    C --> F[Gestor de Memòria]
    C --> G[Gestor d'E/S]
    B --> H[Mode Usuari: Subsistema]
    H --> I[Win32]
    H --> J[POSIX]
    H --> K[OS/2]
    D --> L[Aplicacions]
    E --> L
    F --> L
    G --> L
    I --> L
    J --> L
    K --> L
```

#### Per què s'utilitza tant

- És compatible amb quasi tot el maquinari i amb moltíssims programes i jocs.
- S'integra bé amb altres productes de Microsoft, com Office, Azure o Active Directory.

### 4.3. macOS

El seu nucli s'anomena **XNU** i és **híbrid**: combina el micronucli **Mach** amb parts de **BSD**, un sistema de la família Unix.

- **Sistema de fitxers**: APFS.
- **Interfície**: escriptori (Aqua) i terminal (Zsh).

#### Estructura de XNU (macOS)
```mermaid
graph TD
    A[Maquinari] --> B[XNU Kernel]
    B --> C[Mach Microkernel]
    C --> D[Gestió de Processos]
    C --> E[Gestió de Memòria]
    C --> F[IPC]
    B --> G[Capa BSD]
    G --> H[Sistema de Fitxers]
    G --> I[Xarxa]
    G --> J[Seguretat]
    B --> K[IOKit]
    K --> L[Controladors de Dispositius]
    D --> M[Aplicacions]
    E --> M
    F --> M
    H --> M
    I --> M
    J --> M
    L --> M
```

#### Característiques

- Apple fabrica el maquinari i el sistema operatiu, així que pot ajustar l'un a l'altre. A canvi, només funciona en ordinadors d'Apple.
- Inclou diverses mesures de seguretat: executa les aplicacions aïllades les unes de les altres (*sandbox*), comprova el seu origen abans d'obrir-les (Gatekeeper) i permet xifrar el disc (FileVault).

### 4.4. QNX

És un sistema operatiu de temps real amb **micronucli**. En mode nucli només està el micronucli; el sistema de fitxers, la xarxa i els controladors són processos en mode usuari.

#### Estructura de QNX
```mermaid
graph TD
    A[Maquinari] --> B[Microkernel Proton]
    B --> C[Servei de Processos]
    B --> D[Servei de Memòria]
    B --> E[Servei d'IPC]
    B --> F[Servei de Dispositius]
    B --> G[Servei de Fitxers]
    C --> H[Aplicació 1]
    D --> H
    E --> H
    F --> H
    G --> H
    C --> I[Aplicació 2]
    D --> I
    E --> I
    F --> I
    G --> I
```

#### On s'utilitza

En aparells en què una fallada pot ser perillosa, com cotxes o equips mèdics.

## 5. Els sistemes operatius hui

### 5.1. Virtualització
La **virtualització** permet executar diversos sistemes operatius alhora en un mateix ordinador. Cadascun funciona dins d'una **màquina virtual**, i un programa anomenat **hipervisor** els repartix la memòria, el processador i el disc.

Així s'aprofita millor el maquinari i es poden provar sistemes sense tocar l'equip real. Ho estudiaràs en l'apartat 7.

Hi ha dos tipus d'hipervisor:

| | Tipus 1 (*bare-metal*) | Tipus 2 (*hosted*) |
| --- | --- | --- |
| On s'instal·la | Directament sobre el maquinari | Com un programa més, dins d'un sistema operatiu |
| Rendiment | Major | Una mica menor |
| On s'utilitza | Servidors i centres de dades | Ordinadors personals, per a aprendre i fer proves |
| Exemples | VMware ESXi, Microsoft Hyper-V, Proxmox VE | VirtualBox, VMware Workstation, Parallels Desktop |

#### Eines de virtualització

| Eina | Què és | Funciona en |
| --- | --- | --- |
| **VirtualBox** | Hipervisor de tipus 2, gratuït. És el que utilitzarem. | Linux, macOS, Windows |
| **VMware** | Família de productes comercials de virtualització. | Linux, macOS, Windows |
| **KVM** | Mòdul que convertix el nucli de Linux en hipervisor. | Linux |
| **QEMU** | Emulador: imita per programari un ordinador complet, fins i tot amb un altre tipus de processador. | Linux, macOS, Windows |

### 5.2. Contenidors

Un **contenidor** és un paquet amb una aplicació i tot el que necessita per a funcionar (biblioteques, configuració…). S'executa aïllat de la resta, però **compartix el nucli** amb el sistema operatiu de l'equip. Per això ocupa menys i arranca abans que una màquina virtual. Els més coneguts són **Docker**, **Podman** i **LXC**. Els estudiaràs en els apartats 8 a 10.

#### Diferències entre contenidors i màquines virtuals
```mermaid
graph TD
    A[Maquinari] --> B[SO amfitrió]
    B --> C[Hipervisor]
    C --> D[VM 1: SO convidat + Aplicacions]
    C --> E[VM 2: SO convidat + Aplicacions]
    B --> F[Motor de containers]
    F --> G[Container 1: Aplicació + Biblioteques]
    F --> H[Container 2: Aplicació + Biblioteques]
```

| | Contenidors | Màquines virtuals |
| --- | --- | --- |
| Sistema operatiu | Compartixen el nucli de l'equip | Cadascuna té el seu complet |
| Rendiment | Quasi igual que sense contenidor | Una mica menor, perquè hi ha un sistema operatiu més |
| Aïllament | Menor: tots depenen del mateix nucli | Major |
| Memòria i disc | Poc | Molt |
| Exemples | Docker, Podman, LXC | VirtualBox, VMware, KVM |

### 5.3. El núvol

El **núvol** (*cloud computing*) consistix a llogar servidors per Internet en lloc de comprar-los. Els proveïdors tenen les seues pròpies versions de Linux, preparades per als seus servidors:

- **Amazon Linux**, en Amazon Web Services (AWS).
- **Container-Optimized OS**, en Google Cloud. Només servix per a executar contenidors.
- **Azure Linux**, en Microsoft Azure.

Solen portar pocs programes instal·lats. Així arranquen abans i hi ha menys coses que actualitzar o que un atacant puga aprofitar.

### 5.4. Internet de les coses (IoT)

S'anomena **Internet de les coses** (*Internet of Things*, IoT) els objectes connectats a la xarxa: sensors, bombetes, rellotges… Molts funcionen amb bateria i tenen molt poca memòria, així que necessiten sistemes operatius xicotets:

- **FreeRTOS**: per a microcontroladors (xips molt senzills amb processador i memòria en una sola peça).
- **Zephyr**: també per a microcontroladors, amb molts protocols de xarxa inclosos.
- **Raspberry Pi OS**: una versió de Linux per a la Raspberry Pi, que és un ordinador complet de mida xicoteta.

### 5.5. *Edge computing*

L'***edge computing*** (computació en la vora) consistix a processar les dades prop d'on es generen en lloc d'enviar-les al núvol. Per exemple, una càmera de trànsit pot comptar els cotxes ella mateixa i enviar només el resultat: la resposta és més ràpida i s'utilitza menys xarxa.

Per a gestionar molts d'aquests equips alhora hi ha plataformes com **KubeEdge** o **Azure IoT Edge**, que s'instal·len sobre un sistema operatiu com Linux.

### 5.6. Sistemes de temps real (RTOS)

Un **sistema operatiu de temps real** (*Real-Time Operating System*, RTOS) garantix que una tasca acaba dins d'un termini conegut. Que siga ràpid no és suficient: ha de complir el termini **sempre**. L'*airbag* d'un cotxe, per exemple, ha d'obrir-se en mil·lisegons en tots els accidents.

Per a aconseguir-ho, cada procés té una **prioritat**, i un d'urgent interromp sempre els menys urgents. Exemples: FreeRTOS, VxWorks (avions, sondes espacials) i QNX (cotxes).
