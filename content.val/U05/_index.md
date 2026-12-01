---
title: "Unitat 5"
weight: 5
translationKey: "u05"
bookCollapseSection: true
---

# Unitat 5. Fonaments de xarxes locals

Hui quasi cap aplicació funciona aïllada: una app mòbil consulta una API, una web parla amb una base de dades i un programa d'escriptori descarrega les seues actualitzacions. Totes aquestes comunicacions viatgen per una **xarxa**. En aquesta unitat aprendràs com s'organitza aquesta comunicació, quins dispositius la fan possible, com s'assignen les adreces IP i com comprovar i diagnosticar la xarxa d'un equip.

L'objectiu no és que vos convertiu en tècnics de xarxes, sinó que, quan la vostra aplicació "no connecte", sapigueu esbrinar **on és el problema**: l'equip té IP?, arriba a la porta d'enllaç?, es resol el nom del servidor?, està obert el port?

## Resultat d'aprenentatge

Aquesta unitat treballa el **RA5** del mòdul *Sistemes Informàtics* (0483): **interconnecta sistemes en xarxa configurant dispositius i protocols**.

| Criteri d'avaluació | On es treballa |
| --- | --- |
| a) S'ha configurat el protocol TCP/IP. | Apartats 4, 5 i 9 |
| b) S'han configurat xarxes d'àrea local cablejades. | Apartats 3 i 9 |
| c) S'han configurat xarxes d'àrea local sense fil. | Apartat 3 |
| d) S'han utilitzat dispositius d'interconnexió de xarxes. | Apartat 2 |
| e) S'ha configurat l'accés a xarxes d'àrea extensa. | Apartats 2 i 4 |
| f) S'han gestionat ports de comunicacions. | Apartat 8 |
| g) S'ha verificat el funcionament de la xarxa mitjançant l'ús d'ordres i eines bàsiques. | Apartats 6, 7 i 9 |
| h) S'han aplicat protocols segurs de comunicacions. | Apartat 8 |

## Contingut de la unitat

| Apartat | Què aprendràs |
| --- | --- |
| [1. Models de referència: OSI i TCP/IP]({{< relref "/U05/U05.01-Modelos-Referencia-VAL.md" >}}) | Què és un protocol, les capes dels models OSI i TCP/IP i com s'encapsulen les dades. |
| [2. Dispositius d'interconnexió]({{< relref "/U05/U05.02-Dispositivos-Interconexion-VAL.md" >}}) | Targeta de xarxa, commutador (*switch*), encaminador (*router*) i punt d'accés. Com ix la teua xarxa a Internet. |
| [3. Mitjans de transmissió]({{< relref "/U05/U05.03-Medios-Transmision-VAL.md" >}}) | El cable de parell trenat, les seues categories i connectors, la fibra òptica i les xarxes sense fil (Wi-Fi). |
| [4. Adreçament IPv4]({{< relref "/U05/U05.04-Direccionamiento-IPv4-VAL.md" >}}) | Adreces IP, classes, rangs públics i privats, màscara, adreça de xarxa i de difusió, NAT i porta d'enllaç. |
| [4.1 *Subnetting* i *supernetting*]({{< relref "/U05/U05.05-Subnetting-Supernetting-VAL.md" >}}) | Dividir una xarxa en subxarxes (iguals i VLSM) i agregar diverses xarxes en una superxarxa. |
| [4.2 Exercicis d'adreçament IPv4]({{< relref "/U05/U05.06-Ejercicios-IPv4-VAL.md" >}}) | Exercicis resolts de classes, càlcul d'adreces, *subnetting* i *supernetting*. |
| [5. Adreçament IPv6]({{< relref "/U05/U05.07-IPv6-VAL.md" >}}) | Format, abreviatura, prefixos i tipus d'adreces IPv6, amb exercicis. |
| [6. Protocols ARP i ICMP]({{< relref "/U05/U05.08-ARP-ICMP-VAL.md" >}}) | Com s'esbrina la MAC d'un equip i com s'informa dels errors en la xarxa. Pràctica amb Wireshark. |
| [7. Eines de diagnòstic]({{< relref "/U05/U05.09-Herramientas-Diagnostico-VAL.md" >}}) | `ipconfig`/`ip`, `ping`, `traceroute`/`tracert`, `nslookup`/`dig` i un mètode per a localitzar avaries. |
| [8. Ports i protocols]({{< relref "/U05/U05.10-Puertos-Protocolos-VAL.md" >}}) | Ports, principals protocols (HTTP, HTTPS, SSH, DNS…) i protocols segurs. |
| [9. Pràctica: xarxa en Ubuntu Server amb Netplan]({{< relref "/U05/U05.11-Practica-Netplan-VAL.md" >}}) | Configurar una IP estàtica en un servidor Linux i comprovar que funciona. |

## Entorn de pràctiques

Les pràctiques es fan en **màquines virtuals** (Unitat 2). Abans de cada pràctica, fes una **instantània** de la màquina: si alguna cosa ix malament, podràs tornar arrere en segons.

| Màquina virtual | Apartats |
| --- | --- |
| **Ubuntu 26.04 LTS** (escriptori) | 6, 7 i 8 |
| **Windows 11 Pro o Education** | 6, 7 i 8 |
| **Ubuntu Server 26.04 LTS** | 9 |

> [!IMPORTANT]
> Canvia la configuració de xarxa **sempre en les màquines virtuals**, mai en l'ordinador de l'aula: si t'equivoques en l'equip real, el pots deixar sense connexió.

> [!NOTE]
> En les pràctiques de Windows, els noms dels menús i els missatges de les ordres apareixen en castellà, tal com els veuràs en els equips de l'aula.

### Modes de xarxa de VirtualBox

Cada adaptador de xarxa d'una màquina virtual es connecta a una xarxa **virtual**. El mode triat decidix amb qui es pot comunicar:

| Mode | La màquina virtual… |
| --- | --- |
| **NAT** | Ix a Internet a través de l'amfitrió, però les màquines virtuals no es veuen entre si. És el mode per defecte. |
| **Xarxa NAT** | Ix a Internet i, a més, es comunica amb les altres màquines connectades a la mateixa Xarxa NAT. **És el que utilitzarem en aquesta unitat.** |
| **Adaptador pont** | Apareix en la xarxa de l'aula com un equip més, amb una IP d'aquesta xarxa. |
| **Xarxa interna** | Només es comunica amb les màquines connectades a la mateixa xarxa interna. No té Internet. |
| **Només amfitrió** | Només es comunica amb l'amfitrió i les màquines del mateix tipus de xarxa. |

La **Xarxa NAT** es crea en **Fitxer > Eines > Administrador de xarxa > Xarxes NAT > Crea**. Després, en la configuració de cada màquina, **Xarxa > Adaptador 1 > Connectat a: Xarxa NAT**.
