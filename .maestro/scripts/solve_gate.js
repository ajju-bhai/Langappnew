// Reads the parent-gate question ("What is 7 x 8?") copied from the screen and splits the answer into digits.
// The number pad takes one tap per digit, so the flow taps pad-<d1> and, when present, pad-<d2>.
var text = String(maestro.copiedText || '');
var m = text.match(/(\d+)\s*([+x\-])\s*(\d+)/);
if (!m) {
  throw new Error('Could not read the gate question: ' + text);
}
var a = parseInt(m[1], 10);
var b = parseInt(m[3], 10);
var answer = m[2] === '+' ? a + b : m[2] === '-' ? a - b : a * b;
var digits = String(answer).split('');
output.d1 = digits[0];
output.d2 = digits.length > 1 ? digits[1] : '';
output.d3 = digits.length > 2 ? digits[2] : '';
