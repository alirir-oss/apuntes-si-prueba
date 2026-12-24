---
title: "2. Elementos de un sistema operativo"
weight: 2
---
## 1. Funciones de un sistema operativo

Un sistema operativo se ocupa de los procesos, la memoria, los archivos, los dispositivos, la seguridad y la comunicación con el usuario. En esta sección verás con detalle las dos primeras tareas: la gestión de procesos y la de memoria.

### 1.1. Gestión de procesos

Un **proceso** es un programa que se está ejecutando. El programa es el archivo que hay en el disco; el proceso es lo que ocurre cuando lo abres. Si abres dos veces el mismo editor de texto, hay un programa y dos procesos.

El sistema operativo:

- crea los procesos, los pone en pausa, los reanuda y los termina;
- decide cuál usa la CPU en cada momento (**planificación**);
- permite que se envíen datos entre ellos (**comunicación entre procesos**, IPC).

#### Estados de un proceso

Durante su vida, un proceso pasa por varios estados:

```mermaid
graph LR
    A[Nuevo] -->|Admisión| B[Listo]
    B -->|Planificador| C[Ejecutando]
    C -->|Evento de E/S| D[Bloqueado]
    D -->|Finaliza E/S| B
    C -->|Termina| E[Terminado]
```

| Estado | Qué significa |
| --- | --- |
| Nuevo | Se acaba de crear y todavía no está en memoria. |
| Listo | Está en memoria y espera su turno para usar la CPU. |
| En ejecución | Está usando la CPU. |
| Bloqueado | Espera algo que tarda, como leer un archivo del disco o que el usuario pulse una tecla. |
| Terminado | Ha acabado. |

#### Planificación: ¿a quién le toca la CPU?

Suele haber muchos más procesos que núcleos de CPU, así que tienen que turnarse. La parte del sistema operativo que reparte los turnos se llama **planificador**. Los cambios son tan rápidos que parece que todo funciona a la vez. Estos son los métodos más conocidos:

| Método | Cómo reparte los turnos | A favor | En contra |
| --- | --- | --- | --- |
| **FCFS** (*First-Come, First-Served*) | Por orden de llegada, como en la cola de una tienda. | Muy sencillo. | Un proceso largo hace esperar a todos los demás. |
| **SJF** (*Shortest Job First*) | Primero, el proceso más corto. | La espera media es la menor. | No se sabe de antemano cuánto va a durar cada proceso. |
| **Round Robin** | Cada proceso usa la CPU un tiempo fijo y muy corto. Después pasa al final de la cola. | Todos avanzan a la vez. | Si el turno es demasiado corto, se pierde tiempo cambiando de proceso. |
| **Prioridades** | Primero, el proceso más importante. | Lo urgente se atiende antes. | Los poco importantes pueden no ejecutarse nunca (*inanición*). |
| **Multinivel** | Varias colas, cada una con su método. | Se adapta a procesos distintos. | Es más complicado de programar. |

#### Comunicación entre procesos

Los procesos están separados y ninguno puede leer la memoria de otro. Cuando necesitan intercambiar datos, el sistema operativo les ofrece varios mecanismos:

1. **Tuberías** (*pipes*): la salida de un proceso se convierte en la entrada de otro. Por ejemplo, `ls | grep "txt"` muestra solo los nombres que contienen «txt». Las usarás mucho en la Unidad 3.
2. **Colas de mensajes**: un proceso deja mensajes en una cola y otro los recoge cuando puede.
3. **Memoria compartida**: los dos procesos usan una misma zona de memoria. Es lo más rápido, pero hay que evitar que escriban a la vez. Para eso se usan los **semáforos**, que indican si la zona está libre u ocupada.
4. ***Sockets***: comunican procesos que pueden estar en ordenadores distintos, a través de la red. Los estudiarás en las unidades 5 y 6.

### 1.2. Gestión de memoria

#### Jerarquía de memoria

Un ordenador tiene varios tipos de memoria. Las más rápidas son caras y pequeñas; las más lentas son baratas y grandes. El sistema operativo y la CPU procuran tener en las rápidas los datos que se usan más a menudo:

```mermaid
graph TD
    A[Registros CPU] -->|Más rápido, más caro| B[Caché L1/L2/L3]
    B --> C[Memoria RAM]
    C --> D[Almacenamiento SSD]
    D --> E[Disco Duro HDD]
    E --> F[Almacenamiento en Cinta]
```

| Nivel | Tecnología | Tiempo de acceso | Capacidad | Precio por GB |
| --- | --- | --- | --- | --- |
| Registros de la CPU | Dentro de la CPU | Menos de 1 ns | Menos de 1 KB | Muy alto |
| Caché L1 | SRAM | 1 ns | KB | Muy alto |
| Caché L2 y L3 | SRAM | 5-50 ns | MB | Alto |
| RAM | DRAM | 100 ns | GB | Medio |
| SSD | Memoria NAND | 10-100 µs | TB | Bajo |
| HDD | Discos magnéticos | 5-10 ms | TB | Muy bajo |
| Cinta magnética | Cinta | Segundos | TB | Muy bajo |

Recuerda: 1 milisegundo (ms) son 1000 microsegundos (µs), y 1 microsegundo son 1000 nanosegundos (ns). Los valores son aproximados.

#### Cómo se reparte la memoria

El sistema operativo tiene que dar a cada proceso un trozo de la RAM. Al hacerlo puede quedar memoria desperdiciada, lo que se llama **fragmentación**: es *interna* si sobra dentro del trozo asignado, y *externa* si quedan huecos sueltos, demasiado pequeños para usarlos.

| Técnica | Cómo funciona | Inconveniente |
| --- | --- | --- |
| **Partición fija** | La memoria se divide de antemano en trozos y cada proceso ocupa uno. | Fragmentación interna. |
| **Partición dinámica** | Cada proceso recibe un trozo de su tamaño. | Fragmentación externa. |
| **Segmentación** | Cada proceso se divide en partes con sentido propio: código, datos y pila. | Fragmentación externa. |
| **Paginación** | La memoria y los procesos se dividen en trozos iguales y pequeños. | Hace falta una tabla para saber dónde está cada trozo. |
| **Memoria virtual** | Usa parte del disco como si fuera RAM. | El disco es mucho más lento que la RAM. |

Los sistemas actuales usan paginación con memoria virtual.

#### Paginación y memoria virtual

- La memoria de cada proceso se divide en **páginas**, normalmente de 4 KB.
- La RAM se divide en **marcos** (*frames*) del mismo tamaño. En cada marco cabe una página.
- La **tabla de páginas** indica en qué marco está cada página.
- Cuando la RAM se llena, el sistema guarda en el disco las páginas que hace tiempo que no se usan. Esa zona del disco se llama ***swap*** en Linux y **archivo de paginación** en Windows.
- Si un proceso necesita una página que está en el disco, se produce un **fallo de página**: el proceso espera mientras el sistema la vuelve a copiar en la RAM.

Por eso un ordenador con poca RAM va muy lento cuando se abren muchos programas: pasa más tiempo moviendo páginas que trabajando.

Ejemplo de tabla de páginas:

| Página | Marco | ¿Está en la RAM? | ¿Se ha modificado? | ¿Se ha usado hace poco? |
| --- | --- | --- | --- | --- |
| 0 | 5 | Sí | No | Sí |
| 1 | - | No | - | - |
| 2 | 10 | Sí | Sí | Sí |

Si el proceso pide la página 1, se producirá un fallo de página.

## 2. Modos de operación del procesador

El procesador tiene dos modos de trabajo. Así, un programa con errores (o malicioso) no puede tomar el control del equipo:

### 2.1. Modo usuario

Es el modo en el que se ejecutan las aplicaciones: el navegador, un editor o los programas que escribas tú. Tiene restricciones: no puede acceder directamente al hardware ni a la memoria de otros procesos. Si lo intenta, el procesador lo detiene y avisa al sistema operativo.

### 2.2. Modo núcleo (*kernel mode*)

Es el modo en el que se ejecuta el núcleo del sistema operativo. Puede hacer cualquier cosa: usar todo el hardware y toda la memoria. Por eso un fallo en este modo puede bloquear el equipo entero. El pantallazo azul de Windows es un ejemplo.

### 2.3. Cómo se pasa de un modo a otro

El procesador cambia de modo usuario a modo núcleo en tres casos:

1. **Llamadas al sistema**: el programa pide algo que no puede hacer solo, como leer un archivo.
2. **Interrupciones**: un dispositivo avisa de que necesita atención. Ocurre, por ejemplo, cada vez que pulsas una tecla.
3. **Excepciones**: el programa hace algo que no se puede hacer, como dividir entre cero.

#### Ejemplo: un programa lee un archivo
```mermaid
sequenceDiagram
    participant Aplicación
    participant SO
    Aplicación->>SO: Llamada al sistema (ej. read())
    SO->>Aplicación: Cambio a modo kernel
    SO->>SO: Ejecuta la operación (ej. lee del disco)
    SO->>Aplicación: Retorna el resultado
    Aplicación->>Aplicación: Continúa en modo usuario
```

## 3. Componentes de un sistema operativo

### 3.1. Núcleo (*kernel*)

Es la parte central y se ejecuta en modo núcleo. Gestiona los procesos, la memoria, los dispositivos, los archivos y la comunicación entre procesos.

#### Tipos de núcleo

| Tipo | Descripción | Ejemplos |
| --- | --- | --- |
| Monolítico | Todo está en el núcleo. | Linux, Unix |
| Micronúcleo | En el núcleo solo está lo imprescindible. | QNX, MINIX 3, L4 |
| Híbrido | Una mezcla de los dos. | Windows, macOS |

Los has visto con más detalle en el [apartado 1]({{< relref "/U02/01-Arquitectura-SO-CAS.md" >}}).

### 3.2. Shell

La **shell** (intérprete de órdenes) es el programa que lee lo que escribes en la terminal y lo ejecuta. También sirve para escribir ***scripts***: archivos con una lista de órdenes que se ejecutan seguidas.

#### Shells más usadas

| Shell | Descripción | Sistema |
| --- | --- | --- |
| **Bash** | La más habitual en Linux. | Linux, macOS |
| **Zsh** | Parecida a Bash, con más ayudas al escribir. Es la de macOS por defecto. | Linux, macOS |
| **PowerShell** | La shell moderna de Microsoft. | Windows, Linux, macOS |
| **CMD** | La shell antigua de Windows. | Windows |

#### Ejemplo de *script* en Bash
```bash
#!/bin/bash
# Script para listar archivos y mostrar la fecha
echo "Hoy es: $(date)"
echo "Archivos en el directorio actual:"
ls -l
```

### 3.3. Sistema de archivos

Es la forma en que se organizan los datos en el disco. En los sistemas de tipo Unix tiene tres partes:

1. **Superbloque**: datos generales, como el tamaño total o el espacio libre.
2. **Tabla de inodos**: un **inodo** es la ficha de un archivo. Guarda su tamaño, sus permisos y en qué bloques del disco está, pero no su nombre.
3. **Bloques de datos**: el contenido de los archivos.

Los distintos sistemas de archivos se comparan en el [apartado 4]({{< relref "/U02/04-Sistemas-Archivos-CAS.md" >}}).

### 3.4. Controladores de dispositivos

Un **controlador** (*driver*) es el programa que sabe manejar un dispositivo concreto. En Linux hay tres clases:

- **De bloque**: dispositivos que leen y escriben por bloques, como los discos (`/dev/sda`).
- **De carácter**: dispositivos que envían los datos uno detrás de otro, como el teclado o la terminal (`/dev/tty`).
- **De red**: tarjetas de red (`enp0s3`, `wlan0`).

#### Ejemplo: cargar un controlador en Linux
```bash
# Cargar un controlador de dispositivo (ej. para una tarjeta de red)
sudo modprobe e1000

# Ver controladores cargados
lsmod
```

### 3.5. Bibliotecas del sistema

Una **biblioteca** es un conjunto de funciones ya programadas que otros programas pueden usar. Cuando escribes en pantalla desde un programa en C, usas una función de la biblioteca, que a su vez hace la llamada al sistema. Las más importantes son:

- **glibc**: la biblioteca de C en la mayoría de las distribuciones de Linux.
- **API de Windows** (Win32): las funciones que ofrece Windows a los programas.

**POSIX** no es una biblioteca, sino una **norma** que dice qué funciones debe ofrecer un sistema de tipo Unix. Gracias a ella, un mismo programa puede compilarse en varios sistemas.