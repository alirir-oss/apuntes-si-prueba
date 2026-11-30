---
title: "Unidad 5"
weight: 5
translationKey: "u05"
bookCollapseSection: true
---

# Unidad 5. Fundamentos de redes locales

Hoy casi ninguna aplicación funciona aislada: una app móvil consulta una API, una web habla con una base de datos y un programa de escritorio descarga sus actualizaciones. Todas esas comunicaciones viajan por una **red**. En esta unidad aprenderás cómo se organiza esa comunicación, qué dispositivos la hacen posible, cómo se asignan las direcciones IP y cómo configurar y diagnosticar la red de un equipo.

El objetivo no es que os convirtáis en técnicos de redes, sino que, cuando vuestra aplicación "no conecte", sepáis averiguar **dónde está el problema**: ¿el equipo tiene IP?, ¿llega a la puerta de enlace?, ¿se resuelve el nombre del servidor?, ¿está abierto el puerto?

## Resultado de aprendizaje

Esta unidad trabaja el **RA5** del módulo *Sistemas Informáticos* (0483): **interconecta sistemas en red configurando dispositivos y protocolos**.

| Criterio de evaluación | Dónde se trabaja |
| --- | --- |
| a) Se ha configurado el protocolo TCP/IP. | Apartados 4, 5, 6 y 10 |
| b) Se han configurado redes de área local cableadas. | Apartados 3, 5, 6 y 10 |
| c) Se han configurado redes de área local inalámbricas. | Apartados 3 y 5 |
| d) Se han utilizado dispositivos de interconexión de redes. | Apartados 2 y 10 |
| e) Se ha configurado el acceso a redes de área extensa. | Apartados 2, 4 y 10 |
| f) Se han gestionado puertos de comunicaciones. | Apartado 9 |
| g) Se ha verificado el funcionamiento de la red mediante el uso de comandos y herramientas básicas. | Apartados 7, 8 y 10 |
| h) Se han aplicado protocolos seguros de comunicaciones. | Apartado 9 |

## Contenido de la unidad

| Apartado | Qué aprenderás |
| --- | --- |
| [1. Modelos de referencia: OSI y TCP/IP]({{< relref "/U05/U05.01-Modelos-Referencia-CAS.md" >}}) | Qué es un protocolo, las capas de los modelos OSI y TCP/IP y cómo se encapsulan los datos. |
| [2. Dispositivos de interconexión]({{< relref "/U05/U05.02-Dispositivos-Interconexion-CAS.md" >}}) | Tarjeta de red, switch, router y punto de acceso. Cómo sale tu red a Internet. |
| [3. Medios de transmisión]({{< relref "/U05/U05.03-Medios-Transmision-CAS.md" >}}) | El cable de par trenzado, sus categorías y conectores, la fibra óptica y las redes inalámbricas (Wi-Fi). |
| [4. Direccionamiento IPv4]({{< relref "/U05/U05.04-Direccionamiento-IPv4-CAS.md" >}}) | Direcciones IP, máscaras, dirección de red y de difusión, direcciones privadas, puerta de enlace y DNS. |
| [4.1 Ejercicios de direccionamiento y subredes]({{< relref "/U05/U05.05-Ejercicios-Subredes-CAS.md" >}}) | Ejercicios resueltos de cálculo de direcciones y división en subredes. |
| [5. Configuración de la red en Linux]({{< relref "/U05/U05.06-Configuracion-Red-Linux-CAS.md" >}}) | Consultar y configurar la red con `ip`, `nmcli` y Netplan. |
| [6. Configuración de la red en Windows]({{< relref "/U05/U05.07-Configuracion-Red-Windows-CAS.md" >}}) | Configurar la red desde *Configuración*, con `ipconfig` y con PowerShell. |
| [7. Protocolos ARP e ICMP]({{< relref "/U05/U05.08-ARP-ICMP-CAS.md" >}}) | Cómo se averigua la MAC de un equipo y cómo se informa de los errores en la red. Práctica con Wireshark. |
| [8. Herramientas de diagnóstico]({{< relref "/U05/U05.09-Herramientas-Diagnostico-CAS.md" >}}) | `ping`, `traceroute`/`tracert`, `nslookup`/`dig` y un método para localizar averías. |
| [9. Puertos y protocolos seguros]({{< relref "/U05/U05.10-Puertos-Protocolos-Seguros-CAS.md" >}}) | TCP y UDP, puertos, ver qué puertos están abiertos y conectarse de forma segura con SSH y HTTPS. |
| [10. Práctica: red con dos subredes en VirtualBox]({{< relref "/U05/U05.11-Practica-Red-VirtualBox-CAS.md" >}}) | Montar una red con dos subredes unidas por un router Linux y comprobar su funcionamiento. |

## Entorno de prácticas

Todas las prácticas se hacen en **máquinas virtuales** (Unidad 2). Antes de cada práctica, haz una **instantánea** de la máquina: si algo sale mal, podrás volver atrás en segundos.

| Máquina virtual | Apartados |
| --- | --- |
| **Ubuntu 26.04 LTS** (escritorio); **dos máquinas** para la práctica 10 | 5, 7, 8, 9 y 10 |
| **Windows 11 Pro o Education** | 6, 7, 8, 9 y 10 |

> [!IMPORTANT]
> En esta unidad vas a cambiar la configuración de red de tus máquinas. Hazlo **siempre en las máquinas virtuales**, nunca en el ordenador del aula: si te equivocas en el equipo real, puedes dejarlo sin conexión.

### Modos de red de VirtualBox

Cada adaptador de red de una máquina virtual se conecta a una red **virtual**. El modo elegido decide con quién puede comunicarse:

| Modo | La máquina virtual… | Uso en la unidad |
| --- | --- | --- |
| **NAT** | Sale a Internet a través del anfitrión, pero las máquinas virtuales no se ven entre sí. Es el modo por defecto. | Instalar paquetes. |
| **Red NAT** | Sale a Internet y, además, se comunica con las demás máquinas conectadas a la misma Red NAT. | Apartados 5 a 9. |
| **Adaptador puente** | Aparece en la red del aula como un equipo más, con una IP de esa red. | Solo si lo indica el profesorado. |
| **Red interna** | Solo se comunica con las máquinas conectadas a la misma red interna. No tiene Internet. | Práctica 10. |
| **Solo anfitrión** | Solo se comunica con el anfitrión y las máquinas del mismo tipo de red. | No se usa. |

La **Red NAT** se crea en **Archivo > Herramientas > Administrador de red > Redes NAT > Crear**. Después, en la configuración de cada máquina, **Red > Adaptador 1 > Conectado a: Red NAT**.
