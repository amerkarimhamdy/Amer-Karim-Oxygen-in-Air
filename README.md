# Amer Karim · Oxygen in Air

The percentage of oxygen from a volume change, the oxygen in a volume of air with its moles and mass, and the iron that removes it. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Oxygen-in-Air/

## What it does

1. **The percentage from the volume.** `(V₁ - V₂)/V₁ × 100`: air going from 100 mL to 79 mL is 21% oxygen.
2. **The oxygen in a volume of air.** Its volume, its moles at 24 dm³/mol and its mass: 100 dm³ of air at 21% holds 21 dm³, 0.875 mol and 28 g of oxygen.
3. **The iron the experiment needs.** `4 Fe + 3 O₂ → 2 Fe₂O₃` turns the oxygen into the iron that removes it: 0.875 mol of oxygen takes 1.167 mol of iron, 65.158 g.

Refused in Arabic: a volume that grew or did not change, a zero or negative volume, a percentage of zero or a hundred, a mass of iron larger than the air could take, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
AirOxygen.fromVolumeChange(100, 79).percent   // 21
AirOxygen.oxygenIn(100, 21).mass              // 28 g
AirOxygen.ironFor(100, 21).massIron           // 65.158 g
AirOxygen.percentForIron(100, 65.158).percent // 21
```

## Tests

```bash
npm test
```

The 10 tests cover the 21% reading, smaller losses giving smaller percentages, the oxygen with its moles and mass, the iron from the equation, the percentage a known mass of iron accounts for with the round trip back, a small mass removing a small share, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without carrying the molar masses or the molar volume itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
