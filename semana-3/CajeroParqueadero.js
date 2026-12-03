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
  let total = 0;
  let carros = 0;

  while (true) {
    const valor = convertirNumero(await preguntar("Valor cobrado (0 para cerrar caja): "));

    if (valor === 0) {
      break;
    }

    if (Number.isNaN(valor) || valor < 0) {
      console.log("Error: ingrese un valor numérico mayor o igual a 0");
      continue;
    }

    total += valor;
    carros++;
  }

  console.log(`Carros atendidos: ${carros}`);
  console.log(`Total recaudado: $${redondear(total)}`);

  rl.close();
}

main();
