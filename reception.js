import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { onSnapshot, runTransaction, writeBatch }
  from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { app, db, publicDoc, privateDoc } from "./db.js";

const $ = id => document.getElementById(id);
const auth = getAuth(app);
let pub = {}, names = {}, stop = [];
const fail = e => $("msg").textContent = "Could not save or load: " + e.message;

function showQR(t) {
  $("link").textContent = `Token ${t}: ask the patient to scan this code.`;
  $("qr").hidden = false;
  $("qr").replaceChildren();
  new QRCode($("qr"), { text: new URL("patient.html?t=" + t, location.href).href, width: 220, height: 220 });
}

function render() {
  const label = t => `Token ${t}: ${names.names?.["t" + t] || ""}`;
  $("now").textContent = pub.current ? "With doctor: " + label(pub.current) : "No one is with the doctor.";
  $("list").replaceChildren(...(pub.waiting || []).map(t => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "patient.html?t=" + t; a.target = "_blank"; a.textContent = " (patient link)";
    const b = document.createElement("button");
    b.textContent = "Show QR"; b.className = "quiet"; b.onclick = () => showQR(t);
    li.append(label(t), a, b);
    return li;
  }));
}

onAuthStateChanged(auth, user => {
  $("login").hidden = !!user;
  $("desk").hidden = !user;
  stop.forEach(f => f()); stop = [];
  if (!user) { $("qr").hidden = true; $("link").textContent = ""; return; }
  stop = [
    onSnapshot(publicDoc, s => { pub = s.data() || {}; render(); }, fail),
    onSnapshot(privateDoc, s => { names = s.data() || {}; render(); }, fail)
  ];
});

$("login").onsubmit = e => {
  e.preventDefault();
  signInWithEmailAndPassword(auth, $("email").value, $("pass").value)
    .then(() => $("msg").textContent = "", fail);
};
$("out").onclick = () => signOut(auth);

$("add").onsubmit = async e => {
  e.preventDefault();
  const name = $("name").value.trim();
  if (!name) return;
  try {
    const t = await runTransaction(db, async tx => {
      const priv = (await tx.get(privateDoc)).data() || {};
      const open = (await tx.get(publicDoc)).data() || {};
      const n = (priv.last || 0) + 1;
      tx.set(privateDoc, { last: n, names: { ...priv.names, ["t" + n]: name } });
      tx.set(publicDoc, { current: open.current || null, waiting: [...(open.waiting || []), n] });
      return n;
    });
    $("name").value = "";
    showQR(t);
  } catch (err) { fail(err); }
};

$("next").onclick = async () => {
  $("next").disabled = true;   // stops an accidental double tap skipping a patient
  try {
    await runTransaction(db, async tx => {
      const [t = null, ...rest] = (await tx.get(publicDoc)).data()?.waiting || [];
      tx.set(publicDoc, { current: t, waiting: rest });
    });
  } catch (err) { fail(err); }
  setTimeout(() => $("next").disabled = false, 1500);
};

$("reset").onclick = () => {
  if (confirm("Clear all patients and start again from token 1?")) {
    $("qr").hidden = true; $("link").textContent = "";
    writeBatch(db).delete(publicDoc).delete(privateDoc).commit().catch(fail);
  }
};
