---
title: "7. Sistemas de virtualización"
weight: 7
---

## 1. ¿Qué es la virtualización?

**Virtualizar** es imitar por software algo que normalmente es físico: un ordenador, un disco o una red. En este apartado se trata la virtualización de **ordenadores completos**, que permite tener varios sistemas operativos funcionando a la vez en un solo equipo.

Una **máquina virtual** (VM, *Virtual Machine*) es un ordenador imitado por un programa. Tiene su CPU, su memoria RAM, su disco y su tarjeta de red, todos virtuales, y el sistema que se instala en ella los usa como si fueran reales. Al ordenador físico se le llama **anfitrión** (*host*) y a la máquina virtual, **invitada** (*guest*). Lo que ocurre dentro de la invitada no afecta al anfitrión, así que puedes hacer pruebas, equivocarte y empezar de nuevo.

## 2. El hipervisor

El programa que crea y ejecuta las máquinas virtuales se llama **hipervisor**. Se encarga de dos cosas:

1.  **Ofrecer hardware virtual**: cada máquina virtual ve siempre los mismos componentes, aunque el ordenador físico tenga otros. Por eso se puede copiar una máquina virtual a otro equipo y sigue funcionando.
2.  **Repartir los recursos**: decide cuánta CPU, memoria, disco y red recibe cada máquina virtual.

Hay dos tipos de hipervisor:

* **Tipo 1** (*bare-metal*, «sobre el metal»): se instala directamente en el ordenador, sin otro sistema operativo debajo. Es el habitual en los servidores. Ejemplos: VMware ESXi, Microsoft Hyper-V y Proxmox VE.
* **Tipo 2** (*hosted*, «alojado»): se instala como un programa más en Windows, macOS o Linux. Es el que se usa para aprender y hacer pruebas. Ejemplo: VirtualBox.

## 3. Oracle VirtualBox

**VirtualBox** es un hipervisor de tipo 2, gratuito y de código abierto. Es el que usaremos en clase. Sirve para:

* probar un sistema operativo sin instalarlo en el equipo real;
* tener un entorno de desarrollo separado para cada proyecto;
* montar una red con varios equipos en un solo ordenador;
* abrir programas sospechosos en un entorno aislado (*sandbox*).

## 4. Modos de red en VirtualBox

Al configurar la red de una máquina virtual hay que decidir con quién podrá comunicarse. VirtualBox ofrece varios modos. Estos son los más usados:

| Modo | ¿Sale a Internet? | ¿Ve a otras VM? | ¿Se puede entrar en ella desde el anfitrión? |
| --- | --- | --- | --- |
| **NAT** | Sí | No | No, salvo que se redirija un puerto |
| **Red NAT** | Sí | Sí, las de la misma red | No, salvo que se redirija un puerto |
| **Adaptador puente** | Sí | Sí | Sí |
| **Red interna** | No | Sí, las de la misma red | No |
| **Solo anfitrión** | No | Sí | Sí |

### NAT (*Network Address Translation*)

Es el modo por defecto. La máquina virtual sale a Internet usando la dirección IP del anfitrión, pero nadie puede conectarse a ella desde fuera.

Se parece a una oficina con un solo número de teléfono: desde dentro se puede llamar a cualquier sitio, pero quien llame desde fuera no puede hablar directamente con una persona concreta. Para permitirlo hay que configurar un **reenvío de puertos**, que hace de centralita.

**Cuándo usarlo**: cuando la máquina virtual solo necesita Internet para navegar o descargar programas.

Existe una variante, la **Red NAT**, en la que varias máquinas virtuales comparten la misma red y se ven entre ellas. Es la que usarás a partir de la Unidad 4.

### Adaptador puente (*bridged adapter*)

La máquina virtual se conecta a la misma red que tu ordenador y recibe su propia dirección IP del router, como si hubieras enchufado un ordenador más. Cualquier equipo de la red puede comunicarse con ella.

**Cuándo usarlo**: cuando la máquina virtual ofrece un servicio a otros equipos. Por ejemplo, si estás desarrollando una web en la máquina virtual y quieres abrirla desde el móvil, conectado a la misma Wi-Fi.

### Red interna (*internal network*)

Las máquinas virtuales de una misma red interna se comunican entre ellas y con nadie más: ni con el anfitrión ni con Internet. Equivale a conectar varios ordenadores a un *switch* que no está unido a nada.

**Cuándo usarlo**: para practicar con una red separada del resto. Por ejemplo, un servidor web y una base de datos que solo deben verse entre ellos, o una máquina virtual con un virus que no debe poder salir.

### Solo anfitrión (*host-only adapter*)

Las máquinas virtuales se comunican entre ellas y con el anfitrión, pero no salen a Internet.

**Cuándo usarlo**: cuando quieres acceder desde tu ordenador a un servicio de la máquina virtual, como una base de datos, sin que esa máquina esté conectada al exterior.

## 5. Otros hipervisores

VirtualBox es cómodo para trabajar en un ordenador personal, pero las empresas usan otros productos para sus servidores. No hace falta memorizar los detalles; sí conviene reconocer los nombres, porque aparecen en las ofertas de empleo y en la documentación técnica.

### Hipervisores más usados en empresas

Todos los siguientes son de **tipo 1**:

#### VMware ESXi y vSphere

**ESXi** es el hipervisor que se instala en cada servidor y **vSphere** es el conjunto de herramientas que permite gestionarlos juntos. Es el producto más extendido en grandes empresas desde hace años.

* **Dónde se usa**: centros de datos y servicios que no pueden parar.
* **Licencia**: de pago. Las funciones avanzadas necesitan una licencia de vSphere.

#### Microsoft Hyper-V

Es el hipervisor de Microsoft. Viene incluido en Windows Server como un *rol* (una función que se activa) y también en Windows 11 Pro. Aunque parece un programa de Windows, al activarlo se coloca **por debajo** del sistema operativo, por eso es de tipo 1.

* **Dónde se usa**: empresas que ya trabajan con Windows Server y Azure.
* **Licencia**: está incluido en la de Windows. Se paga por los sistemas Windows que se instalen en las máquinas virtuales y por las herramientas de gestión.

#### KVM (Kernel-based Virtual Machine)

Es una parte del núcleo de Linux que lo convierte en un hipervisor. Lo usan muchos servicios en la nube, como Google Cloud.

* **Dónde se usa**: servidores con Linux y proveedores de servicios en la nube.
* **Licencia**: gratuito y de código abierto. Algunas empresas, como Red Hat, venden productos basados en KVM con soporte técnico.

#### Xen

Es otro hipervisor de código abierto. Amazon Web Services lo utilizó durante muchos años. La empresa Citrix vende una versión propia, **XenServer** (durante un tiempo se llamó Citrix Hypervisor).

* **Dónde se usa**: servicios en la nube y escritorios virtuales, en los que cada empleado se conecta a un escritorio que está en un servidor.
* **Licencia**: Xen es gratuito. La versión de Citrix tiene ediciones de pago.

#### Proxmox VE

Es una distribución de Linux basada en Debian que reúne **KVM**, para máquinas virtuales, y **LXC**, para contenedores. Se administra desde una página web, lo que la hace muy cómoda para empezar.

* **Dónde se usa**: pequeñas y medianas empresas, centros educativos y laboratorios.
* **Licencia**: gratuito y de código abierto. Se puede pagar una suscripción para tener soporte técnico y actualizaciones más probadas.

### ¿Por qué pagan las empresas por un hipervisor?

Si KVM y Proxmox son gratuitos, ¿por qué muchas empresas pagan? Porque lo que compran son las herramientas para gestionar muchos servidores a la vez y la ayuda técnica:

1.  **Gestión centralizada**: todos los servidores y máquinas virtuales se controlan desde un mismo programa.
2.  **Alta disponibilidad** (*High Availability*, HA): si un servidor se avería, sus máquinas virtuales se inician solas en otro.
3.  **Migración en caliente** (*Live Migration*): una máquina virtual pasa de un servidor a otro sin apagarse. Permite reparar un servidor sin parar los servicios.
4.  **Reparto automático de la carga**: si un servidor está muy ocupado, algunas de sus máquinas virtuales se mueven a otro.
5.  **Soporte técnico**: alguien responde cuando hay un problema grave, a cualquier hora.

Los productos gratuitos ofrecen parte de estas funciones, pero la empresa tiene que saber configurarlas y mantenerlas.