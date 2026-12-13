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
