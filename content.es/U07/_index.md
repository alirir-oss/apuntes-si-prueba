---
title: "Unidad 7"
weight: 7
translationKey: "u07"
bookCollapseSection: true
---

# Unidad 7. Seguridad informática y buenas prácticas

Al terminar la Unidad 6, tu servidor **srv** ofrece DHCP, DNS, una web y una nube de ficheros. Funciona, pero en cuanto un servidor está conectado a una red empieza a recibir intentos de entrada: *bots* que prueban contraseñas por SSH, programas que buscan paneles de administración olvidados, escáneres que recorren todos los puertos.

En esta unidad aprenderás a **bastionar** (*hardening*) ese servidor, es decir, a cerrarle puertas a un atacante, paso a paso:

1. Asegurar el acceso **SSH**: solo con clave y nunca como `root`.
2. Cerrar con un **cortafuegos** todo lo que no deba estar abierto.
3. Bloquear automáticamente a quien insiste con **`fail2ban`**.
4. **Ver** en un panel web qué IP se conectan al servidor y quién intenta entrar.
5. Mantenerlo **actualizado** y con **copias de seguridad**.
6. **Documentarlo** todo en una wiki y redactar un **informe de seguridad**.

> [!IMPORTANT]
> Todas las prácticas se hacen sobre **tus** máquinas virtuales. Escanear o atacar equipos ajenos (los de tus compañeros, los del centro o cualquier servidor de Internet) **sin autorización expresa y por escrito** es ilegal y puede tener consecuencias disciplinarias y penales.

## Resultado de aprendizaje

Esta unidad trabaja el **RA7** del módulo *Sistemas Informáticos* (0483): **elabora documentación valorando y utilizando aplicaciones informáticas de propósito general**. Todo lo que configures en las prácticas acabará documentado en tu propia wiki y en un informe de seguridad.

| Criterio de evaluación | Dónde se trabaja |
| --- | --- |
| a) Se ha clasificado software en función de su licencia y propósito. | Apartados 4, 5 y 7 (herramientas de seguridad y wikis libres o propietarias) |
| b) Se han analizado las necesidades específicas de software asociadas al uso de sistemas informáticos en diferentes entornos productivos. | Apartados 5, 7 y 8 |
| c) Se han realizado tareas de documentación mediante el uso de herramientas ofimáticas y de trabajo colaborativo. | Apartados 7 y 8 (wiki Wiki.js e informe de seguridad) |
| d) Se han utilizado sistemas de correo y mensajería electrónica. | Apartados 1 (correo electrónico y *phishing*) y 8 (comunicación de incidentes) |
| e) Se han utilizado los servicios de transferencia de ficheros. | Apartados 2 y 6 (SCP, SFTP y copias remotas) |
| f) Se han utilizado métodos de búsqueda de documentación técnica mediante el uso de servicios de Internet. | Apartados 1 y 7 (avisos de seguridad, documentación oficial) |
| g) Se han utilizado herramientas de propósito general. | Todas las prácticas |

## Contenido de la unidad

La unidad dispone de **12 horas**. Hay poca teoría: casi todo son prácticas **acumulativas** que parten del servidor tal como quedó al final de la Unidad 6.

| Apartado | Qué harás | Tiempo orientativo |
| --- | --- | --- |
| [1. Amenazas contra un servidor expuesto]({{< relref "/U07/U07.01-Amenazas-Servidor-CAS.md" >}}) | Conocer cómo se ataca un servidor y qué es bastionarlo. | 1 h |
| [2. Práctica: asegurar el acceso SSH]({{< relref "/U07/U07.02-Practica-SSH-CAS.md" >}}) | Entrar con clave, prohibir `root` y las contraseñas, túnel SSH. | 2 h |
| [3. Práctica: cortafuegos con ufw]({{< relref "/U07/U07.03-Practica-Cortafuegos-CAS.md" >}}) | Denegar todo salvo lo necesario y resolver el problema de Docker. | 1 h |
| [4. Práctica: bloquear ataques con fail2ban]({{< relref "/U07/U07.04-Practica-Fail2ban-CAS.md" >}}) | Bloquear IP que fallan en SSH o que buscan páginas que no existen. | 2 h |
| [5. Práctica: panel de monitorización de accesos]({{< relref "/U07/U07.05-Practica-Panel-Monitorizacion-CAS.md" >}}) | Ver en el navegador, en tiempo real, quién se conecta y quién está bloqueado. | 2 h |
| [6. Práctica: actualizaciones y copias de seguridad]({{< relref "/U07/U07.06-Practica-Actualizaciones-Copias-CAS.md" >}}) | Actualizaciones automáticas y copias cifradas con restic. | 1,5 h |
| [7. Práctica: documentar el servidor con Wiki.js]({{< relref "/U07/U07.07-Practica-WikiJS-CAS.md" >}}) | Montar una wiki tipo Confluence y documentar el servidor. | 2 h |
| [8. Buenas prácticas e informe de seguridad]({{< relref "/U07/U07.08-Informe-Seguridad-CAS.md" >}}) | Resumen de buenas prácticas e informe final del servidor. | 0,5 h |
| [Anexo. Ampliación: auditar el servidor]({{< relref "/U07/U07.09-Anexo-Auditoria-CAS.md" >}}) | Opcional: auditoría con Lynis y análisis de imágenes con Trivy. | — |

## Entorno de prácticas

Se mantiene el entorno de la [Unidad 6]({{< relref "/U06/_index.md" >}}): Red NAT `NatNetwork` (`10.0.2.0/24`), servidor **srv** en `10.0.2.20` y **cliente** Ubuntu de escritorio en `10.0.2.50` (con la reserva DHCP que creaste en Kea).

```mermaid
graph LR
    CLI["cliente · Ubuntu 26.04 escritorio<br/>navegador · Nmap · destino de las copias"] -- "SSH (solo con clave)<br/>HTTP" --> SRV
    subgraph SRV["srv · Ubuntu Server 26.04 · 10.0.2.20"]
        FW["ufw + fail2ban"]
        NG["Nginx :80<br/>web · nube · panel · docs"]
        AG["AdGuard Home :53"]
        GA["GoAccess<br/>panel de accesos"]
        BS["Wiki.js + PostgreSQL"]
    end
```

> [!TIP]
> Antes de empezar, haz una **instantánea** del servidor llamada `fin-unidad-6`. Vas a tocar el acceso SSH y el cortafuegos: si te quedas fuera, podrás volver atrás en segundos.

Al acabar la unidad, el servidor tendrá estos puertos accesibles **desde la red**. Compáralo con la tabla de la Unidad 6: uno de los objetivos es que la lista sea lo más corta posible.

| Puerto | Servicio | Accesible desde |
| --- | --- | --- |
| 22/TCP | SSH | Red local, solo con clave |
| 53/UDP y 53/TCP | DNS (AdGuard Home) | Red local |
| 67/UDP | DHCP (Kea) | Red local |
| 80/TCP | Nginx: `web`, `nube`, `panel` y `docs` | Red local |
| 3000/TCP | Panel de AdGuard Home | **Solo** `127.0.0.1` (a través de un túnel SSH) |
| 7890, 8081 y 3001/TCP | GoAccess, FileBrowser y Wiki.js | **Solo** `127.0.0.1` (a través de Nginx) |
