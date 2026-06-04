// ============================================================
// BRIGADA DE INCENDIOS FORESTALES — Control de Flota
// app.js — Lógica principal
// ============================================================

// ──────────────────────────────────────────────────────────
// CONFIGURACIÓN — Pegá la URL de tu Apps Script Web App aquí
// ──────────────────────────────────────────────────────────
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbynGIAl5rfLIBRdCy7U4xvRiAjDqU25AtM5fy1ptJ9Min9a_7mnowD9bn3NPrcxVAUR/exec";

// ──────────────────────────────────────────────────────────
// DATOS DE VEHÍCULOS
// ──────────────────────────────────────────────────────────
const VEHICULOS = [
  "SCAM AR010", "SCAM AR015", "ASTRA 5005",
  "UNIDAD TRASLADO", "URO 2034", "IVECO",
  "AGRALE", "MOVIL 01", "MOVIL 02", "NISSAN FRONTIER"
];

const CAMPOS_BOOL = [
  { key: "cedula_verde",         label: "Cédula Verde" },
  { key: "matafuego",            label: "Matafuego" },
  { key: "gato",                 label: "Gato" },
  { key: "machetes",             label: "Machetes" },
  { key: "control_fluidos",      label: "Ctrl. Fluidos" },
  { key: "limpieza_ext",         label: "Limp. Ext." },
  { key: "limpieza_int",         label: "Limp. Int." },
  { key: "control_herramientas", label: "Ctrl. Herram." },
  { key: "cortaperno",           label: "Cortaperno" },
  { key: "kit_auxilio",          label: "Kit Auxilio" },
  { key: "rueda_auxilio",        label: "Rueda Aux." },
  { key: "valvula_pie",          label: "Válvula Pie" },
  { key: "enganches",            label: "Enganches" },
];

// ──────────────────────────────────────────────────────────
// ESTADO GLOBAL
// ──────────────────────────────────────────────────────────
let currentControlData = null; // control abierto en modal

// ──────────────────────────────────────────────────────────
// INIT
// ──────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  setDefaultDateTime();
  buildVehicleForm();
});

// ──────────────────────────────────────────────────────────
// TABS
// ──────────────────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll(".tab-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
  document.querySelectorAll(".tab-content").forEach(c => {
    c.classList.toggle("active", c.id === "tab-" + tab);
  });
  if (tab === "history") loadHistory();
}

// ──────────────────────────────────────────────────────────
// HELPERS
// ──────────────────────────────────────────────────────────
function setDefaultDateTime() {
  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  document.getElementById("fecha").value =
    `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
  document.getElementById("hora").value =
    `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function setSyncState(state, text) {
  const badge = document.getElementById("syncBadge");
  const txt   = document.getElementById("syncText");
  badge.className = "sync-badge " + state;
  txt.textContent = text;
}

function showToast(msg, type = "") {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show " + type;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = "toast"; }, 2800);
}

function slugify(str) {
  return str.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
}

function vehicleIcon(name) {
  if (name.includes("SCAM")) return "🚒";
  if (name.includes("ASTRA")) return "🚛";
  if (name.includes("TRASLADO")) return "🚐";
  if (name.includes("URO")) return "🚜";
  if (name.includes("IVECO")) return "🚚";
  if (name.includes("AGRALE")) return "🚛";
  if (name.includes("MOVIL")) return "🚗";
  if (name.includes("NISSAN")) return "🛻";
  return "🚙";
}

// ──────────────────────────────────────────────────────────
// CONSTRUIR FORMULARIO DE VEHÍCULOS
// ──────────────────────────────────────────────────────────
function buildVehicleForm() {
  const container = document.getElementById("vehiculosContainer");
  container.innerHTML = "";

  VEHICULOS.forEach(vname => {
    const slug = slugify(vname);
    const section = document.createElement("div");
    section.className = "vehicle-section";
    section.id = "vs_" + slug;

    // Checkboxes HTML
    const checkboxesHTML = CAMPOS_BOOL.map(f => `
      <label class="check-item">
        <input type="checkbox" id="${slug}_${f.key}" name="${slug}_${f.key}" />
        <span>${f.label}</span>
      </label>
    `).join("");

    section.innerHTML = `
      <div class="vehicle-header" onclick="toggleVehicle('${slug}')">
        <div class="vehicle-header-left">
          <span class="vehicle-icon">${vehicleIcon(vname)}</span>
          <span class="vehicle-name">${vname}</span>
        </div>
        <span class="vehicle-toggle">▼</span>
      </div>
      <div class="vehicle-body">
        <div class="field-grid">
          <div class="field-group">
            <label>Kilómetros</label>
            <input type="number" id="${slug}_km" placeholder="44725" inputmode="numeric" />
          </div>
          <div class="field-group">
            <label>Combustible</label>
            <input type="text" id="${slug}_combustible" placeholder="3/4 / Lleno" />
          </div>
        </div>
        <div class="field-grid">
          <div class="field-group">
            <label>Venc. Seguro</label>
            <input type="date" id="${slug}_venc_seguro" />
          </div>
          <div class="field-group">
            <label>Manguerotes</label>
            <input type="text" id="${slug}_manguerotes" placeholder="Cant." inputmode="numeric" />
          </div>
        </div>
        <div class="field-grid">
          <div class="field-group">
            <label>Lanzas</label>
            <input type="text" id="${slug}_lanzas" placeholder="Cant." inputmode="numeric" />
          </div>
          <div class="field-group">
            <label>Mangas</label>
            <input type="text" id="${slug}_mangas" placeholder="Cant." inputmode="numeric" />
          </div>
        </div>
        <div class="field-grid">
          <div class="field-group">
            <label>Llave Universal</label>
            <input type="text" id="${slug}_llave_universal" placeholder="Cant." inputmode="numeric" />
          </div>
          <div class="field-group">
            <label>Agua</label>
            <input type="text" id="${slug}_agua" placeholder="Nivel / 99%" />
          </div>
        </div>
        <div class="check-group">
          <span class="group-label">Equipamiento</span>
          <div class="check-items">${checkboxesHTML}</div>
        </div>
        <div class="field-group">
          <label>Observaciones del vehículo</label>
          <textarea id="${slug}_obs" rows="2" placeholder="Ej: falta una lanza multifunción"></textarea>
        </div>
      </div>
    `;

    container.appendChild(section);
  });
}

function toggleVehicle(slug) {
  const section = document.getElementById("vs_" + slug);
  section.classList.toggle("open");
}

// ──────────────────────────────────────────────────────────
// LEER FORMULARIO
// ──────────────────────────────────────────────────────────
function readForm() {
  const data = {
    control_id: new Date().toISOString(),
    fecha: document.getElementById("fecha").value,
    hora: document.getElementById("hora").value,
    guardia: document.getElementById("guardia").value,
    quien_realizo: document.getElementById("quien").value,
    observaciones_generales: document.getElementById("obsGenerales").value,
    vehiculos: []
  };

  VEHICULOS.forEach(vname => {
    const slug = slugify(vname);
    const v = { nombre: vname };
    v.kilometros        = document.getElementById(`${slug}_km`)?.value || "";
    v.combustible       = document.getElementById(`${slug}_combustible`)?.value || "";
    v.venc_seguro       = document.getElementById(`${slug}_venc_seguro`)?.value || "";
    v.manguerotes       = document.getElementById(`${slug}_manguerotes`)?.value || "";
    v.lanzas            = document.getElementById(`${slug}_lanzas`)?.value || "";
    v.mangas            = document.getElementById(`${slug}_mangas`)?.value || "";
    v.llave_universal   = document.getElementById(`${slug}_llave_universal`)?.value || "";
    v.agua              = document.getElementById(`${slug}_agua`)?.value || "";
    v.observaciones     = document.getElementById(`${slug}_obs`)?.value || "";

    CAMPOS_BOOL.forEach(f => {
      v[f.key] = document.getElementById(`${slug}_${f.key}`)?.checked ? "✓" : "";
    });

    data.vehiculos.push(v);
  });

  return data;
}

// ──────────────────────────────────────────────────────────
// SUBMIT
// ──────────────────────────────────────────────────────────
async function submitForm() {
  const data = readForm();

  if (!data.fecha || !data.hora) {
    showToast("⚠️ Completá fecha y hora", "error");
    return;
  }

  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("TU_URL")) {
    showToast("⚠️ Configurá la URL de Apps Script en app.js", "error");
    return;
  }

  setSyncState("syncing", "Guardando...");

  try {
    const resp = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ action: "saveControl", ...data })
    });
    const json = await resp.json();

    if (json.ok) {
      setSyncState("success", "Guardado ✓");
      showToast("✅ Control guardado correctamente", "success");
      resetForm();
    } else {
      throw new Error(json.error || "Error desconocido");
    }
  } catch (err) {
    setSyncState("error", "Error");
    showToast("❌ Error al guardar: " + err.message, "error");
  }
}

function resetForm() {
  document.getElementById("guardia").value = "";
  document.getElementById("quien").value = "";
  document.getElementById("obsGenerales").value = "";
  VEHICULOS.forEach(vname => {
    const slug = slugify(vname);
    ["km","combustible","venc_seguro","manguerotes","lanzas","mangas","llave_universal","agua","obs"]
      .forEach(f => {
        const el = document.getElementById(`${slug}_${f}`);
        if (el) el.value = "";
      });
    CAMPOS_BOOL.forEach(f => {
      const el = document.getElementById(`${slug}_${f.key}`);
      if (el) el.checked = false;
    });
    document.getElementById("vs_" + slug)?.classList.remove("open");
  });
  setDefaultDateTime();
  window.scrollTo(0, 0);
}

// ──────────────────────────────────────────────────────────
// HISTORIAL
// ──────────────────────────────────────────────────────────
async function loadHistory() {
  const list = document.getElementById("historyList");
  list.innerHTML = `<div class="loading"><div class="spinner"></div> Cargando historial...</div>`;

  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("TU_URL")) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p>Configurá la URL de Apps Script en app.js</p></div>`;
    return;
  }

  try {
    const resp = await fetch(`${APPS_SCRIPT_URL}?action=getHistory`);
    const json = await resp.json();

    if (!json.ok || !json.data.length) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">📂</div><p>No hay controles guardados aún</p></div>`;
      return;
    }

    list.innerHTML = "";
    json.data.forEach(ctrl => {
      const card = document.createElement("div");
      card.className = "history-card";
      const fechaDisplay = ctrl.fecha || "—";
      const horaDisplay  = ctrl.hora  || "—";

      card.innerHTML = `
        <div class="history-card-header">
          <div class="history-date">📅 ${fechaDisplay}</div>
          <div class="history-time">⏰ ${horaDisplay}</div>
        </div>
        <div class="history-meta">
          👮 Guardia: ${ctrl.guardia || "—"} &nbsp;|&nbsp;
          🧑 ${ctrl.quien_realizo || "—"}
        </div>
        <div class="history-card-actions">
          <button class="btn-action" onclick="event.stopPropagation(); openAndPDF('${ctrl.control_id}')">📄 PDF</button>
          <button class="btn-action" onclick="event.stopPropagation(); openAndExcel('${ctrl.control_id}')">📊 Excel</button>
          <button class="btn-action" onclick="event.stopPropagation(); openAndWhatsApp('${ctrl.control_id}')">💬 WA</button>
          <button class="btn-action" onclick="event.stopPropagation(); openAndCopy('${ctrl.control_id}')">📋 Copiar</button>
        </div>
      `;

      card.addEventListener("click", () => openControl(ctrl.control_id));
      list.appendChild(card);
    });
  } catch (err) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">❌</div><p>Error al cargar: ${err.message}</p></div>`;
  }
}

// ──────────────────────────────────────────────────────────
// CARGAR CONTROL COMPLETO
// ──────────────────────────────────────────────────────────
async function fetchControl(controlId) {
  const resp = await fetch(`${APPS_SCRIPT_URL}?action=getControl&id=${encodeURIComponent(controlId)}`);
  const json = await resp.json();
  if (!json.ok) throw new Error(json.error);
  return json.data;
}

async function openControl(controlId) {
  const modal = document.getElementById("detailModal");
  const body  = document.getElementById("detailBody");
  body.innerHTML = `<div class="loading"><div class="spinner"></div> Cargando...</div>`;
  modal.classList.add("active");

  try {
    const data = await fetchControl(controlId);
    currentControlData = data;
    body.innerHTML = buildDetailHTML(data);
  } catch (err) {
    body.innerHTML = `<p style="color:var(--red)">Error: ${err.message}</p>`;
  }
}

async function openAndPDF(id) {
  try {
    const data = await fetchControl(id);
    currentControlData = data;
    exportPDF();
  } catch(e) { showToast("❌ " + e.message, "error"); }
}

async function openAndExcel(id) {
  try {
    const data = await fetchControl(id);
    currentControlData = data;
    exportExcel();
  } catch(e) { showToast("❌ " + e.message, "error"); }
}

async function openAndWhatsApp(id) {
  try {
    const data = await fetchControl(id);
    currentControlData = data;
    shareWhatsApp();
  } catch(e) { showToast("❌ " + e.message, "error"); }
}

async function openAndCopy(id) {
  try {
    const data = await fetchControl(id);
    currentControlData = data;
    copyReport();
  } catch(e) { showToast("❌ " + e.message, "error"); }
}

// ──────────────────────────────────────────────────────────
// MODAL
// ──────────────────────────────────────────────────────────
function closeModal(event) {
  if (event.target === document.getElementById("detailModal")) {
    closeModalDirect();
  }
}

function closeModalDirect() {
  document.getElementById("detailModal").classList.remove("active");
  currentControlData = null;
}

// ──────────────────────────────────────────────────────────
// CONSTRUIR HTML DEL DETALLE
// ──────────────────────────────────────────────────────────
function buildDetailHTML(data) {
  const vehiculos = data.vehiculos || [];

  let html = `
    <div class="detail-header">
      <div class="detail-title">Control del ${data.fecha || "—"}</div>
      <div class="detail-meta">
        ⏰ ${data.hora || "—"} &nbsp;|&nbsp;
        👮 Guardia: ${data.guardia || "—"} &nbsp;|&nbsp;
        🧑 ${data.quien_realizo || "—"}
      </div>
    </div>
  `;

  if (data.observaciones_generales) {
    html += `
      <div class="detail-section">
        <div class="detail-section-title">Observaciones Generales</div>
        <div style="font-size:14px;color:var(--text2)">${data.observaciones_generales}</div>
      </div>
    `;
  }

  if (vehiculos.length) {
    html += `<div class="detail-section"><div class="detail-section-title">Vehículos</div>`;

    vehiculos.forEach(v => {
      const fields = [
        ["Kilómetros", v.kilometros],
        ["Combustible", v.combustible],
        ["Venc. Seguro", v.venc_seguro],
        ["Cédula Verde", v.cedula_verde],
        ["Matafuego", v.matafuego],
        ["Gato", v.gato],
        ["Machetes", v.machetes],
        ["Ctrl. Fluidos", v.control_fluidos],
        ["Limp. Ext.", v.limpieza_ext],
        ["Limp. Int.", v.limpieza_int],
        ["Ctrl. Herram.", v.control_herramientas],
        ["Cortaperno", v.cortaperno],
        ["Kit Auxilio", v.kit_auxilio],
        ["Rueda Aux.", v.rueda_auxilio],
        ["Manguerotes", v.manguerotes],
        ["Válvula Pie", v.valvula_pie],
        ["Lanzas", v.lanzas],
        ["Mangas", v.mangas],
        ["Llave Universal", v.llave_universal],
        ["Enganches", v.enganches],
        ["Agua", v.agua],
        ["Observaciones", v.observaciones],
      ].filter(([, val]) => val && String(val).trim());

      if (!fields.length) return;

      html += `<div class="detail-vehicle">
        <div class="detail-vehicle-name">${vehicleIcon(v.vehiculo || "")} ${v.vehiculo || "—"}</div>
      `;
      fields.forEach(([k, val]) => {
        html += `<div class="detail-row"><span class="dk">${k}</span><span class="dv">${val}</span></div>`;
      });
      html += `</div>`;
    });

    html += `</div>`;
  }

  return html;
}

// ──────────────────────────────────────────────────────────
// TEXTO PLANO DEL INFORME
// ──────────────────────────────────────────────────────────
function buildReportText(data) {
  const v = data.vehiculos || [];
  let txt = `🔥 BRIGADA DE INCENDIOS FORESTALES\n`;
  txt += `CONTROL DE FLOTA\n`;
  txt += `${"=".repeat(40)}\n`;
  txt += `Fecha: ${data.fecha || "—"}\n`;
  txt += `Hora: ${data.hora || "—"}\n`;
  txt += `Guardia: ${data.guardia || "—"}\n`;
  txt += `Realizado por: ${data.quien_realizo || "—"}\n`;

  if (data.observaciones_generales) {
    txt += `\nOBSERVACIONES GENERALES:\n${data.observaciones_generales}\n`;
  }

  if (v.length) {
    txt += `\n${"─".repeat(40)}\n`;
    v.forEach(vh => {
      const fields = [
        ["Km", vh.kilometros], ["Combustible", vh.combustible],
        ["Venc. Seguro", vh.venc_seguro], ["Cédula Verde", vh.cedula_verde],
        ["Matafuego", vh.matafuego], ["Gato", vh.gato],
        ["Machetes", vh.machetes], ["Ctrl. Fluidos", vh.control_fluidos],
        ["Limp. Ext.", vh.limpieza_ext], ["Limp. Int.", vh.limpieza_int],
        ["Ctrl. Herram.", vh.control_herramientas], ["Cortaperno", vh.cortaperno],
        ["Kit Auxilio", vh.kit_auxilio], ["Rueda Aux.", vh.rueda_auxilio],
        ["Manguerotes", vh.manguerotes], ["Válvula Pie", vh.valvula_pie],
        ["Lanzas", vh.lanzas], ["Mangas", vh.mangas],
        ["Llave Universal", vh.llave_universal], ["Enganches", vh.enganches],
        ["Agua", vh.agua], ["Observaciones", vh.observaciones],
      ].filter(([, val]) => val && String(val).trim());

      if (!fields.length) return;
      txt += `\n🚒 ${vh.vehiculo || "—"}\n`;
      fields.forEach(([k, val]) => { txt += `  • ${k}: ${val}\n`; });
    });
  }

  txt += `\n${"=".repeat(40)}\n`;
  return txt;
}

// ──────────────────────────────────────────────────────────
// EXPORTAR PDF
// ──────────────────────────────────────────────────────────
function exportPDF() {
  if (!currentControlData) { showToast("No hay datos cargados", "error"); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const data = currentControlData;

  doc.setFillColor(15, 25, 35);
  doc.rect(0, 0, 210, 297, "F");

  // Header
  doc.setFontSize(18);
  doc.setTextColor(249, 115, 22);
  doc.setFont("helvetica", "bold");
  doc.text("BRIGADA DE INCENDIOS FORESTALES", 14, 18);
  doc.setFontSize(11);
  doc.setTextColor(139, 163, 184);
  doc.text("Control de Flota", 14, 25);

  // Datos cabecera
  doc.setFontSize(10);
  doc.setTextColor(232, 240, 247);
  doc.text(`Fecha: ${data.fecha || "—"}  |  Hora: ${data.hora || "—"}`, 14, 35);
  doc.text(`Guardia: ${data.guardia || "—"}  |  Realizado por: ${data.quien_realizo || "—"}`, 14, 41);

  if (data.observaciones_generales) {
    doc.setTextColor(139, 163, 184);
    doc.text("Observaciones: " + data.observaciones_generales, 14, 47, { maxWidth: 182 });
  }

  let y = 55;

  // Vehículos con autoTable
  const vehiculos = (data.vehiculos || []).filter(v => {
    const fields = [v.kilometros, v.combustible, v.venc_seguro, v.manguerotes,
      v.lanzas, v.mangas, v.agua, v.observaciones,
      ...CAMPOS_BOOL.map(f => v[f.key])];
    return fields.some(f => f && String(f).trim());
  });

  vehiculos.forEach(v => {
    if (y > 250) { doc.addPage(); y = 15; }

    doc.setFillColor(249, 115, 22);
    doc.rect(14, y, 182, 7, "F");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text(v.vehiculo || "—", 16, y + 5);
    y += 9;

    const rows = [
      ["Kilómetros", v.kilometros], ["Combustible", v.combustible],
      ["Venc. Seguro", v.venc_seguro], ["Cédula Verde", v.cedula_verde],
      ["Matafuego", v.matafuego], ["Gato", v.gato],
      ["Machetes", v.machetes], ["Ctrl. Fluidos", v.control_fluidos],
      ["Limp. Ext.", v.limpieza_ext], ["Limp. Int.", v.limpieza_int],
      ["Ctrl. Herram.", v.control_herramientas], ["Cortaperno", v.cortaperno],
      ["Kit Auxilio", v.kit_auxilio], ["Rueda Aux.", v.rueda_auxilio],
      ["Manguerotes", v.manguerotes], ["Válvula Pie", v.valvula_pie],
      ["Lanzas", v.lanzas], ["Mangas", v.mangas],
      ["Llave Universal", v.llave_universal], ["Enganches", v.enganches],
      ["Agua", v.agua], ["Observaciones", v.observaciones],
    ].filter(([, val]) => val && String(val).trim());

    if (rows.length) {
      doc.autoTable({
        startY: y,
        head: [],
        body: rows,
        margin: { left: 14, right: 14 },
        styles: {
          fillColor: [26, 42, 56],
          textColor: [232, 240, 247],
          fontSize: 8,
          cellPadding: 2,
        },
        alternateRowStyles: { fillColor: [22, 33, 48] },
        columnStyles: {
          0: { cellWidth: 50, fontStyle: "bold", textColor: [139, 163, 184] },
          1: { cellWidth: 132 }
        },
        didDrawPage: (hookData) => { y = hookData.cursor.y + 4; }
      });
      y = doc.lastAutoTable.finalY + 6;
    }
  });

  doc.save(`Control_Flota_${data.fecha || "sin_fecha"}.pdf`);
  showToast("✅ PDF descargado", "success");
}

// ──────────────────────────────────────────────────────────
// EXPORTAR EXCEL
// ──────────────────────────────────────────────────────────
function exportExcel() {
  if (!currentControlData) { showToast("No hay datos cargados", "error"); return; }
  const data = currentControlData;
  const wb = XLSX.utils.book_new();

  // Hoja resumen
  const resumen = [
    ["BRIGADA DE INCENDIOS FORESTALES — CONTROL DE FLOTA"],
    [],
    ["Fecha", data.fecha], ["Hora", data.hora],
    ["Guardia", data.guardia], ["Realizado por", data.quien_realizo],
    ["Observaciones generales", data.observaciones_generales],
  ];
  const wsResumen = XLSX.utils.aoa_to_sheet(resumen);
  XLSX.utils.book_append_sheet(wb, wsResumen, "Resumen");

  // Hoja vehículos
  const headers = [
    "Vehículo", "Kilómetros", "Combustible", "Venc. Seguro",
    "Cédula Verde", "Matafuego", "Gato", "Machetes",
    "Ctrl. Fluidos", "Limp. Ext.", "Limp. Int.", "Ctrl. Herram.",
    "Cortaperno", "Kit Auxilio", "Rueda Aux.", "Manguerotes",
    "Válvula Pie", "Lanzas", "Mangas", "Llave Universal",
    "Enganches", "Agua", "Observaciones"
  ];

  const rows = (data.vehiculos || []).map(v => [
    v.vehiculo, v.kilometros, v.combustible, v.venc_seguro,
    v.cedula_verde, v.matafuego, v.gato, v.machetes,
    v.control_fluidos, v.limpieza_ext, v.limpieza_int, v.control_herramientas,
    v.cortaperno, v.kit_auxilio, v.rueda_auxilio, v.manguerotes,
    v.valvula_pie, v.lanzas, v.mangas, v.llave_universal,
    v.enganches, v.agua, v.observaciones
  ]);

  const wsVehiculos = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  XLSX.utils.book_append_sheet(wb, wsVehiculos, "Vehículos");

  XLSX.writeFile(wb, `Control_Flota_${data.fecha || "sin_fecha"}.xlsx`);
  showToast("✅ Excel descargado", "success");
}

// ──────────────────────────────────────────────────────────
// COMPARTIR WHATSAPP
// ──────────────────────────────────────────────────────────
function shareWhatsApp() {
  if (!currentControlData) { showToast("No hay datos cargados", "error"); return; }
  const text = buildReportText(currentControlData);
  const url  = "https://wa.me/?text=" + encodeURIComponent(text);
  window.open(url, "_blank");
}

// ──────────────────────────────────────────────────────────
// COPIAR AL PORTAPAPELES
// ──────────────────────────────────────────────────────────
function copyReport() {
  if (!currentControlData) { showToast("No hay datos cargados", "error"); return; }
  const text = buildReportText(currentControlData);

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text)
      .then(() => showToast("✅ Informe copiado", "success"))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.cssText = "position:fixed;top:-9999px;left:-9999px";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  showToast("✅ Informe copiado", "success");
}
