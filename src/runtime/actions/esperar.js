// esperar

function parseTempo(valor) {
  if (typeof valor === 'number') {
    return valor * 1000; // Assume segundos
  }

  if (typeof valor !== 'string') {
    throw new Error('Tempo inválido');
  }

  const str = valor.toLowerCase().trim();
  
  // Padrões: "2s", "5m", "1h", "500ms"
  const match = str.match(/^(\d+(?:\.\d+)?)(ms|s|m|h)?$/);
  
  if (!match) {
    throw new Error(`Formato de tempo inválido: ${valor}`);
  }

  const numero = parseFloat(match[1]);
  const unidade = match[2] || 's';

  switch (unidade) {
    case 'ms':
      return numero;
    case 's':
      return numero * 1000;
    case 'm':
      return numero * 60 * 1000;
    case 'h':
      return numero * 60 * 60 * 1000;
    default:
      throw new Error(`Unidade de tempo desconhecida: ${unidade}`);
  }
}

async function esperar(runtime, args) {
  const valor = args[0];
  
  if (!valor) {
    throw new Error('Tempo não especificado para esperar');
  }

  const ms = parseTempo(valor);

  if (ms < 0 || ms > 86400000) { // Máximo 24 horas
    throw new Error('Tempo deve estar entre 0ms e 24 horas');
  }

  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { esperar, parseTempo };