// Analizador de contraseñas de Diez Claves: lo usan el medidor y el generador (al editar una clave).
// Busca palabras del diccionario, comunes, leet, años, secuencias y repeticiones; cada trozo reconocible cuenta menos que si fuera aleatorio.
window.DCMedir = (() => {
  const sinTilde = w => w.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
  let WORDS, DIC, DIC_ASCII; // se preparan la primera vez que hacen falta
  function init(){
    if (WORDS) return;
    WORDS = (typeof DIEZCLAVES_WORDS === "string" ? DIEZCLAVES_WORDS : "").split(" ").filter(Boolean);
    DIC = new Set(WORDS); DIC_ASCII = new Set(WORDS.map(sinTilde));
  }
  const COMUNES = "123456 123456789 12345678 1234567 12345 1234 123 password contraseña contrasena qwerty qwertyuiop abc123 111111 000000 123123 654321 666666 121212 112233 1q2w3e4r 1qaz2wsx iloveyou letmein welcome admin administrador root toor hola hola123 holahola teamo teamomucho tequiero princesa princess futbol football barcelona realmadrid espana españa mexico argentina colombia madrid sevilla valencia alejandro alejandra daniel carlos andres andrea maria jose juan luis pablo pedro jorge miguel antonio manuel david javier sergio fernando ricardo roberto francisco cristina laura marta ana paula sara lucia carmen sofia elena patricia dragon master monkey shadow sunshine superman batman pokemon naruto minecraft fortnite computadora ordenador telefono internet secreto secret amor dios jesus familia estrella diosesamor pepito chocolate mariposa flores casa perro gato".split(" ");
  const COMUNES_SET = new Set(COMUNES.map(sinTilde));
  const SEQ = ["abcdefghijklmnopqrstuvwxyz","qwertyuiop","asdfghjklñ","zxcvbnm","0123456789","1234567890","qwertzuiop"];
  const LEET = { "4":"a", "@":"a", "3":"e", "1":"i", "!":"i", "0":"o", "5":"s", "$":"s", "7":"t" };

  function poolBits(s){ // bits por carácter si fuera aleatoria, según los tipos de carácter que usa
    let n = 0;
    if (/[a-z]/.test(s)) n += 26; if (/[A-Z]/.test(s)) n += 26; if (/\d/.test(s)) n += 10;
    if (/[ñÑ]/.test(s)) n += 2; if (/[áéíóúüÁÉÍÓÚÜ]/.test(s)) n += 12;
    if (/[^a-zA-Z\dñÑáéíóúüÁÉÍÓÚÜ]/.test(s)) n += 33;
    return Math.log2(Math.max(n, 2));
  }
  function palabraEn(s){ // devuelve el diccionario donde aparece s (en minúsculas, con o sin tilde, con o sin leet), o null
    const l = s.toLocaleLowerCase("es"), a = sinTilde(l);
    if (COMUNES_SET.has(a)) return "comun";
    init();
    if (DIC.has(l) || DIC_ASCII.has(a)) return "dic";
    const d = Array.from(a, ch => LEET[ch] || ch).join("");
    if (d !== a && (DIC_ASCII.has(d) || COMUNES_SET.has(d))) return "leet";
    return null;
  }
  function analizar(p){
    init();
    const n = [...p].length, chars = [...p];
    const hall = []; // {tipo, texto, bits}
    let i = 0;
    while (i < n){
      let best = null;
      // palabra de diccionario o común (la más larga posible, 3 letras como mínimo)
      for (let j = Math.min(n, i + 24); j - i >= 3; j--){
        const s = chars.slice(i, j).join(""); if (!/^[\p{L}\d@!$]+$/u.test(s)) continue;
        const k = palabraEn(s);
        if (k){ let bits = k === "comun" ? 4 : k === "leet" ? Math.log2(WORDS.length) + 2 : Math.log2(WORDS.length);
          if (/[A-ZÁÉÍÓÚÜÑ]/.test(s)) bits += 1; best = { tipo: k, texto: s, bits, fin: j }; break; }
      }
      if (!best){ // año, secuencia, repetición
        const resto = chars.slice(i).join("");
        let m;
        if ((m = /^(19|20)\d\d/.exec(resto))) best = { tipo: "año", texto: m[0], bits: 7, fin: i + 4 };
        else if ((m = /^(.)\1{2,}/u.exec(resto))) best = { tipo: "rep", texto: m[0], bits: poolBits(m[1]) + Math.log2(m[0].length), fin: i + [...m[0]].length };
        else {
          const low = resto.toLowerCase();
          for (const seq of SEQ){ const rev = [...seq].reverse().join("");
            for (const base of [seq, rev]){
              let len = 0; const pos = base.indexOf(low[0]);
              if (pos >= 0){ while (len < low.length && base[(pos + len) % base.length] === low[len]) len++; }
              if (len >= 3 && (!best || len > best.fin - i)) best = { tipo: "seq", texto: resto.slice(0, len), bits: Math.log2(base.length) + Math.log2(len) + 1, fin: i + len };
            } }
        }
      }
      if (best){ hall.push(best); i = best.fin; }
      else { hall.push({ tipo: "car", texto: chars[i], bits: poolBits(p), fin: i + 1 }); i++; }
    }
    // un separador repetido entre palabras es predecible: cuenta poco
    const esPal = h => h && (h.tipo === "dic" || h.tipo === "comun" || h.tipo === "leet");
    const vistos = new Set();
    hall.forEach((h, k) => { if (h.tipo === "car" && /[^\p{L}\d]/u.test(h.texto) && esPal(hall[k-1]) && (esPal(hall[k+1]) || hall[k+1]?.tipo === "año")){ h.tipo = "sep"; h.bits = vistos.has(h.texto) ? 1 : 3; vistos.add(h.texto); } });
    let bits = hall.reduce((s, h) => s + h.bits, 0);
    bits = Math.min(bits, n * poolBits(p)); // nunca más que la fuerza bruta pura
    if (COMUNES_SET.has(sinTilde(p.toLowerCase()))) bits = Math.min(bits, 4);
    return { bits, hall, n };
  }
  return { analizar, poolBits, palabraEn, sinTilde, COMUNES_SET };
})();
