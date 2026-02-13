const form = document.getElementById("guestForm");
const entriesDiv = document.getElementById("entries");

window.onload = loadEntries;

async function loadEntries() {
  const response = await fetch("/api/entries");
  const entries = await response.json();

  entriesDiv.innerHTML = "";
  entries.forEach(addEntryToUI);
}

function addEntryToUI(entry) {
  const div = document.createElement("div");
  div.classList.add("entry");
  div.setAttribute("data-id", entry.id);

  const date = new Date(entry.timestamp).toLocaleString();

  div.innerHTML = `
    <strong>${entry.name}</strong>
    <button class="delete-btn">Delete</button>
    <p>${entry.message}</p>
    <small>${date}</small>
  `;

  div.querySelector(".delete-btn").addEventListener("click", async () => {
    if (confirm("Are you sure you want to delete this entry?")) {
      await fetch(`/api/entries/${entry.id}`, { method: "DELETE" });
      div.remove();
    }
  });

  entriesDiv.appendChild(div);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const message = document.getElementById("message").value;

  const response = await fetch("/api/entries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, message })
  });

  const data = await response.json();

  if (response.ok) {
    addEntryToUI(data);
    form.reset();
  } else {
    alert(data.error);
  }
});
