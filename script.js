
const menu = {
  breakfast: {
    title: "Breakfast", kicker: "START YOUR DAY RIGHT", time: "7:30 AM — 9:00 AM",
    foods: [["🥣","Poha","Light & filling"],["🍞","Bread & butter","A breakfast classic"],["🥛","Milk / Tea","Your morning cup"],["🍌","Seasonal fruit","Something fresh"]]
  },
  lunch: {
    title: "Lunch", kicker: "A MIDDAY REFUEL", time: "12:30 PM — 2:00 PM",
    foods: [["🍚","Steamed rice","Freshly served"],["🫓","Roti","Made for the meal"],["🍛","Dal tadka","Comfort in a bowl"],["🥕","Seasonal sabzi","Daily vegetables"],["🥗","Salad & pickle","A little extra"]]
  },
  dinner: {
    title: "Dinner", kicker: "END THE DAY WELL", time: "7:30 PM — 9:00 PM",
    foods: [["🍚","Jeera rice","Flavourful & warm"],["🫓","Roti","Freshly prepared"],["🍲","Paneer curry","Today's special"],["🥣","Dal","A comforting side"],["🍮","Dessert","A sweet finish"]]
  }
};

const $ = (s) => document.querySelector(s);
const date = new Date();
const dateText = date.toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"short", year:"numeric" });
$("#todayDate").textContent = date.toLocaleDateString("en-IN", { day:"numeric", month:"short" });
$("#menuDate").textContent = dateText;

function showMeal(meal) {
  const data = menu[meal];
  $("#mealKicker").textContent = data.kicker;
  $("#mealTitle").textContent = data.title;
  $("#mealTime").textContent = data.time;
  $("#foodList").innerHTML = data.foods.map(([emoji,name,desc]) =>
    `<div class="food-item"><span class="food-emoji">${emoji}</span><div><strong>${name}</strong><small>${desc}</small></div></div>`
  ).join("");
  document.querySelectorAll(".meal-tab").forEach(btn => btn.classList.toggle("active", btn.dataset.meal === meal));
}
document.querySelectorAll(".meal-tab").forEach(btn => btn.addEventListener("click", () => showMeal(btn.dataset.meal)));
showMeal("breakfast");

document.querySelectorAll("[data-scroll]").forEach(btn => btn.addEventListener("click", () => {
  document.getElementById(btn.dataset.scroll)?.scrollIntoView({behavior:"smooth",block:"start"});
  document.querySelectorAll(".side-link").forEach(x => x.classList.remove("active"));
  btn.classList.add("active");
}));

let selectedRating = 0;
document.querySelectorAll(".rating").forEach(btn => btn.addEventListener("click", () => {
  selectedRating = Number(btn.dataset.rating);
  document.querySelectorAll(".rating").forEach(star => star.classList.toggle("selected", Number(star.dataset.rating) <= selectedRating));
}));
$("#submitFeedback").addEventListener("click", () => {
  const message = $("#feedbackText").value.trim();
  if (!selectedRating) { $("#feedbackMessage").textContent = "Please select a star rating first."; return; }
  if (!message) { $("#feedbackMessage").textContent = "Add a short comment before submitting."; return; }
  $("#feedbackMessage").textContent = "Thanks! Your feedback is recorded in this demo.";
  $("#feedbackText").value = "";
  selectedRating = 0;
  document.querySelectorAll(".rating").forEach(star => star.classList.remove("selected"));
});

// Demo-only next meal label; replace with live timings/data in a later version.
const hour = date.getHours();
if (hour < 9) { $("#nextMeal").textContent = "Lunch"; $("#nextMealTime").textContent = "Today · 12:30 PM"; }
else if (hour < 14) { $("#nextMeal").textContent = "Dinner"; $("#nextMealTime").textContent = "Today · 7:30 PM"; }
else { $("#nextMeal").textContent = "Breakfast"; $("#nextMealTime").textContent = "Tomorrow · 7:30 AM"; }


// Role selection (front-end demo only; this is not authentication).
const roleScreen = document.getElementById("roleScreen");
const studentApp = document.getElementById("studentApp");
const adminApp = document.getElementById("adminApp");
function chooseRole(role) {
  roleScreen.classList.add("hidden");
  studentApp.classList.toggle("hidden", role !== "student");
  adminApp.classList.toggle("hidden", role !== "admin");
  window.scrollTo({ top: 0, behavior: "instant" });
}
function backToRoles() {
  studentApp.classList.add("hidden");
  adminApp.classList.add("hidden");
  roleScreen.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "instant" });
}
document.getElementById("studentChoice").addEventListener("click", () => chooseRole("student"));
document.getElementById("adminChoice").addEventListener("click", () => chooseRole("admin"));
document.getElementById("switchRoleAdmin").addEventListener("click", backToRoles);
document.getElementById("switchRoleAdminBottom").addEventListener("click", backToRoles);


// Monthly menu calendar: illustrative sample data until an admin menu is connected.
const monthCursor = new Date(2026, 11, 1);
const monthTitle = document.getElementById("monthTitle");
const monthlyCalendar = document.getElementById("monthlyCalendar");
const monthlyDetail = document.getElementById("monthlyDetail");
const sampleMenus = ["Dal, rice, roti & seasonal sabzi", "Chole, rice, roti & salad", "Rajma rice & curd", "Jeera rice, dal & mixed veg", "Lemon rice, sambar & papad", "Paneer curry, roti & rice", "Khichdi, curd & pickle"];
function renderCalendar() {
  const year = monthCursor.getFullYear(), month = monthCursor.getMonth();
  monthTitle.textContent = monthCursor.toLocaleDateString("en-IN", {month:"long", year:"numeric"});
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const headings = ["Su","Mo","Tu","We","Th","Fr","Sa"];
  monthlyCalendar.innerHTML = headings.map(d => `<div class="calendar-day">${d}</div>`).join("");
  for (let i=0;i<first;i++) monthlyCalendar.insertAdjacentHTML("beforeend", '<div class="calendar-date empty"></div>');
  for (let day=1;day<=days;day++) {
    const btn=document.createElement("button"); btn.className="calendar-date"; btn.textContent=day;
    btn.addEventListener("click",()=>{
      monthlyCalendar.querySelectorAll(".calendar-date").forEach(x=>x.classList.remove("selected")); btn.classList.add("selected");
      const weekday=new Date(year,month,day).getDay();
      monthlyDetail.innerHTML=`<strong>${day} ${monthCursor.toLocaleDateString("en-IN",{month:"long"})} · Sample menu</strong><span>${sampleMenus[(day+weekday)%sampleMenus.length]}</span>`;
    });
    monthlyCalendar.appendChild(btn);
  }
}
document.getElementById("prevMonth").addEventListener("click",()=>{monthCursor.setMonth(monthCursor.getMonth()-1);renderCalendar();});
document.getElementById("nextMonth").addEventListener("click",()=>{monthCursor.setMonth(monthCursor.getMonth()+1);renderCalendar();});
renderCalendar();

// Recent meal rating (demo-only local interaction).
let mealRating=0;
document.querySelectorAll("[data-meal-rating]").forEach(btn=>btn.addEventListener("click",()=>{
  mealRating=Number(btn.dataset.mealRating);
  document.querySelectorAll("[data-meal-rating]").forEach(star=>star.classList.toggle("selected",Number(star.dataset.mealRating)<=mealRating));
}));
document.getElementById("submitMealRating").addEventListener("click",()=>{
  const msg=document.getElementById("mealReview").value.trim();
  const out=document.getElementById("mealRatingMessage");
  if(!mealRating){out.textContent="Please choose a star rating.";return;}
  out.textContent="Thanks! Your meal rating has been saved in this demo.";
  document.getElementById("mealReview").value=""; mealRating=0;
  document.querySelectorAll("[data-meal-rating]").forEach(x=>x.classList.remove("selected"));
});

// Poll votes are stored only in this browser for the prototype.
const pollKey="hallbite-rice-poll-v1";
function showPollResults(){
  const votes=JSON.parse(localStorage.getItem(pollKey)||'{"Jeera rice":0,"Lemon rice":0}');
  const total=votes["Jeera rice"]+votes["Lemon rice"];
  const box=document.getElementById("pollResults"); box.classList.remove("hidden");
  box.innerHTML=["Jeera rice","Lemon rice"].map(option=>{const pct=total?Math.round(votes[option]/total*100):0;return `<div class="poll-result-row"><div class="poll-result-label"><span>${option}</span><strong>${pct}% · ${votes[option]} votes</strong></div><div class="poll-bar"><span style="width:${pct}%"></span></div></div>`;}).join("");
}
document.getElementById("votePoll").addEventListener("click",()=>{
  const choice=document.querySelector('input[name="ricePoll"]:checked'); const msg=document.getElementById("pollMessage");
  if(!choice){msg.textContent="Choose Jeera rice or Lemon rice first.";return;}
  if(localStorage.getItem(pollKey+"-voted")){msg.textContent="You've already voted on this device. Here are the current demo results.";showPollResults();return;}
  const votes=JSON.parse(localStorage.getItem(pollKey)||'{"Jeera rice":0,"Lemon rice":0}'); votes[choice.value]++; localStorage.setItem(pollKey,JSON.stringify(votes)); localStorage.setItem(pollKey+"-voted","yes");
  msg.textContent="Your vote has been counted on this device!"; showPollResults();
});

// Community complaints with local demo upvotes; shared voting needs a backend later.
const complaintKey="hallbite-complaints-v1";
const starterComplaints=[
  {id:1,category:"Food quality",title:"Lunch dal was too watery",description:"Could the consistency be checked for the next few lunches?",votes:12,status:"Under review"},
  {id:2,category:"Hygiene",title:"More regular table cleaning",description:"Some tables need cleaning between meal batches.",votes:8,status:"Open"},
  {id:3,category:"Meal timings",title:"Dinner queue gets long",description:"Could serving counters be managed to reduce waiting?",votes:5,status:"Open"}
];
function getComplaints(){return JSON.parse(localStorage.getItem(complaintKey)||"null")||starterComplaints;}
function renderComplaints(){
  const list=document.getElementById("complaintList"),items=getComplaints();
  list.innerHTML=items.length?items.map(item=>`<article class="complaint-item"><button class="complaint-vote" data-upvote="${item.id}" aria-label="Upvote complaint">▲<span>${item.votes}</span></button><div><div class="complaint-title">${escapeHTML(item.title)}</div><div class="complaint-meta">${escapeHTML(item.category)} · Community complaint</div><div class="complaint-desc">${escapeHTML(item.description)}</div><span class="complaint-status">${escapeHTML(item.status||"Open")}</span></div></article>`).join(""):'<p class="complaint-empty">No complaints yet. You can be the first to raise one.</p>';
  list.querySelectorAll("[data-upvote]").forEach(btn=>btn.addEventListener("click",()=>{
    const id=Number(btn.dataset.upvote),voted=JSON.parse(localStorage.getItem("hallbite-upvoted")||"[]");
    if(voted.includes(id)){document.getElementById("complaintMessage").textContent="You've already upvoted this complaint on this device.";return;}
    const updated=getComplaints().map(x=>x.id===id?{...x,votes:x.votes+1}:x);localStorage.setItem(complaintKey,JSON.stringify(updated));voted.push(id);localStorage.setItem("hallbite-upvoted",JSON.stringify(voted));renderComplaints();
  }));
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[ch]));}
document.getElementById("submitComplaint").addEventListener("click",()=>{
  const description=document.getElementById("complaintText").value.trim(),category=document.getElementById("complaintCategory").value,out=document.getElementById("complaintMessage");
  if(description.length<8){out.textContent="Please describe the issue in at least a few words.";return;}
  const items=getComplaints();items.unshift({id:Date.now(),category,title:description.length>55?description.slice(0,52)+"…":description,description,votes:0,status:"Open"});localStorage.setItem(complaintKey,JSON.stringify(items));
  document.getElementById("complaintText").value="";out.textContent="Complaint added to this browser's demo board.";renderComplaints();
});
renderComplaints();

const hallWeek={
Monday:{breakfast:["Idli (2) + Vada (2) + Sambhar + White chutney"],lunch:["Fish curry with vegetables / Rajma, dahi"],snacks:["Veg patties or bread + peanut butter / plain butter"],dinner:["Puri + aloo dum + rajbhog / sondesh (no roti)","Common: chana dal, sambar, rice"]},
Tuesday:{breakfast:["Moong chilla (2) + dhania-pudina chutney + sprouts or cornflakes + hot milk"],lunch:["Egg curry / Kadi pakoda, khasla saag, seasonal fruits"],snacks:["Samosa (2) or bread + peanut butter / plain butter"],dinner:["Avial / lobia + suji halwa"]},
Wednesday:{breakfast:["Peas kachori (4) + ghugni"],lunch:["Fish curry / mushroom masala + dahi tadka"],snacks:["Veg momos (4) or bread + peanut butter / plain butter"],dinner:["Chicken kosa / palak paneer + veg pulao + badam chikki"]},
Thursday:{breakfast:["Masala oats / uttapum (2) + white chutney + sambhar"],lunch:["Basmati jeera rice, dal fry, barbatti-aloo fry / karela-aloo fry, dahi"],snacks:["Paruppu varai (2) or bread + peanut butter / plain butter"],dinner:["Gobi aloo masala + papdi chat"]},
Friday:{breakfast:["Aloo paratha (2) + raita + raw amla chutney + sprouts"],lunch:["Fish mustard / soyabean bhurji, kala chana"],snacks:["Vermicelli upma or bread + peanut butter / plain butter"],dinner:["Hariyali chicken / methi malai matar paneer + plain basmati rice + chocolate"]},
Saturday:{breakfast:["Masala dosa (2) + white chutney + sambhar"],lunch:["Sukto + kabuli chhole + tender coconut (1)"],snacks:["Pasta or bread + peanut butter / plain butter"],dinner:["Khichdi + cabbage sabji + begunI / chutney + roasted papad"]},
Sunday:{breakfast:["Vegetable pancake (2) + peanut chutney + sprouts or cornflakes + hot milk"],lunch:["Chicken biryani with aloo + half egg / basanti pulao + paneer pasanda, dhania-pudina raita + ice-cream"],snacks:["Sweetcorn chat or bread + peanut butter / plain butter"],dinner:["Dal tadka + jalebi (2)"]}};
const hallCommon={breakfast:["Banana (2) / boiled egg (1) + banana (1), tea, bread, butter, jam"],lunch:["Rice, dal, sambhar, roti, salad, onion, green chilli"],snacks:["Tea (Monday–Friday) / coffee (Saturday–Sunday)"],dinner:["Rice, dal, sambhar, roti, onion, green chilli"]};
const hallMeals={breakfast:"Breakfast",lunch:"Lunch",snacks:"Snacks",dinner:"Dinner"};
const hallKey="hallbite-original-menu-v1";
let hallMenu=JSON.parse(localStorage.getItem(hallKey)||"null")||JSON.parse(JSON.stringify(hallWeek));
function safeText(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function hallDishes(day,meal){return [...(hallMenu[day]?.[meal]||[]),...(hallCommon[meal]||[])];}
function showMeal(meal){const day=new Date().toLocaleDateString("en-US",{weekday:"long"}),items=hallDishes(day,meal);document.getElementById("mealKicker").textContent="ORIGINAL MESS MENU · "+day.toUpperCase();document.getElementById("mealTitle").textContent=hallMeals[meal];document.getElementById("mealTime").textContent={breakfast:"7:00 AM — 10:00 AM",lunch:"12:00 PM — 2:00 PM",snacks:"4:00 PM — 6:00 PM",dinner:"7:00 PM — 9:00 PM"}[meal];document.getElementById("foodList").innerHTML=items.map((x,i)=>`<div class="food-item"><span class="food-emoji">🍽️</span><div><strong>${safeText(x)}</strong><small>From the weekly mess schedule</small></div></div>`).join("");document.querySelectorAll(".meal-tab").forEach(b=>b.classList.toggle("active",b.dataset.meal===meal));}
document.querySelectorAll(".meal-tab").forEach(b=>b.onclick=()=>showMeal(b.dataset.meal));showMeal("breakfast");
// Replace sample monthly calendar with the uploaded weekday menu repeated across the month.
const hallMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
function drawHallMonth(){const box=document.getElementById("monthlyCalendar"),title=document.getElementById("monthTitle"),y=hallMonth.getFullYear(),m=hallMonth.getMonth(),first=new Date(y,m,1).getDay(),count=new Date(y,m+1,0).getDate();title.textContent=hallMonth.toLocaleDateString("en-IN",{month:"long",year:"numeric"});box.innerHTML=["Su","Mo","Tu","We","Th","Fr","Sa"].map(x=>`<div class="calendar-day">${x}</div>`).join("");for(let i=0;i<first;i++)box.insertAdjacentHTML("beforeend",'<div class="calendar-date empty"></div>');for(let d=1;d<=count;d++){let b=document.createElement("button");b.className="calendar-date";b.textContent=d;b.onclick=()=>{box.querySelectorAll(".calendar-date").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");let dt=new Date(y,m,d),day=dt.toLocaleDateString("en-US",{weekday:"long"});document.getElementById("monthlyDetail").innerHTML=`<strong>${d} ${dt.toLocaleDateString("en-IN",{month:"long"})} · ${day}</strong>`+["breakfast","lunch","snacks","dinner"].map(meal=>`<span><b>${hallMeals[meal]}:</b> ${hallDishes(day,meal).map(safeText).join("; ")}</span>`).join("");};box.appendChild(b);}}
["prevMonth","nextMonth"].forEach(id=>{let old=document.getElementById(id),b=old.cloneNode(true);old.replaceWith(b);b.onclick=()=>{hallMonth.setMonth(hallMonth.getMonth()+(id==="prevMonth"?-1:1));drawHallMonth();};});drawHallMonth();
// Admin menu editor
const daySelect=document.getElementById("adminDay"),mealSelect=document.getElementById("adminMeal");Object.keys(hallWeek).forEach(d=>daySelect.add(new Option(d,d)));
function drawDishEditor(){let d=daySelect.value,m=mealSelect.value;document.getElementById("adminDishList").innerHTML=(hallMenu[d][m]||[]).map((x,i)=>`<div class="admin-dish-row"><span>${safeText(x)}</span><button data-del="${i}">Remove</button></div>`).join("")||'<div class="admin-empty">No dishes for this meal.</div>';document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{hallMenu[d][m].splice(+b.dataset.del,1);drawDishEditor();});}
daySelect.onchange=drawDishEditor;mealSelect.onchange=drawDishEditor;drawDishEditor();
document.getElementById("addDish").onclick=()=>{let input=document.getElementById("newDish"),v=input.value.trim();if(v){hallMenu[daySelect.value][mealSelect.value].push(v);input.value="";drawDishEditor();}};
document.getElementById("saveMenu").onclick=()=>{localStorage.setItem(hallKey,JSON.stringify(hallMenu));document.getElementById("adminMenuMessage").textContent="Menu saved in this browser. The student menu and calendar now reflect your changes.";showMeal(document.querySelector(".meal-tab.active")?.dataset.meal||"breakfast");};
// Collect feedback for admin view (local demo only).
const fbKey="hallbite-admin-feedback-v1";
document.getElementById("submitMealRating").onclick=()=>{let rating=document.querySelectorAll("[data-meal-rating].selected").length,review=document.getElementById("mealReview").value.trim(),out=document.getElementById("mealRatingMessage");if(!rating){out.textContent="Please choose a rating.";return;}let a=JSON.parse(localStorage.getItem(fbKey)||"[]");a.unshift({rating,review:review||"No comment",date:new Date().toLocaleString()});localStorage.setItem(fbKey,JSON.stringify(a));out.textContent="Rating saved in this browser demo.";document.getElementById("mealReview").value="";};
document.getElementById("submitFeedback").onclick=()=>{let rating=document.querySelectorAll(".rating.selected").length,review=document.getElementById("feedbackText").value.trim(),out=document.getElementById("feedbackMessage");if(!rating||!review){out.textContent="Please rate and add a comment.";return;}let a=JSON.parse(localStorage.getItem(fbKey)||"[]");a.unshift({rating,review,date:new Date().toLocaleString()});localStorage.setItem(fbKey,JSON.stringify(a));out.textContent="Feedback saved in this browser demo.";document.getElementById("feedbackText").value="";};
function drawAdminData(){let cs=getComplaints();document.getElementById("adminComplaints").innerHTML=cs.map(c=>`<div class="admin-complaint-row"><div><strong>${safeText(c.title)}</strong><small>${safeText(c.category)} · ▲ ${c.votes}</small></div><select data-cid="${c.id}"><option ${c.status==="Open"?"selected":""}>Open</option><option ${c.status==="Under review"?"selected":""}>Under review</option><option ${c.status==="Resolved"?"selected":""}>Resolved</option></select></div>`).join("")||'<p class="admin-empty">No complaints yet.</p>';document.querySelectorAll("[data-cid]").forEach(s=>s.onchange=()=>{let id=+s.dataset.cid,up=getComplaints().map(c=>c.id===id?{...c,status:s.value}:c);localStorage.setItem(complaintKey,JSON.stringify(up));renderComplaints();drawAdminData();});let f=JSON.parse(localStorage.getItem(fbKey)||"[]");document.getElementById("adminFeedback").innerHTML=f.map(x=>`<div class="admin-review-row"><strong>${"★".repeat(x.rating)}${"☆".repeat(5-x.rating)} · ${safeText(x.date)}</strong>${safeText(x.review)}</div>`).join("")||'<p class="admin-empty">No feedback submitted on this browser yet.</p>';let v=JSON.parse(localStorage.getItem(pollKey)||'{"Jeera rice":0,"Lemon rice":0}'),t=v["Jeera rice"]+v["Lemon rice"];document.getElementById("adminPollResults").innerHTML=["Jeera rice","Lemon rice"].map(n=>`<div class="admin-poll-line"><span>${n}</span><b>${v[n]} votes · ${t?Math.round(v[n]/t*100):0}%</b></div><div class="admin-poll-bar"><span style="width:${t?100*v[n]/t:0}%"></span></div>`).join("")+`<p>${t} total votes on this device</p>`;}
const oldChooseRole=chooseRole;chooseRole=function(role){oldChooseRole(role);if(role==="admin")drawAdminData();};
