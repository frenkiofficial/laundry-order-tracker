// Built by @frenkiofficial — https://github.com/frenkiofficial
const L_state = { orders: JSON.parse(JSON.stringify(LAUNDRY_DATA.orders)), filter: "All", query: "", selectedId: "L-2401", sampleIdx: 0, note: "" };
const L_money = n => "$" + n.toFixed(2);
const L_total = o => o.qty * o.rate;
const L_STAGES = ["Received", "In wash", "Ironing", "Ready", "Picked up"];
const L_overdue = o => o.dueInHours < 0 && o.status !== "Picked up";
function L_visible() {
  return L_state.orders.filter(o => {
    const f = L_state.filter;
    const match = f === "All" || (f === "Active" && o.status !== "Picked up") ||
      (f === "Ready" && o.status === "Ready") || (f === "Overdue" && L_overdue(o)) ||
      (f === "Unpaid" && !o.paid && o.status !== "Picked up");
    return match && (o.customer + " " + o.id + " " + o.service + " " + o.status).toLowerCase().includes(L_state.query.toLowerCase());
  });
}
function L_render() {
  const all = L_state.orders;
  const active = all.filter(o => o.status !== "Picked up");
  document.getElementById("statActive").textContent = active.length + " of " + all.length;
  document.getElementById("statReady").textContent = all.filter(o => o.status === "Ready").length;
  document.getElementById("statOverdue").textContent = all.filter(L_overdue).length;
  document.getElementById("statUnpaid").textContent = L_money(active.filter(o => !o.paid).reduce((s, o) => s + L_total(o), 0));
  const filters = ["All", "Active", "Ready", "Overdue", "Unpaid"];
  document.getElementById("filters").innerHTML = filters.map(f =>
    `<button class="${f === L_state.filter ? "active" : ""}" onclick="L_setFilter('${f}')">${f}</button>`).join("");
  const vis = L_visible();
  document.getElementById("listMeta").textContent = `Showing ${vis.length} of ${all.length} orders`;
  document.getElementById("list").innerHTML = vis.length ? vis.map(o => `
    <div class="row ${o.id === L_state.selectedId ? "active" : ""}" onclick="L_select('${o.id}')">
      <div><b><span class="ticket">${o.id}</span>${o.customer}</b><small>${o.service} · ${o.qty} ${o.unit} · due ${o.dueLabel}</small></div>
      <div class="right"><span class="badge ${L_overdue(o) ? "urgent" : o.status === "Picked up" ? "done" : o.status === "Ready" ? "ready" : ""}">${L_overdue(o) ? "Overdue · " : ""}${o.status}</span>
      <span class="badge">${L_money(L_total(o))}${o.paid ? " · paid" : " · unpaid"}</span></div>
    </div>`).join("") : `<p class="meta">No orders match that search.</p>`;
  const o = all.find(x => x.id === L_state.selectedId) || vis[0] || all[0];
  if (o) {
    const idx = L_STAGES.indexOf(o.status);
    const next = L_STAGES[idx + 1];
    document.getElementById("detailTitle").textContent = o.id + " — " + o.customer;
    document.getElementById("detail").innerHTML = `
      <dl><dt>Service</dt><dd>${o.service}</dd><dt>Amount</dt><dd>${o.qty} ${o.unit} × ${L_money(o.rate)} = ${L_money(L_total(o))}</dd>
      <dt>Due</dt><dd>${o.dueLabel}${L_overdue(o) ? " (overdue)" : ""}</dd>
      <dt>Payment</dt><dd>${o.paid ? "Paid" : "Unpaid — " + L_money(L_total(o)) + " due at pickup"}</dd>
      <dt>Note</dt><dd>${o.note}</dd></dl>
      <div class="steps">${L_STAGES.map((s, i) => `<span class="step ${i <= idx ? "on" : ""}">${s}</span>`).join("")}</div>
      <div class="actions">
        <button class="primary" ${next ? "" : "disabled"} onclick="L_advance()">${next ? "Move to " + next : "Completed"}</button>
        <button ${o.paid ? "disabled" : ""} onclick="L_markPaid()">${o.paid ? "Paid ✓" : "Mark as paid"}</button>
        <button onclick="L_addSample()">Add sample order</button>
      </div>`;
  }
  document.getElementById("note").textContent = L_state.note;
}
function L_setFilter(f) { L_state.filter = f; L_render(); }
function L_select(id) { L_state.selectedId = id; L_state.note = ""; L_render(); }
function L_selected() { return L_state.orders.find(o => o.id === L_state.selectedId); }
function L_advance() {
  const o = L_selected(); if (!o) return;
  const idx = L_STAGES.indexOf(o.status);
  if (idx >= L_STAGES.length - 1) return;
  o.status = L_STAGES[idx + 1];
  L_state.note = o.status === "Ready" ? `${o.id} (${o.customer}) is ready for pickup — ${L_money(L_total(o))}${o.paid ? ", already paid." : " still unpaid."}`
    : o.status === "Picked up" ? `${o.id} (${o.customer}) picked up. Order closed.`
    : `${o.id} (${o.customer}) moved to "${o.status}".`;
  L_render();
}
function L_markPaid() {
  const o = L_selected(); if (!o || o.paid) return;
  o.paid = true;
  L_state.note = `Payment recorded for ${o.id} (${o.customer}) — ${L_money(L_total(o))}.`;
  L_render();
}
function L_addSample() {
  const s = LAUNDRY_DATA.sampleOrders[L_state.sampleIdx++ % LAUNDRY_DATA.sampleOrders.length];
  if (L_state.orders.some(o => o.id === s.id)) { L_state.note = "Sample orders already added — reset the demo to add them again."; L_render(); return; }
  L_state.orders.push(JSON.parse(JSON.stringify(s)));
  L_state.selectedId = s.id;
  L_state.note = `New order ${s.id} for ${s.customer} — ${s.service}, ${s.qty} ${s.unit}, ${L_money(L_total(s))}, due ${s.dueLabel}.`;
  L_render();
}
document.getElementById("search").addEventListener("input", e => { L_state.query = e.target.value; L_render(); });
document.getElementById("resetBtn").addEventListener("click", () => {
  L_state.orders = JSON.parse(JSON.stringify(LAUNDRY_DATA.orders));
  L_state.filter = "All"; L_state.query = ""; document.getElementById("search").value = "";
  L_state.selectedId = "L-2401"; L_state.sampleIdx = 0; L_state.note = "Demo reset to the original order list."; L_render();
});
L_render();
