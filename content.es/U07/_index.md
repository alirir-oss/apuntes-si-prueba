---
title: "Unidad 7"
weight: 7
translationKey: "u07"
bookCollapseSection: true
---

# Unidad 7. Seguridad informática y buenas prácticas

Al terminar la Unidad 6 tu servidor **srv** ofrece DHCP, DNS, una web y una nube de ficheros. Funciona, pero ¿es seguro? ¿Quién puede entrar por SSH? ¿Qué puertos ve un atacante? ¿Las imágenes Docker que usas tienen vulnerabilidades conocidas? ¿Podrías recuperar los ficheros si un *ransomware* los cifrara mañana? ¿Y está documentado todo lo que has hecho, para que otra persona pueda mantenerlo?

En esta unidad responderás a esas preguntas. Aprenderás a reconocer las amenazas más habituales contra servidores y aplicaciones, a **bastionar** (*harden*) el servidor, a **auditarlo** con herramientas de código abierto, a hacer **copias de seguridad** fiables y a **documentar** la infraestructura en una wiki colaborativa que tú mismo desplegarás.

> [!IMPORTANT]
> Todas las prácticas se hacen sobre **tus** máquinas virtuales. Escanear, auditar o atacar equipos ajenos (los de tus compañeros, los del centro o cualquier servidor de Internet) **sin autorización expresa y por escrito** es ilegal y puede tener consecuencias disciplinarias y penales.

## Resultado de aprendizaje

Esta unidad trabaja el **RA7** del módulo *Sistemas Informáticos* (0483): **elabora documentación valorando y utilizando aplicaciones informáticas de propósito general**. La seguridad es el hilo conductor: todo lo que audites y configures acabará documentado en un informe de seguridad publicado en tu propia wiki.

| Criterio de evaluación | Dónde se trabaja |
| --- | --- |
| a) Se ha clasificado software en función de su licencia y propósito. | Apartados 3, 5 y 7 (antimalware, escáneres y wikis: libres o propietarios) |
| b) Se han analizado las necesidades específicas de software asociadas al uso de sistemas informáticos en diferentes entornos productivos. | Apartados 5, 7 y 10 |
| c) Se han realizado tareas de documentación mediante el uso de herramientas ofimáticas y de trabajo colaborativo. | Apartados 7, 8 y 10 (wiki BookStack e informe de seguridad) |
| d) Se han utilizado sistemas de correo y mensajería electrónica. | Apartados 2 (correo electrónico y *phishing*) y 10 (canales de comunicación de incidentes) |
| e) Se han utilizado los servicios de transferencia de ficheros. | Apartados 4 y 9 (SSH, SFTP y copias remotas) |
| f) Se han utilizado métodos de búsqueda de documentación técnica mediante el uso de servicios de Internet. | Apartados 1, 6 y 7 (bases de datos CVE/NVD, documentación oficial) |
| g) Se han utilizado herramientas de propósito general. | Todas las prácticas |

## Contenido de la unidad

La unidad dispone de **12 horas**. La teoría es breve: el peso está en las prácticas, que son **acumulativas** y parten del servidor tal como quedó al final de la Unidad 6.

| Apartado | Qué aprenderás | Tiempo orientativo |
| --- | --- | --- |
| [1. Principios de la seguridad informática]({{< relref "/U07/U07.01-Principios-Seguridad-CAS.md" >}}) | Confidencialidad, integridad y disponibilidad; vulnerabilidad, amenaza y riesgo; CVE y CVSS. | 0,5 h |
| [2. Amenazas contra servidores y aplicaciones]({{< relref "/U07/U07.02-Amenazas-CAS.md" >}}) | Malware, ataques de red, ataques a servidores, OWASP Top 10 e ingeniería social. | 1,5 h |
| [3. Cortafuegos y protección antimalware]({{< relref "/U07/U07.03-Cortafuegos-Antimalware-CAS.md" >}}) | `ufw`, Firewall de Windows Defender, `fail2ban`, Microsoft Defender y ClamAV. | 1 h |
| [4. Práctica: bastionado del servidor]({{< relref "/U07/U07.04-Practica-Bastionado-CAS.md" >}}) | SSH con claves, cortafuegos, el problema Docker-`ufw`, `fail2ban` y actualizaciones automáticas. | 2 h |
| [5. Análisis de vulnerabilidades]({{< relref "/U07/U07.05-Analisis-Vulnerabilidades-CAS.md" >}}) | Tipos de análisis y herramientas libres: Nmap, Lynis, Trivy, Greenbone y Wazuh. | 0,5 h |
| [6. Práctica resuelta: auditar el servidor]({{< relref "/U07/U07.06-Practica-Vulnerabilidades-CAS.md" >}}) | Escanear puertos, auditar el sistema con Lynis y analizar imágenes y código con Trivy. | 2 h |
| [7. Documentación técnica y herramientas colaborativas]({{< relref "/U07/U07.07-Documentacion-Tecnica-CAS.md" >}}) | Wikis corporativas (Confluence y alternativas libres), *docs as code* y búsqueda de documentación. | 0,5 h |
| [8. Práctica guiada: wiki con BookStack en Docker]({{< relref "/U07/U07.08-Practica-BookStack-CAS.md" >}}) | Desplegar una wiki tipo Confluence en `docs.dam.internal` con usuarios y roles. | 2 h |
| [9. Práctica: copias de seguridad con restic]({{< relref "/U07/U07.09-Copias-Seguridad-CAS.md" >}}) | Copias cifradas e incrementales del servidor a otro equipo por SFTP y restauración tras un «ataque». | 1 h |
| [10. Buenas prácticas e informe de seguridad]({{< relref "/U07/U07.10-Buenas-Practicas-Informe-CAS.md" >}}) | Lista de buenas prácticas para usuarios, administradores y desarrolladores, e informe final del servidor. | 1 h |

## Entorno de prácticas

Se mantiene el entorno de la [Unidad 6]({{< relref "/U06/_index.md" >}}): Red NAT `RedServicios` (`192.168.100.0/24`), servidor **srv** en `192.168.100.10` y **cliente** Ubuntu de escritorio con IP por DHCP.

```mermaid
graph LR
    CLI["cliente · Ubuntu 26.04 escritorio<br/>IP por DHCP<br/>Nmap · navegador · destino de las copias (SFTP)"] -- "SSH (solo con clave)<br/>HTTP" --> SRV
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
> Antes de empezar, haz una **instantánea** del servidor llamada `fin-unidad-6`. En la práctica de bastionado vas a tocar el acceso SSH y el cortafuegos: si te quedas fuera, podrás volver atrás en segundos.

Al acabar la unidad, el servidor tendrá estos puertos accesibles **desde la red**. Compáralo con la tabla del principio de la Unidad 6: uno de los objetivos es que la lista sea lo más corta posible.

| Puerto | Servicio | Accesible desde |
| --- | --- | --- |
| 22/TCP | SSH | Red local, solo con clave |
| 53/UDP y 53/TCP | DNS (AdGuard Home) | Red local |
| 67/UDP | DHCP (Kea) | Red local |
| 80/TCP | Nginx: `web`, `nube` y `docs.dam.internal` | Red local |
| 3000/TCP | Panel de AdGuard Home | **Solo** `127.0.0.1` (a través de un túnel SSH) |
| 8081/TCP y 6875/TCP | FileBrowser y BookStack | **Solo** `127.0.0.1` (a través de Nginx) |
