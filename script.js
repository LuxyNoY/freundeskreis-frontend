const richtigesPasswort = "geheim";

const loginContainer = document.getElementById("login");
const contentContainer = document.getElementById("content");
const loginButton = document.getElementById("loginButton");
const passwordInput = document.getElementById("passwordInput");
const errorMsg = document.getElementById("errorMsg");

let personenListe = [];
let meldungen = [];

loginButton.addEventListener("click", () => {
  const eingegeben = passwordInput.value;
  if (eingegeben === richtigesPasswort) {
    loginContainer.classList.add("hidden");
    contentContainer.classList.remove("hidden");

    ladePersonen().then(() => {
      ladeMeldungen().then(() => {
        renderApp();
      });
    });
  } else {
    errorMsg.classList.remove("hidden");
  }
});

// ===== Personen laden =====
async function ladePersonen() {
  const res = await fetch("personen.json");
  personenListe = await res.json();
}

// ===== Meldungen vom Backend laden =====
async function ladeMeldungen() {
  const res = await fetch("https://schuetzeninsider.onrender.com/meldungen");
  meldungen = await res.json();
}

// ===== Neue Meldung an Backend senden =====
async function sendeMeldung(neueMeldung) {
  const res = await fetch("https://schuetzeninsider.onrender.com/meldungen", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(neueMeldung)
  });

  if (res.ok) {
    // Nach dem Speichern: neu laden
    await ladeMeldungen();
    renderApp();
  } else {
    alert("Fehler beim Speichern!");
  }
}

// ===== Meldung anzeigen =====
function createMeldungElement(meldung) {
  const person = personenListe.find(p => p.name === meldung.person);
  const personenbild = person ? person.bild : null;

  const container = document.createElement("div");
  container.className = "bg-white p-4 rounded shadow mb-4";

  if (personenbild) {
    const avatar = document.createElement("img");
    avatar.src = personenbild;
    avatar.alt = meldung.person;
    avatar.className = "w-12 h-12 rounded-full mb-2";
    container.appendChild(avatar);
  }

  const header = document.createElement("div");
  header.className = "cursor-pointer font-semibold text-lg text-blue-600";
  header.textContent = `${meldung.person}: ${meldung.titel}`;
  container.appendChild(header);

  const details = document.createElement("div");
  details.className = "mt-2 text-gray-700 hidden";
  details.innerHTML = `
    <p>${meldung.details}</p>
    ${meldung.bilder.map(bild => `<img src="${bild}" class="mt-2 rounded max-w-full">`).join("")}
  `;
  container.appendChild(details);

  header.addEventListener("click", () => {
    details.classList.toggle("hidden");
  });

  return container;
}

// ===== Formular zum Hinzufügen =====
function createAddForm(onAdd) {
  const form = document.createElement("div");
  form.className = "bg-white p-4 rounded shadow mb-6";

  form.innerHTML = `
    <h2 class="text-xl font-bold mb-4">📝 Neuen Eintrag hinzufügen</h2>
    <textarea class="border p-2 mb-2 w-full" placeholder="Titel der Meldung" id="titelInput"></textarea>
    <textarea class="border p-2 mb-2 w-full" placeholder="Details" id="detailsInput"></textarea>
    <input class="border p-2 mb-2 w-full" placeholder="Bild-URL (optional)" id="bildInput">
  `;

  const personSelect = document.createElement("select");
  personSelect.className = "border p-2 mb-2 w-full";
  personSelect.id = "personSelect";

  personenListe.forEach(person => {
    const opt = document.createElement("option");
    opt.value = person.name;
    opt.textContent = person.name;
    personSelect.appendChild(opt);
  });

  form.querySelector("h2").insertAdjacentElement("afterend", personSelect);

  const addButton = document.createElement("button");
  addButton.className = "bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600";
  addButton.textContent = "➕ Hinzufügen";
  form.appendChild(addButton);

  const titel = form.querySelector("#titelInput");
  const details = form.querySelector("#detailsInput");
  const bild = form.querySelector("#bildInput");

  addButton.addEventListener("click", () => {
    if (personSelect.value && titel.value && details.value) {
      const neueMeldung = {
        id: Date.now(),
        person: personSelect.value,
        titel: titel.value,
        details: details.value,
        bilder: bild.value ? [bild.value] : []
      };

      onAdd(neueMeldung);
    } else {
      alert("Bitte alle Pflichtfelder ausfüllen!");
    }
  });

  return form;
}

// ===== Seite aufbauen =====
function renderApp() {
  contentContainer.innerHTML = "";

  // Alle Meldungen anzeigen
  meldungen.forEach(meldung => {
    const el = createMeldungElement(meldung);
    contentContainer.appendChild(el);
  });

  // Formularplatz + Button
  const formularContainer = document.createElement("div");
  contentContainer.appendChild(formularContainer);

  const addBtn = document.createElement("button");
  addBtn.className = "bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mt-6";
  addBtn.textContent = "➕ Neuen Eintrag hinzufügen";
  contentContainer.appendChild(addBtn);

  let formularSichtbar = false;
  let formElement = null;

  addBtn.addEventListener("click", () => {
    if (!formularSichtbar) {
      formElement = createAddForm((neueMeldung) => {
        sendeMeldung(neueMeldung);
      });
      formularContainer.appendChild(formElement);
      formularSichtbar = true;
      addBtn.textContent = "✖ Formular schließen";
    } else {
      formularContainer.removeChild(formElement);
      formElement = null;
      formularSichtbar = false;
      addBtn.textContent = "➕ Neuen Eintrag hinzufügen";
    }
  });
}
