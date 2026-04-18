const STORAGE_KEY = "budget_monitor_data_v1";

const defaultData = {
  transactions: [],
  assets: {
    bankA: 0,
    bankB: 0,
    bankC: 0,
    bankD: 0,
    emas: 0,
    reksadana: 0,
    sbn: 0,
    cash: 0,
  },
};

let appData = loadData();

const elements = {
  navButtons: document.querySelectorAll(".nav-btn"),
  tabs: document.querySelectorAll(".tab-content"),
  expenseForm: document.getElementById("expense-form"),
  expenseDate: document.getElementById("expense-date"),
  expenseAmount: document.getElementById("expense-amount"),
  expenseNotes: document.getElementById("expense-notes"),
  transactionList: document.getElementById("transaction-list"),
  clearTransactions: document.getElementById("clear-transactions"),
  expenseMonthTotal: document.getElementById("expense-month-total"),
  incomeMonthTotal: document.getElementById("income-month-total"),
  monthTransactionCount: document.getElementById("month-transaction-count"),
  heroIncome: document.getElementById("hero-income"),
  heroExpense: document.getElementById("hero-expense"),
  heroNet: document.getElementById("hero-net"),
  headerMasterTotal: document.getElementById("header-master-total"),

  assetsForm: document.getElementById("assets-form"),
  bankA: document.getElementById("bank-a"),
  bankB: document.getElementById("bank-b"),
  bankC: document.getElementById("bank-c"),
  bankD: document.getElementById("bank-d"),
  invEmas: document.getElementById("inv-emas"),
  invReksadana: document.getElementById("inv-reksadana"),
  invSbn: document.getElementById("inv-sbn"),
  cash: document.getElementById("cash"),

  totalBank: document.getElementById("total-bank"),
  totalInvestasi: document.getElementById("total-investasi"),
  totalCash: document.getElementById("total-cash"),
  totalMaster: document.getElementById("total-master"),

  reportPeriod: document.getElementById("report-period"),
  reportIncome: document.getElementById("report-income"),
  reportExpense: document.getElementById("report-expense"),
  reportBalance: document.getElementById("report-balance"),
  reportPie: document.getElementById("report-pie"),
  legendIncome: document.getElementById("legend-income"),
  legendExpense: document.getElementById("legend-expense"),

  incomeForm: document.getElementById("income-form"),
  incomeDate: document.getElementById("income-date"),
  incomeAmount: document.getElementById("income-amount"),
  incomeNotes: document.getElementById("income-notes"),

  exportBtn: document.getElementById("export-json"),
  importInput: document.getElementById("import-json"),
};

init();

function init() {
  const today = toDateInputValue(new Date());
  elements.expenseDate.value = today;
  elements.incomeDate.value = today;

  bindEvents();
  fillAssetInputs();
  renderAll();
}

function bindEvents() {
  elements.navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  elements.expenseForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTransaction("expense", {
      date: elements.expenseDate.value,
      amount: Number(elements.expenseAmount.value || 0),
      notes: elements.expenseNotes.value.trim(),
    });
    elements.expenseAmount.value = "";
    elements.expenseNotes.value = "";
  });

  elements.incomeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTransaction("income", {
      date: elements.incomeDate.value,
      amount: Number(elements.incomeAmount.value || 0),
      notes: elements.incomeNotes.value.trim(),
    });
    elements.incomeAmount.value = "";
    elements.incomeNotes.value = "";
  });

  elements.assetsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    appData.assets = {
      bankA: Number(elements.bankA.value || 0),
      bankB: Number(elements.bankB.value || 0),
      bankC: Number(elements.bankC.value || 0),
      bankD: Number(elements.bankD.value || 0),
      emas: Number(elements.invEmas.value || 0),
      reksadana: Number(elements.invReksadana.value || 0),
      sbn: Number(elements.invSbn.value || 0),
      cash: Number(elements.cash.value || 0),
    };
    saveData();
    renderAll();
    alert("Data aset tersimpan");
  });

  elements.clearTransactions.addEventListener("click", () => {
    const ok = confirm("Hapus semua riwayat transaksi?");
    if (!ok) return;
    appData.transactions = [];
    saveData();
    renderAll();
  });

  elements.reportPeriod.addEventListener("change", renderReports);

  elements.exportBtn.addEventListener("click", exportData);
  elements.importInput.addEventListener("change", importData);
}

function switchTab(tabName) {
  elements.tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.id === `tab-${tabName}`);
  });

  elements.navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
}

function addTransaction(type, payload) {
  if (!payload.date || payload.amount <= 0) {
    alert("Tanggal dan nominal harus valid");
    return;
  }

  appData.transactions.unshift({
    id: crypto.randomUUID(),
    type,
    date: payload.date,
    amount: payload.amount,
    notes: payload.notes,
  });

  saveData();
  renderAll();
}

function fillAssetInputs() {
  const { bankA, bankB, bankC, bankD, emas, reksadana, sbn, cash } = appData.assets;
  elements.bankA.value = bankA || "";
  elements.bankB.value = bankB || "";
  elements.bankC.value = bankC || "";
  elements.bankD.value = bankD || "";
  elements.invEmas.value = emas || "";
  elements.invReksadana.value = reksadana || "";
  elements.invSbn.value = sbn || "";
  elements.cash.value = cash || "";
}

function renderAll() {
  renderTransactions();
  renderMonthlyQuickSummary();
  renderAssetsSummary();
  renderReports();
}

function renderTransactions() {
  const list = elements.transactionList;
  list.innerHTML = "";

  if (!appData.transactions.length) {
    list.innerHTML = "<li class='transaction-item'><small>Belum ada transaksi</small></li>";
    return;
  }

  appData.transactions.slice(0, 30).forEach((item) => {
    const li = document.createElement("li");
    li.className = "transaction-item";
    li.innerHTML = `
      <strong>${item.notes || "Tanpa catatan"}</strong>
      <small>${formatDate(item.date)} • ${item.type === "expense" ? "Keluar" : "Masuk"}</small>
      <span class="amount ${item.type}">${item.type === "expense" ? "-" : "+"}${formatRupiah(item.amount)}</span>
    `;
    list.appendChild(li);
  });
}

function renderMonthlyQuickSummary() {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  let totalExpense = 0;
  let totalIncome = 0;
  let totalTransaction = 0;

  appData.transactions.forEach((transaction) => {
    const date = new Date(transaction.date);
    if (date.getMonth() !== month || date.getFullYear() !== year) return;
    totalTransaction += 1;

    if (transaction.type === "expense") {
      totalExpense += transaction.amount;
    } else {
      totalIncome += transaction.amount;
    }
  });

  elements.expenseMonthTotal.textContent = formatRupiah(totalExpense);
  elements.incomeMonthTotal.textContent = formatRupiah(totalIncome);
  elements.monthTransactionCount.textContent = `${totalTransaction} transaksi`;
  elements.heroIncome.textContent = formatRupiah(totalIncome);
  elements.heroExpense.textContent = formatRupiah(totalExpense);
  elements.heroNet.textContent = formatRupiah(totalIncome - totalExpense);
}

function renderAssetsSummary() {
  const { bankA, bankB, bankC, bankD, emas, reksadana, sbn, cash } = appData.assets;
  const totalBank = bankA + bankB + bankC + bankD;
  const totalInvestasi = emas + reksadana + sbn;
  const totalMaster = totalBank + totalInvestasi + cash;

  elements.totalBank.textContent = formatRupiah(totalBank);
  elements.totalInvestasi.textContent = formatRupiah(totalInvestasi);
  elements.totalCash.textContent = formatRupiah(cash);
  elements.totalMaster.textContent = formatRupiah(totalMaster);
  elements.headerMasterTotal.textContent = `Master ${formatRupiah(totalMaster)}`;
}

function renderReports() {
  const period = elements.reportPeriod.value;
  const reportTotals = getReportTotals(period);
  const income = reportTotals.income;
  const expense = reportTotals.expense;

  elements.reportIncome.textContent = formatRupiah(income);
  elements.reportExpense.textContent = formatRupiah(expense);
  elements.reportBalance.textContent = formatRupiah(income - expense);
  elements.legendIncome.textContent = formatRupiah(income);
  elements.legendExpense.textContent = formatRupiah(expense);

  renderPieChart(income, expense);
}

function getReportTotals(period) {
  const now = new Date();
  let start;

  if (period === "week") {
    const currentDay = now.getDay();
    const mondayDiff = currentDay === 0 ? -6 : 1 - currentDay;
    start = new Date(now);
    start.setDate(now.getDate() + mondayDiff);
    start.setHours(0, 0, 0, 0);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  let income = 0;
  let expense = 0;

  appData.transactions.forEach((transaction) => {
    const transactionDate = new Date(transaction.date);
    if (transactionDate < start) return;

    if (period === "month") {
      if (
        transactionDate.getMonth() !== now.getMonth() ||
        transactionDate.getFullYear() !== now.getFullYear()
      ) {
        return;
      }
    }

    if (transaction.type === "income") income += transaction.amount;
    if (transaction.type === "expense") expense += transaction.amount;
  });

  return { income, expense };
}

function renderPieChart(income, expense) {
  const chart = elements.reportPie;
  if (!chart) return;

  const total = income + expense;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;

  if (total <= 0) {
    chart.innerHTML = `
      <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" stroke-width="18"></circle>
      <text x="60" y="57" text-anchor="middle" font-size="8" fill="#64748b">Belum ada</text>
      <text x="60" y="68" text-anchor="middle" font-size="8" fill="#64748b">data</text>
    `;
    return;
  }

  const incomeRatio = income / total;
  const expenseRatio = expense / total;

  const incomeLength = incomeRatio * circumference;
  const expenseLength = expenseRatio * circumference;

  chart.innerHTML = `
    <g transform="rotate(-90 60 60)">
      <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" stroke-width="18"></circle>
      <circle cx="60" cy="60" r="46" fill="none" stroke="#10b981" stroke-width="18" stroke-dasharray="${incomeLength} ${circumference - incomeLength}" stroke-linecap="butt"></circle>
      <circle cx="60" cy="60" r="46" fill="none" stroke="#ef4444" stroke-width="18" stroke-dasharray="${expenseLength} ${circumference - expenseLength}" stroke-dashoffset="-${incomeLength}" stroke-linecap="butt"></circle>
    </g>
    <text x="60" y="56" text-anchor="middle" font-size="8" fill="#475569">Masuk</text>
    <text x="60" y="67" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">${Math.round(incomeRatio * 100)}%</text>
  `;
}

function exportData() {
  const blob = new Blob([JSON.stringify(appData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `budget-monitor-backup-${toDateInputValue(new Date())}.json`;
  a.click();

  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || !Array.isArray(parsed.transactions) || !parsed.assets) {
        throw new Error("Format tidak sesuai");
      }

      appData = {
        transactions: parsed.transactions.map((transaction) => ({
          id: transaction.id || crypto.randomUUID(),
          type: transaction.type === "income" ? "income" : "expense",
          date: transaction.date,
          amount: Number(transaction.amount || 0),
          notes: transaction.notes || "",
        })),
        assets: {
          bankA: Number(parsed.assets.bankA || 0),
          bankB: Number(parsed.assets.bankB || 0),
          bankC: Number(parsed.assets.bankC || 0),
          bankD: Number(parsed.assets.bankD || 0),
          emas: Number(parsed.assets.emas || 0),
          reksadana: Number(parsed.assets.reksadana || 0),
          sbn: Number(parsed.assets.sbn || 0),
          cash: Number(parsed.assets.cash || 0),
        },
      };

      saveData();
      fillAssetInputs();
      renderAll();
      alert("Import berhasil");
    } catch (error) {
      alert("Gagal import JSON. Pastikan format benar.");
    }
  };

  reader.readAsText(file);
  event.target.value = "";
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultData);

    const parsed = JSON.parse(raw);
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      assets: {
        ...defaultData.assets,
        ...(parsed.assets || {}),
      },
    };
  } catch {
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak valid";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
