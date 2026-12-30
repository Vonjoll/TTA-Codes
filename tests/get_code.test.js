const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {generateCode} = require("../src/get_code.js");

test("reproduces store 207 receipt exactly", () => {
    assert.equal(generateCode(207, 89, "2026-12-27T09:34", 2, "6.99", 1, 0),
        "CCCR4-FQZFR-ZHMC7-CCCM7-YCW3B");
});

test("matches upstream example and inferred kiosk source", () => {
    assert.equal(generateCode(1553, 42, "2026-11-20 12:34", 21, "5.99"),
        "CC7ZW-FQHKB-YHMCB-RCCCJ-YCMQP");
});

test("leading zero store IDs and longer order numbers preserve receipt fields", () => {
    assert.equal(generateCode(Number("00207"), 1089, "2026-12-27T09:34", 2, "6.99", 1, 0),
        "CCCR4-FQZFR-ZHMC7-CCCM7-YCW3B");
});

test("unmapped register requires an explicit source", () => {
    assert.throws(() => generateCode(207, 89, "2026-12-27T09:34", 2, "6.99"), /order source/);
});

test("rejects invalid dates, amounts and field overflow", () => {
    for (const date of ["2026-02-29T09:34", "2026-12-27T24:00", "1999-12-27T09:34", "bad"]) {
        assert.throws(() => generateCode(207, 89, date, 2, "6.99", 1, 0));
    }
    for (const total of ["6.999", "-1", "NaN", "97656.25", ""]) {
        assert.throws(() => generateCode(207, 89, "2026-12-27T09:34", 2, total, 1, 0));
    }
    for (const [store, order, reg, dining, source] of [
        [9765625, 89, 2, 1, 0], [207, -1, 2, 1, 0], [207, 89, 625, 1, 0],
        [207, 89, 2, 25, 0], [207, 89, 2, 1, 25],
    ]) {
        assert.throws(() => generateCode(store, order, "2026-12-27T09:34", reg, "6.99", dining, source));
    }
});

test("browser and standalone implementations stay identical", () => {
    assert.equal(fs.readFileSync(require.resolve("../src/get_code.js"), "utf8"),
        fs.readFileSync(require.resolve("../docs/js/get_code.js"), "utf8"));
});
