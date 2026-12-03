const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function preguntar(texto) {
  return new Promise((resolve) => rl.question(texto, resolve));
}

async function main() {
  const nombre = (await preguntar("Hola, digita tu nombre: ")).trim();

  if (nombre.length === 0) {
    console.log("Error: el nombre no puede estar vacío");
  } else {
    console.log(`Tu nombre es: ${nombre}`);
  }

  rl.close();
}

main();
