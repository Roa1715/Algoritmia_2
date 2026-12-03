const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function preguntar(texto) {
  return new Promise((resolve) => rl.question(texto, resolve));
}

async function main() {
  const PIN_CORRECTO = "2580";
  let intentos = 0;
  let acceso = false;

  do {
    const pin = (await preguntar("Ingresa tu PIN: ")).trim();
    intentos++;

    if (pin === PIN_CORRECTO) {
      acceso = true;
    }
  } while (!acceso && intentos < 3);

  if (acceso) {
    console.log("Bienvenido");
  } else {
    console.log("Tarjeta bloqueada");
  }

  rl.close();
}

main();
