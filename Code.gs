// ============================================================
// BRIGADA DE INCENDIOS FORESTALES - Control de Flota
// Google Apps Script Backend
// ============================================================

const SHEET_ID = "1E7ZM5OpW60xc4cdqupK5KigiIZWqDDL-bT7ZxVD7Kts";
const SHEET_CONTROLES = "Controles";
const SHEET_VEHICULOS = "Vehiculos";

// ============================================================
// CORS + Router
// ============================================================
function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);

  try {
    const action = e.parameter.action || (e.postData ? JSON.parse(e.postData.contents).action : null);
    const body = e.postData ? JSON.parse(e.postData.contents) : {};

    let result;
    switch (action) {
      case "saveControl":
        result = saveControl(body);
        break;
      case "getHistory":
        result = getHistory();
        break;
      case "getControl":
        result = getControl(e.parameter.id || body.id);
        break;
      default:
        result = { ok: false, error: "Acción desconocida: " + action };
    }

    output.setContent(JSON.stringify(result));
  } catch (err) {
    output.setContent(JSON.stringify({ ok: false, error: err.toString() }));
  }

  return output;
}

// ============================================================
// Inicialización de hojas
// ============================================================
function initSheets() {
  const ss = SpreadsheetApp.openById(SHEET_ID);

  // Hoja Controles
  let shControles = ss.getSheetByName(SHEET_CONTROLES);
  if (!shControles) {
    shControles = ss.insertSheet(SHEET_CONTROLES);
    shControles.appendRow([
      "control_id", "fecha", "hora", "guardia",
      "quien_realizo", "observaciones_generales", "timestamp_creacion"
    ]);
    shControles.setFrozenRows(1);
  }

  // Hoja Vehiculos
  let shVehiculos = ss.getSheetByName(SHEET_VEHICULOS);
  if (!shVehiculos) {
    shVehiculos = ss.insertSheet(SHEET_VEHICULOS);
    shVehiculos.appendRow([
      "control_id", "vehiculo",
      "kilometros", "combustible", "cedula_verde", "venc_seguro",
      "matafuego", "gato", "machetes", "control_fluidos",
      "limpieza_ext", "limpieza_int", "control_herramientas",
      "cortaperno", "kit_auxilio", "rueda_auxilio",
      "manguerotes", "valvula_pie", "lanzas", "mangas",
      "llave_universal", "enganches", "agua",
      "observaciones_vehiculo"
    ]);
    shVehiculos.setFrozenRows(1);
  }

  return { shControles, shVehiculos };
}

// ============================================================
// Guardar control
// ============================================================
function saveControl(data) {
  const { shControles, shVehiculos } = initSheets();

  const controlId = data.control_id || new Date().toISOString();
  const now = new Date().toISOString();

  // Guardar cabecera
  shControles.appendRow([
    controlId,
    data.fecha || "",
    data.hora || "",
    data.guardia || "",
    data.quien_realizo || "",
    data.observaciones_generales || "",
    now
  ]);

  // Guardar vehículos
  const vehiculos = data.vehiculos || [];
  for (const v of vehiculos) {
    shVehiculos.appendRow([
      controlId,
      v.nombre || "",
      v.kilometros || "",
      v.combustible || "",
      v.cedula_verde || "",
      v.venc_seguro || "",
      v.matafuego || "",
      v.gato || "",
      v.machetes || "",
      v.control_fluidos || "",
      v.limpieza_ext || "",
      v.limpieza_int || "",
      v.control_herramientas || "",
      v.cortaperno || "",
      v.kit_auxilio || "",
      v.rueda_auxilio || "",
      v.manguerotes || "",
      v.valvula_pie || "",
      v.lanzas || "",
      v.mangas || "",
      v.llave_universal || "",
      v.enganches || "",
      v.agua || "",
      v.observaciones || ""
    ]);
  }

  return { ok: true, control_id: controlId };
}

// ============================================================
// Obtener historial (lista resumida)
// ============================================================
function getHistory() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sh = ss.getSheetByName(SHEET_CONTROLES);
  if (!sh) return { ok: true, data: [] };

  const rows = sh.getDataRange().getValues();
  if (rows.length <= 1) return { ok: true, data: [] };

  const headers = rows[0];
  const result = [];

  for (let i = rows.length - 1; i >= 1; i--) {
    const row = rows[i];
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = row[idx]; });
    result.push(obj);
    if (result.length >= 50) break; // máximo 50 registros
  }

  return { ok: true, data: result };
}

// ============================================================
// Obtener control completo con vehículos
// ============================================================
function getControl(controlId) {
  const ss = SpreadsheetApp.openById(SHEET_ID);

  // Cabecera
  const shC = ss.getSheetByName(SHEET_CONTROLES);
  const rowsC = shC ? shC.getDataRange().getValues() : [];
  const headersC = rowsC[0] || [];
  let control = null;

  for (let i = 1; i < rowsC.length; i++) {
    if (String(rowsC[i][0]) === String(controlId)) {
      control = {};
      headersC.forEach((h, idx) => { control[h] = rowsC[i][idx]; });
      break;
    }
  }

  if (!control) return { ok: false, error: "Control no encontrado" };

  // Vehículos
  const shV = ss.getSheetByName(SHEET_VEHICULOS);
  const rowsV = shV ? shV.getDataRange().getValues() : [];
  const headersV = rowsV[0] || [];
  const vehiculos = [];

  for (let i = 1; i < rowsV.length; i++) {
    if (String(rowsV[i][0]) === String(controlId)) {
      const v = {};
      headersV.forEach((h, idx) => { v[h] = rowsV[i][idx]; });
      vehiculos.push(v);
    }
  }

  control.vehiculos = vehiculos;
  return { ok: true, data: control };
}
