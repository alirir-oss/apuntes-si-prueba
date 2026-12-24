---
title: "1. Arquitectura de los sistemas operativos"
weight: 1
---

## 1. Introducción

En la Unidad 1 viste el hardware. En este apartado verás el programa que lo pone a funcionar: el **sistema operativo** (SO). Está en los ordenadores, pero también en los móviles, los routers, los televisores o los coches. Verás qué hace, cómo ha evolucionado y de qué maneras se puede construir por dentro.

Estas palabras aparecen en toda la unidad:

| Término | Qué significa |
| --- | --- |
| **Núcleo** (*kernel*) | La parte central del sistema operativo, la que controla el hardware. |
| **Proceso** | Un programa que se está ejecutando. |
| **Modo núcleo** y **modo usuario** | Dos formas de ejecutar código en la CPU. En modo núcleo se puede acceder a todo el hardware; en modo usuario, no. Las aplicaciones se ejecutan en modo usuario para que un fallo suyo no estropee el sistema. |
| **Servicio** | Programa que funciona en segundo plano y ofrece algo a los demás (la red, el sonido, la impresión…). |
| **Sistema embebido** | Ordenador integrado en otro aparato, como una lavadora, un router o un coche. |

## 2. Definición y evolución de los sistemas operativos

### 2.1. ¿Qué es un sistema operativo?
Un **sistema operativo** es el conjunto de programas que hace de intermediario entre el hardware y las aplicaciones. Tiene tres tareas principales:

- **Ocultar los detalles del hardware.** Cuando un programa guarda un archivo, solo pide «guarda estos datos». No necesita saber qué marca de disco hay ni cómo funciona por dentro.
- **Repartir los recursos.** Decide qué programa usa la CPU en cada momento, cuánta memoria tiene cada uno y quién puede usar la impresora o la red.
- **Ofrecer un entorno para trabajar.** Permite abrir programas, organizar archivos y tener varios usuarios sin que se molesten unos a otros.

### 2.2. Evolución histórica

Los sistemas operativos han cambiado a la vez que los ordenadores:

| Período | Qué cambió | Ejemplos |
| --- | --- | --- |
| 1940-1950 | No había sistema operativo. Los programas se escribían en código máquina y se introducían con cables o tarjetas perforadas. | ENIAC, UNIVAC |
| 1950-1960 | Primeros sistemas operativos. Ejecutaban los trabajos **por lotes** (*batch*): uno detrás de otro, sin que nadie interviniera. | GM-NAA I/O |
| 1960-1970 | **Multiprogramación**: varios programas en memoria a la vez. Mientras uno espera, otro aprovecha la CPU. | OS/360, Unix (1969) |
| 1970-1980 | **Tiempo compartido**: muchos usuarios usan a la vez un mismo ordenador, cada uno desde su terminal. | Unix, CP/M |
| 1980-1990 | Llegan los ordenadores personales y la **interfaz gráfica**. | MS-DOS, Mac OS, AmigaOS |
| 1990-2000 | Conexión a Internet, multimedia y primeros sistemas de 64 bits. | Windows 95 y NT, Linux, Solaris |
| 2000-2010 | Virtualización y teléfonos inteligentes. | Windows XP, Mac OS X, Android, iOS |
| 2010-actualidad | Servicios en la nube, contenedores y objetos conectados a Internet (IoT). | Windows 10 y 11, ChromeOS |

### 2.3. Clasificación de los sistemas operativos
Los sistemas operativos se pueden clasificar de varias maneras.

#### Por su estructura

Según cómo esté organizado el núcleo, hay sistemas **monolíticos**, **por capas**, de **micronúcleo** e **híbridos**. Se explican en el apartado 3.

#### Por su uso

| Tipo | Para qué se usa | Ejemplos |
| --- | --- | --- |
| De propósito general | Todo tipo de tareas: oficina, programación, ocio | Windows, macOS, Linux |
| De tiempo real (RTOS) | Aparatos que deben responder siempre dentro de un plazo fijo, como el *airbag* de un coche | FreeRTOS, VxWorks, QNX |
| Embebidos | Aparatos con poca memoria y poca potencia, como electrodomésticos o routers | Linux embebido, FreeRTOS |
| Distribuidos | Varios ordenadores que trabajan como si fueran uno solo | Plan 9, Amoeba |
| De red | Equipos que gestionan una red, como routers y cortafuegos | Cisco IOS, Juniper Junos |
| Para móviles | Teléfonos y tabletas: bajo consumo y pantalla táctil | Android, iOS |

#### Por su interfaz

- **De texto** (CLI, *Command Line Interface*): se escriben órdenes. Ejemplo: MS-DOS.
- **Gráfica** (GUI, *Graphical User Interface*): se usan ventanas, iconos y menús con el ratón o con el dedo.

Los sistemas actuales tienen las dos. En Windows, por ejemplo, puedes trabajar desde el escritorio o desde PowerShell.

## 3. Tipos de arquitectura

### 3.1. Arquitectura monolítica
Todo el sistema operativo es **un único programa grande** que se ejecuta en modo núcleo. La gestión de procesos, la memoria, los archivos y los controladores comparten el mismo espacio de memoria, así que pueden llamarse unos a otros directamente. Ejemplos: MS-DOS, los primeros Unix y Linux.

#### Diagrama de la arquitectura monolítica
```mermaid
graph TD
    A[Hardware] --> B[Kernel Monolítico]
    B --> C[Gestión de Procesos]
    B --> D[Gestión de Memoria]
    B --> E[Gestión de Dispositivos]
    B --> F[Sistema de Archivos]
    B --> G[Interfaz de Usuario]
    C --> H[Aplicaciones]
    D --> H
    E --> H
    F --> H
    G --> H
```

#### Ventajas y desventajas

| Ventajas | Desventajas |
| --- | --- |
| Es rápido: las partes se comunican directamente. | Un error en una parte puede bloquear todo el sistema. |
| La idea es sencilla. | Con el tiempo crece mucho y cuesta mantenerlo. |

### 3.2. Arquitectura por capas
El sistema operativo se divide en **capas**, colocadas una encima de otra. Cada capa usa los servicios de la que tiene debajo y ofrece servicios a la que tiene encima. La más baja habla con el hardware y la más alta, con las aplicaciones. Ejemplos: THE (el primero que usó este diseño) y, en parte, Windows NT.

#### Diagrama de la arquitectura por capas
```mermaid
graph TD
    A[Capa 0: Hardware] --> B[Capa 1: Kernel]
    B --> C[Capa 2: Gestión de Procesos]
    C --> D[Capa 3: Gestión de Memoria]
    D --> E[Capa 4: Sistema de Archivos]
    E --> F[Capa 5: Interfaz de Usuario]
    F --> G[Aplicaciones]
```

#### Ventajas y desventajas

| Ventajas | Desventajas |
| --- | --- |
| Se puede cambiar una capa sin tocar las demás. | Es más lento: cada petición tiene que atravesar varias capas. |
| Es más fácil encontrar un error, porque se revisa capa por capa. | No siempre está claro en qué capa debe ir cada función. |

### 3.3. Micronúcleo (*microkernel*)
En modo núcleo solo se ejecuta **lo imprescindible**: la gestión básica de procesos y memoria y los mensajes entre procesos. El resto (el sistema de archivos, los controladores, la red…) son procesos normales en modo usuario. Si uno falla, se reinicia y el sistema sigue funcionando. Ejemplos: QNX, MINIX 3 y L4.

#### Diagrama de la arquitectura de micronúcleo
```mermaid
graph TD
    A[Hardware] --> B[Microkernel]
    B --> C[Servicio de Procesos]
    B --> D[Servicio de Memoria]
    B --> E[Servicio de Dispositivos]
    B --> F[Servicio de Archivos]
    C --> G[Aplicación 1]
    D --> G
    E --> G
    F --> G
    C --> H[Aplicación 2]
    D --> H
    E --> H
    F --> H
```

#### Ventajas y desventajas

| Ventajas | Desventajas |
| --- | --- |
| Es muy estable: el fallo de un servicio no detiene el sistema. | Es más lento, porque los servicios se comunican con mensajes en lugar de llamarse directamente. |
| Es fácil añadir o quitar servicios. | Es más difícil de diseñar. |

### 3.4. Arquitectura híbrida

Mezcla las anteriores: mantiene en el núcleo las partes que tienen que ser rápidas y saca otras a modo usuario. Es la que usan Windows (desde Windows NT) y macOS.

#### Diagrama de la arquitectura híbrida (Windows NT)
```mermaid
graph TD
    A[Hardware] --> B[Kernel Híbrido]
    B --> C[Modo Kernel: Ejecutivo]
    C --> D[Gestor de Procesos]
    C --> E[Gestor de Memoria]
    C --> F[Gestor de Dispositivos]
    B --> G[Modo Usuario: Subsistema]
    G --> H[Win32]
    G --> I[POSIX]
    G --> J[OS/2]
    D --> K[Aplicaciones]
    E --> K
    F --> K
    H --> K
    I --> K
    J --> K
```

#### Ventajas y desventajas

| Ventajas | Desventajas |
| --- | --- |
| Combina buen rendimiento y cierta separación entre las partes. | Es compleja de diseñar. |
| Puede ejecutar programas pensados para sistemas distintos. | Buena parte del código sigue en el núcleo, así que un error ahí afecta a todo. |

## 4. Ejemplos de sistemas operativos

### 4.1. Linux

El núcleo de Linux es **monolítico**, pero admite **módulos**: trozos del núcleo (archivos `.ko`), como los controladores, que se cargan y se descargan sin reiniciar el equipo.

- **Sistemas de archivos**: ext4, XFS y Btrfs, entre otros.
- **Interfaz**: terminal (Bash) y escritorios gráficos (GNOME, KDE).

#### Estructura del núcleo de Linux
```mermaid
graph TD
    A[Hardware] --> B[Kernel de Linux]
    B --> C[Gestor de Procesos]
    B --> D[Gestor de Memoria]
    B --> E[Sistema de Archivos Virtual VFS]
    B --> F[Controladores de Dispositivos]
    B --> G[Red]
    C --> H[Módulos Cargables]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I[Aplicaciones]
```

#### Por qué se usa tanto

- El código es **abierto**: cualquiera puede verlo y modificarlo.
- Funciona en equipos muy distintos, desde un router hasta un supercomputador.
- Lo mantienen una gran comunidad y empresas como Red Hat o Canonical.

### 4.2. Windows

Su núcleo es **híbrido**. En modo núcleo se ejecuta el **Executive**, el conjunto de componentes que gestiona los procesos, la memoria y los dispositivos. Las aplicaciones y muchos servicios se ejecutan en modo usuario.

- **Sistemas de archivos**: NTFS, ReFS y FAT32.
- **Interfaz**: escritorio y, para escribir órdenes, PowerShell y CMD.

#### Estructura de Windows NT
```mermaid
graph TD
    A[Hardware] --> B[Kernel de Windows]
    B --> C[Modo Kernel: Executive]
    C --> D[Gestor de Objetos]
    C --> E[Gestor de Procesos]
    C --> F[Gestor de Memoria]
    C --> G[Gestor de E/S]
    B --> H[Modo Usuario: Subsistema]
    H --> I[Win32]
    H --> J[POSIX]
    H --> K[OS/2]
    D --> L[Aplicaciones]
    E --> L
    F --> L
    G --> L
    I --> L
    J --> L
    K --> L
```

#### Por qué se usa tanto

- Es compatible con casi todo el hardware y con muchísimos programas y juegos.
- Se integra bien con otros productos de Microsoft, como Office, Azure o Active Directory.

### 4.3. macOS

Su núcleo se llama **XNU** y es **híbrido**: combina el micronúcleo **Mach** con partes de **BSD**, un sistema de la familia Unix.

- **Sistema de archivos**: APFS.
- **Interfaz**: escritorio (Aqua) y terminal (Zsh).

#### Estructura de XNU (macOS)
```mermaid
graph TD
    A[Hardware] --> B[XNU Kernel]
    B --> C[Mach Microkernel]
    C --> D[Gestión de Procesos]
    C --> E[Gestión de Memoria]
    C --> F[IPC]
    B --> G[BSD Layer]
    G --> H[Sistema de Archivos]
    G --> I[Red]
    G --> J[Seguridad]
    B --> K[IOKit]
    K --> L[Controladores de Dispositivos]
    D --> M[Aplicaciones]
    E --> M
    F --> M
    H --> M
    I --> M
    J --> M
    L --> M
```

#### Características

- Apple fabrica el hardware y el sistema operativo, así que puede ajustar uno al otro. A cambio, solo funciona en ordenadores de Apple.
- Incluye varias medidas de seguridad: ejecuta las aplicaciones aisladas unas de otras (*sandbox*), comprueba su origen antes de abrirlas (Gatekeeper) y permite cifrar el disco (FileVault).

### 4.4. QNX

Es un sistema operativo de tiempo real con **micronúcleo**. En modo núcleo solo está el micronúcleo; el sistema de archivos, la red y los controladores son procesos en modo usuario.

#### Estructura de QNX
```mermaid
graph TD
    A[Hardware] --> B[Microkernel Proton]
    B --> C[Servicio de Procesos]
    B --> D[Servicio de Memoria]
    B --> E[Servicio de IPC]
    B --> F[Servicio de Dispositivos]
    B --> G[Servicio de Archivos]
    C --> H[Aplicación 1]
    D --> H
    E --> H
    F --> H
    G --> H
    C --> I[Aplicación 2]
    D --> I
    E --> I
    F --> I
    G --> I
```

#### Dónde se usa

En aparatos en los que un fallo puede ser peligroso, como coches o equipos médicos.

## 5. Los sistemas operativos hoy

### 5.1. Virtualización
La **virtualización** permite ejecutar varios sistemas operativos a la vez en un mismo ordenador. Cada uno funciona dentro de una **máquina virtual**, y un programa llamado **hipervisor** les reparte la memoria, el procesador y el disco.

Así se aprovecha mejor el hardware y se pueden probar sistemas sin tocar el equipo real. Lo estudiarás en el apartado 7.

Hay dos tipos de hipervisor:

| | Tipo 1 (*bare-metal*) | Tipo 2 (*hosted*) |
| --- | --- | --- |
| Dónde se instala | Directamente sobre el hardware | Como un programa más, dentro de un sistema operativo |
| Rendimiento | Mayor | Algo menor |
| Dónde se usa | Servidores y centros de datos | Ordenadores personales, para aprender y hacer pruebas |
| Ejemplos | VMware ESXi, Microsoft Hyper-V, Proxmox VE | VirtualBox, VMware Workstation, Parallels Desktop |

#### Herramientas de virtualización

| Herramienta | Qué es | Funciona en |
| --- | --- | --- |
| **VirtualBox** | Hipervisor de tipo 2, gratuito. Es el que usaremos. | Linux, macOS, Windows |
| **VMware** | Familia de productos comerciales de virtualización. | Linux, macOS, Windows |
| **KVM** | Módulo que convierte el núcleo de Linux en hipervisor. | Linux |
| **QEMU** | Emulador: imita por software un ordenador completo, incluso con otro tipo de procesador. | Linux, macOS, Windows |

### 5.2. Contenedores

Un **contenedor** es un paquete con una aplicación y todo lo que necesita para funcionar (bibliotecas, configuración…). Se ejecuta aislado del resto, pero **comparte el núcleo** con el sistema operativo del equipo. Por eso ocupa menos y arranca antes que una máquina virtual. Los más conocidos son **Docker**, **Podman** y **LXC**. Los estudiarás en los apartados 8 a 10.

#### Diferencias entre contenedores y máquinas virtuales
```mermaid
graph TD
    A[Hardware] --> B[Host OS]
    B --> C[Hypervisor]
    C --> D[VM 1: Guest OS + Aplicaciones]
    C --> E[VM 2: Guest OS + Aplicaciones]
    B --> F[Container Engine]
    F --> G[Container 1: Aplicación + Librerías]
    F --> H[Container 2: Aplicación + Librerías]
```

| | Contenedores | Máquinas virtuales |
| --- | --- | --- |
| Sistema operativo | Comparten el núcleo del equipo | Cada una tiene el suyo completo |
| Rendimiento | Casi igual que sin contenedor | Algo menor, porque hay un sistema operativo más |
| Aislamiento | Menor: todos dependen del mismo núcleo | Mayor |
| Memoria y disco | Poco | Mucho |
| Ejemplos | Docker, Podman, LXC | VirtualBox, VMware, KVM |

### 5.3. La nube

La **nube** (*cloud computing*) consiste en alquilar servidores por Internet en lugar de comprarlos. Los proveedores tienen sus propias versiones de Linux, preparadas para sus servidores:

- **Amazon Linux**, en Amazon Web Services (AWS).
- **Container-Optimized OS**, en Google Cloud. Solo sirve para ejecutar contenedores.
- **Azure Linux**, en Microsoft Azure.

Suelen llevar pocos programas instalados. Así arrancan antes y hay menos cosas que actualizar o que un atacante pueda aprovechar.

### 5.4. Internet de las cosas (IoT)

Se llama **Internet de las cosas** (*Internet of Things*, IoT) a los objetos conectados a la red: sensores, bombillas, relojes… Muchos funcionan con batería y tienen muy poca memoria, así que necesitan sistemas operativos pequeños:

- **FreeRTOS**: para microcontroladores (chips muy sencillos con procesador y memoria en una sola pieza).
- **Zephyr**: también para microcontroladores, con muchos protocolos de red incluidos.
- **Raspberry Pi OS**: una versión de Linux para la Raspberry Pi, que es un ordenador completo de pequeño tamaño.

### 5.5. *Edge computing*

El ***edge computing*** (computación en el borde) consiste en procesar los datos cerca de donde se generan en lugar de enviarlos a la nube. Por ejemplo, una cámara de tráfico puede contar los coches ella misma y mandar solo el resultado: la respuesta es más rápida y se usa menos red.

Para gestionar muchos de estos equipos a la vez hay plataformas como **KubeEdge** o **Azure IoT Edge**, que se instalan sobre un sistema operativo como Linux.

### 5.6. Sistemas de tiempo real (RTOS)

Un **sistema operativo de tiempo real** (*Real-Time Operating System*, RTOS) garantiza que una tarea termina dentro de un plazo conocido. Que sea rápido no basta: tiene que cumplir el plazo **siempre**. El *airbag* de un coche, por ejemplo, debe abrirse en milisegundos en todos los accidentes.

Para conseguirlo, cada proceso tiene una **prioridad**, y uno urgente interrumpe siempre a los menos urgentes. Ejemplos: FreeRTOS, VxWorks (aviones, sondas espaciales) y QNX (coches).
