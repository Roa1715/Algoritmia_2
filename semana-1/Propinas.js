const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function preguntar(texto) {
  return new Promise((resolve) => rl.question(texto, resolve));
}

function convertirNumero(texto) {
  const limpio = texto.trim();
  return limpio === "" ? NaN : Number(limpio);
}

function redondear(valor) {
  return Number(valor.toFixed(2));
}

async function main() {
  const cuenta = convertirNumero(await preguntar("Digite el total de la cuenta: "));
  const personas = convertirNumero(await preguntar("Digite el número de personas: "));

  if (Number.isNaN(cuenta) || cuenta < 0) {
    console.log("Error: el total de la cuenta debe ser un número mayor o igual a 0");
  } else if (!Number.isInteger(personas) || personas <= 0) {
    console.log("Error: el número de personas debe ser un entero mayor a 0");
  } else {
    const subtotal = cuenta;
    const propina = (cuenta * 10) / 100;
    const iva = (cuenta * 19) / 100;
    const total = subtotal + propina + iva;
    const valorCadaUno = total / personas;

    console.log(`El subtotal es: ${redondear(subtotal)}`);
    console.log(`La propina es: ${redondear(propina)}`);
    console.log(`El IVA es: ${redondear(iva)}`);
    console.log(`El total es: ${redondear(total)}`);
    console.log(`Cada uno paga: ${redondear(valorCadaUno)}`);
  }

  rl.close();
}

main();
