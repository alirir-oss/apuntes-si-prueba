---
title: "2. Elements d'un sistema operatiu"
weight: 2
---
## 1. Funcions d'un sistema operatiu

Un sistema operatiu s'ocupa dels processos, la memòria, els fitxers, els dispositius, la seguretat i la comunicació amb l'usuari. En aquesta secció veuràs amb detall les dues primeres tasques: la gestió de processos i la de memòria.

### 1.1. Gestió de processos

Un **procés** és un programa que s'està executant. El programa és el fitxer que hi ha en el disc; el procés és el que passa quan l'obris. Si obris dues vegades el mateix editor de text, hi ha un programa i dos processos.

El sistema operatiu:

- crea els processos, els posa en pausa, els reprén i els acaba;
- decidix quin utilitza la CPU en cada moment (**planificació**);
- permet que s'envien dades entre ells (**comunicació entre processos**, IPC).

#### Estats d'un procés

Durant la seua vida, un procés passa per diversos estats:

```mermaid
graph LR
    A[Nou] -->|Admissió| B[Preparat]
    B -->|Planificador| C[En execució]
    C -->|Esdeveniment d'E/S| D[Bloquejat]
    D -->|Finalitza l'E/S| B
    C -->|Acaba| E[Finalitzat]
```

| Estat | Què significa |
| --- | --- |
| Nou | S'acaba de crear i encara no està en memòria. |
| Preparat | Està en memòria i espera el seu torn per a utilitzar la CPU. |
| En execució | Està utilitzant la CPU. |
| Bloquejat | Espera alguna cosa que tarda, com llegir un fitxer del disc o que l'usuari prema una tecla. |
| Acabat | Ha finalitzat. |

#### Planificació: a qui li toca la CPU?

Sol haver-hi molts més processos que nuclis de CPU, així que s'han de tornar. La part del sistema operatiu que repartix els torns s'anomena **planificador**. Els canvis són tan ràpids que pareix que tot funciona alhora. Aquests són els mètodes més coneguts:

| Mètode | Com repartix els torns | A favor | En contra |
| --- | --- | --- | --- |
| **FCFS** (*First-Come, First-Served*) | Per ordre d'arribada, com en la cua d'una botiga. | Molt senzill. | Un procés llarg fa esperar tots els altres. |
| **SJF** (*Shortest Job First*) | Primer, el procés més curt. | L'espera mitjana és la menor. | No se sap per endavant quant durarà cada procés. |
| **Round Robin** | Cada procés utilitza la CPU un temps fix i molt curt. Després passa al final de la cua. | Tots avancen alhora. | Si el torn és massa curt, es perd temps canviant de procés. |
| **Prioritats** | Primer, el procés més important. | El que és urgent s'atén abans. | Els poc importants poden no executar-se mai (*inanició*). |
| **Multinivell** | Diverses cues, cadascuna amb el seu mètode. | S'adapta a processos diferents. | És més complicat de programar. |

#### Comunicació entre processos

Els processos estan separats i cap pot llegir la memòria d'un altre. Quan necessiten intercanviar dades, el sistema operatiu els oferix diversos mecanismes:

1. **Canonades** (*pipes*): l'eixida d'un procés es convertix en l'entrada d'un altre. Per exemple, `ls | grep "txt"` mostra només els noms que contenen «txt». Les utilitzaràs molt en la Unitat 3.
2. **Cues de missatges**: un procés deixa missatges en una cua i un altre els arreplega quan pot.
3. **Memòria compartida**: els dos processos utilitzen una mateixa zona de memòria. És el més ràpid, però cal evitar que escriguen alhora. Per a això s'utilitzen els **semàfors**, que indiquen si la zona està lliure o ocupada.
4. ***Sockets***: comuniquen processos que poden estar en ordinadors diferents, a través de la xarxa. Els estudiaràs en les unitats 5 i 6.

### 1.2. Gestió de memòria

#### Jerarquia de memòria

Un ordinador té diversos tipus de memòria. Les més ràpides són cares i xicotetes; les més lentes són barates i grans. El sistema operatiu i la CPU procuren tindre en les ràpides les dades que s'utilitzen més sovint:

```mermaid
graph TD
    A[Registres CPU] -->|Més ràpid, més car| B[Memòria cau L1/L2/L3]
    B --> C[Memòria RAM]
    C --> D[Emmagatzematge SSD]
    D --> E[Disc Dur HDD]
    E --> F[Emmagatzematge en Cinta]
```

| Nivell | Tecnologia | Temps d'accés | Capacitat | Preu per GB |
| --- | --- | --- | --- | --- |
| Registres de la CPU | Dins de la CPU | Menys d'1 ns | Menys d'1 KB | Molt alt |
| Memòria cau L1 | SRAM | 1 ns | KB | Molt alt |
| Memòria cau L2 i L3 | SRAM | 5-50 ns | MB | Alt |
| RAM | DRAM | 100 ns | GB | Mitjà |
| SSD | Memòria NAND | 10-100 µs | TB | Baix |
| HDD | Discos magnètics | 5-10 ms | TB | Molt baix |
| Cinta magnètica | Cinta | Segons | TB | Molt baix |

Recorda: 1 mil·lisegon (ms) són 1000 microsegons (µs), i 1 microsegon són 1000 nanosegons (ns). Els valors són aproximats.

#### Com es repartix la memòria

El sistema operatiu ha de donar a cada procés un tros de la RAM. En fer-ho pot quedar memòria desaprofitada, cosa que s'anomena **fragmentació**: és *interna* si sobra dins del tros assignat, i *externa* si queden buits solts, massa xicotets per a utilitzar-los.

| Tècnica | Com funciona | Inconvenient |
| --- | --- | --- |
| **Partició fixa** | La memòria es dividix per endavant en trossos i cada procés n'ocupa un. | Fragmentació interna. |
| **Partició dinàmica** | Cada procés rep un tros de la seua mida. | Fragmentació externa. |
| **Segmentació** | Cada procés es dividix en parts amb sentit propi: codi, dades i pila. | Fragmentació externa. |
| **Paginació** | La memòria i els processos es dividixen en trossos iguals i xicotets. | Cal una taula per a saber on està cada tros. |
| **Memòria virtual** | Utilitza part del disc com si fora RAM. | El disc és molt més lent que la RAM. |

Els sistemes actuals utilitzen paginació amb memòria virtual.

#### Paginació i memòria virtual

- La memòria de cada procés es dividix en **pàgines**, normalment de 4 KB.
- La RAM es dividix en **marcs** (*frames*) de la mateixa mida. En cada marc cap una pàgina.
- La **taula de pàgines** indica en quin marc està cada pàgina.
- Quan la RAM s'ompli, el sistema guarda en el disc les pàgines que fa temps que no s'utilitzen. Aquesta zona del disc s'anomena ***swap*** en Linux i **fitxer de paginació** en Windows.
- Si un procés necessita una pàgina que està en el disc, es produïx una **fallada de pàgina**: el procés espera mentre el sistema la torna a copiar en la RAM.

Per això un ordinador amb poca RAM va molt lent quan s'obrin molts programes: passa més temps movent pàgines que treballant.

Exemple de taula de pàgines:

| Pàgina | Marc | Està en la RAM? | S'ha modificat? | S'ha utilitzat fa poc? |
| --- | --- | --- | --- | --- |
| 0 | 5 | Sí | No | Sí |
| 1 | - | No | - | - |
| 2 | 10 | Sí | Sí | Sí |

Si el procés demana la pàgina 1, es produirà una fallada de pàgina.

## 2. Modes d'operació del processador

El processador té dos modes de treball. Així, un programa amb errors (o maliciós) no pot prendre el control de l'equip:

### 2.1. Mode usuari

És el mode en què s'executen les aplicacions: el navegador, un editor o els programes que escrigues tu. Té restriccions: no pot accedir directament al maquinari ni a la memòria d'altres processos. Si ho intenta, el processador l'atura i avisa el sistema operatiu.

### 2.2. Mode nucli (*kernel mode*)

És el mode en què s'executa el nucli del sistema operatiu. Pot fer qualsevol cosa: utilitzar tot el maquinari i tota la memòria. Per això una fallada en aquest mode pot bloquejar l'equip sencer. La pantalla blava de Windows n'és un exemple.

### 2.3. Com es passa d'un mode a l'altre

El processador canvia de mode usuari a mode nucli en tres casos:

1. **Crides al sistema**: el programa demana una cosa que no pot fer sol, com llegir un fitxer.
2. **Interrupcions**: un dispositiu avisa que necessita atenció. Passa, per exemple, cada vegada que prems una tecla.
3. **Excepcions**: el programa fa una cosa que no es pot fer, com dividir entre zero.

#### Exemple: un programa llig un fitxer
```mermaid
sequenceDiagram
    participant Aplicació
    participant SO
    Aplicació->>SO: Crida al sistema (p. ex. read())
    SO->>Aplicació: Canvi a mode kernel
    SO->>SO: Executa l'operació (p. ex. llig del disc)
    SO->>Aplicació: Retorna el resultat
    Aplicació->>Aplicació: Continua en mode usuari
```

## 3. Components d'un sistema operatiu

### 3.1. Nucli (*kernel*)

És la part central i s'executa en mode nucli. Gestiona els processos, la memòria, els dispositius, els fitxers i la comunicació entre processos.

#### Tipus de nucli

| Tipus | Descripció | Exemples |
| --- | --- | --- |
| Monolític | Tot està en el nucli. | Linux, Unix |
| Micronucli | En el nucli només està l'imprescindible. | QNX, MINIX 3, L4 |
| Híbrid | Una mescla dels dos. | Windows, macOS |

Els has vist amb més detall en l'[apartat 1]({{< relref "/U02/01-Arquitectura-SO-VAL.md" >}}).

### 3.2. Shell

La **shell** (intèrpret d'ordres) és el programa que llig el que escrius en el terminal i ho executa. També servix per a escriure ***scripts***: fitxers amb una llista d'ordres que s'executen seguides.

#### Shells més utilitzades

| Shell | Descripció | Sistema |
| --- | --- | --- |
| **Bash** | La més habitual en Linux. | Linux, macOS |
| **Zsh** | Semblant a Bash, amb més ajudes en escriure. És la de macOS per defecte. | Linux, macOS |
| **PowerShell** | La shell moderna de Microsoft. | Windows, Linux, macOS |
| **CMD** | La shell antiga de Windows. | Windows |

#### Exemple d'*script* en Bash
```bash
#!/bin/bash
# Script per a llistar fitxers i mostrar la data
echo "Hui és: $(date)"
echo "Fitxers en el directori actual:"
ls -l
```

### 3.3. Sistema de fitxers

És la manera en què s'organitzen les dades en el disc. En els sistemes de tipus Unix té tres parts:

1. **Superbloc**: dades generals, com la mida total o l'espai lliure.
2. **Taula d'inodes**: un **inode** és la fitxa d'un fitxer. Guarda la seua mida, els seus permisos i en quins blocs del disc està, però no el seu nom.
3. **Blocs de dades**: el contingut dels fitxers.

Els diferents sistemes de fitxers es comparen en l'[apartat 4]({{< relref "/U02/04-Sistemas-Archivos-VAL.md" >}}).

### 3.4. Controladors de dispositius

Un **controlador** (*driver*) és el programa que sap manejar un dispositiu concret. En Linux n'hi ha de tres classes:

- **De bloc**: dispositius que lligen i escriuen per blocs, com els discos (`/dev/sda`).
- **De caràcter**: dispositius que envien les dades una darrere de l'altra, com el teclat o el terminal (`/dev/tty`).
- **De xarxa**: targetes de xarxa (`enp0s3`, `wlan0`).

#### Exemple: carregar un controlador en Linux
```bash
# Carregar un controlador de dispositiu (p. ex. per a una targeta de xarxa)
sudo modprobe e1000

# Veure els controladors carregats
lsmod
```

### 3.5. Biblioteques del sistema

Una **biblioteca** és un conjunt de funcions ja programades que altres programes poden utilitzar. Quan escrius en pantalla des d'un programa en C, utilitzes una funció de la biblioteca, que al seu torn fa la crida al sistema. Les més importants són:

- **glibc**: la biblioteca de C en la majoria de les distribucions de Linux.
- **API de Windows** (Win32): les funcions que oferix Windows als programes.

**POSIX** no és una biblioteca, sinó una **norma** que diu quines funcions ha d'oferir un sistema de tipus Unix. Gràcies a ella, un mateix programa pot compilar-se en diversos sistemes.
