---
title: "Unidad 5"
weight: 5
translationKey: "u05"
bookCollapseSection: true
---

# Unidad 5. Fundamentos de redes locales

Hoy casi ninguna aplicación funciona aislada: una app móvil consulta una API, una web habla con una base de datos y un programa de escritorio descarga sus actualizaciones. Todas esas comunicaciones viajan por una **red**. En esta unidad aprenderás cómo se organiza esa comunicación, qué dispositivos la hacen posible, cómo se asignan las direcciones IP y cómo comprobar y diagnosticar la red de un equipo.

El objetivo no es que os convirtáis en técnicos de redes, sino que, cuando vuestra aplicación "no conecte", sepáis averiguar **dónde está el problema**: ¿el equipo tiene IP?, ¿llega a la puerta de enlace?, ¿se resuelve el nombre del servidor?, ¿está abierto el puerto?

## Resultado de aprendizaje

Esta unidad trabaja el **RA5** del módulo *Sistemas Informáticos* (0483): **interconecta sistemas en red configurando dispositivos y protocolos**.

| Criterio de evaluación | Dónde se trabaja |
| --- | --- |
| a) Se ha configurado el protocolo TCP/IP. | Apartados 4, 5 y 9 |
| b) Se han configurado redes de área local cableadas. | Apartados 3 y 9 |
| c) Se han configurado redes de área local inalámbricas. | Apartado 3 |
| d) Se han utilizado dispositivos de interconexión de redes. | Apartado 2 |
| e) Se ha configurado el acceso a redes de área extensa. | Apartados 2 y 4 |
| f) Se han gestionado puertos de comunicaciones. | Apartado 8 |
| g) Se ha verificado el funcionamiento de la red mediante el uso de comandos y herramientas básicas. | Apartados 6, 7 y 9 |
| h) Se han aplicado protocolos seguros de comunicaciones. | Apartado 8 |

## Contenido de la unidad

| Apartado | Qué aprenderás |
| --- | --- |
| [1. Modelos de referencia: OSI y TCP/IP]({{< relref "/U05/U05.01-Modelos-Referencia-CAS.md" >}}) | Qué es un protocolo, las capas de los modelos OSI y TCP/IP y cómo se encapsulan los datos. |
| [2. Dispositivos de interconexión]({{< relref "/U05/U05.02-Dispositivos-Interconexion-CAS.md" >}}) | Tarjeta de red, switch, router y punto de acceso. Cómo sale tu red a Internet. |
| [3. Medios de transmisión]({{< relref "/U05/U05.03-Medios-Transmision-CAS.md" >}}) | El cable de par trenzado, sus categorías y conectores, la fibra óptica y las redes inalámbricas (Wi-Fi). |
| [4. Direccionamiento IPv4]({{< relref "/U05/U05.04-Direccionamiento-IPv4-CAS.md" >}}) | Direcciones IP, clases, rangos públicos y privados, máscara, dirección de red y de difusión, NAT y puerta de enlace. |
| [4.1 Subnetting y supernetting]({{< relref "/U05/U05.05-Subnetting-Supernetting-CAS.md" >}}) | Dividir una red en subredes (iguales y VLSM) y agregar varias redes en una superred. |
| [4.2 Ejercicios de direccionamiento IPv4]({{< relref "/U05/U05.06-Ejercicios-IPv4-CAS.md" >}}) | Ejercicios resueltos de clases, cálculo de direcciones, subnetting y supernetting. |
| [5. Direccionamiento IPv6]({{< relref "/U05/U05.07-IPv6-CAS.md" >}}) | Formato, abreviatura, prefijos y tipos de direcciones IPv6, con ejercicios. |
| [6. Protocolos ARP e ICMP]({{< relref "/U05/U05.08-ARP-ICMP-CAS.md" >}}) | Cómo se averigua la MAC de un equipo y cómo se informa de los errores en la red. Práctica con Wireshark. |
| [7. Herramientas de diagnóstico]({{< relref "/U05/U05.09-Herramientas-Diagnostico-CAS.md" >}}) | `ipconfig`/`ip`, `ping`, `traceroute`/`tracert`, `nslookup`/`dig` y un método para localizar averías. |
| [8. Puertos y protocolos]({{< relref "/U05/U05.10-Puertos-Protocolos-CAS.md" >}}) | Puertos, principales protocolos (HTTP, HTTPS, SSH, DNS…) y protocolos seguros. |
| [9. Práctica: red en Ubuntu Server con Netplan]({{< relref "/U05/U05.11-Practica-Netplan-CAS.md" >}}) | Configurar una IP estática en un servidor Linux y comprobar que funciona. |

## Entorno de prácticas

Las prácticas se hacen en **máquinas virtuales** (Unidad 2). Antes de cada práctica, haz una **instantánea** de la máquina: si algo sale mal, podrás volver atrás en segundos.

| Máquina virtual | Apartados |
| --- | --- |
| **Ubuntu 26.04 LTS** (escritorio) | 6, 7 y 8 |
| **Windows 11 Pro o Education** | 6, 7 y 8 |
| **Ubuntu Server 26.04 LTS** | 9 |

> [!IMPORTANT]
> Cambia la configuración de red **siempre en las máquinas virtuales**, nunca en el ordenador del aula: si te equivocas en el equipo real, puedes dejarlo sin conexión.

### Modos de red de VirtualBox

Cada adaptador de red de una máquina virtual se conecta a una red **virtual**. El modo elegido decide con quién puede comunicarse:

| Modo | La máquina virtual… |
| --- | --- |
| **NAT** | Sale a Internet a través del anfitrión, pero las máquinas virtuales no se ven entre sí. Es el modo por defecto. |
| **Red NAT** | Sale a Internet y, además, se comunica con las demás máquinas conectadas a la misma Red NAT. **Es el que usaremos en esta unidad.** |
| **Adaptador puente** | Aparece en la red del aula como un equipo más, con una IP de esa red. |
| **Red interna** | Solo se comunica con las máquinas conectadas a la misma red interna. No tiene Internet. |
| **Solo anfitrión** | Solo se comunica con el anfitrión y las máquinas del mismo tipo de red. |

La **Red NAT** se crea en **Archivo > Herramientas > Administrador de red > Redes NAT > Crear**. Después, en la configuración de cada máquina, **Red > Adaptador 1 > Conectado a: Red NAT**.
