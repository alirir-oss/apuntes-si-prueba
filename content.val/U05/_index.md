---
title: "Unitat 5"
weight: 5
translationKey: "u05"
bookCollapseSection: true
---

# Unitat 5. Fonaments de xarxes locals

Hui quasi cap aplicació funciona aïllada: una app mòbil consulta una API, una web parla amb una base de dades i un programa d'escriptori descarrega les seues actualitzacions. Tots aquests missatges viatgen per una **xarxa**, és a dir, per un conjunt d'equips connectats entre si per a intercanviar informació. En aquesta unitat veuràs com s'organitza aquesta comunicació i quins aparells i cables la fan possible. La major part de la unitat es dedica a les **adreces IP**, el "número de telèfon" de cada equip en la xarxa: com es calculen, com es repartix una xarxa en xarxes més xicotetes (subxarxes), com s'agrupen diverses xarxes en una i com és la versió nova, IPv6.

## Resultat d'aprenentatge

Aquesta unitat treballa el **RA5** del mòdul *Sistemes Informàtics* (0483): **interconnecta sistemes en xarxa configurant dispositius i protocols**.

| Criteri d'avaluació | On es treballa |
| --- | --- |
| a) S'ha configurat el protocol TCP/IP. | Apartats 4 a 11 |
| b) S'han configurat xarxes d'àrea local cablejades. | Apartats 2 i 3 |
| c) S'han configurat xarxes d'àrea local sense fil. | Apartat 3 |
| d) S'han utilitzat dispositius d'interconnexió de xarxes. | Apartat 2 |
| e) S'ha configurat l'accés a xarxes d'àrea extensa. | Apartats 2, 4 i 8 |
| f) S'han gestionat ports de comunicacions. | Apartat 12 |
| g) S'ha verificat el funcionament de la xarxa mitjançant l'ús d'ordres i eines bàsiques. | Apartat 12 |
| h) S'han aplicat protocols segurs de comunicacions. | Apartat 12 |

## Contingut de la unitat

| Apartat | Què aprendràs |
| --- | --- |
| [1. Models de referència: OSI i TCP/IP]({{< relref "/U05/U05.01-Modelos-Referencia-VAL.md" >}}) | Què és un protocol, les capes dels models OSI i TCP/IP i com s'encapsulen les dades. |
| [2. Dispositius d'interconnexió]({{< relref "/U05/U05.02-Dispositivos-Interconexion-VAL.md" >}}) | Targeta de xarxa, commutador (*switch*), encaminador (*router*) i punt d'accés. Com ix la teua xarxa a Internet. |
| [3. Mitjans de transmissió]({{< relref "/U05/U05.03-Medios-Transmision-VAL.md" >}}) | El cable de parell trenat, les seues categories i connectors, la fibra òptica i les xarxes sense fil (Wi-Fi). |
| [4. IPv4]({{< relref "/U05/U05.04-Direccionamiento-IPv4-VAL.md" >}}) | Per a què servix l'adreça IP, com és un paquet IPv4, classes d'adreces, adreces públiques, privades i especials, màscara, notació CIDR i divisió en subxarxes (*subnetting*). |
| [5. Exercicis d'IPv4]({{< relref "/U05/U05.05-Ejercicios-IPv4-VAL.md" >}}) | Classificació d'adreces, màscares, *subnetting* i preguntes tipus test. |
| [6. VLSM]({{< relref "/U05/U05.06-VLSM-VAL.md" >}}) | Dividir una xarxa en subxarxes de diferent grandària. |
| [7. Exercicis de VLSM]({{< relref "/U05/U05.07-Ejercicios-VLSM-VAL.md" >}}) | Repartiments VLSM resolts, incloses les connexions entre encaminadors. |
| [8. *Supernetting*]({{< relref "/U05/U05.08-Supernetting-VAL.md" >}}) | Agrupar diverses xarxes en una sola (superxarxa). |
| [9. Exercicis de *supernetting*]({{< relref "/U05/U05.09-Ejercicios-Supernetting-VAL.md" >}}) | Càlcul de superxarxes i casos pràctics. |
| [10. IPv6]({{< relref "/U05/U05.10-IPv6-VAL.md" >}}) | Representació i abreviatura, prefixos, subxarxes, tipus d'adreces i EUI-64. |
| [11. Exercicis d'IPv6]({{< relref "/U05/U05.11-Ejercicios-IPv6-VAL.md" >}}) | Abreujar i expandir, prefixos de xarxa, EUI-64 i *subnetting* en IPv6. |
| [12. Eines, ports i protocols]({{< relref "/U05/U05.12-Herramientas-Puertos-Protocolos-VAL.md" >}}) | Resum de les ordres de diagnòstic bàsiques, els ports i els principals protocols. |
| [13. Calculadora i autoavaluació]({{< relref "/U05/U05.13-Calculadora-VAL.md" >}}) | Calculadora de rangs, subnetting, VLSM, supernetting i IPv6, amb exercicis aleatoris que es corregixen sols. |

> [!TIP]
> Els apartats 4 a 11 són, sobretot, **càlcul**. Practica amb paper i llapis com en l'examen i comprova els teus resultats amb `ipcalc` (Linux) o amb el mòdul `ipaddress` de Python. Per a practicar amb exercicis que es corregixen sols, utilitza la [calculadora i autoavaluació]({{< relref "/U05/U05.13-Calculadora-VAL.md" >}}).

## Entorn de pràctiques

Per a les activitats dels apartats 10 i 12 n'hi ha prou amb una màquina virtual **Ubuntu 26.04 LTS** i una **Windows 11** (Unitat 2), amb l'*Adaptador 1* connectat a la mateixa **Xarxa NAT** de VirtualBox (**Fitxer > Eines > Administrador de xarxa > Xarxes NAT > Crea**, i després **Xarxa > Adaptador 1 > Connectat a: Xarxa NAT** en cada màquina).

> [!NOTE]
> En les activitats de Windows, els missatges de les ordres apareixen en castellà, tal com els veuràs en els equips de l'aula.
