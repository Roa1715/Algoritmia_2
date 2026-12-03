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
  const edad = convertirNumero(await preguntar("Ingrese su edad: "));

  if (!Number.isInteger(edad) || edad < 0 || edad > 120) {
    console.log("Error: edad no válida");
  } else if (edad >= 18) {
    console.log("Es mayor de edad");
  } else {
    console.log("Es menor de edad");
  }

  rl.close();
}

main();
