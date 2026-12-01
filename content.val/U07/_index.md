---
title: "Unitat 7"
weight: 7
translationKey: "u07"
bookCollapseSection: true
---

# Unitat 7. Seguretat informàtica i bones pràctiques

En acabar la Unitat 6, el teu servidor **srv** oferix DHCP, DNS, una web i un núvol de fitxers. Funciona, però és segur? Qui pot entrar per SSH? Quins ports veu un atacant? Les imatges Docker que utilitzes tenen vulnerabilitats conegudes? Podries recuperar els fitxers si un *ransomware* els xifrara demà? I està documentat tot el que has fet, perquè una altra persona puga mantindre'l?

En aquesta unitat respondràs a eixes preguntes. Aprendràs a reconéixer les amenaces més habituals contra servidors i aplicacions, a **bastionar** (*harden*) el servidor, a **auditar-lo** amb eines de codi obert, a fer **còpies de seguretat** fiables i a **documentar** la infraestructura en una wiki col·laborativa que tu mateix desplegaràs.

> [!IMPORTANT]
> Totes les pràctiques es fan sobre les **teues** màquines virtuals. Escanejar, auditar o atacar equips aliens (els dels teus companys, els del centre o qualsevol servidor d'Internet) **sense autorització expressa i per escrit** és il·legal i pot tindre conseqüències disciplinàries i penals.

## Resultat d'aprenentatge

Aquesta unitat treballa el **RA7** del mòdul *Sistemes Informàtics* (0483): **elabora documentació valorant i utilitzant aplicacions informàtiques de propòsit general**. La seguretat és el fil conductor: tot el que audites i configures acabarà documentat en un informe de seguretat publicat en la teua pròpia wiki.

| Criteri d'avaluació | On es treballa |
| --- | --- |
| a) S'ha classificat programari en funció de la seua llicència i propòsit. | Apartats 3, 5 i 7 (antimalware, escàners i wikis: lliures o propietaris) |
| b) S'han analitzat les necessitats específiques de programari associades a l'ús de sistemes informàtics en diferents entorns productius. | Apartats 5, 7 i 10 |
| c) S'han realitzat tasques de documentació mitjançant l'ús d'eines ofimàtiques i de treball col·laboratiu. | Apartats 7, 8 i 10 (wiki BookStack i informe de seguretat) |
| d) S'han utilitzat sistemes de correu i missatgeria electrònica. | Apartats 2 (correu electrònic i *phishing*) i 10 (canals de comunicació d'incidents) |
| e) S'han utilitzat els serveis de transferència de fitxers. | Apartats 4 i 9 (SSH, SFTP i còpies remotes) |
| f) S'han utilitzat mètodes de cerca de documentació tècnica mitjançant l'ús de serveis d'Internet. | Apartats 1, 6 i 7 (bases de dades CVE/NVD, documentació oficial) |
| g) S'han utilitzat eines de propòsit general. | Totes les pràctiques |

## Contingut de la unitat

La unitat disposa de **12 hores**. La teoria és breu: el pes està en les pràctiques, que són **acumulatives** i partixen del servidor tal com va quedar al final de la Unitat 6.

| Apartat | Què aprendràs | Temps orientatiu |
| --- | --- | --- |
| [1. Principis de la seguretat informàtica]({{< relref "/U07/U07.01-Principios-Seguridad-VAL.md" >}}) | Confidencialitat, integritat i disponibilitat; vulnerabilitat, amenaça i risc; CVE i CVSS. | 0,5 h |
| [2. Amenaces contra servidors i aplicacions]({{< relref "/U07/U07.02-Amenazas-VAL.md" >}}) | Programari maliciós, atacs de xarxa, atacs a servidors, OWASP Top 10 i enginyeria social. | 1,5 h |
| [3. Tallafocs i protecció antimalware]({{< relref "/U07/U07.03-Cortafuegos-Antimalware-VAL.md" >}}) | `ufw`, Tallafocs de Windows Defender, `fail2ban`, Microsoft Defender i ClamAV. | 1 h |
| [4. Pràctica: bastionatge del servidor]({{< relref "/U07/U07.04-Practica-Bastionado-VAL.md" >}}) | SSH amb claus, tallafocs, el problema Docker-`ufw`, `fail2ban` i actualitzacions automàtiques. | 2 h |
| [5. Anàlisi de vulnerabilitats]({{< relref "/U07/U07.05-Analisis-Vulnerabilidades-VAL.md" >}}) | Tipus d'anàlisi i eines lliures: Nmap, Lynis, Trivy, Greenbone i Wazuh. | 0,5 h |
| [6. Pràctica resolta: auditar el servidor]({{< relref "/U07/U07.06-Practica-Vulnerabilidades-VAL.md" >}}) | Escanejar ports, auditar el sistema amb Lynis i analitzar imatges i codi amb Trivy. | 2 h |
| [7. Documentació tècnica i eines col·laboratives]({{< relref "/U07/U07.07-Documentacion-Tecnica-VAL.md" >}}) | Wikis corporatives (Confluence i alternatives lliures), *docs as code* i cerca de documentació. | 0,5 h |
| [8. Pràctica guiada: wiki amb BookStack en Docker]({{< relref "/U07/U07.08-Practica-BookStack-VAL.md" >}}) | Desplegar una wiki semblant a Confluence en `docs.dam.internal` amb usuaris i rols. | 2 h |
| [9. Pràctica: còpies de seguretat amb restic]({{< relref "/U07/U07.09-Copias-Seguridad-VAL.md" >}}) | Còpies xifrades i incrementals del servidor a un altre equip per SFTP i restauració després d'un «atac». | 1 h |
| [10. Bones pràctiques i informe de seguretat]({{< relref "/U07/U07.10-Buenas-Practicas-Informe-VAL.md" >}}) | Llista de bones pràctiques per a usuaris, administradors i desenvolupadors, i informe final del servidor. | 1 h |

## Entorn de pràctiques

Es manté l'entorn de la [Unitat 6]({{< relref "/U06/_index.md" >}}): Xarxa NAT `RedServicios` (`192.168.100.0/24`), servidor **srv** en `192.168.100.10` i **client** Ubuntu d'escriptori amb IP per DHCP.

```mermaid
graph LR
    CLI["client · Ubuntu 26.04 escriptori<br/>IP per DHCP<br/>Nmap · navegador · destinació de les còpies (SFTP)"] -- "SSH (només amb clau)<br/>HTTP" --> SRV
    subgraph SRV["srv · Ubuntu Server 26.04 · 192.168.100.10"]
        FW["ufw + fail2ban"]
        NG["Nginx :80<br/>web · nube · docs"]
        AG["AdGuard Home :53"]
        FB["FileBrowser<br/>127.0.0.1:8081"]
        BS["BookStack + MariaDB<br/>127.0.0.1:6875"]
        AUD["Lynis · Trivy · restic"]
    end
```

> [!TIP]
> Abans de començar, fes una **instantània** del servidor anomenada `fin-unidad-6`. En la pràctica de bastionatge modificaràs l'accés SSH i el tallafocs: si et quedes fora, podràs tornar arrere en segons.

En acabar la unitat, el servidor tindrà aquests ports accessibles **des de la xarxa**. Compara-ho amb la taula del principi de la Unitat 6: un dels objectius és que la llista siga tan curta com siga possible.

| Port | Servei | Accessible des de |
| --- | --- | --- |
| 22/TCP | SSH | Xarxa local, només amb clau |
| 53/UDP i 53/TCP | DNS (AdGuard Home) | Xarxa local |
| 67/UDP | DHCP (Kea) | Xarxa local |
| 80/TCP | Nginx: `web`, `nube` i `docs.dam.internal` | Xarxa local |
| 3000/TCP | Tauler d'AdGuard Home | **Només** `127.0.0.1` (a través d'un túnel SSH) |
| 8081/TCP i 6875/TCP | FileBrowser i BookStack | **Només** `127.0.0.1` (a través de Nginx) |
