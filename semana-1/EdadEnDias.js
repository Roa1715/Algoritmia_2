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
  const anios = convertirNumero(await preguntar("Digite los años que quieras convertir a días: "));

  if (!Number.isInteger(anios) || anios < 0) {
    console.log("Error: ingrese un número entero de años mayor o igual a 0");
  } else {
    const dias = anios * 365;
    console.log(`${anios} años son: ${dias} días`);
  }

  rl.close();
}

main();
