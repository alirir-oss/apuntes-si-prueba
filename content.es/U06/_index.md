---
title: "Unidad 6"
weight: 6
translationKey: "u06"
bookCollapseSection: true
---

# Unidad 6. Instalación de servicios de red básicos

Cuando abres una web desde tu portátil ocurren, sin que lo notes, al menos tres cosas: tu equipo recibe una IP de un **servidor DHCP**, traduce el nombre de la web a una IP con un **servidor DNS** y pide la página a un **servidor web**. Son los servicios de red en los que se apoya cualquier aplicación que desarrolles.

En esta unidad instalarás esos tres servicios en un **Ubuntu Server**, primero de forma clásica (paquetes del sistema) y después con **Docker**, y los harás trabajar juntos: al final, cualquier equipo de tu red podrá escribir `http://web.dam.internal` o `http://nube.dam.internal` en el navegador y llegar a tu servidor.

## Resultado de aprendizaje

Esta unidad trabaja el **RA6** del módulo *Sistemas Informáticos* (0483): **opera sistemas en red gestionando sus recursos e identificando las restricciones de seguridad existentes**.

| Criterio de evaluación | Dónde se trabaja |
| --- | --- |
| a) Se ha configurado el acceso a recursos locales y recursos de red. | Apartados 2.1, 5 y 6 |
| b) Se han identificado y configurado los derechos de usuario y directivas de seguridad. | Apartados 3.1 y 6 |
| c) Se han explotado servidores de ficheros, servidores de impresión y servidores de aplicaciones. | Apartados 4.1 y 6 |
| d) Se ha accedido a los servidores utilizando técnicas de conexión remota. | Apartado 1 y todas las prácticas (SSH) |
| e) Se ha evaluado la necesidad de proteger los recursos y el sistema. | Apartados 1, 2, 3.1 y 6 |
| f) Se han instalado y evaluado utilidades de seguridad básica. | Apartado 3.1 (filtrado DNS) |
| g) Se han configurado y explotado dominios. | Apartados 3, 5 y 6 |

## Contenido de la unidad

| Apartado | Qué aprenderás | Tiempo orientativo |
| --- | --- | --- |
| [1. Servicios de red]({{< relref "/U06/U06.01-Servicios-Red-CAS.md" >}}) | Modelo cliente-servidor, cómo se gestiona un servicio en Linux, servicio nativo frente a contenedor y cómo verificar que un servicio funciona. | 1 h |
| [2. Servicio DHCP]({{< relref "/U06/U06.02-DHCP-CAS.md" >}}) | Para qué sirve, el proceso DORA, concesiones, ámbitos, reservas y opciones. | 1,5 h |
| [2.1 Práctica: servidor DHCP con Kea]({{< relref "/U06/U06.03-Practica-DHCP-Kea-CAS.md" >}}) | Instalar y configurar Kea en Ubuntu Server y repartir IP a un cliente. | 3 h |
| [3. Servicio DNS]({{< relref "/U06/U06.04-DNS-CAS.md" >}}) | Jerarquía de nombres, proceso de resolución, tipos de servidores y registros, resolución en Linux y dominios locales. | 2 h |
| [3.1 Práctica: DNS con AdGuard Home en Docker]({{< relref "/U06/U06.05-Practica-AdGuard-CAS.md" >}}) | Desplegar un servidor DNS con filtrado en un contenedor y hacer que toda la red lo use. | 4 h |
| [4. Servicio web: HTTP y Nginx]({{< relref "/U06/U06.06-Web-HTTP-Nginx-CAS.md" >}}) | Protocolo HTTP/HTTPS, servidores web más usados y estructura de la configuración de Nginx. | 2 h |
| [4.1 Práctica: Nginx en Ubuntu Server y en Docker]({{< relref "/U06/U06.07-Practica-Nginx-CAS.md" >}}) | Publicar una web con Nginx instalado en el sistema y la misma web con Docker, comparando ambos métodos. | 4 h |
| [5. Práctica integrada: un dominio local para tu web]({{< relref "/U06/U06.08-Practica-Dominio-Local-CAS.md" >}}) | Crear `web.dam.internal` en el DNS y servirlo con un *virtual host* de Nginx. | 3 h |
| [6. Práctica integrada: tu propia nube con FileBrowser]({{< relref "/U06/U06.09-Practica-FileBrowser-CAS.md" >}}) | Desplegar un servidor de ficheros web en Docker y publicarlo como `nube.dam.internal` a través de Nginx (proxy inverso). | 3 h |

Las prácticas son **acumulativas**: cada una parte del servidor tal como quedó en la anterior. No borres la máquina virtual entre prácticas y haz una **instantánea** al terminar cada una.

## Entorno de prácticas

Sigues en la [red del laboratorio de la Unidad 4]({{< relref "/U04/_index.md#la-red-del-laboratorio" >}}): la **Red NAT** `NatNetwork` (`10.0.2.0/24`). La novedad es que **desactivarás el DHCP de VirtualBox**, porque el DHCP de la red lo dará tu servidor. Trabajarás con las dos máquinas de la práctica de Samba: **srv** y **cliente**.

```mermaid
graph LR
    INT((Internet)) --- GW["Puerta de enlace de VirtualBox<br/>10.0.2.1"]
    GW --- SW{{"Red NAT «NatNetwork»<br/>10.0.2.0/24<br/>(sin DHCP de VirtualBox)"}}
    SW --- SRV["srv · Ubuntu Server 26.04<br/>10.0.2.20 (estática)<br/>Kea · AdGuard Home · Nginx · FileBrowser"]
    SW --- CLI["cliente · Ubuntu 26.04 escritorio<br/>10.0.2.50 (reserva DHCP)"]
    SW -.- WIN["(opcional) Windows 11<br/>10.0.2.60 (reserva DHCP)"]
    SW -.- DC["(Unidad 4) DC01 · Windows Server 2025<br/>10.0.2.10 (estática)"]
```

| Máquina virtual | Configuración de red | Uso |
| --- | --- | --- |
| **srv**: Ubuntu Server 26.04 LTS (2 GB de RAM, 20 GB de disco) | IP **estática** `10.0.2.20/24`, puerta de enlace `10.0.2.1` | Servidor de todos los servicios. Se administra por **SSH** desde el cliente. |
| **cliente**: Ubuntu 26.04 LTS escritorio | **DHCP**. Primero recibirá una IP del rango `.100`–`.200` y, tras crear una reserva en la práctica 2.1, siempre `10.0.2.50` | Probar los servicios: recibir IP, resolver nombres, abrir las webs en el navegador. |
| *(opcional)* Windows 11 | **DHCP**, con reserva para `10.0.2.60` | Comprobar que los servicios funcionan igual desde otro sistema operativo. |
| **DC01**: Windows Server 2025 (de la Unidad 4) | IP **estática** `10.0.2.10/24` | No se usa en las unidades 6 y 7: déjalo apagado. |

### Desactivar el DHCP de VirtualBox

1. Apaga todas las máquinas virtuales.
2. En VirtualBox: **Archivo > Herramientas > Administrador de red > Redes NAT** y selecciona `NatNetwork`. Si no la tienes, pulsa **Crear** y ponle ese nombre y el prefijo IPv4 `10.0.2.0/24`.
3. **Desmarca «Habilitar DHCP»** y aplica los cambios.
4. En cada máquina, comprueba **Configuración > Red > Adaptador 1 > Conectado a: Red NAT > Nombre: NatNetwork**.

Desde la terminal del anfitrión se consigue lo mismo con:

```bash
# Si la red ya existe
VBoxManage natnetwork modify --netname NatNetwork --dhcp off
# Si no existe
VBoxManage natnetwork add --netname NatNetwork --network "10.0.2.0/24" --enable --dhcp off
```

### Poner el cliente en DHCP

En la Unidad 4 el **cliente** tenía la IP fija `10.0.2.50`. Para que se la pida a tu servidor, devuélvelo a la configuración automática y **apágalo** hasta que la práctica 2.1 te indique que lo arranques:

```bash
CONEXION=$(nmcli -g GENERAL.CONNECTION device show enp0s3)
sudo nmcli connection modify "$CONEXION" ipv4.method auto ipv4.gateway "" ipv4.addresses "" ipv4.dns ""
```

> [!CAUTION]
> **Nunca** pongas tu servidor DHCP en modo **Adaptador puente**. Estaría en la red del aula y empezaría a repartir IP a los ordenadores de tus compañeros, dejándolos sin conexión. Un servidor DHCP que no debería estar ahí se llama ***rogue DHCP*** y es un problema de seguridad real.

### Conectarse al servidor por SSH

Trabajarás en el servidor **desde el cliente**, por SSH (lo viste en la [Unidad 5]({{< relref "/U05/U05.12-Herramientas-Puertos-Protocolos-CAS.md" >}})). Así puedes copiar y pegar órdenes y ficheros de configuración. Si al instalar Ubuntu Server no marcaste *Install OpenSSH server*, instálalo desde la consola del servidor:

```bash
sudo apt update && sudo apt install openssh-server   # Instala el servidor SSH
sudo systemctl enable --now ssh                       # Lo arranca y lo deja activo al iniciar
```

Desde el cliente (cambia `alumno` por tu usuario del servidor):

```bash
ssh alumno@10.0.2.20
```

También puedes conectarte **desde el anfitrión** (tu ordenador) con el reenvío de puertos que configuraste en la [práctica de Samba]({{< relref "/U04/U04.02-Practica-Samba-CAS.md#conectarse-a-srv-por-ssh-desde-el-anfitrión" >}}):

```bash
ssh -p 2222 alumno@127.0.0.1
```

### Puertos que usará el servidor

Al final de la unidad, el servidor tendrá estos servicios escuchando. Tenlo a mano: la mayoría de los errores de esta unidad son **dos servicios intentando usar el mismo puerto**.

| Puerto | Servicio | Instalado como | Práctica |
| --- | --- | --- | --- |
| 22/TCP | SSH | Paquete del sistema | Todas |
| 67/UDP | DHCP (Kea) | Paquete del sistema | 2.1 |
| 53/UDP y 53/TCP | DNS (AdGuard Home) | Contenedor Docker | 3.1 |
| 3000/TCP | Panel web de AdGuard Home | Contenedor Docker | 3.1 |
| 80/TCP | Web (Nginx) | Paquete del sistema | 4.1, 5 y 6 |
| 8080/TCP | Web de prueba (Nginx en Docker) | Contenedor Docker | 4.1 |
| 8081/TCP, solo en `127.0.0.1` | FileBrowser | Contenedor Docker | 6 |
