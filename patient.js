import { onSnapshot } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { publicDoc } from "./db.js";
import { showDoctor } from "./doctor.js";
import { MINUTES_PER_PATIENT as MIN } from "./config.js";

const $ = id => document.getElementById(id);
const me = Number(new URLSearchParams(location.search).get("t"));
const show = (a, b = "") => { $("ahead").textContent = a; $("advice").textContent = b; };
$("tok").textContent = me || "?";

if (!me) show("Ask reception for your patient link.");
else onSnapshot(publicDoc, s => {
  const { current, waiting, doctor } = s.data() || {};
  showDoctor(doctor);
  const list = waiting || [];
  if (current === me) return show("It's your turn", "Please go in.");
  if (!list.includes(me)) return show("Not in the queue", "Your visit is over, or ask reception.");
  const ahead = list.indexOf(me) + (current ? 1 : 0);
  const wait = ahead * MIN;
  show(`${ahead} ${ahead === 1 ? "person" : "people"} ahead, about ${wait} minutes`,
       wait > 20 ? "You can wait at home." : "Please head to the clinic now.");
}, () => show("Could not load the queue", "Check your internet or ask reception."));
