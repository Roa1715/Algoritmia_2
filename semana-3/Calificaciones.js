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
  let suma = 0;
  let aprobados = 0;
  let mayor = -Infinity;
  let menor = Infinity;
  let alguienPerdio = false;

  for (let i = 1; i <= 5; i++) {
    let nota;

    while (true) {
      nota = convertirNumero(await preguntar(`Nota del estudiante ${i} (0 a 5): `));

      if (!Number.isNaN(nota) && nota >= 0 && nota <= 5) {
        break;
      }

      console.log("Error: la nota debe ser un número entre 0 y 5");
    }

    suma += nota;

    if (nota >= 3) {
      aprobados++;
    } else {
      alguienPerdio = true;
    }

    if (nota > mayor) {
      mayor = nota;
    }

    if (nota < menor) {
      menor = nota;
    }
  }

  console.log(`Promedio: ${redondear(suma / 5)}`);
  console.log(`Aprobados: ${aprobados}`);
  console.log(`Nota más alta: ${mayor} y más baja: ${menor}`);

  if (alguienPerdio) {
    console.log("Hay estudiantes en refuerzo");
  }

  rl.close();
}

main();
