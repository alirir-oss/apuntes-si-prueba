---
title: "Unitat 5"
weight: 5
translationKey: "u05"
bookCollapseSection: true
---

# Unitat 5. Fonaments de xarxes locals

Hui quasi cap aplicació funciona aïllada: una app mòbil consulta una API, una web parla amb una base de dades i un programa d'escriptori descarrega les seues actualitzacions. Totes aquestes comunicacions viatgen per una **xarxa**. En aquesta unitat aprendràs com s'organitza aquesta comunicació, quins dispositius la fan possible, com s'assignen les adreces IP i com configurar i diagnosticar la xarxa d'un equip.

L'objectiu no és que vos convertiu en tècnics de xarxes, sinó que, quan la vostra aplicació "no connecte", sapigueu esbrinar **on és el problema**: l'equip té IP?, arriba a la porta d'enllaç?, es resol el nom del servidor?, està obert el port?

## Resultat d'aprenentatge

Aquesta unitat treballa el **RA5** del mòdul *Sistemes Informàtics* (0483): **interconnecta sistemes en xarxa configurant dispositius i protocols**.

| Criteri d'avaluació | On es treballa |
| --- | --- |
| a) S'ha configurat el protocol TCP/IP. | Apartats 4, 5, 6 i 10 |
| b) S'han configurat xarxes d'àrea local cablejades. | Apartats 3, 5, 6 i 10 |
| c) S'han configurat xarxes d'àrea local sense fil. | Apartats 3 i 5 |
| d) S'han utilitzat dispositius d'interconnexió de xarxes. | Apartats 2 i 10 |
| e) S'ha configurat l'accés a xarxes d'àrea extensa. | Apartats 2, 4 i 10 |
| f) S'han gestionat ports de comunicacions. | Apartat 9 |
| g) S'ha verificat el funcionament de la xarxa mitjançant l'ús d'ordres i eines bàsiques. | Apartats 7, 8 i 10 |
| h) S'han aplicat protocols segurs de comunicacions. | Apartat 9 |

## Contingut de la unitat

| Apartat | Què aprendràs |
| --- | --- |
| [1. Models de referència: OSI i TCP/IP]({{< relref "/U05/U05.01-Modelos-Referencia-VAL.md" >}}) | Què és un protocol, les capes dels models OSI i TCP/IP i com s'encapsulen les dades. |
| [2. Dispositius d'interconnexió]({{< relref "/U05/U05.02-Dispositivos-Interconexion-VAL.md" >}}) | Targeta de xarxa, commutador (*switch*), encaminador (*router*) i punt d'accés. Com ix la teua xarxa a Internet. |
| [3. Mitjans de transmissió]({{< relref "/U05/U05.03-Medios-Transmision-VAL.md" >}}) | El cable de parell trenat, les seues categories i connectors, la fibra òptica i les xarxes sense fil (Wi-Fi). |
| [4. Adreçament IPv4]({{< relref "/U05/U05.04-Direccionamiento-IPv4-VAL.md" >}}) | Adreces IP, màscares, adreça de xarxa i de difusió, adreces privades, porta d'enllaç i DNS. |
| [4.1 Exercicis d'adreçament i subxarxes]({{< relref "/U05/U05.05-Ejercicios-Subredes-VAL.md" >}}) | Exercicis resolts de càlcul d'adreces i divisió en subxarxes. |
| [5. Configuració de la xarxa en Linux]({{< relref "/U05/U05.06-Configuracion-Red-Linux-VAL.md" >}}) | Consultar i configurar la xarxa amb `ip`, `nmcli` i Netplan. |
| [6. Configuració de la xarxa en Windows]({{< relref "/U05/U05.07-Configuracion-Red-Windows-VAL.md" >}}) | Configurar la xarxa des de *Configuració*, amb `ipconfig` i amb PowerShell. |
| [7. Protocols ARP i ICMP]({{< relref "/U05/U05.08-ARP-ICMP-VAL.md" >}}) | Com s'esbrina la MAC d'un equip i com s'informa dels errors en la xarxa. Pràctica amb Wireshark. |
| [8. Eines de diagnòstic]({{< relref "/U05/U05.09-Herramientas-Diagnostico-VAL.md" >}}) | `ping`, `traceroute`/`tracert`, `nslookup`/`dig` i un mètode per a localitzar avaries. |
| [9. Ports i protocols segurs]({{< relref "/U05/U05.10-Puertos-Protocolos-Seguros-VAL.md" >}}) | TCP i UDP, ports, veure quins ports estan oberts i connectar-se de manera segura amb SSH i HTTPS. |
| [10. Pràctica: xarxa amb dues subxarxes en VirtualBox]({{< relref "/U05/U05.11-Practica-Red-VirtualBox-VAL.md" >}}) | Muntar una xarxa amb dues subxarxes unides per un encaminador Linux i comprovar-ne el funcionament. |

## Entorn de pràctiques

Totes les pràctiques es fan en **màquines virtuals** (Unitat 2). Abans de cada pràctica, fes una **instantània** de la màquina: si alguna cosa ix malament, podràs tornar arrere en segons.

| Màquina virtual | Apartats |
| --- | --- |
| **Ubuntu 26.04 LTS** (escriptori); **dues màquines** per a la pràctica 10 | 5, 7, 8, 9 i 10 |
| **Windows 11 Pro o Education** | 6, 7, 8, 9 i 10 |

> [!IMPORTANT]
> En aquesta unitat canviaràs la configuració de xarxa de les teues màquines. Fes-ho **sempre en les màquines virtuals**, mai en l'ordinador de l'aula: si t'equivoques en l'equip real, el pots deixar sense connexió.

> [!NOTE]
> En les pràctiques de Windows, els noms dels menús i els missatges de les ordres apareixen en castellà, tal com els veuràs en els equips de l'aula.

### Modes de xarxa de VirtualBox

Cada adaptador de xarxa d'una màquina virtual es connecta a una xarxa **virtual**. El mode triat decidix amb qui es pot comunicar:

| Mode | La màquina virtual… | Ús en la unitat |
| --- | --- | --- |
| **NAT** | Ix a Internet a través de l'amfitrió, però les màquines virtuals no es veuen entre si. És el mode per defecte. | Instal·lar paquets. |
| **Xarxa NAT** | Ix a Internet i, a més, es comunica amb les altres màquines connectades a la mateixa Xarxa NAT. | Apartats 5 a 9. |
| **Adaptador pont** | Apareix en la xarxa de l'aula com un equip més, amb una IP d'aquesta xarxa. | Només si ho indica el professorat. |
| **Xarxa interna** | Només es comunica amb les màquines connectades a la mateixa xarxa interna. No té Internet. | Pràctica 10. |
| **Només amfitrió** | Només es comunica amb l'amfitrió i les màquines del mateix tipus de xarxa. | No s'utilitza. |

La **Xarxa NAT** es crea en **Fitxer > Eines > Administrador de xarxa > Xarxes NAT > Crea**. Després, en la configuració de cada màquina, **Xarxa > Adaptador 1 > Connectat a: Xarxa NAT**.
