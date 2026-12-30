# UK receipt code generator

Generate the new UK 25-character survey code in five groups of five.
The GitHub Pages site is served from `docs/`:
https://vonjoll.github.io/FFT-Codes/

Enter the store number, order number, receipt date/time, register, total in
pounds, dining type and order source. Leading zeros in a store number do not
change its value: `207` and `00207` are equivalent. Only the last two digits of
the order number are encoded.

The entered local time is encoded directly, without timezone conversion.
The encoded purchase time can precede the printed receipt header by a few
minutes. Dining and order-source interpretations are based on observed
receipts and remain provisional.

Automatic source selection follows the upstream observations: register 1 is
counter, 20 is drive-through, and 21 or 23 is kiosk. Other registers require
an explicit source. For the supplied register 2 receipt, choose Counter.
The historical register 61/300 remapping is not used in this format.

## Verified receipt

| Input | Value |
| --- | --- |
| Store | 207 / 00207 |
| Order | 089 |
| Purchased | 2026-12-27 09:34 |
| Register | 2 |
| Total | £6.99 |
| Dining | Takeaway |
| Source | Counter |

Result: `CCCR4-FQZFR-ZHMC7-CCCM7-YCW3B`.

## JavaScript

`docs/js/get_code.js` powers the site; `src/get_code.js` provides the same
implementation for standalone use. Keep both files identical.

```js
const {generateCode} = require('./src/get_code.js');
generateCode(207, 89, '2026-12-27T09:34', 2, '6.99', 1, 0);
// CCCR4-FQZFR-ZHMC7-CCCM7-YCW3B
```

The final arguments are total in pounds, dining (`0` eat in / `1` takeaway),
and source (`0` counter / `1` drive-through / `8` kiosk).

Run the regression tests with Node.js:

```sh
node --test tests/get_code.test.js
```

## Python

`src/get_code.py` is the upstream 25-character implementation, including decoding:

```sh
python src/get_code.py encode --store-id 207 --order-id 89 --purchased "2026-12-27 09:34" --reg 2 --total 6.99 --dining takeaway --source counter
python src/get_code.py decode CCCR4-FQZFR-ZHMC7-CCCM7-YCW3B
```

The previous Python and PHP generators are retained under `src/archive/`
with `_12` filenames and generate only the historical 12-character format.

## Format and attribution

Based on the unofficial research and Python implementation at
https://github.com/sapphire-bt/mcdonalds-uk-survey-codes .

Each field uses the alphabet `CM7WD6N4RHF9ZL3XKQGVPBTJY` (base 25),
left-padded with `C`:

| Field | Characters |
| --- | --- |
| Store | 5 |
| Date/time as YYMMDDHHmm | 7 |
| Dining | 1 |
| Register | 2 |
| Source | 1 |
| Total in pence | 5 |
| Last two order-number digits | 3 |
| Check character | 1 |

The final check character uses the upstream alternating-double, base-25
checksum over the preceding 24 characters. Hyphens separate display groups,
not individual fields. This is an unofficial tool; matching the format and
checksum does not guarantee acceptance by the survey.

## Publishing

Commit the changes to the branch used by GitHub Pages (currently `main`),
with `/docs` selected as the publishing folder. No build step is needed.
Store suggestions are bundled in `docs/stores.json`; manual store entry
works even if suggestions cannot load.
