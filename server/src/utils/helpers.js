// Box-Muller transform for normally-distributed random numbers.
function gaussianRandom(mean = 0, stdDev = 1) {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0 * stdDev + mean;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function toFixed(value, decimals = 2) {
  return parseFloat(value.toFixed(decimals));
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { gaussianRandom, clamp, toFixed, randomChoice, sleep };
