const form = document.querySelector("form");
const codeContainer = document.querySelector("#code");
const errorContainer = document.querySelector("#error");
const tillInput = form.elements.reg;
function selectTillSource() {
    const till = Number(tillInput.value);
    if (Number.isInteger(till) && till >= 1 && till <= 624) {
        form.elements.source.value = String(sourceFromTill(till));
    }
}
tillInput.addEventListener("input", selectTillSource);
selectTillSource();

// Suggestions are optional; manual store-number entry also works offline.
fetch("stores.json")
    .then(response => {
        if (!response.ok) throw new Error("Store list unavailable");
        return response.json();
    })
    .then(stores => {
        const list = document.querySelector("#stores");
        for (const [id, name] of stores) {
            const option = document.createElement("option");
            option.value = id;
            option.label = name;
            list.append(option);
        }
    })
    .catch(() => {});

form.addEventListener("input", () => {
    codeContainer.textContent = "—";
    errorContainer.hidden = true;
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    codeContainer.textContent = "—";
    errorContainer.hidden = true;
    const data = new FormData(form);
    try {
        codeContainer.textContent = generateCode(
            Number(data.get("store_id")), Number(data.get("order_id")),
            data.get("purchased"), Number(data.get("reg")), data.get("total"),
            Number(data.get("dining")),
            data.get("source") === "" ? undefined : Number(data.get("source")),
        );
    } catch (error) {
        errorContainer.textContent = error.message;
        errorContainer.hidden = false;
    }
});

// Generate sample details while preserving the user's selected store.
document.querySelector("#generate-random").addEventListener("click", () => {
    const storeInput = form.elements.store_id;
    if (!storeInput.checkValidity()) {
        errorContainer.textContent = "Enter a valid store number first, then click Generate random.";
        errorContainer.hidden = false;
        storeInput.focus();
        storeInput.reportValidity();
        return;
    }

    const randomInteger = (min, max) =>
        min + Math.floor(Math.random() * (max - min + 1));
    const purchased = new Date();
    purchased.setMinutes(purchased.getMinutes() - randomInteger(0, 5 * 24 * 60 - 1));
    purchased.setSeconds(0, 0);
    const pad = value => String(value).padStart(2, "0");

    form.elements.order_id.value = randomInteger(0, 99);
    form.elements.purchased.value =
        `${purchased.getFullYear()}-${pad(purchased.getMonth() + 1)}-${pad(purchased.getDate())}` +
        `T${pad(purchased.getHours())}:${pad(purchased.getMinutes())}`;
    const allowedTills = [1, 2, 3, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
    const randomTills = form.elements.no_drive_through.checked
        ? allowedTills.filter(till => till < 19 || till > 21)
        : allowedTills;
    tillInput.value = randomTills[randomInteger(0, randomTills.length - 1)];
    form.elements.total.value = (randomInteger(100, 5000) / 100).toFixed(2);
    form.elements.dining.value = String(randomInteger(0, 1));
    selectTillSource();
    form.dispatchEvent(new Event("input", { bubbles: true }));
    form.requestSubmit();
});