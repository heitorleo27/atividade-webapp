const searchBtn = document.getElementById("search-btn");
const searchInput = document.getElementById("country-input");
const resultsEl = document.getElementById("results");
const randomBtn = document.getElementById("random-btn");
const statusEl = document.getElementById("status");

// Flag opcional para logs de depuração (deixe true para ver no console)
const DEBUG = false;

let countries = [];
let countriesLoaded = false;

// Exceções português → inglês
const exceptions = {
  brasil: "Brazil",
  alemanha: "Germany",
  japao: "Japan",
  japão: "Japan",
  "estados unidos": "United States",
  "reino unido": "United Kingdom",
  "coreia do sul": "South Korea",
  egito: "Egypt",
  russia: "Russia",
  india: "India",
  china: "China",
  frança: "France",
  franca: "France",
  italia: "Italy",
  itália: "Italy"
};

// Normalizar acentos
function normalize(str) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Utilitário: formata número no padrão pt-BR
function formatNumberPtBR(n) {
  try {
    return Number(n).toLocaleString("pt-BR");
  } catch {
    return String(n);
  }
}

// Utilitário: nome comum/ oficial priorizando PT-BR quando disponível
function getLocalizedNames(country) {
  const { name, translations } = country || {};
  const por = translations?.por;
  const commonName = por?.common || name?.common || "";
  const officialName = por?.official || name?.official || "";
  return { commonName, officialName };
}

// Carregar países
async function loadCountries() {
  try {
    statusEl.classList.remove("visually-hidden");

    // IMPORTANTE: incluir "translations" nos fields para exibir em PT-BR
    const url =
      "https://restcountries.com/v3.1/all?fields=name,flags,capital,population,region,latlng,translations";

    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Falha ao buscar países: HTTP ${res.status}`);
    }

    countries = await res.json();
    countriesLoaded = true;

    if (DEBUG) {
      console.log("Países carregados:", countries.length);
    }

    statusEl.classList.add("visually-hidden");
  } catch (err) {
    statusEl.textContent = "Erro ao carregar países.";
    console.error("Erro ao carregar países:", err);
  }
}

// Exibir país
function displayCountry(country, container = resultsEl) {
  container.innerHTML = "";

  if (!country) {
    container.innerHTML = "<p>Nenhum país encontrado. Tente outro nome.</p>";
    return;
  }

  const { name, flags, capital, population, region, latlng } = country;

  // Usa traduções PT-BR quando disponíveis
  const { commonName, officialName } = getLocalizedNames(country);

  // Segurança para lat/lng
  const hasLatLng = Array.isArray(latlng) && latlng.length === 2;
  const mapHref = hasLatLng
    ? `https://www.google.com/maps?q=${latlng[0]},${latlng[1]}`
    : null;

  const html = `
    <div class="card">
      <img class="flag" src="${flags.png}" alt="Bandeira de ${commonName || name.common}" />
      <div class="card-body">
        <h3>${commonName || name.common}</h3>
        <p class="meta">${officialName || name.official}</p>
        <p><strong>Capital:</strong> ${capital ? capital[0] : "N/A"}</p>
        <p><strong>População:</strong> ${formatNumberPtBR(population)}</p>
        <p><strong>Região:</strong> ${region}</p>
        ${
          mapHref
            ? `<a class="btn" href="${mapHref}" target="_blank" rel="noopener">Ver no mapa</a>`
            : `<span class="chips">Mapa indisponível</span>`
        }
      </div>
    </div>
  `;

  container.innerHTML = html;

  if (DEBUG) {
    console.log("Exibido:", commonName || name?.common);
  }
}

// Buscar país
function searchCountry(input) {
  if (!countriesLoaded) {
    alert("Aguarde, os países ainda estão carregando...");
    return;
  }

  if (!input) return;

  // Normaliza entrada do usuário
  const cleanInput = normalize(input.toLowerCase());

  // Aplica exceção (ex.: "brasil" -> "Brazil"), depois normaliza para busca
  const mapped = exceptions[cleanInput] || input;
  const term = normalize(mapped.toLowerCase());

  if (DEBUG) {
    console.log({ input, cleanInput, mapped, term });
  }

  // --- Passo 1: procurar no name.common (prioritário) ---
  let country =
    countries.find((c) => {
      const common = normalize(c.name.common.toLowerCase());
      return common.includes(term);
    }) || null;

  // --- Passo 2: se não achou, procurar no name.official ---
  if (!country) {
    country =
      countries.find((c) => {
        const official = normalize(c.name.official.toLowerCase());
        return official.includes(term);
      }) || null;
  }

  
  displayCountry(country);
}

// País aleatório
function randomCountry() {
  if (!countriesLoaded) {
    alert("Aguarde, os países ainda estão carregando...");
    return;
  }

  const idx = Math.floor(Math.random() * countries.length);
  const country = countries[idx];

  if (DEBUG) {
    const { commonName } = getLocalizedNames(country);
    console.log("Aleatório:", commonName || country?.name?.common);
  }

  displayCountry(country);
}

// Eventos
searchBtn.addEventListener("click", (e) => {
  e.preventDefault(); // evita reload do form
  const input = searchInput.value.trim();
  searchCountry(input);
});

randomBtn.addEventListener("click", randomCountry);

// Inicializa
loadCountries();