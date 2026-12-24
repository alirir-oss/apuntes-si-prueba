---
title: "7. Sistemes de virtualització"
weight: 7
---

## 1. Què és la virtualització?

**Virtualitzar** és imitar per programari una cosa que normalment és física: un ordinador, un disc o una xarxa. En aquest apartat es tracta la virtualització d'**ordinadors complets**, que permet tindre diversos sistemes operatius funcionant alhora en un sol equip.

Una **màquina virtual** (VM, *Virtual Machine*) és un ordinador imitat per un programa. Té la seua CPU, la seua memòria RAM, el seu disc i la seua targeta de xarxa, tots virtuals, i el sistema que s'hi instal·la els utilitza com si foren reals. L'ordinador físic s'anomena **amfitrió** (*host*) i la màquina virtual, **convidada** (*guest*). El que passa dins de la convidada no afecta l'amfitrió, així que pots fer proves, equivocar-te i començar de nou.

## 2. L'hipervisor

El programa que crea i executa les màquines virtuals s'anomena **hipervisor**. S'encarrega de dues coses:

1.  **Oferir maquinari virtual**: cada màquina virtual veu sempre els mateixos components, encara que l'ordinador físic en tinga d'altres. Per això es pot copiar una màquina virtual a un altre equip i continua funcionant.
2.  **Repartir els recursos**: decidix quanta CPU, memòria, disc i xarxa rep cada màquina virtual.

Hi ha dos tipus d'hipervisor:

* **Tipus 1** (*bare-metal*, «sobre el metall»): s'instal·la directament en l'ordinador, sense cap altre sistema operatiu davall. És l'habitual en els servidors. Exemples: VMware ESXi, Microsoft Hyper-V i Proxmox VE.
* **Tipus 2** (*hosted*, «allotjat»): s'instal·la com un programa més en Windows, macOS o Linux. És el que s'utilitza per a aprendre i fer proves. Exemple: VirtualBox.

## 3. Oracle VirtualBox

**VirtualBox** és un hipervisor de tipus 2, gratuït i de codi obert. És el que utilitzarem en classe. Servix per a:

* provar un sistema operatiu sense instal·lar-lo en l'equip real;
* tindre un entorn de desenvolupament separat per a cada projecte;
* muntar una xarxa amb diversos equips en un sol ordinador;
* obrir programes sospitosos en un entorn aïllat (*sandbox*).

## 4. Modes de xarxa en VirtualBox

En configurar la xarxa d'una màquina virtual cal decidir amb qui podrà comunicar-se. VirtualBox oferix diversos modes. Aquests són els més utilitzats:

| Mode | Ix a Internet? | Veu altres VM? | S'hi pot entrar des de l'amfitrió? |
| --- | --- | --- | --- |
| **NAT** | Sí | No | No, llevat que es redirigisca un port |
| **Xarxa NAT** | Sí | Sí, les de la mateixa xarxa | No, llevat que es redirigisca un port |
| **Adaptador pont** | Sí | Sí | Sí |
| **Xarxa interna** | No | Sí, les de la mateixa xarxa | No |
| **Només amfitrió** | No | Sí | Sí |

### NAT (*Network Address Translation*)

És el mode per defecte. La màquina virtual ix a Internet utilitzant l'adreça IP de l'amfitrió, però ningú pot connectar-se a ella des de fora.

S'assembla a una oficina amb un sol número de telèfon: des de dins es pot telefonar a qualsevol lloc, però qui telefone des de fora no pot parlar directament amb una persona concreta. Per a permetre-ho cal configurar un **reenviament de ports**, que fa de centraleta.

**Quan utilitzar-lo**: quan la màquina virtual només necessita Internet per a navegar o descarregar programes.

Hi ha una variant, la **Xarxa NAT**, en què diverses màquines virtuals compartixen la mateixa xarxa i es veuen entre elles. És la que utilitzaràs a partir de la Unitat 4.

### Adaptador pont (*bridged adapter*)

La màquina virtual es connecta a la mateixa xarxa que el teu ordinador i rep la seua pròpia adreça IP del router, com si hagueres endollat un ordinador més. Qualsevol equip de la xarxa pot comunicar-se amb ella.

**Quan utilitzar-lo**: quan la màquina virtual oferix un servei a altres equips. Per exemple, si estàs desenvolupant una web en la màquina virtual i vols obrir-la des del mòbil, connectat a la mateixa Wi-Fi.

### Xarxa interna (*internal network*)

Les màquines virtuals d'una mateixa xarxa interna es comuniquen entre elles i amb ningú més: ni amb l'amfitrió ni amb Internet. Equival a connectar diversos ordinadors a un *switch* que no està unit a res.

**Quan utilitzar-lo**: per a practicar amb una xarxa separada de la resta. Per exemple, un servidor web i una base de dades que només han de veure's entre ells, o una màquina virtual amb un virus que no ha de poder eixir.

### Només amfitrió (*host-only adapter*)

Les màquines virtuals es comuniquen entre elles i amb l'amfitrió, però no ixen a Internet.

**Quan utilitzar-lo**: quan vols accedir des del teu ordinador a un servei de la màquina virtual, com una base de dades, sense que aquesta màquina estiga connectada a l'exterior.

## 5. Altres hipervisors

VirtualBox és còmode per a treballar en un ordinador personal, però les empreses utilitzen altres productes per als seus servidors. No cal memoritzar els detalls; sí que convé reconéixer els noms, perquè apareixen en les ofertes d'ocupació i en la documentació tècnica.

### Hipervisors més utilitzats en empreses

Tots els següents són de **tipus 1**:

#### VMware ESXi i vSphere

**ESXi** és l'hipervisor que s'instal·la en cada servidor i **vSphere** és el conjunt d'eines que permet gestionar-los junts. És el producte més estés en grans empreses des de fa anys.

* **On s'utilitza**: centres de dades i serveis que no poden parar.
* **Llicència**: de pagament. Les funcions avançades necessiten una llicència de vSphere.

#### Microsoft Hyper-V

És l'hipervisor de Microsoft. Ve inclòs en Windows Server com un *rol* (una funció que s'activa) i també en Windows 11 Pro. Encara que pareix un programa de Windows, en activar-lo es col·loca **per davall** del sistema operatiu, per això és de tipus 1.

* **On s'utilitza**: empreses que ja treballen amb Windows Server i Azure.
* **Llicència**: està inclòs en la de Windows. Es paga pels sistemes Windows que s'instal·len en les màquines virtuals i per les eines de gestió.

#### KVM (Kernel-based Virtual Machine)

És una part del nucli de Linux que el convertix en un hipervisor. L'utilitzen molts serveis en el núvol, com Google Cloud.

* **On s'utilitza**: servidors amb Linux i proveïdors de serveis en el núvol.
* **Llicència**: gratuït i de codi obert. Algunes empreses, com Red Hat, venen productes basats en KVM amb suport tècnic.

#### Xen

És un altre hipervisor de codi obert. Amazon Web Services el va utilitzar durant molts anys. L'empresa Citrix ven una versió pròpia, **XenServer** (durant un temps es va anomenar Citrix Hypervisor).

* **On s'utilitza**: serveis en el núvol i escriptoris virtuals, en què cada empleat es connecta a un escriptori que està en un servidor.
* **Llicència**: Xen és gratuït. La versió de Citrix té edicions de pagament.

#### Proxmox VE

És una distribució de Linux basada en Debian que reunix **KVM**, per a màquines virtuals, i **LXC**, per a contenidors. S'administra des d'una pàgina web, cosa que la fa molt còmoda per a començar.

* **On s'utilitza**: xicotetes i mitjanes empreses, centres educatius i laboratoris.
* **Llicència**: gratuït i de codi obert. Es pot pagar una subscripció per a tindre suport tècnic i actualitzacions més provades.

### Per què paguen les empreses per un hipervisor?

Si KVM i Proxmox són gratuïts, per què moltes empreses paguen? Perquè el que compren són les eines per a gestionar molts servidors alhora i l'ajuda tècnica:

1.  **Gestió centralitzada**: tots els servidors i màquines virtuals es controlen des d'un mateix programa.
2.  **Alta disponibilitat** (*High Availability*, HA): si un servidor s'avaria, les seues màquines virtuals s'inicien soles en un altre.
3.  **Migració en calent** (*Live Migration*): una màquina virtual passa d'un servidor a un altre sense apagar-se. Permet reparar un servidor sense parar els serveis.
4.  **Repartiment automàtic de la càrrega**: si un servidor està molt ocupat, algunes de les seues màquines virtuals es mouen a un altre.
5.  **Suport tècnic**: algú respon quan hi ha un problema greu, a qualsevol hora.

Els productes gratuïts oferixen part d'aquestes funcions, però l'empresa ha de saber configurar-les i mantindre-les.
