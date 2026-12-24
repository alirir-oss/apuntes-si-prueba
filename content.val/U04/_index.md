---
title: "Unitat 4"
weight: 4
translationKey: "u04"
bookCollapseSection: true
---

# Unitat 4. Administració de sistemes operatius i usuaris

En aquesta unitat et poses, per primera vegada, en el paper d'**administrador del sistema**. Aprendràs a decidir **qui** pot utilitzar un equip, **què** pot fer cada persona amb els fitxers i **com** comprovar què s'està executant i quants recursos consumix.

No es tracta que vos convertiu en administradors de sistemes, sinó que conegueu el bàsic que qualsevol desenvolupador necessita: el servidor on desplegueu una aplicació tindrà usuaris, permisos i contrasenyes, i quan una aplicació vaja lenta, haureu de saber mirar quin procés està consumint la CPU o la memòria.

## Resultat d'aprenentatge

Aquesta unitat treballa el **RA4** del mòdul *Sistemes Informàtics* (0483): **gestiona sistemes operatius utilitzant ordres i eines gràfiques i avaluant les necessitats del sistema**.

| Criteri d'avaluació | On es treballa |
| --- | --- |
| a) S'han configurat comptes d'usuari locals i grups. | Apartats 1 i 2 |
| b) S'ha assegurat l'accés al sistema mitjançant l'ús de directives de compte i directives de contrasenyes. | Apartat 4 |
| c) S'han identificat, arrancat i aturat serveis i processos. | Apartat 5 |
| d) S'ha protegit l'accés a la informació mitjançant l'ús de permisos locals i llistes de control d'accés. | Apartats 1, 1.1 i 3 |
| e) S'han utilitzat ordres per a fer les tasques bàsiques de configuració i administració del sistema. | Tots els apartats |
| f) S'ha monitorat el sistema. | Apartats 5 i 5.1 |
| g) S'han instal·lat i avaluat utilitats per al manteniment i l'optimització del sistema. | Apartat 5 |
| h) S'han avaluat les necessitats del sistema informàtic en relació amb el desenvolupament d'aplicacions. | Apartat 5 (pràctica guiada) |

## Contingut de la unitat

| Apartat | Què aprendràs |
| --- | --- |
| [1. Usuaris i grups en Linux]({{< relref "/U04/U04.01-Usuarios-Grupos-Linux-VAL.md" >}}) | Crear i gestionar usuaris i grups, repassar els permisos i compartir fitxers entre usuaris del mateix equip. |
| [1.1 Pràctica: compartir fitxers en xarxa amb Samba]({{< relref "/U04/U04.02-Practica-Samba-VAL.md" >}}) | Compartir una carpeta entre dues màquines Ubuntu amb Samba i comprovar les dues capes de permisos. |
| [2. Usuaris i grups en Windows]({{< relref "/U04/U04.03-Usuarios-Grupos-Windows-VAL.md" >}}) | Tipus de comptes, gestió d'usuaris i grups locals de manera gràfica i amb ordres. |
| [2.1 Pràctica: instal·lar Windows Server]({{< relref "/U04/U04.04-Practica-Windows-Server-VAL.md" >}}) | Instal·lació guiada de Windows Server 2025 en una màquina virtual de VirtualBox. |
| [2.2 Pràctica: Active Directory]({{< relref "/U04/U04.05-Practica-Active-Directory-VAL.md" >}}) | Instal·lació del rol d'Active Directory i gestió d'usuaris i grups del domini. |
| [3. Permisos bàsics amb NTFS]({{< relref "/U04/U04.06-Permisos-NTFS-VAL.md" >}}) | Permisos de fitxers i carpetes en Windows, herència i permisos efectius. |
| [4. Directives de contrasenyes]({{< relref "/U04/U04.07-Directivas-Contrasenas-VAL.md" >}}) | Longitud, caducitat i bloqueig de comptes en Linux i en Windows. |
| [5. Gestió de processos en Linux]({{< relref "/U04/U04.08-Procesos-Linux-VAL.md" >}}) | Identificar i visualitzar processos, monitorar el sistema, finalitzar processos i gestionar serveis. |
| [5.1 Pràctica: visualitzar registres]({{< relref "/U04/U04.09-Practica-Registros-VAL.md" >}}) | Consultar els registres del sistema amb `journalctl` en Linux i amb el Visor d'esdeveniments en Windows. |

## Entorn de pràctiques

Totes les pràctiques es fan en **màquines virtuals** (Unitat 2). Abans de començar cada apartat, fes una **instantània** de la màquina: si alguna cosa ix malament, podràs tornar arrere en segons.

| Màquina virtual | Apartats |
| --- | --- |
| **client**: Ubuntu 26.04 LTS (escriptori) | 1, 1.1, 4, 5 i 5.1 |
| **srv**: Ubuntu Server 26.04 LTS (s'instal·la en la pràctica 1.1) | 1.1 |
| **Windows 11 Pro o Education** | 2, 3, 4 i 5.1 |
| **Windows Server 2025** (s'instal·la en la pràctica 2.1) | 2.1, 2.2 i 4 |

### La xarxa del laboratori

Totes les màquines es connecten a la mateixa **Xarxa NAT** de VirtualBox, `NatNetwork`, amb el rang `10.0.2.0/24`. Cadascuna tindrà **sempre la mateixa IP** durant la resta del curs, perquè les unitats 6 i 7 continuen sobre aquest mateix laboratori:

| Equip | IP | On es configura |
| --- | --- | --- |
| Porta d'enllaç (la crea VirtualBox) | `10.0.2.1` | En crear la Xarxa NAT |
| **DC01**: Windows Server 2025 | `10.0.2.10` | Pràctica 2.1 |
| **srv**: Ubuntu Server | `10.0.2.20` | Pràctica 1.1. És la mateixa màquina que utilitzaràs en les unitats 6 i 7 |
| **client**: Ubuntu d'escriptori | `10.0.2.50` | Pràctica 1.1 |
| **Windows 11** | `10.0.2.60` | Pràctica 2.2 |

> [!IMPORTANT]
> En VirtualBox, **NAT** i **Xarxa NAT** són opcions diferents. Amb **NAT**, cada màquina queda aïllada en la seua pròpia xarxa (normalment rep la IP `10.0.2.15`) i no es pot comunicar amb les altres. Tria sempre **Xarxa NAT**.

> [!WARNING]
> L'edició **Windows 11 Home** no inclou algunes eines que s'utilitzen en aquesta unitat, com *Usuaris i grups locals* (`lusrmgr.msc`) o la *Directiva de seguretat local* (`secpol.msc`). Utilitza una màquina virtual amb l'edició Pro o Education.

> [!NOTE]
> Windows Server no està disponible en valencià, així que en les pràctiques de Windows els noms dels menús apareixen en castellà, tal com els veuràs a la pantalla.
