const CHAR_MAP = "CM7WD6N4RHF9ZL3XKQGVPBTJY";
const BASE = CHAR_MAP.length;
function encode(num) {
    if (!Number.isSafeInteger(num) || num < 0) throw new Error("Expected a non-negative whole number.");
    let result = "";
    do { result = CHAR_MAP[num % BASE] + result; num = Math.floor(num / BASE); } while (num);
    return result;
}
function encodeField(value, width, label) {
    if (!Number.isSafeInteger(value) || value < 0 || value >= BASE ** width) {
        throw new Error(label + " must be a whole number between 0 and " + (BASE ** width - 1) + ".");
    }
    return encode(value).padStart(width, "C");
}
function getCheckDigit(code) {
    let sum = 0;
    [...code].reverse().forEach((char, index) => {
        let value = CHAR_MAP.indexOf(char);
        if (value < 0) throw new Error("Invalid code character.");
        if (index % 2 === 0) { value *= 2; value = Math.floor(value / BASE) + value % BASE; }
        sum += value;
    });
    return (BASE - sum % BASE) % BASE;
}
function receiptDateTime(purchased) {
    // Keep the receipt's local time; do not convert it to UTC.
    const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/.exec(purchased);
    if (!match) throw new Error("Enter a receipt date and time to the nearest minute.");
    const [, year, month, day, hour, minute] = match.map(Number);
    const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (year < 2000 || year > 2099 || month < 1 || month > 12 || day < 1 || day > days || hour > 23 || minute > 59) {
        throw new Error("Enter a valid receipt date between 2000 and 2099.");
    }
    return Number(match[1].slice(2) + match.slice(2).join(""));
}
function totalInPence(total) {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(total).trim());
    if (!match) throw new Error("Enter the total in pounds, with at most two decimal places.");
    return Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
}
function sourceFromTill(till) {
    if (!Number.isInteger(till) || till < 1 || till > 624) throw new Error("Enter a till number between 1 and 624.");
    return till <= 18 ? 0 : till <= 21 ? 1 : 8;
}
function generateCode(storeId, orderId, purchased, reg = 20, total, dining = 1, source) {
    if (!Number.isSafeInteger(orderId) || orderId < 0) throw new Error("Enter a valid order number.");
    if (source === undefined || source === "") {
        source = sourceFromTill(reg);
    }
    const fields = [
        [storeId, 5, "Store"], [receiptDateTime(purchased), 7, "Purchase time"],
        [dining, 1, "Dining type"], [reg, 2, "Till"], [source, 1, "Order source"],
        [totalInPence(total), 5, "Total in pence"], [orderId % 100, 3, "Order number"],
    ];
    let code = fields.map(([value, width, label]) => encodeField(value, width, label)).join("");
    code += CHAR_MAP[getCheckDigit(code)];
    return code.match(/.{5}/g).join("-");
}
if (typeof module !== "undefined" && module.exports) module.exports = {generateCode, getCheckDigit, sourceFromTill};
