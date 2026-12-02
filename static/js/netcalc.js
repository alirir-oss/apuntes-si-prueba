/* Calculadora y autoevaluación de redes IPv4/IPv6 · Sistemas Informáticos (0483) · Unidad 5 */
// CORE-START
/* =====================================================================
 * Núcleo de cálculo IPv4 / IPv6 (sin dependencias).
 * Todas las direcciones IPv4 se manejan como enteros sin signo de 32 bits
 * almacenados en Number (0 … 4294967295). Se evitan los operadores de bits
 * cuando el resultado puede superar 2^31, para no tener problemas de signo.
 * ===================================================================== */
const NetCore = (() => {
  const TWO32 = 4294967296;

  /** Convierte "a.b.c.d" en entero; devuelve null si no es válida. */
  function parseIPv4(text) {
    const s = String(text).trim();
    if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) return null;
    const parts = s.split(".").map(Number);
    if (parts.some((p) => p > 255)) return null;
    return ((parts[0] * 256 + parts[1]) * 256 + parts[2]) * 256 + parts[3];
  }

  /** Convierte un entero de 32 bits en "a.b.c.d". */
  function ipv4ToString(n) {
    return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  }

  /** Representación binaria por octetos: "11000000.10101000…". */
  function ipv4ToBinary(n) {
    return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
      .map((o) => o.toString(2).padStart(8, "0"))
      .join(".");
  }

  /** Tamaño del bloque (número de direcciones) de un prefijo. */
  function blockSize(prefix) {
    return 2 ** (32 - prefix);
  }

  /** Máscara como entero a partir de la longitud de prefijo (0-32). */
  function maskFromPrefix(prefix) {
    return TWO32 - blockSize(prefix);
  }

  /** Longitud de prefijo a partir de una máscara; null si no es contigua. */
  function prefixFromMask(mask) {
    for (let p = 0; p <= 32; p++) if (maskFromPrefix(p) === mask) return p;
    return null;
  }

  /**
   * Interpreta "IP/prefijo", "IP/máscara", "IP máscara" o "IP" + máscara aparte.
   * Devuelve { ip, prefix } o { error }.
   */
  function parseCidr(text, maskText) {
    let s = String(text).trim().replace(/\s+/g, " ");
    let ipPart = s;
    let maskPart = maskText ? String(maskText).trim() : "";
    const m = s.match(/^([^/\s]+)\s*[/\s]\s*(\S+)$/);
    if (m) {
      ipPart = m[1];
      maskPart = m[2];
    }
    const ip = parseIPv4(ipPart);
    if (ip === null) return { error: "ip" };
    if (maskPart === "") return { error: "mask" };
    let prefix;
    if (/^\/?\d{1,2}$/.test(maskPart)) {
      prefix = Number(maskPart.replace("/", ""));
      if (prefix > 32) return { error: "mask" };
    } else {
      const mask = parseIPv4(maskPart);
      prefix = mask === null ? null : prefixFromMask(mask);
      if (prefix === null) return { error: "mask" };
    }
    return { ip, prefix };
  }

  /** Clase histórica según el primer octeto. */
  function classOf(ip) {
    const o = ip >>> 24;
    if (o < 128) return "A";
    if (o < 192) return "B";
    if (o < 224) return "C";
    if (o < 240) return "D";
    return "E";
  }

  /** Ámbito de una dirección: clave que se traduce en la interfaz. */
  function scopeOf(ip) {
    const inNet = (net, p) => ip - (ip % blockSize(p)) === parseIPv4(net);
    if (inNet("0.0.0.0", 8)) return "reserved0";
    if (inNet("127.0.0.0", 8)) return "loopback";
    if (inNet("10.0.0.0", 8)) return "private";
    if (inNet("172.16.0.0", 12)) return "private";
    if (inNet("192.168.0.0", 16)) return "private";
    if (inNet("169.254.0.0", 16)) return "apipa";
    if (inNet("100.64.0.0", 10)) return "cgnat";
    if (ip === TWO32 - 1) return "broadcast";
    if (inNet("224.0.0.0", 4)) return "multicast";
    if (inNet("240.0.0.0", 4)) return "experimental";
    return "public";
  }

  /** Datos completos de una dirección con su prefijo. */
  function ipv4Info(ip, prefix) {
    const size = blockSize(prefix);
    const net = ip - (ip % size);
    const bc = net + size - 1;
    const hosts = Math.max(size - 2, 0);
    const role = prefix >= 31 ? "host" : ip === net ? "network" : ip === bc ? "broadcast" : "host";
    return {
      ip, prefix, net, bc, size, hosts, role,
      mask: maskFromPrefix(prefix),
      first: hosts > 0 ? net + 1 : null,
      last: hosts > 0 ? bc - 1 : null,
      cls: classOf(ip),
      scope: scopeOf(ip),
    };
  }

  /** Menor número de bits de host h tal que 2^h − 2 ≥ equipos (mínimo 2). */
  function hostBitsFor(hostsNeeded) {
    let h = 2;
    while (2 ** h - 2 < hostsNeeded) h++;
    return h;
  }

  /** Menor número de bits n tal que 2^n ≥ subredes. */
  function subnetBitsFor(count) {
    let n = 0;
    while (2 ** n < count) n++;
    return n;
  }

  /**
   * Subnetting de máscara fija.
   * mode = "count" (número de subredes) o "hosts" (equipos por subred).
   */
  function subnetting(netIp, prefix, mode, value) {
    const base = netIp - (netIp % blockSize(prefix));
    let newPrefix;
    if (mode === "count") newPrefix = prefix + subnetBitsFor(value);
    else newPrefix = 32 - hostBitsFor(value);
    if (newPrefix > 30 || newPrefix < prefix) return { error: "nofit", base, prefix };
    const bits = newPrefix - prefix;
    return {
      base, prefix, newPrefix, bits,
      count: 2 ** bits,
      hostsPer: blockSize(newPrefix) - 2,
      step: blockSize(newPrefix),
      mask: maskFromPrefix(newPrefix),
    };
  }

  /** Subred número k (empezando en 1) de un subnetting. */
  function nthSubnet(base, newPrefix, k) {
    return ipv4Info(base + (k - 1) * blockSize(newPrefix), newPrefix);
  }

  /** Convierte un intervalo [start, end] en la lista mínima de bloques CIDR. */
  function rangeToCidrs(start, end) {
    const out = [];
    let cur = start;
    while (cur <= end) {
      let p = 32;
      while (p > 0) {
        const size = blockSize(p - 1);
        if (cur % size !== 0 || cur + size - 1 > end) break;
        p--;
      }
      out.push({ net: cur, prefix: p });
      cur += blockSize(p);
    }
    return out;
  }

  /**
   * VLSM: reparte la red base entre las necesidades indicadas.
   * reqs = [{ name, hosts }]. Devuelve filas ordenadas de mayor a menor.
   */
  function vlsm(netIp, prefix, reqs) {
    const base = netIp - (netIp % blockSize(prefix));
    const end = base + blockSize(prefix) - 1;
    const sorted = reqs
      .map((r, i) => ({ ...r, i }))
      .sort((a, b) => b.hosts - a.hosts || a.i - b.i);
    let cursor = base;
    const rows = [];
    for (const r of sorted) {
      const h = hostBitsFor(r.hosts);
      const p = 32 - h;
      const size = blockSize(p);
      if (p < prefix) return { error: "toobig", rows, base, prefix, req: r };
      cursor = Math.ceil(cursor / size) * size;
      if (cursor + size - 1 > end) return { error: "nofit", rows, base, prefix, req: r };
      rows.push({ name: r.name, hosts: r.hosts, h, ...ipv4Info(cursor, p) });
      cursor += size;
    }
    const free = cursor <= end ? { start: cursor, end, cidrs: rangeToCidrs(cursor, end) } : null;
    const total = sorted.reduce((s, r) => s + r.hosts, 0);
    return { base, prefix, end, rows, free, total, capacity: blockSize(prefix) - 2 };
  }

  /** Comprueba una asignación VLSM propuesta por el alumno. */
  function checkVlsmAnswer(netIp, prefix, reqs, answers) {
    const base = netIp - (netIp % blockSize(prefix));
    const end = base + blockSize(prefix) - 1;
    const results = reqs.map((r, i) => {
      const a = answers[i];
      const expectedPrefix = 32 - hostBitsFor(r.hosts);
      if (!a) return { ok: false, reason: "empty", expectedPrefix };
      const parsed = parseCidr(a);
      if (parsed.error) return { ok: false, reason: "format", expectedPrefix };
      const size = blockSize(parsed.prefix);
      if (parsed.ip % size !== 0) return { ok: false, reason: "notnetwork", expectedPrefix };
      if (parsed.prefix !== expectedPrefix) return { ok: false, reason: "prefix", expectedPrefix };
      if (parsed.ip < base || parsed.ip + size - 1 > end) return { ok: false, reason: "outside", expectedPrefix };
      return { ok: true, start: parsed.ip, end: parsed.ip + size - 1, expectedPrefix };
    });
    // Solapamientos entre las subredes que, por separado, son correctas.
    for (let i = 0; i < results.length; i++) {
      for (let j = i + 1; j < results.length; j++) {
        const a = results[i];
        const b = results[j];
        if (a.start !== undefined && b.start !== undefined && a.start <= b.end && b.start <= a.end) {
          a.ok = false; a.reason = "overlap";
          b.ok = false; b.reason = "overlap";
        }
      }
    }
    return results;
  }

  /** Fusiona intervalos [start, end] solapados o contiguos. */
  function mergeIntervals(list) {
    const s = list.slice().sort((a, b) => a.start - b.start);
    const out = [];
    for (const it of s) {
      const last = out[out.length - 1];
      if (last && it.start <= last.end + 1) last.end = Math.max(last.end, it.end);
      else out.push({ ...it });
    }
    return out;
  }

  /**
   * Supernetting: superred mínima que contiene todas las redes.
   * nets = [{ ip, prefix }]. Indica si la agregación es exacta y qué sobra.
   */
  function supernet(nets) {
    const norm = nets.map((n) => {
      const size = blockSize(n.prefix);
      const net = n.ip - (n.ip % size);
      return { net, prefix: n.prefix, start: net, end: net + size - 1, wasHost: net !== n.ip };
    });
    let p = Math.min(...norm.map((n) => n.prefix));
    const first = norm[0].net;
    const contains = (sp) => {
      const size = blockSize(sp);
      const sn = first - (first % size);
      return norm.every((n) => n.start >= sn && n.end <= sn + size - 1);
    };
    while (p > 0 && !contains(p)) p--;
    const size = blockSize(p);
    const sn = first - (first % size);
    const se = sn + size - 1;
    const covered = mergeIntervals(norm);
    const missing = [];
    let cur = sn;
    for (const c of covered) {
      if (c.start > cur) missing.push(...rangeToCidrs(cur, c.start - 1));
      cur = Math.max(cur, c.end + 1);
    }
    if (cur <= se) missing.push(...rangeToCidrs(cur, se));
    return {
      net: sn, prefix: p, end: se, inputs: norm, missing,
      exact: missing.length === 0,
      hosts: Math.max(size - 2, 0),
      mask: maskFromPrefix(p),
    };
  }

  /* --------------------------------- IPv6 --------------------------------- */

  /** Convierte texto IPv6 en un array de 8 enteros de 16 bits; null si no es válida. */
  function parseIPv6(text) {
    const s = String(text).trim().toLowerCase();
    if (!/^[0-9a-f:]+$/.test(s) || s.includes(":::")) return null;
    const halves = s.split("::");
    if (halves.length > 2) return null;
    const toGroups = (part) => (part === "" ? [] : part.split(":"));
    const left = toGroups(halves[0]);
    const right = halves.length === 2 ? toGroups(halves[1]) : [];
    const all = left.concat(right);
    if (all.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
    let groups;
    if (halves.length === 2) {
      const fill = 8 - left.length - right.length;
      if (fill < 1) return null;
      groups = left.concat(Array(fill).fill("0"), right);
    } else {
      if (left.length !== 8) return null;
      groups = left;
    }
    return groups.map((g) => parseInt(g, 16));
  }

  /** Forma completa: 8 grupos de 4 cifras. */
  function ipv6Expand(groups) {
    return groups.map((g) => g.toString(16).padStart(4, "0")).join(":");
  }

  /** Forma abreviada según el RFC 5952 (la cadena de ceros más larga, la primera si empatan). */
  function ipv6Compress(groups) {
    let bestStart = -1;
    let bestLen = 0;
    for (let i = 0; i < 8; ) {
      if (groups[i] !== 0) { i++; continue; }
      let j = i;
      while (j < 8 && groups[j] === 0) j++;
      if (j - i > bestLen) { bestStart = i; bestLen = j - i; }
      i = j;
    }
    const hex = groups.map((g) => g.toString(16));
    if (bestLen < 2) return hex.join(":");
    const left = hex.slice(0, bestStart).join(":");
    const right = hex.slice(bestStart + bestLen).join(":");
    return left + "::" + right;
  }

  /** Prefijo de red: conserva los primeros "prefix" bits y pone el resto a 0. */
  function ipv6Network(groups, prefix) {
    return groups.map((g, i) => {
      const bitsInGroup = Math.min(Math.max(prefix - i * 16, 0), 16);
      const mask = bitsInGroup === 0 ? 0 : (0xffff << (16 - bitsInGroup)) & 0xffff;
      return g & mask;
    });
  }

  /** Tipo de dirección IPv6: clave que se traduce en la interfaz. */
  function ipv6Type(groups) {
    const g0 = groups[0];
    if (groups.every((g) => g === 0)) return "unspecified";
    if (groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1) return "loopback";
    if ((g0 & 0xff00) === 0xff00) return "multicast";
    if ((g0 & 0xffc0) === 0xfe80) return "linklocal";
    if ((g0 & 0xfe00) === 0xfc00) return "ula";
    if ((g0 & 0xe000) === 0x2000) return "global";
    return "other";
  }

  /** Convierte una MAC en sus 6 bytes; admite ":", "-", "." o sin separadores. */
  function parseMac(text) {
    const hex = String(text).trim().toLowerCase().replace(/[^0-9a-f]/g, "");
    if (hex.length !== 12 || !/^[0-9a-f:.\-\s]+$/i.test(String(text).trim())) return null;
    const bytes = [];
    for (let i = 0; i < 12; i += 2) bytes.push(parseInt(hex.slice(i, i + 2), 16));
    return bytes;
  }

  /** Dirección link-local por EUI-64 a partir de la MAC. */
  function eui64(bytes) {
    const b = bytes.slice();
    const flipped = b[0] ^ 0x02;
    const e = [flipped, b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]];
    const groups = [0xfe80, 0, 0, 0];
    for (let i = 0; i < 8; i += 2) groups.push(e[i] * 256 + e[i + 1]);
    return { groups, firstByte: b[0], flipped, eui: e };
  }

  return {
    parseIPv4, ipv4ToString, ipv4ToBinary, blockSize, maskFromPrefix, prefixFromMask,
    parseCidr, classOf, scopeOf, ipv4Info, hostBitsFor, subnetBitsFor, subnetting,
    nthSubnet, rangeToCidrs, vlsm, checkVlsmAnswer, supernet,
    parseIPv6, ipv6Expand, ipv6Compress, ipv6Network, ipv6Type, parseMac, eui64,
  };
})();
// CORE-END

/* =====================================================================
 * Interfaz de la calculadora y autoevaluación de redes.
 * Se monta en cada <div class="netcalc" data-lang="es|val">.
 * ===================================================================== */
(function () {
  "use strict";
  const C = NetCore;
  const S = C.ipv4ToString;

  /* ------------------------------ Textos ------------------------------ */
  const I18N = {
    es: {
      tabs: { range: "Rango de una IP", subnet: "Subnetting", vlsm: "VLSM", super: "Supernetting", v6: "IPv6" },
      calc: "Calcular", practice: "Practicar", check: "Comprobar", solution: "Ver solución", next: "Nuevo ejercicio",
      score: (ok, n) => `Correctos a la primera: <b>${ok}</b> de <b>${n}</b>`,
      allOk: "¡Todo correcto!", someBad: "Revisa los campos marcados en rojo.",
      revealed: "Solución mostrada: este ejercicio ya no cuenta.",
      ipMask: "Dirección IP y máscara", ipMaskPh: "172.16.45.200/20  o  172.16.45.200 255.255.240.0",
      errIp: "La dirección IP no es válida.", errMask: "La máscara no es válida (usa /0 a /32 o una máscara con unos seguidos).",
      address: "Dirección", cls: "Clase", scope: "Ámbito", mask: "Máscara", binIp: "IP en binario",
      binMask: "Máscara en binario", net: "Dirección de red", bc: "Dirección de difusión", first: "Primer equipo",
      last: "Último equipo", hosts: "Número de equipos", role: "La dirección introducida es…", none: "—",
      roles: { network: "la dirección de red (no se asigna a un equipo)", broadcast: "la dirección de difusión (no se asigna a un equipo)", host: "una dirección de equipo válida" },
      scopes: { public: "Pública", private: "Privada (RFC 1918)", loopback: "Especial: loopback", apipa: "Especial: APIPA (link-local)", cgnat: "Especial: CGNAT", multicast: "Especial: multicast (clase D)", experimental: "Especial: experimental (clase E)", reserved0: "Especial: reservada (0.0.0.0/8)", broadcast: "Especial: difusión limitada" },
      scopeSimple: { public: "Pública", private: "Privada", special: "Especial" },
      baseNet: "Red de partida", baseNetPh: "192.168.1.0/24", mode: "Dividir según", byCount: "número de subredes",
      byHosts: "equipos por subred", value: "Valor",
      sumBits: "Bits prestados", sumNewMask: "Nueva máscara", sumCount: "Subredes obtenidas", sumHostsPer: "Equipos por subred",
      sumStep: (s, o) => `${s} en el ${o}.º octeto`, sumStepLbl: "Salto",
      nofit: "No es posible: con esa red no se pueden obtener subredes de ese tamaño (máximo /30).",
      subnetN: "Subred", range: "Rango utilizable", showN: "Ver la subred número", go: "Ver",
      vlsmReqs: "Necesidades (una por línea: nombre y equipos)", vlsmReqsPh: "Aulas 100\nProfesorado 50\nDirección 20\nEnlace 2",
      errReqs: "Escribe al menos una necesidad con un número de equipos.",
      vlsmToobig: (n, h) => `La subred «${n}» (${h} equipos) es más grande que la red de partida.`,
      vlsmNofit: (n, h) => `No cabe la subred «${n}» (${h} equipos): la red de partida no tiene espacio suficiente.`,
      need: "Equipos pedidos", avail: "Equipos posibles", hostBits: "Bits de host", free: "Direcciones libres", noFree: "No quedan direcciones libres.",
      vlsmTotal: (t, c) => `Total pedido: ${t} equipos · capacidad de la red: ${c}`,
      superList: "Redes a agrupar (una por línea o separadas por comas)", superListPh: "192.168.4.0/24\n192.168.5.0/24\n192.168.6.0/24\n192.168.7.0/24",
      errList: (x) => `No se entiende «${x}». Escribe redes como 192.168.1.0/24.`, needTwo: "Escribe al menos dos redes.",
      superNet: "Superred", commonBits: "Bits comunes (marcados en negrita)", exactYes: "Agregación exacta: la superred contiene solo las redes indicadas.",
      exactNo: "Agregación no exacta: la superred incluye también estas direcciones que no estaban en la lista:",
      hostWarn: (x, n) => `«${x}» no es una dirección de red; se usa su red, ${n}.`,
      v6Addr: "Dirección IPv6 (con prefijo opcional)", v6AddrPh: "2001:0db8:0000:0000:0008:0800:200c:417a/64",
      errV6: "La dirección IPv6 no es válida.", v6Short: "Forma abreviada", v6Full: "Forma completa", v6Type: "Tipo",
      v6Net: (p) => `Prefijo de red (/${p})`, macLbl: "Dirección MAC (para EUI-64)", macPh: "00:60:5c:d6:25:a9",
      errMac: "La MAC no es válida (12 cifras hexadecimales).",
      euiSteps: ["Dividir la MAC e insertar ff:fe en el centro", "Invertir el 7.º bit del primer byte", "Añadir el prefijo fe80::"],
      linkLocal: "Dirección link-local",
      v6Types: { global: "Unicast global (pública)", linklocal: "Unicast link-local", ula: "Unique Local (privada)", loopback: "Loopback", unspecified: "No especificada", multicast: "Multicast", other: "Reservada / otra" },
      // Prácticas
      pRange: (x) => `Calcula los datos de la dirección <code>${x}</code>.`,
      fMask: "Máscara (decimal o /n)", fNet: "Dirección de red", fBc: "Dirección de difusión", fFirst: "Primer equipo",
      fLast: "Último equipo", fHosts: "Número de equipos", fCls: "Clase", fScope: "Ámbito",
      pSubCount: (b, n) => `Divide la red <code>${b}</code> en <b>${n}</b> subredes del mismo tamaño.`,
      pSubHosts: (b, h) => `Divide la red <code>${b}</code> en subredes de al menos <b>${h}</b> equipos cada una.`,
      pSubK: (k) => `Para la subred número <b>${k}</b>, indica su dirección de red y su difusión.`,
      fNewMask: "Nueva máscara (decimal o /n)", fCount: "Número de subredes obtenidas", fHostsPer: "Equipos por subred",
      fNetK: (k) => `Red de la subred ${k}`, fBcK: (k) => `Difusión de la subred ${k}`,
      pVlsm: (b) => `Reparte la red <code>${b}</code> con VLSM. Escribe la red de cada subred con su prefijo (por ejemplo, <code>192.168.1.0/25</code>). Se acepta cualquier reparto correcto.`,
      vlsmField: (n, h) => `${n} (${h} equipos)`,
      vlsmWhy: { empty: "Vacío.", format: "Formato no válido.", notnetwork: "No es una dirección de red para ese prefijo.", prefix: (p) => `La máscara justa es /${p}.`, outside: "Se sale de la red de partida.", overlap: "Se solapa con otra subred." },
      pSuper: "Calcula la superred óptima (la máscara más larga) que agrupa estas redes:",
      fSuper: "Superred (red/prefijo)", fExtra: "¿Incluye redes que no están en la lista?", yes: "Sí", no: "No", choose: "Elige…",
      v6Kinds: { compress: "Escribe la forma <b>abreviada</b> de:", expand: "Escribe la forma <b>completa</b> (8 grupos de 4 cifras) de:", prefix: (p) => `Calcula el <b>prefijo de red /${p}</b> de:`, eui: "Calcula la dirección <b>link-local</b> que genera con EUI-64 la MAC:", type: "Indica el <b>tipo</b> de la dirección:" },
      fAnswer: "Respuesta", notShortest: "Es la misma dirección, pero no es la forma más corta.", sameAddrWrongFormat: "Es la misma dirección, pero no está en la forma completa.",
      depts: ["Aulas", "Profesorado", "Administración", "Invitados", "Servidores", "Wi-Fi", "Biblioteca", "Laboratorio"], link: "Enlace",
    },
    val: {
      tabs: { range: "Rang d'una IP", subnet: "Subnetting", vlsm: "VLSM", super: "Supernetting", v6: "IPv6" },
      calc: "Calcular", practice: "Practicar", check: "Comprovar", solution: "Veure solució", next: "Nou exercici",
      score: (ok, n) => `Correctes a la primera: <b>${ok}</b> de <b>${n}</b>`,
      allOk: "Tot correcte!", someBad: "Revisa els camps marcats en roig.",
      revealed: "Solució mostrada: aquest exercici ja no compta.",
      ipMask: "Adreça IP i màscara", ipMaskPh: "172.16.45.200/20  o  172.16.45.200 255.255.240.0",
      errIp: "L'adreça IP no és vàlida.", errMask: "La màscara no és vàlida (utilitza de /0 a /32 o una màscara amb uns seguits).",
      address: "Adreça", cls: "Classe", scope: "Àmbit", mask: "Màscara", binIp: "IP en binari",
      binMask: "Màscara en binari", net: "Adreça de xarxa", bc: "Adreça de difusió", first: "Primer equip",
      last: "Últim equip", hosts: "Nombre d'equips", role: "L'adreça introduïda és…", none: "—",
      roles: { network: "l'adreça de xarxa (no s'assigna a un equip)", broadcast: "l'adreça de difusió (no s'assigna a un equip)", host: "una adreça d'equip vàlida" },
      scopes: { public: "Pública", private: "Privada (RFC 1918)", loopback: "Especial: loopback", apipa: "Especial: APIPA (link-local)", cgnat: "Especial: CGNAT", multicast: "Especial: multicast (classe D)", experimental: "Especial: experimental (classe E)", reserved0: "Especial: reservada (0.0.0.0/8)", broadcast: "Especial: difusió limitada" },
      scopeSimple: { public: "Pública", private: "Privada", special: "Especial" },
      baseNet: "Xarxa de partida", baseNetPh: "192.168.1.0/24", mode: "Dividir segons", byCount: "nombre de subxarxes",
      byHosts: "equips per subxarxa", value: "Valor",
      sumBits: "Bits prestats", sumNewMask: "Nova màscara", sumCount: "Subxarxes obtingudes", sumHostsPer: "Equips per subxarxa",
      sumStep: (s, o) => `${s} en el ${o}r octet`, sumStepLbl: "Salt",
      nofit: "No és possible: amb aquesta xarxa no es poden obtindre subxarxes d'aquesta grandària (màxim /30).",
      subnetN: "Subxarxa", range: "Rang utilitzable", showN: "Veure la subxarxa número", go: "Veure",
      vlsmReqs: "Necessitats (una per línia: nom i equips)", vlsmReqsPh: "Aules 100\nProfessorat 50\nDirecció 20\nEnllaç 2",
      errReqs: "Escriu almenys una necessitat amb un nombre d'equips.",
      vlsmToobig: (n, h) => `La subxarxa «${n}» (${h} equips) és més gran que la xarxa de partida.`,
      vlsmNofit: (n, h) => `No hi cap la subxarxa «${n}» (${h} equips): la xarxa de partida no té prou espai.`,
      need: "Equips demanats", avail: "Equips possibles", hostBits: "Bits de host", free: "Adreces lliures", noFree: "No queden adreces lliures.",
      vlsmTotal: (t, c) => `Total demanat: ${t} equips · capacitat de la xarxa: ${c}`,
      superList: "Xarxes a agrupar (una per línia o separades per comes)", superListPh: "192.168.4.0/24\n192.168.5.0/24\n192.168.6.0/24\n192.168.7.0/24",
      errList: (x) => `No s'entén «${x}». Escriu xarxes com 192.168.1.0/24.`, needTwo: "Escriu almenys dues xarxes.",
      superNet: "Superxarxa", commonBits: "Bits comuns (marcats en negreta)", exactYes: "Agregació exacta: la superxarxa conté només les xarxes indicades.",
      exactNo: "Agregació no exacta: la superxarxa inclou també aquestes adreces que no estaven en la llista:",
      hostWarn: (x, n) => `«${x}» no és una adreça de xarxa; s'utilitza la seua xarxa, ${n}.`,
      v6Addr: "Adreça IPv6 (amb prefix opcional)", v6AddrPh: "2001:0db8:0000:0000:0008:0800:200c:417a/64",
      errV6: "L'adreça IPv6 no és vàlida.", v6Short: "Forma abreujada", v6Full: "Forma completa", v6Type: "Tipus",
      v6Net: (p) => `Prefix de xarxa (/${p})`, macLbl: "Adreça MAC (per a EUI-64)", macPh: "00:60:5c:d6:25:a9",
      errMac: "La MAC no és vàlida (12 xifres hexadecimals).",
      euiSteps: ["Dividir la MAC i inserir ff:fe al centre", "Invertir el 7é bit del primer byte", "Afegir el prefix fe80::"],
      linkLocal: "Adreça link-local",
      v6Types: { global: "Unicast global (pública)", linklocal: "Unicast link-local", ula: "Unique Local (privada)", loopback: "Loopback", unspecified: "No especificada", multicast: "Multicast", other: "Reservada / altra" },
      pRange: (x) => `Calcula les dades de l'adreça <code>${x}</code>.`,
      fMask: "Màscara (decimal o /n)", fNet: "Adreça de xarxa", fBc: "Adreça de difusió", fFirst: "Primer equip",
      fLast: "Últim equip", fHosts: "Nombre d'equips", fCls: "Classe", fScope: "Àmbit",
      pSubCount: (b, n) => `Dividix la xarxa <code>${b}</code> en <b>${n}</b> subxarxes de la mateixa grandària.`,
      pSubHosts: (b, h) => `Dividix la xarxa <code>${b}</code> en subxarxes d'almenys <b>${h}</b> equips cadascuna.`,
      pSubK: (k) => `Per a la subxarxa número <b>${k}</b>, indica la seua adreça de xarxa i la seua difusió.`,
      fNewMask: "Nova màscara (decimal o /n)", fCount: "Nombre de subxarxes obtingudes", fHostsPer: "Equips per subxarxa",
      fNetK: (k) => `Xarxa de la subxarxa ${k}`, fBcK: (k) => `Difusió de la subxarxa ${k}`,
      pVlsm: (b) => `Repartix la xarxa <code>${b}</code> amb VLSM. Escriu la xarxa de cada subxarxa amb el seu prefix (per exemple, <code>192.168.1.0/25</code>). S'accepta qualsevol repartiment correcte.`,
      vlsmField: (n, h) => `${n} (${h} equips)`,
      vlsmWhy: { empty: "Buit.", format: "Format no vàlid.", notnetwork: "No és una adreça de xarxa per a aquest prefix.", prefix: (p) => `La màscara justa és /${p}.`, outside: "Ix de la xarxa de partida.", overlap: "Se solapa amb una altra subxarxa." },
      pSuper: "Calcula la superxarxa òptima (la màscara més llarga) que agrupa aquestes xarxes:",
      fSuper: "Superxarxa (xarxa/prefix)", fExtra: "Inclou xarxes que no estan en la llista?", yes: "Sí", no: "No", choose: "Tria…",
      v6Kinds: { compress: "Escriu la forma <b>abreujada</b> de:", expand: "Escriu la forma <b>completa</b> (8 grups de 4 xifres) de:", prefix: (p) => `Calcula el <b>prefix de xarxa /${p}</b> de:`, eui: "Calcula l'adreça <b>link-local</b> que genera amb EUI-64 la MAC:", type: "Indica el <b>tipus</b> de l'adreça:" },
      fAnswer: "Resposta", notShortest: "És la mateixa adreça, però no és la forma més curta.", sameAddrWrongFormat: "És la mateixa adreça, però no està en la forma completa.",
      depts: ["Aules", "Professorat", "Administració", "Convidats", "Servidors", "Wi-Fi", "Biblioteca", "Laboratori"], link: "Enllaç",
    },
  };

  /* ----------------------------- Utilidades ---------------------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const cidr = (net, p) => `${S(net)}/${p}`;
  const fmtInt = (n) => n.toLocaleString("es-ES");
  const parseInt10 = (s) => {
    const clean = String(s).replace(/[\s.]/g, "");
    return /^\d+$/.test(clean) ? Number(clean) : NaN;
  };
  const maskPrefixFromAnswer = (s) => {
    const v = String(s).trim();
    if (/^\/?\d{1,2}$/.test(v)) return Number(v.replace("/", ""));
    const m = C.parseIPv4(v);
    return m === null ? null : C.prefixFromMask(m);
  };
  /** Binario de 32 bits con una barra después de "cut" bits y los "bold" primeros bits en negrita. */
  function binMarked(n, cut, bold) {
    const bits = C.ipv4ToBinary(n).replace(/\./g, "");
    let out = "";
    for (let i = 0; i < 32; i++) {
      if (i === cut && cut > 0 && cut < 32) out += "|";
      else if (i > 0 && i % 8 === 0) out += ".";
      const b = bits[i];
      out += bold && i < bold ? `<b>${b}</b>` : b;
    }
    return out.replace(/<\/b><b>/g, "");
  }
  const scopeSimple = (scope) => (scope === "public" ? "public" : scope === "private" ? "private" : "special");
  const row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
  const kvTable = (rows) => `<table class="nc-kv"><tbody>${rows.join("")}</tbody></table>`;

  /* --------------------------- Montaje general --------------------------- */
  function mount(root) {
    const t = I18N[root.dataset.lang === "val" ? "val" : "es"];
    const tabs = ["range", "subnet", "vlsm", "super", "v6"];
    root.innerHTML = `
      <div class="nc-tabs" role="tablist">
        ${tabs.map((k, i) => `<button type="button" role="tab" class="nc-tab${i ? "" : " active"}" data-tab="${k}">${t.tabs[k]}</button>`).join("")}
      </div>
      ${tabs.map((k, i) => `
        <div class="nc-panel" data-panel="${k}"${i ? " hidden" : ""}>
          <div class="nc-modes">
            <button type="button" class="nc-mode active" data-mode="calc">${t.calc}</button>
            <button type="button" class="nc-mode" data-mode="practice">${t.practice}</button>
          </div>
          <div class="nc-calc"></div>
          <div class="nc-practice" hidden></div>
        </div>`).join("")}`;

    root.querySelectorAll(".nc-tab").forEach((btn) =>
      btn.addEventListener("click", () => {
        root.querySelectorAll(".nc-tab").forEach((b) => b.classList.toggle("active", b === btn));
        root.querySelectorAll(".nc-panel").forEach((p) => (p.hidden = p.dataset.panel !== btn.dataset.tab));
      }));
    root.querySelectorAll(".nc-panel").forEach((panel) => {
      panel.querySelectorAll(".nc-mode").forEach((btn) =>
        btn.addEventListener("click", () => {
          panel.querySelectorAll(".nc-mode").forEach((b) => b.classList.toggle("active", b === btn));
          panel.querySelector(".nc-calc").hidden = btn.dataset.mode !== "calc";
          panel.querySelector(".nc-practice").hidden = btn.dataset.mode !== "practice";
        }));
    });

    const calcs = { range: calcRange, subnet: calcSubnet, vlsm: calcVlsm, super: calcSuper, v6: calcV6 };
    const gens = { range: genRange, subnet: genSubnet, vlsm: genVlsm, super: genSuper, v6: genV6 };
    for (const k of tabs) {
      const panel = root.querySelector(`[data-panel="${k}"]`);
      calcs[k](panel.querySelector(".nc-calc"), t);
      practice(panel.querySelector(".nc-practice"), t, gens[k]);
    }
  }

  /** Crea un formulario: campos + botón; "run" recibe los valores y devuelve HTML. */
  function form(el, fields, t, run) {
    el.innerHTML = `
      <div class="nc-form">
        ${fields.map((f) => `
          <label class="nc-field${f.wide ? " wide" : ""}"><span>${f.label}</span>
            ${f.type === "textarea"
              ? `<textarea rows="${f.rows || 5}" placeholder="${esc(f.ph || "")}" data-k="${f.k}">${esc(f.value || "")}</textarea>`
              : f.type === "select"
                ? `<select data-k="${f.k}">${f.options.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`
                : `<input type="text" autocomplete="off" spellcheck="false" placeholder="${esc(f.ph || "")}" value="${esc(f.value || "")}" data-k="${f.k}">`}
          </label>`).join("")}
        <button type="button" class="nc-btn nc-run">${t.calc}</button>
      </div>
      <div class="nc-out" aria-live="polite"></div>`;
    const out = el.querySelector(".nc-out");
    const go = () => {
      const vals = {};
      el.querySelectorAll("[data-k]").forEach((i) => (vals[i.dataset.k] = i.value));
      out.innerHTML = run(vals, out);
    };
    el.querySelector(".nc-run").addEventListener("click", go);
    el.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.key === "Enter" && go()));
    go();
  }
  const err = (msg) => `<p class="nc-error">${msg}</p>`;

  /* ------------------------------ Calculadoras ----------------------------- */
  function calcRange(el, t) {
    form(el, [{ k: "ip", label: t.ipMask, ph: t.ipMaskPh, value: "172.16.45.200/20", wide: true }], t, (v) => {
      const p = C.parseCidr(v.ip);
      if (p.error) return err(p.error === "ip" ? t.errIp : t.errMask);
      const i = C.ipv4Info(p.ip, p.prefix);
      const h = 32 - p.prefix;
      return kvTable([
        row(t.address, `<code>${cidr(p.ip, p.prefix)}</code>`),
        row(t.cls, i.cls),
        row(t.scope, t.scopes[i.scope]),
        row(t.mask, `<code>${S(i.mask)}</code> · <code>/${p.prefix}</code>`),
        row(t.binIp, `<code>${binMarked(p.ip, p.prefix, p.prefix)}</code>`),
        row(t.binMask, `<code>${binMarked(i.mask, p.prefix, 0)}</code>`),
        row(t.net, `<code>${S(i.net)}</code>`),
        row(t.bc, `<code>${S(i.bc)}</code>`),
        row(t.first, i.first === null ? t.none : `<code>${S(i.first)}</code>`),
        row(t.last, i.last === null ? t.none : `<code>${S(i.last)}</code>`),
        row(t.hosts, `2<sup>${h}</sup> − 2 = <b>${fmtInt(i.hosts)}</b>`),
        row(t.role, p.prefix >= 31 ? t.none : t.roles[i.role]),
      ]);
    });
  }

  function subnetRows(t, base, newPrefix, ks) {
    return `<table><thead><tr><th>${t.subnetN}</th><th>${t.net}</th><th>${t.range}</th><th>${t.bc}</th></tr></thead><tbody>${ks
      .map((k) => {
        if (k === null) return `<tr><td>…</td><td>…</td><td>…</td><td>…</td></tr>`;
        const s = C.nthSubnet(base, newPrefix, k);
        return `<tr><td>${k}</td><td><code>${cidr(s.net, newPrefix)}</code></td><td><code>${S(s.first)}</code> – <code>${S(s.last)}</code></td><td><code>${S(s.bc)}</code></td></tr>`;
      })
      .join("")}</tbody></table>`;
  }

  function calcSubnet(el, t) {
    form(el, [
      { k: "net", label: t.baseNet, ph: t.baseNetPh, value: "172.16.0.0/16" },
      { k: "mode", label: t.mode, type: "select", options: [["count", t.byCount], ["hosts", t.byHosts]] },
      { k: "val", label: t.value, ph: "8", value: "8" },
    ], t, (v, out) => {
      const p = C.parseCidr(v.net);
      if (p.error) return err(p.error === "ip" ? t.errIp : t.errMask);
      const n = parseInt10(v.val);
      if (!(n >= 1)) return err(t.errReqs);
      const r = C.subnetting(p.ip, p.prefix, v.mode, n);
      if (r.error) return err(t.nofit);
      const octet = Math.min(Math.floor((r.newPrefix - 1) / 8) + 1, 4);
      const stepInOctet = 2 ** ((8 - (r.newPrefix % 8)) % 8);
      const ks = r.count <= 64 ? [...Array(r.count).keys()].map((x) => x + 1) : [1, 2, 3, 4, null, r.count - 1, r.count];
      setTimeout(() => {
        const btn = out.querySelector(".nc-nth button");
        if (!btn) return;
        btn.addEventListener("click", () => {
          const k = parseInt10(out.querySelector(".nc-nth input").value);
          const res = out.querySelector(".nc-nth-out");
          res.innerHTML = k >= 1 && k <= r.count ? subnetRows(t, r.base, r.newPrefix, [k]) : err(`1 – ${fmtInt(r.count)}`);
        });
      });
      return kvTable([
        row(t.sumBits, `${r.bits}`),
        row(t.sumNewMask, `<code>/${r.newPrefix}</code> · <code>${S(r.mask)}</code>`),
        row(t.sumCount, `2<sup>${r.bits}</sup> = <b>${fmtInt(r.count)}</b>`),
        row(t.sumHostsPer, `2<sup>${32 - r.newPrefix}</sup> − 2 = <b>${fmtInt(r.hostsPer)}</b>`),
        row(t.sumStepLbl, t.sumStep(stepInOctet === 1 && r.newPrefix % 8 === 0 ? 1 : stepInOctet, octet)),
      ]) + subnetRows(t, r.base, r.newPrefix, ks) +
        (r.count > 64 ? `<div class="nc-nth"><label>${t.showN} <input type="text" size="8" value="5"></label> <button type="button" class="nc-btn">${t.go}</button><div class="nc-nth-out"></div></div>` : "");
    });
  }

  function parseReqs(text) {
    const reqs = [];
    String(text).split(/\n|;/).forEach((line, i) => {
      const m = line.trim().match(/^(.*?)[\s:=,-]*(\d+)\s*$/);
      if (m) reqs.push({ name: m[1].trim() || `S${i + 1}`, hosts: Number(m[2]) });
    });
    return reqs.filter((r) => r.hosts > 0);
  }

  function vlsmTable(t, res) {
    return `<table><thead><tr><th></th><th>${t.need}</th><th>${t.hostBits}</th><th>${t.avail}</th><th>${t.net}</th><th>${t.range}</th><th>${t.bc}</th></tr></thead><tbody>${res.rows
      .map((r) => `<tr><td>${esc(r.name)}</td><td>${r.hosts}</td><td>${r.h}</td><td>${fmtInt(r.hosts === 0 ? 0 : 2 ** r.h - 2)}</td><td><code>${cidr(r.net, r.prefix)}</code></td><td><code>${S(r.first)}</code> – <code>${S(r.last)}</code></td><td><code>${S(r.bc)}</code></td></tr>`)
      .join("")}</tbody></table>`;
  }

  function calcVlsm(el, t) {
    form(el, [
      { k: "net", label: t.baseNet, ph: t.baseNetPh, value: "192.168.1.0/24" },
      { k: "reqs", label: t.vlsmReqs, ph: t.vlsmReqsPh, value: t.vlsmReqsPh, type: "textarea", wide: true },
    ], t, (v) => {
      const p = C.parseCidr(v.net);
      if (p.error) return err(p.error === "ip" ? t.errIp : t.errMask);
      const reqs = parseReqs(v.reqs);
      if (!reqs.length) return err(t.errReqs);
      const res = C.vlsm(p.ip, p.prefix, reqs);
      if (res.error) return (res.rows.length ? vlsmTable(t, res) : "") + err((res.error === "toobig" ? t.vlsmToobig : t.vlsmNofit)(esc(res.req.name), res.req.hosts));
      return `<p>${t.vlsmTotal(fmtInt(res.total), fmtInt(res.capacity))}</p>` + vlsmTable(t, res) +
        `<p><b>${t.free}:</b> ${res.free ? `<code>${S(res.free.start)}</code> – <code>${S(res.free.end)}</code> (${res.free.cidrs.map((c) => `<code>${cidr(c.net, c.prefix)}</code>`).join(", ")})` : t.noFree}</p>`;
    });
  }

  function parseNetList(text) {
    const items = String(text).split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
    const nets = [];
    for (const it of items) {
      const p = C.parseCidr(it);
      if (p.error) return { error: it };
      nets.push({ ...p, text: it });
    }
    return { nets };
  }

  function superOutput(t, r, showWarnings) {
    const warn = showWarnings ? r.inputs.filter((n) => n.wasHost).map((n, i) => `<p class="nc-note">${t.hostWarn(esc(n.text || ""), cidr(n.net, n.prefix))}</p>`).join("") : "";
    const bin = `<table><thead><tr><th></th><th>${t.commonBits}</th></tr></thead><tbody>${r.inputs
      .map((n) => `<tr><td><code>${cidr(n.net, n.prefix)}</code></td><td><code>${binMarked(n.net, r.prefix, r.prefix)}</code></td></tr>`)
      .join("")}<tr><td><b>${t.superNet}</b></td><td><code>${binMarked(r.net, r.prefix, r.prefix)}</code></td></tr></tbody></table>`;
    const summary = kvTable([
      row(t.superNet, `<b><code>${cidr(r.net, r.prefix)}</code></b>`),
      row(t.mask, `<code>${S(r.mask)}</code>`),
      row(t.range, r.hosts ? `<code>${S(r.net + 1)}</code> – <code>${S(r.end - 1)}</code>` : t.none),
      row(t.bc, `<code>${S(r.end)}</code>`),
      row(t.hosts, `2<sup>${32 - r.prefix}</sup> − 2 = <b>${fmtInt(r.hosts)}</b>`),
    ]);
    const shown = r.missing.slice(0, 32).map((m) => `<code>${cidr(m.net, m.prefix)}</code>`).join(", ");
    const exact = r.exact
      ? `<p class="nc-ok">✔ ${t.exactYes}</p>`
      : `<p class="nc-bad">✘ ${t.exactNo} ${shown}${r.missing.length > 32 ? " …" : ""}</p>`;
    return warn + bin + summary + exact;
  }

  function calcSuper(el, t) {
    form(el, [{ k: "list", label: t.superList, ph: t.superListPh, value: t.superListPh, type: "textarea", wide: true }], t, (v) => {
      const l = parseNetList(v.list);
      if (l.error) return err(t.errList(esc(l.error)));
      if (l.nets.length < 2) return err(t.needTwo);
      const r = C.supernet(l.nets);
      r.inputs.forEach((n, i) => (n.text = l.nets[i].text));
      return superOutput(t, r, true);
    });
  }

  function calcV6(el, t) {
    el.innerHTML = `<div class="nc-v6a"></div><hr><div class="nc-v6b"></div>`;
    form(el.querySelector(".nc-v6a"), [{ k: "a", label: t.v6Addr, ph: t.v6AddrPh, value: "2001:0db8:0000:0000:0008:0800:200c:417a/64", wide: true }], t, (v) => {
      const [addr, pfx] = v.a.trim().split("/");
      const g = C.parseIPv6(addr);
      const p = pfx === undefined || pfx === "" ? 64 : Number(pfx);
      if (!g || !(p >= 0 && p <= 128)) return err(t.errV6);
      return kvTable([
        row(t.v6Short, `<code>${C.ipv6Compress(g)}</code>`),
        row(t.v6Full, `<code>${C.ipv6Expand(g)}</code>`),
        row(t.v6Type, t.v6Types[C.ipv6Type(g)]),
        row(t.v6Net(p), `<code>${C.ipv6Compress(C.ipv6Network(g, p))}/${p}</code>`),
      ]);
    });
    form(el.querySelector(".nc-v6b"), [{ k: "m", label: t.macLbl, ph: t.macPh, value: "00:60:5c:d6:25:a9" }], t, (v) => {
      const b = C.parseMac(v.m);
      if (!b) return err(t.errMac);
      const r = C.eui64(b);
      const h2 = (x) => x.toString(16).padStart(2, "0");
      const e = r.eui.map(h2);
      return kvTable([
        row(`1. ${t.euiSteps[0]}`, `<code>${h2(b[0])}:${e[1]}:${e[2]}:<b>ff:fe</b>:${e.slice(5).join(":")}</code>`),
        row(`2. ${t.euiSteps[1]}`, `<code>${h2(b[0])}</code> = <code>${b[0].toString(2).padStart(8, "0")}</code> → <code>${r.flipped.toString(2).padStart(8, "0")}</code> = <code>${h2(r.flipped)}</code>`),
        row(`3. ${t.euiSteps[2]}`, `<code>fe80::${C.ipv6Expand(r.groups).split(":").slice(4).join(":")}</code>`),
        row(t.linkLocal, `<b><code>${C.ipv6Compress(r.groups)}</code></b>`),
      ]);
    });
  }

  /* ----------------------------- Autoevaluación ---------------------------- */
  /**
   * Motor común: gen() devuelve { statement, fields:[{k,label,type,options}], check(values)->{k:{ok,msg}}, solution }.
   */
  function practice(el, t, gen) {
    let ex = null;
    let checked = false;
    let revealed = false;
    let ok1 = 0;
    let total = 0;
    el.innerHTML = `<div class="nc-ex"></div>
      <div class="nc-actions">
        <button type="button" class="nc-btn nc-check">${t.check}</button>
        <button type="button" class="nc-btn nc-sec nc-sol">${t.solution}</button>
        <button type="button" class="nc-btn nc-sec nc-new">${t.next}</button>
      </div>
      <div class="nc-feedback" aria-live="polite"></div>
      <div class="nc-solution" hidden></div>
      <p class="nc-score"></p>`;
    const box = el.querySelector(".nc-ex");
    const fb = el.querySelector(".nc-feedback");
    const sol = el.querySelector(".nc-solution");
    const score = el.querySelector(".nc-score");
    const updScore = () => (score.innerHTML = t.score(ok1, total));

    function render() {
      ex = gen(t);
      checked = false;
      revealed = false;
      fb.innerHTML = "";
      sol.hidden = true;
      sol.innerHTML = "";
      box.innerHTML = `<div class="nc-statement">${ex.statement}</div><div class="nc-form">${ex.fields
        .map((f) => `<label class="nc-field${f.wide ? " wide" : ""}"><span>${f.label}</span>${
          f.type === "select"
            ? `<select data-k="${f.k}"><option value="">${t.choose}</option>${f.options.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`
            : `<input type="text" autocomplete="off" spellcheck="false" data-k="${f.k}">`
        }<small class="nc-msg"></small></label>`)
        .join("")}</div>`;
      box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => e.key === "Enter" && doCheck()));
      updScore();
    }

    function doCheck() {
      const vals = {};
      box.querySelectorAll("[data-k]").forEach((i) => (vals[i.dataset.k] = i.value.trim()));
      const res = ex.check(vals);
      let all = true;
      box.querySelectorAll("[data-k]").forEach((i) => {
        const r = res[i.dataset.k] || { ok: false };
        const lab = i.closest(".nc-field");
        lab.classList.toggle("ok", r.ok);
        lab.classList.toggle("bad", !r.ok);
        lab.querySelector(".nc-msg").textContent = r.ok ? "✔" : `✘ ${r.msg || ""}`;
        if (!r.ok) all = false;
      });
      if (!checked && !revealed) {
        total++;
        if (all) ok1++;
      }
      checked = true;
      fb.innerHTML = all ? `<p class="nc-ok">✔ ${t.allOk}</p>` : `<p class="nc-bad">${t.someBad}</p>`;
      updScore();
    }

    el.querySelector(".nc-check").addEventListener("click", doCheck);
    el.querySelector(".nc-sol").addEventListener("click", () => {
      if (!checked && !revealed) total++;
      revealed = true;
      sol.hidden = false;
      sol.innerHTML = ex.solution + (checked ? "" : `<p class="nc-note">${t.revealed}</p>`);
      updScore();
    });
    el.querySelector(".nc-new").addEventListener("click", render);
    render();
  }

  // Comprobadores reutilizables
  const isIp = (a, n) => ({ ok: C.parseIPv4(a) === n });
  const isMask = (a, p) => ({ ok: maskPrefixFromAnswer(a) === p });
  const isInt = (a, n) => ({ ok: parseInt10(a) === n });
  const isCidr = (a, net, p) => {
    const r = C.parseCidr(a);
    return { ok: !r.error && r.ip === net && r.prefix === p };
  };

  /** Dirección aleatoria con más probabilidad de rangos privados y de clase C. */
  function randomIp() {
    const r = Math.random();
    if (r < 0.2) return C.parseIPv4(`192.168.${rnd(0, 255)}.${rnd(0, 255)}`);
    if (r < 0.35) return C.parseIPv4(`172.${rnd(16, 31)}.${rnd(0, 255)}.${rnd(0, 255)}`);
    if (r < 0.45) return C.parseIPv4(`10.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(0, 255)}`);
    let o1;
    do o1 = rnd(1, 223); while (o1 === 127 || o1 === 10);
    return C.parseIPv4(`${o1}.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(0, 255)}`);
  }

  function genRange(t) {
    const ip = randomIp();
    const p = pick([8, 12, 14, 16, 18, 19, 20, 21, 22, 23, 24, 24, 25, 26, 26, 27, 27, 28, 28, 29, 30]);
    const i = C.ipv4Info(ip, p);
    const ss = scopeSimple(i.scope);
    return {
      statement: t.pRange(cidr(ip, p)),
      fields: [
        { k: "mask", label: t.fMask }, { k: "net", label: t.fNet }, { k: "bc", label: t.fBc },
        { k: "first", label: t.fFirst }, { k: "last", label: t.fLast }, { k: "hosts", label: t.fHosts },
        { k: "cls", label: t.fCls, type: "select", options: ["A", "B", "C"].map((c) => [c, c]) },
        { k: "scope", label: t.fScope, type: "select", options: ["public", "private", "special"].map((s) => [s, t.scopeSimple[s]]) },
      ],
      check: (v) => ({
        mask: isMask(v.mask, p), net: isIp(v.net, i.net), bc: isIp(v.bc, i.bc), first: isIp(v.first, i.first),
        last: isIp(v.last, i.last), hosts: isInt(v.hosts, i.hosts), cls: { ok: v.cls === i.cls }, scope: { ok: v.scope === ss },
      }),
      solution: kvTable([
        row(t.mask, `<code>${S(i.mask)}</code> (/${p})`),
        row(t.binIp, `<code>${binMarked(ip, p, p)}</code>`),
        row(t.net, `<code>${S(i.net)}</code>`), row(t.bc, `<code>${S(i.bc)}</code>`),
        row(t.first, `<code>${S(i.first)}</code>`), row(t.last, `<code>${S(i.last)}</code>`),
        row(t.hosts, `2<sup>${32 - p}</sup> − 2 = ${fmtInt(i.hosts)}`),
        row(t.cls, i.cls), row(t.scope, t.scopes[i.scope]),
      ]),
    };
  }

  function genSubnet(t) {
    const kind = pick(["A", "B", "B", "C", "C", "C"]);
    let base;
    let p;
    if (kind === "A") { base = C.parseIPv4("10.0.0.0"); p = 8; }
    else if (kind === "B") { base = Math.random() < 0.5 ? C.parseIPv4(`172.${rnd(16, 31)}.0.0`) : C.parseIPv4(`${rnd(128, 191)}.${rnd(0, 255)}.0.0`); p = 16; }
    else { base = Math.random() < 0.5 ? C.parseIPv4(`192.168.${rnd(0, 255)}.0`) : C.parseIPv4(`${rnd(192, 223)}.${rnd(0, 255)}.${rnd(0, 255)}.0`); p = 24; }
    const mode = Math.random() < 0.5 ? "count" : "hosts";
    let value;
    let r;
    do {
      if (mode === "count") value = p === 24 ? rnd(2, 16) : p === 16 ? pick([4, 6, 8, 12, 16, 20, 32, 50, 64, 100]) : pick([4, 8, 16, 30, 64, 100, 200, 256]);
      else value = p === 24 ? pick([5, 10, 12, 20, 25, 30, 40, 50, 60, 100, 120]) : p === 16 ? pick([100, 200, 300, 500, 900, 1000, 2000, 4000]) : pick([1000, 4000, 10000, 50000, 100000, 500000]);
      r = C.subnetting(base, p, mode, value);
    } while (r.error || r.bits === 0);
    const k = rnd(1, Math.min(r.count, 64));
    const s = C.nthSubnet(r.base, r.newPrefix, k);
    const b = cidr(base, p);
    return {
      statement: `<p>${mode === "count" ? t.pSubCount(b, value) : t.pSubHosts(b, value)}</p><p>${t.pSubK(k)}</p>`,
      fields: [
        { k: "mask", label: t.fNewMask }, { k: "count", label: t.fCount }, { k: "hosts", label: t.fHostsPer },
        { k: "net", label: t.fNetK(k) }, { k: "bc", label: t.fBcK(k) },
      ],
      check: (v) => ({
        mask: isMask(v.mask, r.newPrefix), count: isInt(v.count, r.count), hosts: isInt(v.hosts, r.hostsPer),
        net: isIp(v.net, s.net), bc: isIp(v.bc, s.bc),
      }),
      solution: kvTable([
        row(t.sumBits, `${r.bits}`),
        row(t.sumNewMask, `<code>/${r.newPrefix}</code> · <code>${S(r.mask)}</code>`),
        row(t.sumCount, `2<sup>${r.bits}</sup> = ${fmtInt(r.count)}`),
        row(t.sumHostsPer, `2<sup>${32 - r.newPrefix}</sup> − 2 = ${fmtInt(r.hostsPer)}`),
      ]) + subnetRows(t, r.base, r.newPrefix, k <= 3 ? [...Array(k).keys()].map((x) => x + 1) : [1, 2, null, k]),
    };
  }

  function genVlsm(t) {
    let base;
    let p;
    let reqs;
    let res;
    do {
      const choice = pick(["c24", "c24", "c25", "b23", "b22"]);
      if (choice === "c24") { p = 24; base = C.parseIPv4(`192.168.${rnd(0, 255)}.0`); }
      else if (choice === "c25") { p = 25; base = C.parseIPv4(`192.168.${rnd(0, 255)}.${pick([0, 128])}`); }
      else if (choice === "b23") { p = 23; base = C.parseIPv4(`172.${rnd(16, 31)}.${rnd(0, 127) * 2}.0`); }
      else { p = 22; base = C.parseIPv4(`10.${rnd(0, 255)}.${rnd(0, 63) * 4}.0`); }
      const cap = 2 ** (32 - p);
      const names = t.depts.slice().sort(() => Math.random() - 0.5);
      const n = rnd(2, 4);
      reqs = names.slice(0, n).map((name) => ({ name, hosts: rnd(3, Math.floor(cap / 2.2)) }));
      const links = rnd(0, 2);
      for (let i = 1; i <= links; i++) reqs.push({ name: `${t.link} ${i}`, hosts: 2 });
      res = C.vlsm(base, p, reqs);
    } while (res.error);
    const b = cidr(base, p);
    const byName = {};
    res.rows.forEach((r) => (byName[r.name] = r));
    return {
      statement: `<p>${t.pVlsm(b)}</p>`,
      fields: reqs.map((r, i) => ({ k: `r${i}`, label: t.vlsmField(esc(r.name), r.hosts) })),
      check: (v) => {
        const results = C.checkVlsmAnswer(base, p, reqs, reqs.map((_, i) => v[`r${i}`]));
        const out = {};
        results.forEach((r, i) => {
          const why = r.reason === "prefix" ? t.vlsmWhy.prefix(r.expectedPrefix) : r.reason ? t.vlsmWhy[r.reason] : "";
          out[`r${i}`] = { ok: r.ok, msg: why };
        });
        return out;
      },
      solution: vlsmTable(t, res),
    };
  }

  function genSuper(t) {
    const q = pick([24, 24, 25, 26, 27, 28]);
    const r = rnd(1, 3);
    const P = q - r;
    let anchor;
    if (q === 24) anchor = C.parseIPv4(`${pick(["192.168", "172." + rnd(16, 31), "200." + rnd(0, 255)])}.${rnd(0, 255)}.0`);
    else anchor = C.parseIPv4(`192.168.${rnd(0, 255)}.0`);
    const superBase = anchor - (anchor % C.blockSize(P));
    const blocks = [...Array(2 ** r).keys()];
    let chosen;
    if (Math.random() < 0.45) chosen = blocks;
    else {
      do chosen = blocks.filter(() => Math.random() < 0.6); while (chosen.length < 2);
    }
    const nets = chosen.map((k) => ({ ip: superBase + k * C.blockSize(q), prefix: q })).sort(() => Math.random() - 0.5);
    const res = C.supernet(nets);
    return {
      statement: `<p>${t.pSuper}</p><ul>${nets.map((n) => `<li><code>${cidr(n.ip, n.prefix)}</code></li>`).join("")}</ul>`,
      fields: [
        { k: "sup", label: t.fSuper },
        { k: "extra", label: t.fExtra, type: "select", options: [["yes", t.yes], ["no", t.no]] },
      ],
      check: (v) => ({ sup: isCidr(v.sup, res.net, res.prefix), extra: { ok: v.extra === (res.exact ? "no" : "yes") } }),
      solution: superOutput(t, res, false),
    };
  }

  function randomV6() {
    const g = [];
    const first = pick([0x2001, 0x2a02, 0x3fed, 0xfe80, 0xfd12, 0x2340, 0x30a0]);
    g.push(first);
    if (first === 0xfe80) g.push(0, 0, 0);
    while (g.length < 8) g.push(Math.random() < 0.4 ? 0 : pick([rnd(1, 0xf), rnd(0x10, 0xff), rnd(0x100, 0xffff), rnd(0x1000, 0xffff)]));
    if (Math.random() < 0.5) { const s = rnd(1, 5); g[s] = 0; g[s + 1] = 0; }
    return g;
  }

  function genV6(t) {
    const kind = pick(["compress", "compress", "expand", "prefix", "prefix", "eui", "type"]);
    const g = randomV6();
    const same = (a, b) => a && b && a.every((x, i) => x === b[i]);
    if (kind === "compress" || kind === "expand") {
      const shown = kind === "compress" ? C.ipv6Expand(g).toUpperCase() : C.ipv6Compress(g);
      const want = kind === "compress" ? C.ipv6Compress(g) : C.ipv6Expand(g);
      return {
        statement: `<p>${t.v6Kinds[kind]} <code>${shown}</code></p>`,
        fields: [{ k: "a", label: t.fAnswer, wide: true }],
        check: (v) => {
          const a = v.a.trim().toLowerCase();
          if (a === want) return { a: { ok: true } };
          const parsed = C.parseIPv6(a);
          return { a: { ok: false, msg: same(parsed, g) ? (kind === "compress" ? t.notShortest : t.sameAddrWrongFormat) : "" } };
        },
        solution: `<p><code>${want}</code></p>`,
      };
    }
    if (kind === "prefix") {
      const p = pick([48, 64, 64, 56, 60, 80, 40, 36]);
      const net = C.ipv6Network(g, p);
      return {
        statement: `<p>${t.v6Kinds.prefix(p)} <code>${C.ipv6Compress(g)}/${p}</code></p>`,
        fields: [{ k: "a", label: t.fAnswer, wide: true }],
        check: (v) => {
          const [addr, pf] = v.a.trim().split("/");
          const parsed = C.parseIPv6(addr || "");
          return { a: { ok: same(parsed, net) && (pf === undefined || Number(pf) === p) } };
        },
        solution: `<p><code>${C.ipv6Compress(net)}/${p}</code> (${C.ipv6Expand(net)})</p>`,
      };
    }
    if (kind === "eui") {
      const mac = [...Array(6)].map(() => rnd(0, 255));
      mac[0] &= 0xfc;
      const r = C.eui64(mac);
      const macTxt = mac.map((x) => x.toString(16).padStart(2, "0")).join(":");
      return {
        statement: `<p>${t.v6Kinds.eui} <code>${macTxt}</code></p>`,
        fields: [{ k: "a", label: t.fAnswer, wide: true }],
        check: (v) => ({ a: { ok: same(C.parseIPv6(v.a), r.groups) } }),
        solution: `<p><code>${C.ipv6Compress(r.groups)}</code> (${C.ipv6Expand(r.groups)})</p>`,
      };
    }
    const samples = [
      [0x2001, 0xdb8, 0, 0, 0, 0, 0, rnd(1, 999)], [0xfe80, 0, 0, 0, rnd(1, 0xffff), 0x27ff, 0xfe3a, rnd(1, 0xffff)],
      [0xfd00 + rnd(0, 0xff), rnd(0, 0xffff), 0, 0, 0, 0, 0, rnd(1, 99)], [0, 0, 0, 0, 0, 0, 0, 1],
      [0xff02, 0, 0, 0, 0, 0, 0, pick([1, 2])], [0, 0, 0, 0, 0, 0, 0, 0], [0x2a02, rnd(0, 0xffff), 0, 0, 0, 0, 0, 1],
    ];
    const s = pick(samples);
    const ty = C.ipv6Type(s);
    const opts = ["global", "linklocal", "ula", "loopback", "unspecified", "multicast"];
    return {
      statement: `<p>${t.v6Kinds.type} <code>${C.ipv6Compress(s)}</code></p>`,
      fields: [{ k: "a", label: t.v6Type, type: "select", options: opts.map((o) => [o, t.v6Types[o]]) }],
      check: (v) => ({ a: { ok: v.a === ty } }),
      solution: `<p>${t.v6Types[ty]}</p>`,
    };
  }

  /* ------------------------------- Arranque ------------------------------- */
  const start = () => document.querySelectorAll(".netcalc:not([data-ready])").forEach((el) => {
    el.dataset.ready = "1";
    mount(el);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
