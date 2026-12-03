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

async function leerPedido() {
  while (true) {
    const subtotal = convertirNumero(await preguntar("Subtotal del pedido: "));

    if (!Number.isNaN(subtotal) && subtotal >= 0) {
      return subtotal;
    }

    console.log("Error: el subtotal debe ser un número mayor o igual a 0");
  }
}

function calcularPorcentaje(base, porcentaje) {
  return (base * porcentaje) / 100;
}

function imprimirFactura(subtotal, impuesto, propina) {
  const total = subtotal + impuesto + propina;
  console.log(`Subtotal: $${redondear(subtotal)}`);
  console.log(`Impuesto (8%): $${redondear(impuesto)}`);
  console.log(`Propina (10%): $${redondear(propina)}`);
  console.log(`Total a pagar: $${redondear(total)}`);
}

async function main() {
  const subtotal = await leerPedido();
  const impuesto = calcularPorcentaje(subtotal, 8);
  const propina = calcularPorcentaje(subtotal, 10);

  imprimirFactura(subtotal, impuesto, propina);

  rl.close();
}

main();
