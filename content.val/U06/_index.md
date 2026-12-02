---
title: "Unitat 6"
weight: 6
translationKey: "u06"
bookCollapseSection: true
---

# Unitat 6. Instal·lació de serveis de xarxa bàsics

Quan obris una web des del teu portàtil passen, sense que te n'adones, almenys tres coses: el teu equip rep una IP d'un **servidor DHCP**, tradueix el nom de la web a una IP amb un **servidor DNS** i demana la pàgina a un **servidor web**. Són els serveis de xarxa en què es recolza qualsevol aplicació que desenvolupes.

En aquesta unitat instal·laràs aquests tres serveis en un **Ubuntu Server**, primer de manera clàssica (paquets del sistema) i després amb **Docker**, i els faràs treballar junts: al final, qualsevol equip de la teua xarxa podrà escriure `http://web.dam.internal` o `http://nube.dam.internal` en el navegador i arribar al teu servidor.

## Resultat d'aprenentatge

Aquesta unitat treballa el **RA6** del mòdul *Sistemes Informàtics* (0483): **opera sistemes en xarxa gestionant-ne els recursos i identificant les restriccions de seguretat existents**.

| Criteri d'avaluació | On es treballa |
| --- | --- |
| a) S'ha configurat l'accés a recursos locals i recursos de xarxa. | Apartats 2.1, 5 i 6 |
| b) S'han identificat i configurat els drets d'usuari i directives de seguretat. | Apartats 3.1 i 6 |
| c) S'han explotat servidors de fitxers, servidors d'impressió i servidors d'aplicacions. | Apartats 4.1 i 6 |
| d) S'ha accedit als servidors utilitzant tècniques de connexió remota. | Apartat 1 i totes les pràctiques (SSH) |
| e) S'ha avaluat la necessitat de protegir els recursos i el sistema. | Apartats 1, 2, 3.1 i 6 |
| f) S'han instal·lat i avaluat utilitats de seguretat bàsica. | Apartat 3.1 (filtratge DNS) |
| g) S'han configurat i explotat dominis. | Apartats 3, 5 i 6 |

## Contingut de la unitat

| Apartat | Què aprendràs | Temps orientatiu |
| --- | --- | --- |
| [1. Serveis de xarxa]({{< relref "/U06/U06.01-Servicios-Red-VAL.md" >}}) | Model client-servidor, com es gestiona un servei en Linux, servei natiu enfront de contenidor i com verificar que un servei funciona. | 1 h |
| [2. Servei DHCP]({{< relref "/U06/U06.02-DHCP-VAL.md" >}}) | Per a què servix, el procés DORA, concessions, àmbits, reserves i opcions. | 1,5 h |
| [2.1 Pràctica: servidor DHCP amb Kea]({{< relref "/U06/U06.03-Practica-DHCP-Kea-VAL.md" >}}) | Instal·lar i configurar Kea en Ubuntu Server i repartir IP a un client. | 3 h |
| [3. Servei DNS]({{< relref "/U06/U06.04-DNS-VAL.md" >}}) | Jerarquia de noms, procés de resolució, tipus de servidors i registres, resolució en Linux i dominis locals. | 2 h |
| [3.1 Pràctica: DNS amb AdGuard Home en Docker]({{< relref "/U06/U06.05-Practica-AdGuard-VAL.md" >}}) | Desplegar un servidor DNS amb filtratge en un contenidor i fer que tota la xarxa l'utilitze. | 4 h |
| [4. Servei web: HTTP i Nginx]({{< relref "/U06/U06.06-Web-HTTP-Nginx-VAL.md" >}}) | Protocol HTTP/HTTPS, servidors web més utilitzats i estructura de la configuració de Nginx. | 2 h |
| [4.1 Pràctica: Nginx en Ubuntu Server i en Docker]({{< relref "/U06/U06.07-Practica-Nginx-VAL.md" >}}) | Publicar una web amb Nginx instal·lat en el sistema i la mateixa web amb Docker, comparant tots dos mètodes. | 4 h |
| [5. Pràctica integrada: un domini local per a la teua web]({{< relref "/U06/U06.08-Practica-Dominio-Local-VAL.md" >}}) | Crear `web.dam.internal` en el DNS i servir-lo amb un *virtual host* de Nginx. | 3 h |
| [6. Pràctica integrada: el teu propi núvol amb FileBrowser]({{< relref "/U06/U06.09-Practica-FileBrowser-VAL.md" >}}) | Desplegar un servidor de fitxers web en Docker i publicar-lo com a `nube.dam.internal` a través de Nginx (servidor intermediari invers). | 3 h |

Les pràctiques són **acumulatives**: cadascuna partix del servidor tal com va quedar en l'anterior. No esborres la màquina virtual entre pràctiques i fes una **instantània** en acabar-ne cadascuna.

## Entorn de pràctiques

Utilitzaràs dues màquines virtuals connectades a una **Xarxa NAT** nova, en què **desactivaràs el DHCP de VirtualBox**: el DHCP de la xarxa el donarà el teu servidor.

```mermaid
graph LR
    INT((Internet)) --- GW["Porta d'enllaç de VirtualBox<br/>192.168.100.1"]
    GW --- SW{{"Xarxa NAT «RedServicios»<br/>192.168.100.0/24<br/>(sense DHCP de VirtualBox)"}}
    SW --- SRV["srv · Ubuntu Server 26.04<br/>192.168.100.10 (estàtica)<br/>Kea · AdGuard Home · Nginx · FileBrowser"]
    SW --- CLI["client · Ubuntu 26.04 escriptori<br/>IP per DHCP (.100 – .200)"]
    SW -.- WIN["(opcional) Windows 11<br/>IP per DHCP"]
```

| Màquina virtual | Configuració de xarxa | Ús |
| --- | --- | --- |
| **srv**: Ubuntu Server 26.04 LTS (2 GB de RAM, 20 GB de disc) | IP **estàtica** `192.168.100.10/24`, porta d'enllaç `192.168.100.1` | Servidor de tots els serveis. S'administra per **SSH** des del client. |
| **client**: Ubuntu 26.04 LTS escriptori | **DHCP** | Provar els serveis: rebre IP, resoldre noms, obrir les webs en el navegador. |
| *(opcional)* Windows 11 | **DHCP** | Comprovar que els serveis funcionen igual des d'un altre sistema operatiu. |

> [!NOTE]
> Per a facilitar que els dos grups treballen amb la mateixa configuració, els noms de la xarxa (`RedServicios`), de les carpetes del servidor i dels dominis (`web.dam.internal`, `nube.dam.internal`) són els mateixos que en la versió en castellà. En els menús de VirtualBox, AdGuard Home i Windows, els noms apareixen en castellà, tal com els veuràs en els equips de l'aula.

### Crear la Xarxa NAT sense DHCP

1. En VirtualBox: **Archivo > Herramientas > Administrador de red > Redes NAT > Crear**.
2. Nom: `RedServicios`. Prefix IPv4: `192.168.100.0/24`.
3. **Desmarca «Habilitar DHCP»** i aplica els canvis.
4. En cada màquina: **Configuración > Red > Adaptador 1 > Conectado a: Red NAT > Nombre: RedServicios**.

Des del terminal de l'amfitrió s'aconseguix el mateix amb:

```bash
VBoxManage natnetwork add --netname RedServicios --network "192.168.100.0/24" --enable --dhcp off
```

> [!CAUTION]
> **Mai** poses el teu servidor DHCP en mode **Adaptador pont**. Estaria en la xarxa de l'aula i començaria a repartir IP als ordinadors dels teus companys, deixant-los sense connexió. Un servidor DHCP que no hauria d'estar allí s'anomena ***rogue DHCP*** i és un problema de seguretat real.

### Connectar-se al servidor per SSH

Treballaràs en el servidor **des del client**, per SSH (ho vas veure en la [Unitat 5]({{< relref "/U05/U05.12-Herramientas-Puertos-Protocolos-VAL.md" >}})). Així pots copiar i apegar ordres i fitxers de configuració. Si en instal·lar Ubuntu Server no vas marcar *Install OpenSSH server*, instal·la'l des de la consola del servidor:

```bash
sudo apt update && sudo apt install openssh-server   # Instal·la el servidor SSH
sudo systemctl enable --now ssh                       # L'arranca i el deixa actiu en iniciar
```

Des del client (canvia `alumne` pel teu usuari del servidor):

```bash
ssh alumne@192.168.100.10
```

### Ports que utilitzarà el servidor

Al final de la unitat, el servidor tindrà aquests serveis escoltant. Tin-ho a mà: la majoria dels errors d'aquesta unitat són **dos serveis intentant utilitzar el mateix port**.

| Port | Servei | Instal·lat com a | Pràctica |
| --- | --- | --- | --- |
| 22/TCP | SSH | Paquet del sistema | Totes |
| 67/UDP | DHCP (Kea) | Paquet del sistema | 2.1 |
| 53/UDP i 53/TCP | DNS (AdGuard Home) | Contenidor Docker | 3.1 |
| 3000/TCP | Tauler web d'AdGuard Home | Contenidor Docker | 3.1 |
| 80/TCP | Web (Nginx) | Paquet del sistema | 4.1, 5 i 6 |
| 8080/TCP | Web de prova (Nginx en Docker) | Contenidor Docker | 4.1 |
| 8081/TCP, només en `127.0.0.1` | FileBrowser | Contenidor Docker | 6 |
