const applianceData = [
  { name: "Television", standbyW: 3 },
  { name: "Microwave Oven", standbyW: 4 },
  { name: "Laptop Charger", standbyW: 2 },
  { name: "Set-Top Box", standbyW: 8 },
  { name: "Gaming Console", standbyW: 10 },
  { name: "Wi-Fi Router", standbyW: 6 },
  { name: "Printer", standbyW: 5 },
  { name: "Sound System", standbyW: 7 },
  { name: "Air Conditioner", standbyW: 6 }
];

const emissionFactor = 0.82;
const AUTH_KEY = "green_energy_logged_in";
const SETTINGS_KEY = "green_energy_privacy_settings";
const productCatalog = {
  items: [
    { name: "LED Bulb Pack", detail: "Energy efficient lighting kit for homes." },
    { name: "Smart Plug", detail: "Control appliance standby power remotely." },
    { name: "Eco Power Strip", detail: "Auto-cut phantom load from idle devices." }
  ],
  electrical: [
    { name: "Solar Inverter", detail: "Optimize energy conversion for backup systems." },
    { name: "High-Efficiency Fan", detail: "Low power cooling with strong airflow." },
    { name: "Energy Monitor", detail: "Track real-time electricity consumption." }
  ]
};
let selectedAppliances = [];
let impactChart = null;
let impactPieChart = null;

function enforceLoginFlow() {
  const currentPath = window.location.pathname.toLowerCase();
  const currentPage = currentPath.split("/").pop() || "index.html";
  const isLoginPage = currentPath.endsWith("/login.html") || currentPath.endsWith("login.html");
  const isLogoutPage = currentPath.endsWith("/logout.html") || currentPath.endsWith("logout.html");
  const isLoggedIn = localStorage.getItem(AUTH_KEY) === "true";
  const protectedPages = new Set(["calculator.html", "settings.html", "logout.html"]);

  if (protectedPages.has(currentPage) && !isLoggedIn) {
    window.location.href = "login.html";
    return;
  }

  if (isLoginPage && isLoggedIn) {
    window.location.href = "index.html";
  }
}

function setupNav() {
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (!menuToggle || !navLinks) return;
  menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
}

function setupLogin() {
  const loginForm = document.getElementById("loginForm");
  const message = document.getElementById("loginMessage");
  if (!loginForm || !message) return;

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || password.length < 6) {
      message.textContent = "Please enter a valid email and password (min 6 chars).";
      return;
    }
    localStorage.setItem(AUTH_KEY, "true");
    message.textContent = "Login successful. Redirecting to home page...";
    loginForm.reset();
    setTimeout(() => {
      window.location.href = "index.html";
    }, 700);
  });
}

function setupLogout() {
  const logoutButton = document.getElementById("logoutButton");
  const logoutMessage = document.getElementById("logoutMessage");
  if (!logoutButton || !logoutMessage) return;

  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(AUTH_KEY);
    logoutMessage.textContent = "Logout successful. Redirecting to login page...";
    setTimeout(() => {
      window.location.href = "login.html";
    }, 700);
  });
}

function setupSettings() {
  const settingsForm = document.getElementById("settingsForm");
  const message = document.getElementById("settingsMessage");
  const resetButton = document.getElementById("resetSettings");
  const analyticsOptIn = document.getElementById("analyticsOptIn");
  const emailTipsOptIn = document.getElementById("emailTipsOptIn");
  const rememberCalculator = document.getElementById("rememberCalculator");
  if (!settingsForm || !message || !resetButton || !analyticsOptIn || !emailTipsOptIn || !rememberCalculator) return;

  const saved = localStorage.getItem(SETTINGS_KEY);
  if (saved) {
    try {
      const prefs = JSON.parse(saved);
      analyticsOptIn.checked = Boolean(prefs.analyticsOptIn);
      emailTipsOptIn.checked = Boolean(prefs.emailTipsOptIn);
      rememberCalculator.checked = Boolean(prefs.rememberCalculator);
    } catch (error) {
      localStorage.removeItem(SETTINGS_KEY);
    }
  }

  settingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const prefs = {
      analyticsOptIn: analyticsOptIn.checked,
      emailTipsOptIn: emailTipsOptIn.checked,
      rememberCalculator: rememberCalculator.checked
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(prefs));
    message.textContent = "Privacy settings saved successfully.";
  });

  resetButton.addEventListener("click", () => {
    analyticsOptIn.checked = false;
    emailTipsOptIn.checked = false;
    rememberCalculator.checked = false;
    localStorage.removeItem(SETTINGS_KEY);
    message.textContent = "Settings reset successfully.";
  });
}

function setupProductExplorer() {
  const typeSelect = document.getElementById("productType");
  const results = document.getElementById("productResults");
  if (!typeSelect || !results) return;

  function renderProducts(category) {
    const products = productCatalog[category] || [];
    results.innerHTML = "";

    products.forEach((product) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `<h4>${product.name}</h4><p>${product.detail}</p>`;
      results.appendChild(card);
    });
  }

  renderProducts(typeSelect.value);
  typeSelect.addEventListener("change", (event) => {
    renderProducts(event.target.value);
  });
}

function populateApplianceDropdown() {
  const select = document.getElementById("applianceSelect");
  if (!select) return;

  select.innerHTML = "";
  applianceData.forEach((appliance, idx) => {
    const option = document.createElement("option");
    option.value = idx;
    option.textContent = `${appliance.name} (${appliance.standbyW}W standby)`;
    select.appendChild(option);
  });
}

function calculateAnnual(appliance, rate, quantity) {
  const annualKwh = (appliance.standbyW * 24 * 365 * quantity) / 1000;
  const annualCost = annualKwh * rate;
  const annualCO2 = annualKwh * emissionFactor;
  return { annualKwh, annualCost, annualCO2 };
}

function renderSelectedList(rate) {
  const list = document.getElementById("selectedList");
  if (!list) return;

  list.innerHTML = "";
  if (selectedAppliances.length === 0) {
    list.innerHTML = "<li>No appliances added yet.</li>";
    return;
  }

  selectedAppliances.forEach((item) => {
    const data = calculateAnnual(item.appliance, rate, item.quantity);
    const li = document.createElement("li");
    li.textContent = `${item.appliance.name} x ${item.quantity} — ₹${data.annualCost.toFixed(2)}/year, ${data.annualCO2.toFixed(2)} kg CO2/year`;
    list.appendChild(li);
  });
}

function renderResults(rate) {
  const totalCostEl = document.getElementById("totalCost");
  const totalCO2El = document.getElementById("totalCO2");
  const biggestVampireEl = document.getElementById("biggestVampire");
  if (!totalCostEl || !totalCO2El || !biggestVampireEl) return;

  if (selectedAppliances.length === 0) {
    totalCostEl.textContent = "₹0.00";
    totalCO2El.textContent = "0.00 kg";
    biggestVampireEl.textContent = "-";
    renderChart([], []);
    return;
  }

  let totalCost = 0;
  let totalCO2 = 0;
  let top = { name: "-", cost: 0 };
  const byAppliance = new Map();

  selectedAppliances.forEach((item) => {
    const { annualCost, annualCO2 } = calculateAnnual(item.appliance, rate, item.quantity);
    totalCost += annualCost;
    totalCO2 += annualCO2;
    const currentValue = byAppliance.get(item.appliance.name) || 0;
    byAppliance.set(item.appliance.name, currentValue + annualCost);
    if (annualCost > top.cost) {
      top = { name: item.appliance.name, cost: annualCost };
    }
  });

  const labels = Array.from(byAppliance.keys());
  const costs = Array.from(byAppliance.values()).map((cost) => Number(cost.toFixed(2)));

  totalCostEl.textContent = `₹${totalCost.toFixed(2)}`;
  totalCO2El.textContent = `${totalCO2.toFixed(2)} kg`;
  biggestVampireEl.textContent = `${top.name} (₹${top.cost.toFixed(2)}/year)`;

  renderChart(labels, costs);
}

function renderChart(labels, data) {
  const barCanvas = document.getElementById("impactChart");
  const pieCanvas = document.getElementById("impactPieChart");
  if (!barCanvas || !pieCanvas || typeof Chart === "undefined") return;

  if (impactChart) {
    impactChart.destroy();
  }
  if (impactPieChart) {
    impactPieChart.destroy();
  }

  const maxValue = Math.max(...data, 0);
  const barColors = data.map((value) => (value === maxValue ? "#ef4444" : "#22c55e"));
  const pieColors = ["#22c55e", "#06b6d4", "#3b82f6", "#f59e0b", "#ef4444", "#10b981", "#8b5cf6", "#14b8a6", "#f97316"];

  impactChart = new Chart(barCanvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Annual Idle Cost (₹)",
          data,
          backgroundColor: barColors,
          borderRadius: 8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  impactPieChart = new Chart(pieCanvas, {
    type: "pie",
    data: {
      labels,
      datasets: [
        {
          label: "Cost Share",
          data,
          backgroundColor: labels.map((_, index) => pieColors[index % pieColors.length]),
          borderColor: "#ffffff",
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

function setupCalculator() {
  const addButton = document.getElementById("addAppliance");
  const resetButton = document.getElementById("resetAll");
  const rateInput = document.getElementById("electricityRate");
  const select = document.getElementById("applianceSelect");
  const quantityInput = document.getElementById("quantity");
  if (!addButton || !resetButton || !rateInput || !select || !quantityInput) return;

  populateApplianceDropdown();
  renderSelectedList(Number(rateInput.value));
  renderResults(Number(rateInput.value));

  addButton.addEventListener("click", () => {
    const rate = Number(rateInput.value);
    const quantity = Number(quantityInput.value);
    const selectedIndex = Number(select.value);

    if (Number.isNaN(rate) || rate <= 0 || Number.isNaN(quantity) || quantity <= 0) {
      alert("Please enter a valid electricity rate and quantity.");
      return;
    }

    const appliance = applianceData[selectedIndex];
    if (!appliance) return;

    selectedAppliances.push({ appliance, quantity });
    renderSelectedList(rate);
    renderResults(rate);
  });

  resetButton.addEventListener("click", () => {
    selectedAppliances = [];
    quantityInput.value = "1";
    renderSelectedList(Number(rateInput.value));
    renderResults(Number(rateInput.value));
  });

  rateInput.addEventListener("input", () => {
    const rate = Number(rateInput.value);
    if (Number.isNaN(rate) || rate <= 0) return;
    renderSelectedList(rate);
    renderResults(rate);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  enforceLoginFlow();
  setupNav();
  setupLogin();
  setupLogout();
  setupSettings();
  setupProductExplorer();
  setupCalculator();
});
