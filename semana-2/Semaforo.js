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
  const unidades = convertirNumero(await preguntar("Unidades en inventario: "));

  if (!Number.isInteger(unidades)) {
    console.log("Error: ingrese un número entero válido");
  } else if (unidades < 0) {
    console.log("Error: unidades negativas");
  } else if (unidades === 0) {
    console.log("Rojo: agotado");
  } else if (unidades <= 10) {
    console.log("Amarillo: pedir");
  } else {
    console.log("Verde: todo bien");
  }

  rl.close();
}

main();
