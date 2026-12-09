const SUPABASE_URL = "https://oisztrrtwvehzsmlwmgc.supabase.co";
const SUPABASE_KEY = "sb_publishable_RScVAnr_A-5WNdJQ6JDW6w_nGn6Th0V";

const sb = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let people=[
{id:1,name:"Ayesha",gender:"Female",city:"Lahore",age:24,emoji:"🌷",activities:["Coffee","Shopping","Events"],hourly:1800,package:"3 hours · Rs. 4,800",bio:"Enjoys art cafés, bookshops and thoughtful conversations."},
{id:2,name:"Hamza",gender:"Male",city:"Islamabad",age:27,emoji:"🌿",activities:["Walk","Movies","Coffee"],hourly:1500,package:"2 hours · Rs. 2,800",bio:"Into hiking trails, films and exploring new food spots."},
{id:3,name:"Zara",gender:"Female",city:"Karachi",age:25,emoji:"☀️",activities:["Dinner","Events","Coffee"],hourly:2000,package:"3 hours · Rs. 5,200",bio:"Loves live music, seaside walks and trying new restaurants."},
{id:4,name:"Ali",gender:"Male",city:"Lahore",age:26,emoji:"🎧",activities:["Movies","Walk","Shopping"],hourly:1600,package:"2 hours · Rs. 3,000",bio:"Friendly movie buff who likes city walks and gaming."},
{id:5,name:"Mina",gender:"Female",city:"Multan",age:23,emoji:"🌼",activities:["Coffee","Walk"],hourly:1400,package:"2 hours · Rs. 2,600",bio:"Quiet cafés, photography and relaxed conversation."},
{id:6,name:"Usman",gender:"Male",city:"Karachi",age:28,emoji:"🏙️",activities:["Dinner","Events","Shopping"],hourly:1900,package:"3 hours · Rs. 5,000",bio:"Enjoys food festivals, cultural events and discovering places."}
];
const $=s=>document.querySelector(s);let bookings=JSON.parse(localStorage.getItem("saathBookings")||"[]");
function showPage(id){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===id));document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.page===id));if(id==="bookings")renderBookings();window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));


// LOAD COMPANIONS FROM SUPABASE
async function loadCompanions() {
  const { data: companions, error } = await sb
    .from("companion_profiles")
    .select("user_id, bio, gender, hourly_rate, package_description")
    .eq("is_active", true);

  if (error) {
    console.error("Companion loading error:", error);
    return;
  }

  if (!companions || companions.length === 0) {
    console.log("No active companions found.");
    return;
  }

  const userIds = companions.map(p => p.user_id);

  const { data: profiles, error: profileError } = await sb
    .from("profiles")
    .select("id, display_name, city")
    .in("id", userIds);

  if (profileError) {
    console.error("Profile loading error:", profileError);
    return;
  }

  people = companions.map((p, index) => {
    const profile = profiles.find(x => x.id === p.user_id);

    return {
      id: index + 1000,
      name: profile?.display_name || "Companion",
      gender: p.gender,
      city: profile?.city || "",
      age: "",
      emoji: p.gender === "Male" ? "🌿" : "🌷",
      activities: ["Coffee", "Walk", "Conversation"],
      hourly: Number(p.hourly_rate),
      package: p.package_description || "Contact for package details",
      bio: p.bio || ""
    };
  });

  renderPeople();
}





function renderPeople(){let q=$("#search").value.toLowerCase(),g=$("#gender").value,c=$("#city").value,a=$("#activity").value;let list=people.filter(p=>(g==="all"||p.gender===g)&&(c==="all"||p.city===c)&&(a==="all"||p.activities.includes(a))&&(`${p.name} ${p.city} ${p.activities.join(" ")}`.toLowerCase().includes(q)));$("#companions").innerHTML=list.length?list.map(p=>`<article class="person"><div class="portrait">${p.emoji}</div><div class="personbody"><h3>${p.name}, ${p.age}</h3><p class="meta">${p.city} · ${p.gender}</p><div class="tags">${p.activities.map(t=>`<span class="tag">${t}</span>`).join("")}</div><div class="price">Rs. ${p.hourly.toLocaleString("en-PK")} / hour</div><button data-book="${p.id}">View & request</button></div></article>`).join(""):'<div class="empty">No companions match these filters. Try another city or activity.</div>';document.querySelectorAll("[data-book]").forEach(b=>b.onclick=()=>openBooking(+b.dataset.book))}
["search","gender","city","activity"].forEach(id=>$("#"+id).addEventListener(id==="search"?"input":"change",renderPeople));$("#searchBtn").onclick=renderPeople;
function openBooking(id){let p=people.find(x=>x.id===id);$("#modalBody").innerHTML=`<p class="eyebrow">COMPANION PROFILE</p><h2>${p.emoji} ${p.name}, ${p.age}</h2><p class="meta">${p.city} · ${p.gender}</p><p>${p.bio}</p><p><b>Interests:</b> ${p.activities.join(", ")}</p><p><b>Hourly:</b> Rs. ${p.hourly.toLocaleString("en-PK")} · <b>Package:</b> ${p.package}</p><form id="bookingForm"><label>Activity<select name="activity" required>${p.activities.map(a=>`<option>${a}</option>`).join("")}</select></label><label>Date<input name="date" type="date" min="${new Date().toISOString().slice(0,10)}" required></label><label>Start time<input name="time" type="time" required></label><label>Duration<select name="duration"><option>1 hour</option><option>2 hours</option><option>3 hours</option><option>Fixed package (confirm details)</option></select></label><label>Message<textarea name="message" placeholder="Share a little about your plan"></textarea></label><button class="primary">Save booking request</button></form><p class="note">Demo only: this saves a request on this device. It does not contact the companion or confirm a booking.</p>`;$("#modal").classList.add("open");$("#modal").setAttribute("aria-hidden","false");$("#bookingForm").onsubmit=e=>{e.preventDefault();let d=Object.fromEntries(new FormData(e.target));bookings.push({person:p.name,...d,status:"Draft request"});localStorage.setItem("saathBookings",JSON.stringify(bookings));closeModal();showPage("bookings")}}
function closeModal(){$("#modal").classList.remove("open");$("#modal").setAttribute("aria-hidden","true")}
$("#closeModal").onclick=closeModal;$("#modal").onclick=e=>{if(e.target.id==="modal")closeModal()};
function renderBookings(){$("#bookingList").innerHTML=bookings.length?bookings.slice().reverse().map(b=>`<article class="panel"><b>${b.person}</b><p>${b.activity} · ${b.date} at ${b.time} · ${b.duration}</p><p>${b.status}</p></article>`).join(""):'<div class="empty">No saved requests yet. Explore companions to get started.</div>'}
$("#saveProfile").onclick=()=>{localStorage.setItem("saathProfile",JSON.stringify({name:$("#displayName").value,city:$("#profileCity").value}));$("#profileStatus").textContent="Saved on this device."};let prof=JSON.parse(localStorage.getItem("saathProfile")||"{}");$("#displayName").value=prof.name||"";$("#profileCity").value=prof.city||"Lahore";
renderPeople();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});


// SAATH SIGNUP SYSTEM
$("#signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = $("#signupName").value.trim();
  const email = $("#signupEmail").value.trim();
  const password = $("#signupPassword").value;

  const accountType = $("#signupAccountType").value;


  const phoneNumber = $("#signupPhone").value.trim();
const dateOfBirth = $("#signupDOB").value;




  const phoneRegex = /^(03[0-9]{9}|\+923[0-9]{9})$/;

if (!phoneRegex.test(phoneNumber)) {
  $("#authMessage").textContent =
    "Please enter a valid Pakistani mobile number.";
  return;
}

if (!dateOfBirth) {
  $("#authMessage").textContent =
    "Please enter your date of birth.";
  return;
}

const birthDate = new Date(dateOfBirth + "T00:00:00Z");
const today = new Date();

let age = today.getUTCFullYear() - birthDate.getUTCFullYear();

if (
  today.getUTCMonth() < birthDate.getUTCMonth() ||
  (today.getUTCMonth() === birthDate.getUTCMonth() &&
   today.getUTCDate() < birthDate.getUTCDate())
) {
  age--;
}

if (isNaN(birthDate.getTime()) || age < 18 || birthDate > today) {
  $("#authMessage").textContent =
    "Saath is only available to people aged 18 or above.";
  return;
}







  
if (!accountType) {
  $("#authMessage").textContent = "Please select an account type.";
  return;
}
  $("#authMessage").textContent = "Creating your account...";

  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
  emailRedirectTo: "https://sarmadstallion.github.io/Saath-Android/",
  data: {
  display_name: name,
  account_type: accountType,
  phone_number: phoneNumber,
  date_of_birth: dateOfBirth,
  age_confirmed: true
  }
    }
  });

  if (error) {
    $("#authMessage").textContent = error.message;
    return;
  }

  $("#authMessage").textContent =
    data.session
      ? "Account created successfully! You are logged in."
      : "Account created! Please check your email and confirm your account.";
});


// SAATH LOGIN SYSTEM
$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = $("#loginEmail").value.trim();
  const password = $("#loginPassword").value;

  $("#authMessage").textContent = "Logging in...";

  const { data, error } = await sb.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    $("#authMessage").textContent = error.message;
    return;
  }

  $("#authMessage").textContent =
    "Welcome to Saath! Login successful.";

  $("#authSection").style.display = "none";

  document.getElementById("authSection").hidden = true;


  
showPage("discover");
});



// SAATH AUTOMATIC LOGIN SYSTEM
const verificationRedirect =
  new URLSearchParams(window.location.search).has("code") ||
  new URLSearchParams(window.location.hash.substring(1)).get("type") === "signup";

async function checkLoginSession() {
  const { data, error } = await sb.auth.getSession();

  if (error) {
    $("#authMessage").textContent = error.message;
    return;
  }

  const authSection = $("#authSection");
  const verificationMessage = $("#verificationMessage");

  if (verificationRedirect && data.session) {
    verificationMessage.textContent =
      "Email verified successfully! Welcome to Saath.";

    verificationMessage.hidden = false;

    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );
  }

  if (data.session) {
    authSection.style.display = "none";
    authSection.hidden = true;
    showPage("discover");
  } else {
    authSection.hidden = false;
    authSection.style.display = "";
  }
}

checkLoginSession().then(loadCompanions);



// SAATH DEMO VERIFICATION — SIMULATION ONLY
// No real identity, CNIC, selfie, liveness or face match is checked.

const DEMO_VERIFICATION_KEY = "saathDemoVerification";

function renderDemoVerification() {
  const result = JSON.parse(
    localStorage.getItem(DEMO_VERIFICATION_KEY) || "null"
  );

  const status = document.getElementById("demoVerificationStatus");
  const details = document.getElementById("demoVerificationDetails");
  const runButton = document.getElementById("runDemoVerification");
  const resetButton = document.getElementById("resetDemoVerification");

  if (!status || !details || !runButton || !resetButton) return;

  if (result && result.demoPassed === true) {
    status.textContent = "DEMO PASSED — NOT REAL VERIFICATION";
    details.innerHTML = `
      <p>Simulated checks completed for interface testing only:</p>
      <ul>
        <li>Email step — simulated</li>
        <li>Pakistani mobile step — simulated</li>
        <li>18+ age step — not an identity check</li>
        <li>CNIC document check — simulated, no document collected</li>
        <li>Live selfie and liveness — simulated, no camera used</li>
        <li>Face match — simulated, no face comparison performed</li>
      </ul>
      <p class="note">This result is stored only in this browser. It does not prove identity or make this account verified.</p>
    `;
    runButton.hidden = true;
    resetButton.hidden = false;
  } else {
    status.textContent = "NOT COMPLETED";
    details.innerHTML = `
      <p>Run a simulation to preview the verification journey.</p>
      <p class="note">Demo only. No CNIC, selfie, OTP or sensitive evidence is requested. This does not verify a person.</p>
    `;
    runButton.hidden = false;
    resetButton.hidden = true;
  }
}

document.getElementById("runDemoVerification")?.addEventListener("click", () => {
  localStorage.setItem(DEMO_VERIFICATION_KEY, JSON.stringify({
    demoPassed: true,
    label: "DEMO PASSED — NOT REAL VERIFICATION",
    completedAt: new Date().toISOString()
  }));
  renderDemoVerification();
});

document.getElementById("resetDemoVerification")?.addEventListener("click", () => {
  localStorage.removeItem(DEMO_VERIFICATION_KEY);
  renderDemoVerification();
});

renderDemoVerification();

