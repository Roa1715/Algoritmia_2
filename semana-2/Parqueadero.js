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
  const tipo = convertirNumero(await preguntar("Tipo de vehículo (1 = carro, 2 = moto): "));
  const minutos = convertirNumero(await preguntar("Minutos de permanencia: "));
  const factura = (await preguntar("¿Tiene factura de compra? (S/N): ")).trim().toUpperCase();

  if (!Number.isInteger(minutos) || minutos < 0) {
    console.log("Error: los minutos deben ser un entero mayor o igual a 0");
  } else {
    let tarifa;

    switch (tipo) {
      case 1:
        tarifa = 4000;
        break;
      case 2:
        tarifa = 2000;
        break;
      default:
        tarifa = 0;
        break;
    }

    if (tarifa === 0) {
      console.log("Tipo de vehículo no válido");
    } else {
      let valor;

      if (minutos <= 15) {
        valor = 0;
      } else {
        const horas = Math.ceil(minutos / 60);
        valor = horas * tarifa;

        if (valor > 30000) {
          valor = 30000;
        }

        if (factura === "S") {
          valor = valor / 2;
        }
      }

      console.log(`Valor a pagar: $${valor}`);
    }
  }

  rl.close();
}

main();
