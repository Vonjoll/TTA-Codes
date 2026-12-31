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
