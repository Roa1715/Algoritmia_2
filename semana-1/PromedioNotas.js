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
  const nota1 = convertirNumero(await preguntar("Digite su primera nota: "));
  const nota2 = convertirNumero(await preguntar("Digite su segunda nota: "));
  const nota3 = convertirNumero(await preguntar("Digite su tercera nota: "));

  if (Number.isNaN(nota1) || Number.isNaN(nota2) || Number.isNaN(nota3)) {
    console.log("Error: todas las notas deben ser valores numéricos");
  } else {
    const promedio = (nota1 + nota2 + nota3) / 3;
    console.log(`Tu promedio de notas es: ${Number(promedio.toFixed(2))}`);
  }

  rl.close();
}

main();
