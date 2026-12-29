// FA24-BCS-148: the last two digits determine the three lab rules.
const N = 48;
const P = (N % 5) + 8;
const Q = (N % 5) + 3;
const T = N * 100;

module.exports = { N, P, Q, T };
