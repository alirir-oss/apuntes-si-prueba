---
title: "Unidad 5"
weight: 5
translationKey: "u05"
bookCollapseSection: true
---

# Unidad 5. Fundamentos de redes locales

Hoy casi ninguna aplicación funciona aislada: una app móvil consulta una API, una web habla con una base de datos y un programa de escritorio descarga sus actualizaciones. Todos esos mensajes viajan por una **red**, es decir, por un conjunto de equipos conectados entre sí para intercambiar información. En esta unidad verás cómo se organiza esa comunicación y qué aparatos y cables la hacen posible. La mayor parte de la unidad se dedica a las **direcciones IP**, el "número de teléfono" de cada equipo en la red: cómo se calculan, cómo se reparte una red en redes más pequeñas (subredes), cómo se agrupan varias redes en una y cómo es la versión nueva, IPv6.

## Resultado de aprendizaje

Esta unidad trabaja el **RA5** del módulo *Sistemas Informáticos* (0483): **interconecta sistemas en red configurando dispositivos y protocolos**.

| Criterio de evaluación | Dónde se trabaja |
| --- | --- |
| a) Se ha configurado el protocolo TCP/IP. | Apartados 4 a 11 |
| b) Se han configurado redes de área local cableadas. | Apartados 2 y 3 |
| c) Se han configurado redes de área local inalámbricas. | Apartado 3 |
| d) Se han utilizado dispositivos de interconexión de redes. | Apartado 2 |
| e) Se ha configurado el acceso a redes de área extensa. | Apartados 2, 4 y 8 |
| f) Se han gestionado puertos de comunicaciones. | Apartado 12 |
| g) Se ha verificado el funcionamiento de la red mediante el uso de comandos y herramientas básicas. | Apartado 12 |
| h) Se han aplicado protocolos seguros de comunicaciones. | Apartado 12 |

## Contenido de la unidad

| Apartado | Qué aprenderás |
| --- | --- |
| [1. Modelos de referencia: OSI y TCP/IP]({{< relref "/U05/U05.01-Modelos-Referencia-CAS.md" >}}) | Qué es un protocolo, las capas de los modelos OSI y TCP/IP y cómo se encapsulan los datos. |
| [2. Dispositivos de interconexión]({{< relref "/U05/U05.02-Dispositivos-Interconexion-CAS.md" >}}) | Tarjeta de red, switch, router y punto de acceso. Cómo sale tu red a Internet. |
| [3. Medios de transmisión]({{< relref "/U05/U05.03-Medios-Transmision-CAS.md" >}}) | El cable de par trenzado, sus categorías y conectores, la fibra óptica y las redes inalámbricas (Wi-Fi). |
| [4. IPv4]({{< relref "/U05/U05.04-Direccionamiento-IPv4-CAS.md" >}}) | Para qué sirve la dirección IP, cómo es un paquete IPv4, clases de direcciones, direcciones públicas, privadas y especiales, máscara, notación CIDR y división en subredes (*subnetting*). |
| [5. Ejercicios de IPv4]({{< relref "/U05/U05.05-Ejercicios-IPv4-CAS.md" >}}) | Clasificación de direcciones, máscaras, subnetting y preguntas tipo test. |
| [6. VLSM]({{< relref "/U05/U05.06-VLSM-CAS.md" >}}) | Dividir una red en subredes de distinto tamaño. |
| [7. Ejercicios de VLSM]({{< relref "/U05/U05.07-Ejercicios-VLSM-CAS.md" >}}) | Repartos VLSM resueltos, incluidas las conexiones entre routers. |
| [8. Supernetting]({{< relref "/U05/U05.08-Supernetting-CAS.md" >}}) | Agrupar varias redes en una sola (superred). |
| [9. Ejercicios de supernetting]({{< relref "/U05/U05.09-Ejercicios-Supernetting-CAS.md" >}}) | Cálculo de superredes y casos prácticos. |
| [10. IPv6]({{< relref "/U05/U05.10-IPv6-CAS.md" >}}) | Representación y abreviatura, prefijos, subredes, tipos de direcciones y EUI-64. |
| [11. Ejercicios de IPv6]({{< relref "/U05/U05.11-Ejercicios-IPv6-CAS.md" >}}) | Abreviar y expandir, prefijos de red, EUI-64 y subnetting en IPv6. |
| [12. Herramientas, puertos y protocolos]({{< relref "/U05/U05.12-Herramientas-Puertos-Protocolos-CAS.md" >}}) | Resumen de las órdenes de diagnóstico básicas, los puertos y los principales protocolos. |
| [13. Calculadora y autoevaluación]({{< relref "/U05/U05.13-Calculadora-CAS.md" >}}) | Calculadora de rangos, subnetting, VLSM, supernetting e IPv6, con ejercicios aleatorios que se corrigen solos. |

> [!TIP]
> Los apartados 4 a 11 son, sobre todo, **cálculo**. Practica con papel y lápiz como en el examen y comprueba tus resultados con `ipcalc` (Linux) o con el módulo `ipaddress` de Python. Para practicar con ejercicios que se corrigen solos, usa la [calculadora y autoevaluación]({{< relref "/U05/U05.13-Calculadora-CAS.md" >}}).

## Entorno de prácticas

Para las actividades de los apartados 10 y 12 basta con una máquina virtual **Ubuntu 26.04 LTS** y una **Windows 11** (Unidad 2), con el *Adaptador 1* conectado a la misma **Red NAT** de VirtualBox (**Archivo > Herramientas > Administrador de red > Redes NAT > Crear**, y después **Red > Adaptador 1 > Conectado a: Red NAT** en cada máquina).
