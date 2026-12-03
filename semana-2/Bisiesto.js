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

async function main() {
  const anio = convertirNumero(await preguntar("Ingrese el año: "));

  if (!Number.isInteger(anio) || anio <= 0) {
    console.log("Error: ingrese un año entero positivo");
  } else if ((anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0) {
    console.log(`${anio} es bisiesto`);
  } else {
    console.log(`${anio} no es bisiesto`);
  }

  rl.close();
}

main();
