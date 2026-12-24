---
title: "11. WSL"
weight: 11
---

# 11. Windows Subsystem for Linux (WSL)

## 1. Què és WSL?
**WSL** (*Windows Subsystem for Linux*, subsistema de Windows per a Linux) és una funció de Windows que permet utilitzar un terminal i programes de Linux sense eixir de Windows. No cal instal·lar Linux en una altra partició ni crear una màquina virtual a mà.

### Per a què servix
- Executar programes de Linux des de Windows quasi a la mateixa velocitat que en un equip amb Linux.
- Utilitzar les eines habituals de desenvolupament (`git`, `docker`, `python`, Node.js…) en un entorn Linux, que és el que tindran la majoria dels servidors.
- Obrir els fitxers de Windows des de Linux i a l'inrevés.
- En WSL 2, executar també programes de Linux amb finestres i aprofitar la targeta gràfica.

## 2. Versions de WSL
Hi ha dues versions, que funcionen de manera molt diferent. L'actual és **WSL 2**, i és la que utilitzarem:

| | WSL 1 | WSL 2 |
| --- | --- | --- |
| Com funciona | Traduïx les peticions dels programes de Linux al nucli de Windows | Utilitza un nucli de Linux real dins d'una màquina virtual lleugera, que Windows gestiona sol |
| Compatibilitat | Alguns programes no funcionen | Quasi tots els programes funcionen |
| Velocitat amb fitxers | Millor si els fitxers estan en el disc de Windows | Millor si els fitxers estan dins de Linux |
| Programes amb finestres | No | Sí |
| Docker | No | Sí, amb Docker Desktop |
| Consum de memòria | Baix | Major |

## 3. Requisits
- **Windows 11**.
- Processador de 64 bits (x64 o ARM64).
- **Virtualització per maquinari** activada en la UEFI. En els equips Intel s'anomena **VT-x** i en els AMD, **AMD-V**.
- Espai lliure en el disc: almenys 1 GB, i més segons els programes que instal·les.

## 4. Instal·lació

### 4.1 Activar WSL
1. Obri **PowerShell com a administrador** i executa:
```powershell
wsl --install
```
Aquesta ordre instal·la WSL 2 i Ubuntu, que és la distribució per defecte.

2. **Reinicia l'equip.**

3. Comprova la instal·lació:
```powershell
wsl --list --verbose
```
Mostra les distribucions instal·lades i la versió de WSL que utilitza cadascuna.

### 4.2 Instal·lar una altra distribució
Pots tindre diverses distribucions alhora. S'instal·len de dues maneres:

- **Des de Microsoft Store**: busca la que vulgues (Debian, Fedora, Kali Linux…) i prem **Obtindre**.

- **Des de PowerShell**: primer, mira quines hi ha disponibles:
```powershell
wsl --list --online
```
  Després, instal·la la que tries, per exemple Debian:
```powershell
wsl --install -d Debian
```

La primera vegada que òbrigues la distribució (la trobaràs en el menú Inici) et demanarà crear un usuari i una contrasenya de Linux. No han de ser els mateixos que en Windows. En escriure la contrasenya no apareix res en la pantalla: és normal.

### 4.3 Triar la versió de WSL
Les distribucions noves ja utilitzen WSL 2. Si en el teu equip no fora així, pots indicar-ho amb:
```powershell
wsl --set-default-version 2
```

Per a passar a WSL 2 una distribució que ja estava instal·lada:
```powershell
wsl --set-version [NomDistribució] 2
```
Per exemple:
```powershell
wsl --set-version Ubuntu 2
```

## 5. Configuració avançada

Res del que seguix és necessari per a les pràctiques. Consulta-ho si ho necessites.

### 5.1 Utilitzar un nucli propi
WSL 2 utilitza un nucli de Linux preparat per Microsoft, que s'actualitza amb `wsl --update`. El codi està publicat en [GitHub](https://github.com/microsoft/WSL2-Linux-Kernel), i qui necessite un nucli diferent pot compilar-lo i indicar-lo en el fitxer `.wslconfig`.

### 5.2 Limitar els recursos
WSL 2 pot arribar a ocupar prou memòria. Per a limitar-la, crea o modifica el fitxer `.wslconfig` en la teua carpeta d'usuari de Windows (`C:\Users\[ElTeuUsuari]\.wslconfig`):

```ini
[wsl2]
memory=4GB    # Limita la memòria RAM a 4 GB
processors=2   # Limita l'ús a 2 nuclis de CPU
swap=1GB       # Limita l'espai de swap a 1 GB
swapFile=C:\\temp\\wsl-swap.vhdx  # Ubicació personalitzada del fitxer de swap
```

Perquè els canvis tinguen efecte, apaga WSL i torna a obrir-lo:
```powershell
wsl --shutdown
```

### 5.3 Accedir als fitxers de Windows des de Linux
Els discos de Windows apareixen dins del directori `/mnt`. Per exemple, `C:\Users` està en `/mnt/c/Users`.

Si tens problemes de permisos amb els fitxers de Windows, torna a muntar el disc indicant que són del teu usuari:
```bash
sudo umount /mnt/c
sudo mount -t drvfs C: /mnt/c -o uid=$(id -u),gid=$(id -g)
```

### 5.4 Utilitzar Docker amb WSL
1. Instal·la [Docker Desktop](https://www.docker.com/products/docker-desktop/) en Windows.
2. En Docker Desktop, entra en **Settings > Resources > WSL Integration** i activa la teua distribució.
3. Comprova-ho des del terminal de Linux:
```bash
docker --version
```
Si apareix la versió de Docker, està ben configurat.

### 5.5 Programes amb finestres
En **Windows 11** no cal configurar res: els programes de Linux amb finestres s'obrin directament (la funció s'anomena **WSLg**).

En versions antigues de Windows 10 calia instal·lar en Windows un *servidor X*, el programa que dibuixa les finestres de Linux, com [VcXsrv](https://sourceforge.net/projects/vcxsrv/), [X410](https://x410.dev/) o [GWSL](https://www.microsoft.com/store/productId/9NL6KD1H33V3). A més, calia afegir aquestes línies al fitxer `~/.bashrc`:
```bash
export DISPLAY=$(grep -m 1 nameserver /etc/resolv.conf | awk '{print $2}'):0.0
export LIBGL_ALWAYS_INDIRECT=1
```
I tornar a carregar-lo:
```bash
source ~/.bashrc
```
Per a provar-ho, instal·la un programa xicotet amb finestra, com els de `x11-apps`:
```bash
sudo apt update && sudo apt install x11-apps
```
I executa:
```bash
xeyes
```
Apareixerà una finestra amb dos ulls que seguixen el ratolí.

## 6. Ordres principals

### 6.1 En PowerShell (Windows)

| Ordre                                    | Descripció                                                                                         |
|------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `wsl --install`                          | Instal·la WSL i la distribució per defecte (Ubuntu).                                                |
| `wsl --list --verbose`                   | Llista les distribucions instal·lades i la seua versió de WSL.                                           |
| `wsl --list --online`                    | Llista les distribucions disponibles per a instal·lar.                                              |
| `wsl --install -d [Distribució]`        | Instal·la una distribució específica de Linux.                                                     |
| `wsl --unregister [Distribució]`        | Desinstal·la una distribució i **esborra tots els seus fitxers**.                                  |
| `wsl --set-default [Distribució]`      | Establix la distribució predeterminada.                                                         |
| `wsl --set-version [Distribució] [Versió]` | Canvia la versió de WSL (1 o 2) d'una distribució.                                           |
| `wsl --set-default-version [Versió]`   | Establix la versió predeterminada de WSL per a les distribucions noves.                             |
| `wsl --shutdown`                         | Apaga totes les distribucions de WSL.                                                             |
| `wsl --update`                           | Actualitza el kernel de WSL 2.                                                                       |
| `wsl -l -v`                              | Llista les distribucions instal·lades amb detalls.                                                  |
| `wsl -t [Distribució]`                  | Atura una distribució específica.                                                              |
| `wsl -d [Distribució]`                  | Inicia una distribució específica.                                                               |

### 6.2 Dins de Linux

| Ordre                                    | Descripció                                                                                         |
|------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `sudo apt update && sudo apt upgrade -y` | Actualitza els paquets en distribucions basades en Debian/Ubuntu.                                  |
| `sudo dnf update -y`                     | Actualitza els paquets en distribucions basades en Fedora.                                         |
| `wslpath [RutaWindows]`                  | Convertix una ruta de Windows en una ruta de WSL (p. ex. `wslpath "C:\Users"` → `/mnt/c/Users`).        |
| `explorer.exe .`                         | Obri l'explorador de fitxers de Windows en la carpeta actual de WSL.                              |
| `code .`                                 | Obri Visual Studio Code en la carpeta actual de WSL (requerix VS Code amb l'extensió *Remote - WSL*). |
| `ping [IP/Domini]`                      | Prova la connectivitat de xarxa des de WSL.                                                           |
| `ip addr`                                | Mostra l'adreça IP de la interfície de xarxa de WSL.                                              |
| `cat /etc/os-release`                    | Mostra informació sobre la distribució de Linux instal·lada.                                     |
| `df -h`                                  | Mostra l'ús de l'espai en disc en WSL.                                                        |
| `free -h`                                | Mostra l'ús de memòria RAM en WSL.                                                              |
| `htop`                                   | Mostra un monitor de processos interactiu (requerix instal·lació: `sudo apt install htop`).       |
