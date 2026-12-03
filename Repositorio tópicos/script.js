const form = document.getElementById("repo-form");
const submitBtn = document.getElementById("submit-btn");
const statusBox = document.getElementById("status");

function mostrarEstado(tipo, mensaje, url = null) {
  statusBox.className = `status ${tipo}`;
  statusBox.textContent = mensaje;

  if (url) {
    const salto = document.createElement("br");
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = url;

    statusBox.appendChild(salto);
    statusBox.appendChild(enlace);
  }
}

async function crearRepositorio({ token, name, description, isPrivate }) {
  const response = await fetch("https://api.github.com/user/repos", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name,
      description,
      private: isPrivate,
      auto_init: true // Crea automáticamente un archivo README.md
    })
  });

  const data = await response.json();

  if (!response.ok) {
    const detalle = data.errors?.[0]?.message || data.message || "Error desconocido";
    throw new Error(`Error ${response.status}: ${detalle}`);
  }

  return data;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const token = document.getElementById("token").value.trim();
  const name = document.getElementById("repo-name").value.trim();
  const description = document.getElementById("description").value.trim();
  const isPrivate = document.getElementById("is-private").checked;

  submitBtn.disabled = true;
  submitBtn.textContent = "Creando...";
  statusBox.classList.add("hidden");

  try {
    const repo = await crearRepositorio({ token, name, description, isPrivate });
    mostrarEstado("success", "Repositorio creado con éxito:", repo.html_url);
    form.reset();
  } catch (error) {
    mostrarEstado("error", error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Crear repositorio";
  }
});