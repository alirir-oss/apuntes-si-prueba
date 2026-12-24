---
title: 11. WSL
weight: 11
---

# 11. Windows Subsystem for Linux (WSL)

## 1. ¿Qué es WSL?
**WSL** (*Windows Subsystem for Linux*, subsistema de Windows para Linux) es una función de Windows que permite usar una terminal y programas de Linux sin salir de Windows. No hace falta instalar Linux en otra partición ni crear una máquina virtual a mano.

### Para qué sirve
- Ejecutar programas de Linux desde Windows casi a la misma velocidad que en un equipo con Linux.
- Usar las herramientas habituales de desarrollo (`git`, `docker`, `python`, Node.js…) en un entorno Linux, que es el que tendrán la mayoría de los servidores.
- Abrir los archivos de Windows desde Linux y al revés.
- En WSL 2, ejecutar también programas de Linux con ventanas y aprovechar la tarjeta gráfica.

## 2. Versiones de WSL
Hay dos versiones, que funcionan de forma muy distinta. La actual es **WSL 2**, y es la que usaremos:

| | WSL 1 | WSL 2 |
| --- | --- | --- |
| Cómo funciona | Traduce las peticiones de los programas de Linux al núcleo de Windows | Usa un núcleo de Linux real dentro de una máquina virtual ligera, que Windows gestiona solo |
| Compatibilidad | Algunos programas no funcionan | Casi todos los programas funcionan |
| Velocidad con archivos | Mejor si los archivos están en el disco de Windows | Mejor si los archivos están dentro de Linux |
| Programas con ventanas | No | Sí |
| Docker | No | Sí, con Docker Desktop |
| Consumo de memoria | Bajo | Mayor |

## 3. Requisitos
- **Windows 11**.
- Procesador de 64 bits (x64 o ARM64).
- **Virtualización por hardware** activada en la UEFI. En los equipos Intel se llama **VT-x** y en los AMD, **AMD-V**.
- Espacio libre en el disco: al menos 1 GB, y más según los programas que instales.

## 4. Instalación

### 4.1 Activar WSL
1. Abre **PowerShell como administrador** y ejecuta:
```powershell
wsl --install
```
Esta orden instala WSL 2 y Ubuntu, que es la distribución por defecto.

2. **Reinicia el equipo.**

3. Comprueba la instalación:
```powershell
wsl --list --verbose
```
Muestra las distribuciones instaladas y la versión de WSL que usa cada una.

### 4.2 Instalar otra distribución
Puedes tener varias distribuciones a la vez. Se instalan de dos formas:

- **Desde Microsoft Store**: busca la que quieras (Debian, Fedora, Kali Linux…) y pulsa **Obtener**.

- **Desde PowerShell**: primero, mira cuáles hay disponibles:
```powershell
wsl --list --online
```
  Después, instala la que elijas, por ejemplo Debian:
```powershell
wsl --install -d Debian
```

La primera vez que abras la distribución (la encontrarás en el menú Inicio) te pedirá crear un usuario y una contraseña de Linux. No tienen que ser los mismos que en Windows. Al escribir la contraseña no aparece nada en la pantalla: es normal.

### 4.3 Elegir la versión de WSL
Las distribuciones nuevas ya usan WSL 2. Si en tu equipo no fuera así, puedes indicarlo con:
```powershell
wsl --set-default-version 2
```

Para pasar a WSL 2 una distribución que ya estaba instalada:
```powershell
wsl --set-version [NombreDistribución] 2
```
Por ejemplo:
```powershell
wsl --set-version Ubuntu 2
```

## 5. Configuración avanzada

Nada de lo que sigue es necesario para las prácticas. Consúltalo si lo necesitas.

### 5.1 Usar un núcleo propio
WSL 2 usa un núcleo de Linux preparado por Microsoft, que se actualiza con `wsl --update`. El código está publicado en [GitHub](https://github.com/microsoft/WSL2-Linux-Kernel), y quien necesite un núcleo distinto puede compilarlo e indicarlo en el archivo `.wslconfig`.

### 5.2 Limitar los recursos
WSL 2 puede llegar a ocupar bastante memoria. Para limitarla, crea o modifica el archivo `.wslconfig` en tu carpeta de usuario de Windows (`C:\Users\[TuUsuario]\.wslconfig`):

```ini
[wsl2]
memory=4GB    # Limita la memoria RAM a 4 GB
processors=2   # Limita el uso a 2 núcleos de CPU
swap=1GB       # Limita el espacio de swap a 1 GB
swapFile=C:\\temp\\wsl-swap.vhdx  # Ubicación personalizada del archivo de swap
```

Para que los cambios tengan efecto, apaga WSL y vuelve a abrirlo:
```powershell
wsl --shutdown
```

### 5.3 Acceder a los archivos de Windows desde Linux
Los discos de Windows aparecen dentro del directorio `/mnt`. Por ejemplo, `C:\Users` está en `/mnt/c/Users`.

Si tienes problemas de permisos con los archivos de Windows, vuelve a montar el disco indicando que son de tu usuario:
```bash
sudo umount /mnt/c
sudo mount -t drvfs C: /mnt/c -o uid=$(id -u),gid=$(id -g)
```

### 5.4 Usar Docker con WSL
1. Instala [Docker Desktop](https://www.docker.com/products/docker-desktop/) en Windows.
2. En Docker Desktop, entra en **Settings > Resources > WSL Integration** y activa tu distribución.
3. Compruébalo desde la terminal de Linux:
```bash
docker --version
```
Si aparece la versión de Docker, está bien configurado.

### 5.5 Programas con ventanas
En **Windows 11** no hay que configurar nada: los programas de Linux con ventanas se abren directamente (la función se llama **WSLg**).

En versiones antiguas de Windows 10 hacía falta instalar en Windows un *servidor X*, el programa que dibuja las ventanas de Linux, como [VcXsrv](https://sourceforge.net/projects/vcxsrv/), [X410](https://x410.dev/) o [GWSL](https://www.microsoft.com/store/productId/9NL6KD1H33V3). Además, había que añadir estas líneas al archivo `~/.bashrc`:
```bash
export DISPLAY=$(grep -m 1 nameserver /etc/resolv.conf | awk '{print $2}'):0.0
export LIBGL_ALWAYS_INDIRECT=1
```
Y volver a cargarlo:
```bash
source ~/.bashrc
```
Para probarlo, instala un programa pequeño con ventana, como los de `x11-apps`:
```bash
sudo apt update && sudo apt install x11-apps
```
Y ejecuta:
```bash
xeyes
```
Aparecerá una ventana con dos ojos que siguen al ratón.

## 6. Órdenes principales

### 6.1 En PowerShell (Windows)

| Orden                                    | Descripción                                                                                         |
|------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `wsl --install`                          | Instala WSL y la distribución por defecto (Ubuntu).                                                |
| `wsl --list --verbose`                   | Lista las distribuciones instaladas y su versión de WSL.                                           |
| `wsl --list --online`                    | Lista las distribuciones disponibles para instalar.                                              |
| `wsl --install -d [Distribución]`        | Instala una distribución específica de Linux.                                                     |
| `wsl --unregister [Distribución]`        | Desinstala una distribución y **borra todos sus archivos**.                                       |
| `wsl --set-default [Distribución]`      | Establece la distribución predeterminada.                                                         |
| `wsl --set-version [Distribución] [Versión]` | Cambia la versión de WSL (1 o 2) para una distribución.                                           |
| `wsl --set-default-version [Versión]`   | Establece la versión predeterminada de WSL para nuevas distribuciones.                             |
| `wsl --shutdown`                         | Apaga todas las distribuciones de WSL.                                                             |
| `wsl --update`                           | Actualiza el kernel de WSL 2.                                                                       |
| `wsl -l -v`                              | Lista las distribuciones instaladas con detalles.                                                  |
| `wsl -t [Distribución]`                  | Detiene una distribución específica.                                                              |
| `wsl -d [Distribución]`                  | Inicia una distribución específica.                                                               |

### 6.2 Dentro de Linux

| Orden                                    | Descripción                                                                                         |
|------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `sudo apt update && sudo apt upgrade -y` | Actualiza los paquetes en distribuciones basadas en Debian/Ubuntu.                                  |
| `sudo dnf update -y`                     | Actualiza los paquetes en distribuciones basadas en Fedora.                                         |
| `wslpath [RutaWindows]`                  | Convierte una ruta de Windows a una ruta de WSL (ej. `wslpath "C:\Users"` → `/mnt/c/Users`).        |
| `explorer.exe .`                         | Abre el explorador de archivos de Windows en la carpeta actual de WSL.                              |
| `code .`                                 | Abre Visual Studio Code en la carpeta actual de WSL (requiere VS Code con la extensión *Remote - WSL*). |
| `ping [IP/Dominio]`                      | Prueba la conectividad de red desde WSL.                                                           |
| `ip addr`                                | Muestra la dirección IP de la interfaz de red de WSL.                                              |
| `cat /etc/os-release`                    | Muestra información sobre la distribución de Linux instalada.                                     |
| `df -h`                                  | Muestra el uso del espacio en disco en WSL.                                                        |
| `free -h`                                | Muestra el uso de memoria RAM en WSL.                                                              |
| `htop`                                   | Muestra un monitor de procesos interactivo (requiere instalación: `sudo apt install htop`).       |
