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
  const n = convertirNumero(await preguntar("Altura de la pirámide: "));

  if (!Number.isInteger(n) || n <= 0) {
    console.log("Error: la altura debe ser un número entero mayor a 0");
  } else {
    for (let fila = 1; fila <= n; fila++) {
      const espacios = " ".repeat(n - fila);
      const asteriscos = "*".repeat(2 * fila - 1);
      console.log(espacios + asteriscos);
    }
  }

  rl.close();
}

main();
