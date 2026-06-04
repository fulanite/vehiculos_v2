# 🔥 Control de Flota — Brigada de Incendios Forestales

App web mobile-first para registrar controles diarios de vehículos, guardar en Google Sheets, exportar a PDF/Excel y compartir por WhatsApp.

---

## 📁 Estructura de archivos

```
fleet-control/
├── index.html          ← App principal
├── app.js              ← Lógica JS
├── style.css           ← Estilos
├── README.md           ← Este archivo
└── apps-script/
    └── Code.gs         ← Backend Google Apps Script
```

---

## 🚀 Instrucciones de despliegue

### PASO 1 — Publicar el Apps Script

1. Abrí [script.google.com](https://script.google.com) y creá un nuevo proyecto.
2. Borrá el contenido del editor y pegá todo el contenido de `apps-script/Code.gs`.
3. Hacé clic en **Implementar → Nueva implementación**.
4. Tipo: **Aplicación web**.
5. Ejecutar como: **Yo (tu cuenta de Google)**.
6. Quién tiene acceso: **Cualquier persona** *(necesario para que el frontend acceda sin login)*.
7. Hacé clic en **Implementar**.
8. Copiá la URL de la Web App — va a tener esta forma:
   ```
   https://script.google.com/macros/s/XXXXXXXXXXXXXXXX/exec
   ```

> ⚠️ Si modificás el script, debés crear **una nueva implementación** (no actualizar la existente) para que los cambios se apliquen.

---

### PASO 2 — Configurar el frontend

Abrí `app.js` y reemplazá la línea:

```javascript
const APPS_SCRIPT_URL = "TU_URL_DE_APPS_SCRIPT_AQUI";
```

por la URL que copiaste en el paso anterior:

```javascript
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/XXXXXXXXXXXXXXXX/exec";
```

---

### PASO 3 — Subir a GitHub Pages

1. Creá un repositorio en GitHub (por ejemplo: `control-flota-brigada`).
2. Subí los tres archivos: `index.html`, `app.js`, `style.css`.
3. En el repositorio → **Settings → Pages**.
4. Source: **Deploy from a branch → main → / (root)**.
5. Guardá. En unos minutos la app va a estar disponible en:
   ```
   https://TU_USUARIO.github.io/control-flota-brigada/
   ```

---

## 📊 Estructura de datos en Google Sheets

El sistema crea automáticamente dos hojas si no existen:

### Hoja "Controles"
| control_id | fecha | hora | guardia | quien_realizo | observaciones_generales | timestamp_creacion |
|---|---|---|---|---|---|---|
| 2026-05-27T08:30:00.000Z | 27/05/2026 | 08:30 | Charly | Tejeda / Campo | Agrale en reserva... | ... |

### Hoja "Vehiculos"
| control_id | vehiculo | kilometros | combustible | cedula_verde | venc_seguro | ... |
|---|---|---|---|---|---|---|
| 2026-05-27T... | SCAM AR010 | 44725 | 3/4 | ✓ | 31/05/26 | ... |

El `control_id` es el timestamp ISO que vincula ambas hojas.

---

## 🔧 Funcionalidades

| Función | Descripción |
|---|---|
| 📋 Nuevo Control | Formulario completo con 10 vehículos, campos expandibles |
| 💾 Guardar | Envía datos a Google Sheets via Apps Script |
| 📂 Historial | Lista de controles desde la hoja, ordenados de más nuevo a más viejo |
| 📄 PDF | Exporta el control completo como PDF descargable |
| 📊 Excel | Exporta con dos hojas: resumen + vehículos |
| 💬 WhatsApp | Abre WhatsApp con el informe completo en texto |
| 📋 Copiar | Copia el informe al portapapeles |

---

## 📱 Diseño

- **Mobile-first**: columna única, botones grandes, sin zoom
- **Vehículos colapsables**: tocás para expandir solo el que necesitás
- **Estado de sincronización**: visible en el header
- **Toasts**: feedback visual rápido de cada acción

---

## 🔒 Notas de seguridad

- El Apps Script está publicado como Web App pública para permitir acceso sin autenticación.
- No expone ningún dato sensible — solo lectura/escritura de la planilla de control de flota.
- Si necesitás mayor seguridad, podés agregar un token secreto en las requests y validarlo en el Apps Script.
