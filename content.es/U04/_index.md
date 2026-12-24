---
title: "Unidad 4"
weight: 4
translationKey: "u04"
bookCollapseSection: true
---

# Unidad 4. Administración de sistemas operativos y usuarios

En esta unidad te pones, por primera vez, en el papel de **administrador del sistema**. Aprenderás a decidir **quién** puede usar un equipo, **qué** puede hacer cada persona con los ficheros y **cómo** comprobar qué se está ejecutando y cuántos recursos consume.

No se trata de que os convirtáis en administradores de sistemas, sino de que conozcáis lo básico que cualquier desarrollador necesita: el servidor donde despleguéis una aplicación tendrá usuarios, permisos y contraseñas, y cuando una aplicación vaya lenta, tendréis que saber mirar qué proceso está consumiendo la CPU o la memoria.

## Resultado de aprendizaje

Esta unidad trabaja el **RA4** del módulo *Sistemas Informáticos* (0483): **gestiona sistemas operativos utilizando comandos y herramientas gráficas y evaluando las necesidades del sistema**.

| Criterio de evaluación | Dónde se trabaja |
| --- | --- |
| a) Se han configurado cuentas de usuario locales y grupos. | Apartados 1 y 2 |
| b) Se ha asegurado el acceso al sistema mediante el uso de directivas de cuenta y directivas de contraseñas. | Apartado 4 |
| c) Se han identificado, arrancado y detenido servicios y procesos. | Apartado 5 |
| d) Se ha protegido el acceso a la información mediante el uso de permisos locales y listas de control de acceso. | Apartados 1, 1.1 y 3 |
| e) Se han utilizado comandos para realizar las tareas básicas de configuración y administración del sistema. | Todos los apartados |
| f) Se ha monitorizado el sistema. | Apartados 5 y 5.1 |
| g) Se han instalado y evaluado utilidades para el mantenimiento y optimización del sistema. | Apartado 5 |
| h) Se han evaluado las necesidades del sistema informático en relación con el desarrollo de aplicaciones. | Apartado 5 (práctica guiada) |

## Contenido de la unidad

| Apartado | Qué aprenderás |
| --- | --- |
| [1. Usuarios y grupos en Linux]({{< relref "/U04/U04.01-Usuarios-Grupos-Linux-CAS.md" >}}) | Crear y gestionar usuarios y grupos, repasar los permisos y compartir ficheros entre usuarios del mismo equipo. |
| [1.1 Práctica: compartir ficheros en red con Samba]({{< relref "/U04/U04.02-Practica-Samba-CAS.md" >}}) | Compartir una carpeta entre dos máquinas Ubuntu con Samba y comprobar las dos capas de permisos. |
| [2. Usuarios y grupos en Windows]({{< relref "/U04/U04.03-Usuarios-Grupos-Windows-CAS.md" >}}) | Tipos de cuentas, gestión de usuarios y grupos locales de forma gráfica y con comandos. |
| [2.1 Práctica: instalar Windows Server]({{< relref "/U04/U04.04-Practica-Windows-Server-CAS.md" >}}) | Instalación guiada de Windows Server 2025 en una máquina virtual de VirtualBox. |
| [2.2 Práctica: Active Directory]({{< relref "/U04/U04.05-Practica-Active-Directory-CAS.md" >}}) | Instalación del rol de Active Directory y gestión de usuarios y grupos del dominio. |
| [3. Permisos básicos con NTFS]({{< relref "/U04/U04.06-Permisos-NTFS-CAS.md" >}}) | Permisos de ficheros y carpetas en Windows, herencia y permisos efectivos. |
| [4. Directivas de contraseñas]({{< relref "/U04/U04.07-Directivas-Contrasenas-CAS.md" >}}) | Longitud, caducidad y bloqueo de cuentas en Linux y en Windows. |
| [5. Gestión de procesos en Linux]({{< relref "/U04/U04.08-Procesos-Linux-CAS.md" >}}) | Identificar y visualizar procesos, monitorizar el sistema, finalizar procesos y gestionar servicios. |
| [5.1 Práctica: visualizar registros]({{< relref "/U04/U04.09-Practica-Registros-CAS.md" >}}) | Consultar los registros del sistema con `journalctl` en Linux y con el Visor de eventos en Windows. |

## Entorno de prácticas

Todas las prácticas se hacen en **máquinas virtuales** (Unidad 2). Antes de empezar cada apartado, haz una **instantánea** de la máquina: si algo sale mal, podrás volver atrás en segundos.

| Máquina virtual | Apartados |
| --- | --- |
| **cliente**: Ubuntu 26.04 LTS (escritorio) | 1, 1.1, 4, 5 y 5.1 |
| **srv**: Ubuntu Server 26.04 LTS (se instala en la práctica 1.1) | 1.1 |
| **Windows 11 Pro o Education** | 2, 3, 4 y 5.1 |
| **Windows Server 2025** (se instala en la práctica 2.1) | 2.1, 2.2 y 4 |

### La red del laboratorio

Todas las máquinas se conectan a la misma **Red NAT** de VirtualBox, `NatNetwork`, con el rango `10.0.2.0/24`. Cada una tendrá **siempre la misma IP** durante el resto del curso, porque las unidades 6 y 7 continúan sobre este mismo laboratorio:

| Equipo | IP | Dónde se configura |
| --- | --- | --- |
| Puerta de enlace (la crea VirtualBox) | `10.0.2.1` | Al crear la Red NAT |
| **DC01**: Windows Server 2025 | `10.0.2.10` | Práctica 2.1 |
| **srv**: Ubuntu Server | `10.0.2.20` | Práctica 1.1. Es la misma máquina que usarás en las unidades 6 y 7 |
| **cliente**: Ubuntu de escritorio | `10.0.2.50` | Práctica 1.1 |
| **Windows 11** | `10.0.2.60` | Práctica 2.2 |

> [!IMPORTANT]
> En VirtualBox, **NAT** y **Red NAT** son opciones distintas. Con **NAT**, cada máquina queda aislada en su propia red (normalmente recibe la IP `10.0.2.15`) y no puede comunicarse con las demás. Elige siempre **Red NAT**.

> [!WARNING]
> La edición **Windows 11 Home** no incluye algunas herramientas que se usan en esta unidad, como *Usuarios y grupos locales* (`lusrmgr.msc`) o la *Directiva de seguridad local* (`secpol.msc`). Usa una máquina virtual con la edición Pro o Education.
