---
title: "Unitat 7"
weight: 7
translationKey: "u07"
bookCollapseSection: true
---

# Unitat 7. Seguretat informàtica i bones pràctiques

En acabar la Unitat 6, el teu servidor **srv** oferix DHCP, DNS, una web i un núvol de fitxers. Funciona, però tan bon punt un servidor està connectat a una xarxa comença a rebre intents d'entrada: *bots* que proven contrasenyes per SSH, programes que busquen taulers d'administració oblidats, escàners que recorren tots els ports.

En aquesta unitat aprendràs a **bastionar** (*hardening*) aquest servidor, és a dir, a tancar-li portes a un atacant, pas a pas:

1. Assegurar l'accés **SSH**: només amb clau i mai com a `root`.
2. Tancar amb un **tallafocs** tot el que no haja d'estar obert.
3. Bloquejar automàticament qui insistix amb **`fail2ban`**.
4. **Veure** en un tauler web quines IP es connecten al servidor i qui intenta entrar.
5. Mantindre'l **actualitzat** i amb **còpies de seguretat**.
6. **Documentar-ho** tot en una wiki i redactar un **informe de seguretat**.

> [!IMPORTANT]
> Totes les pràctiques es fan sobre les **teues** màquines virtuals. Escanejar o atacar equips aliens (els dels teus companys, els del centre o qualsevol servidor d'Internet) **sense autorització expressa i per escrit** és il·legal i pot tindre conseqüències disciplinàries i penals.

## Resultat d'aprenentatge

Aquesta unitat treballa el **RA7** del mòdul *Sistemes Informàtics* (0483): **elabora documentació valorant i utilitzant aplicacions informàtiques de propòsit general**. Tot el que configures en les pràctiques acabarà documentat en la teua pròpia wiki i en un informe de seguretat.

| Criteri d'avaluació | On es treballa |
| --- | --- |
| a) S'ha classificat programari en funció de la seua llicència i propòsit. | Apartats 4, 5 i 7 (eines de seguretat i wikis lliures o propietàries) |
| b) S'han analitzat les necessitats específiques de programari associades a l'ús de sistemes informàtics en diferents entorns productius. | Apartats 5, 7 i 8 |
| c) S'han realitzat tasques de documentació mitjançant l'ús d'eines ofimàtiques i de treball col·laboratiu. | Apartats 7 i 8 (wiki Wiki.js i informe de seguretat) |
| d) S'han utilitzat sistemes de correu i missatgeria electrònica. | Apartats 1 (correu electrònic i *phishing*) i 8 (comunicació d'incidents) |
| e) S'han utilitzat els serveis de transferència de fitxers. | Apartats 2 i 6 (SCP, SFTP i còpies remotes) |
| f) S'han utilitzat mètodes de cerca de documentació tècnica mitjançant l'ús de serveis d'Internet. | Apartats 1 i 7 (avisos de seguretat, documentació oficial) |
| g) S'han utilitzat eines de propòsit general. | Totes les pràctiques |

## Contingut de la unitat

La unitat disposa de **12 hores**. Hi ha poca teoria: quasi tot són pràctiques **acumulatives** que partixen del servidor tal com va quedar al final de la Unitat 6.

| Apartat | Què faràs | Temps orientatiu |
| --- | --- | --- |
| [1. Amenaces contra un servidor exposat]({{< relref "/U07/U07.01-Amenazas-Servidor-VAL.md" >}}) | Conéixer com s'ataca un servidor i què és bastionar-lo. | 1 h |
| [2. Pràctica: assegurar l'accés SSH]({{< relref "/U07/U07.02-Practica-SSH-VAL.md" >}}) | Entrar amb clau, prohibir `root` i les contrasenyes, túnel SSH. | 2 h |
| [3. Pràctica: tallafocs amb ufw]({{< relref "/U07/U07.03-Practica-Cortafuegos-VAL.md" >}}) | Denegar-ho tot llevat del que és necessari i resoldre el problema de Docker. | 1 h |
| [4. Pràctica: bloquejar atacs amb fail2ban]({{< relref "/U07/U07.04-Practica-Fail2ban-VAL.md" >}}) | Bloquejar IP que fallen en SSH o que busquen pàgines que no existixen. | 2 h |
| [5. Pràctica: tauler de monitoratge d'accessos]({{< relref "/U07/U07.05-Practica-Panel-Monitorizacion-VAL.md" >}}) | Veure en el navegador, en temps real, qui es connecta i qui està bloquejat. | 2 h |
| [6. Pràctica: actualitzacions i còpies de seguretat]({{< relref "/U07/U07.06-Practica-Actualizaciones-Copias-VAL.md" >}}) | Actualitzacions automàtiques i còpies xifrades amb restic. | 1,5 h |
| [7. Pràctica: documentar el servidor amb Wiki.js]({{< relref "/U07/U07.07-Practica-WikiJS-VAL.md" >}}) | Muntar una wiki semblant a Confluence i documentar el servidor. | 2 h |
| [8. Bones pràctiques i informe de seguretat]({{< relref "/U07/U07.08-Informe-Seguridad-VAL.md" >}}) | Resum de bones pràctiques i informe final del servidor. | 0,5 h |
| [Annex. Ampliació: auditar el servidor]({{< relref "/U07/U07.09-Anexo-Auditoria-VAL.md" >}}) | Opcional: auditoria amb Lynis i anàlisi d'imatges amb Trivy. | — |

## Entorn de pràctiques

Es manté l'entorn de la [Unitat 6]({{< relref "/U06/_index.md" >}}): Xarxa NAT `NatNetwork` (`10.0.2.0/24`), servidor **srv** en `10.0.2.20` i **client** Ubuntu d'escriptori en `10.0.2.50` (amb la reserva DHCP que vas crear en Kea).

```mermaid
graph LR
    CLI["client · Ubuntu 26.04 escriptori<br/>navegador · Nmap · destinació de les còpies"] -- "SSH (només amb clau)<br/>HTTP" --> SRV
    subgraph SRV["srv · Ubuntu Server 26.04 · 10.0.2.20"]
        FW["ufw + fail2ban"]
        NG["Nginx :80<br/>web · nube · panel · docs"]
        AG["AdGuard Home :53"]
        GA["GoAccess<br/>tauler d'accessos"]
        BS["Wiki.js + PostgreSQL"]
    end
```

> [!TIP]
> Abans de començar, fes una **instantània** del servidor anomenada `fin-unidad-6`. Modificaràs l'accés SSH i el tallafocs: si et quedes fora, podràs tornar arrere en segons.

En acabar la unitat, el servidor tindrà aquests ports accessibles **des de la xarxa**. Compara-ho amb la taula de la Unitat 6: un dels objectius és que la llista siga tan curta com siga possible.

| Port | Servei | Accessible des de |
| --- | --- | --- |
| 22/TCP | SSH | Xarxa local, només amb clau |
| 53/UDP i 53/TCP | DNS (AdGuard Home) | Xarxa local |
| 67/UDP | DHCP (Kea) | Xarxa local |
| 80/TCP | Nginx: `web`, `nube`, `panel` i `docs` | Xarxa local |
| 3000/TCP | Tauler d'AdGuard Home | **Només** `127.0.0.1` (a través d'un túnel SSH) |
| 7890, 8081 i 3001/TCP | GoAccess, FileBrowser i Wiki.js | **Només** `127.0.0.1` (a través de Nginx) |
