const $ = (id) => document.getElementById(id);
let catalogos = { profesionales: [], sedes: [] };
let pacientes = [];

function notify(message) {
  const box = $("message");
  box.textContent = message;
  box.classList.add("show");
  setTimeout(() => box.classList.remove("show"), 3500);
}
async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Ocurrió un error.");
  return data;
}
async function loadCatalogs() {
  catalogos = await api("/api/catalogos");
  $("profesionalSelect").innerHTML = '<option value="">Seleccione profesional</option>' +
    catalogos.profesionales.map(p => `<option value="${p.id}" data-sede="${p.sede_id}">${p.nombre} — ${p.especialidad}</option>`).join("");
  $("sedeSelect").innerHTML = '<option value="">Seleccione sede</option>' +
    catalogos.sedes.map(s => `<option value="${s.id}">${s.nombre}</option>`).join("");
}
async function loadPatients() {
  pacientes = await api("/api/pacientes");
  $("pacienteSelect").innerHTML = '<option value="">Seleccione paciente</option>' +
    pacientes.map(p => `<option value="${p.id}">${escapeHtml(p.nombre)} (${escapeHtml(p.documento)})</option>`).join("");
}
async function loadAppointments() {
  const citas = await api("/api/citas");
  $("appointmentsBody").innerHTML = citas.length ? citas.map(c => `
    <tr>
      <td>${escapeHtml(c.paciente)}</td><td>${escapeHtml(c.profesional)}</td>
      <td>${String(c.fecha).slice(0,10)}</td><td>${c.hora}</td><td>${escapeHtml(c.sede)}</td>
      <td><span class="status ${c.estado.toLowerCase()}">${escapeHtml(c.estado)}</span></td>
      <td><div class="actions">
        ${c.estado === "Programada" ? `<button class="mini" onclick="changeStatus(${c.id}, 'Confirmada')">Confirmar</button><button class="mini absent" onclick="changeStatus(${c.id}, 'No asistió')">Inasistencia</button>` : ""}
      </div></td>
    </tr>`).join("") : '<tr><td colspan="7" class="empty">Todavía no hay citas registradas.</td></tr>';
}
async function loadStats() {
  const stats = await api("/api/indicadores");
  $("total").textContent = stats.total;
  $("inasistencias").textContent = stats.inasistencias;
  $("confirmadas").textContent = stats.confirmadas;
  $("programadas").textContent = stats.programadas;
}
async function refreshAll() {
  try { await Promise.all([loadPatients(), loadAppointments(), loadStats()]); }
  catch (error) { notify(error.message); }
}
$("patientForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await api("/api/pacientes", { method: "POST", body: JSON.stringify({
      nombre: $("nombre").value, documento: $("documento").value, telefono: $("telefono").value
    })});
    $("patientForm").reset();
    await loadPatients();
    notify("Paciente registrado correctamente.");
  } catch (error) { notify(error.message); }
});
$("appointmentForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const profesional = catalogos.profesionales.find(p => p.id === Number($("profesionalSelect").value));
  if (profesional && profesional.sede_id !== Number($("sedeSelect").value)) {
    return notify("La sede seleccionada no corresponde al profesional.");
  }
  try {
    await api("/api/citas", { method: "POST", body: JSON.stringify({
      persona_id: Number($("pacienteSelect").value),
      profesional_id: Number($("profesionalSelect").value),
      sede_id: Number($("sedeSelect").value),
      fecha: $("fecha").value, hora: $("hora").value
    })});
    $("appointmentForm").reset();
    await refreshAll();
    notify("Cita agendada correctamente.");
  } catch (error) { notify(error.message); }
});
async function changeStatus(id, estado) {
  try {
    await api(`/api/citas/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) });
    await refreshAll();
    notify("Estado de la cita actualizado.");
  } catch (error) { notify(error.message); }
}
window.changeStatus = changeStatus;
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  })[char]);
}
$("refresh").addEventListener("click", () => {
  console.log("Botón Actualizar presionado");
  refreshAll();
});
(async function init() {
  try {
    await loadCatalogs();
    await refreshAll();
    const today = new Date();
    $("fecha").min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
    $("profesionalSelect").addEventListener("change", () => {
      const p = catalogos.profesionales.find(x => x.id === Number($("profesionalSelect").value));
      if (p) $("sedeSelect").value = String(p.sede_id);
    });
  } catch (error) { notify(error.message); }
})();
