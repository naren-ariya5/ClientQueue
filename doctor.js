export function showDoctor(d) {
  const $ = id => document.getElementById(id);
  $("doccard").hidden = !d;
  if (!d) return;
  $("dname").textContent = d.name;
  $("dinfo").textContent = [d.spec, d.hours].filter(Boolean).join(" · ");
  $("dstatus").textContent = d.status;
  $("dstatus").dataset.s = d.status;
}
