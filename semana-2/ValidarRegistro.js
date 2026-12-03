const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function preguntar(texto) {
  return new Promise((resolve) => rl.question(texto, resolve));
}

async function main() {
  const usuario = await preguntar("Nombre de usuario: ");
  const clave = await preguntar("Contraseña (mínimo 8 caracteres): ");

  if (usuario.trim().length === 0 || clave.length < 8) {
    console.log("Registro inválido");
  } else {
    console.log("Registro exitoso");
  }

  rl.close();
}

main();
