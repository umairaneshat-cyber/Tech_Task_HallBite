
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const read = (key, fallback) => {
    try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const safe = (value) => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  // Original weekly menu transcribed from the supplied menu PDF.
  const originalWeek = {
    Monday: {
      breakfast: ['Idli (2) + Vada (2) + Sambhar + White chutney'],
      lunch: ['Fish curry with vegetables / Rajma, dahi'],
      snacks: ['Veg patties or bread + peanut butter / plain butter'],
      dinner: ['Puri + aloo dum + rajbhog / sondesh (no roti)', 'Common: chana dal, sambar, rice']
    },
    Tuesday: {
      breakfast: ['Moong chilla (2) + dhania-pudina chutney + sprouts or cornflakes + hot milk'],
      lunch: ['Egg curry / Kadi pakoda, khasla saag, seasonal fruits'],
      snacks: ['Samosa (2) or bread + peanut butter / plain butter'],
      dinner: ['Avial / lobia + suji halwa']
    },
    Wednesday: {
      breakfast: ['Peas kachori (4) + ghugni'],
      lunch: ['Fish curry / mushroom masala + dahi tadka'],
      snacks: ['Veg momos (4) or bread + peanut butter / plain butter'],
      dinner: ['Chicken kosa / palak paneer + veg pulao + badam chikki']
    },
    Thursday: {
      breakfast: ['Masala oats / uttapum (2) + white chutney + sambhar'],
      lunch: ['Basmati jeera rice, dal fry, barbatti-aloo fry / karela-aloo fry, dahi'],
      snacks: ['Paruppu varai (2) or bread + peanut butter / plain butter'],
      dinner: ['Gobi aloo masala + papdi chat']
    },
    Friday: {
      breakfast: ['Aloo paratha (2) + raita + raw amla chutney + sprouts'],
      lunch: ['Fish mustard / soyabean bhurji, kala chana'],
      snacks: ['Vermicelli upma or bread + peanut butter / plain butter'],
      dinner: ['Hariyali chicken / methi malai matar paneer + plain basmati rice + chocolate']
    },
    Saturday: {
      breakfast: ['Masala dosa (2) + white chutney + sambhar'],
      lunch: ['Sukto + kabuli chhole + tender coconut (1)'],
      snacks: ['Pasta or bread + peanut butter / plain butter'],
      dinner: ['Khichdi + cabbage sabji + begunI / chutney + roasted papad']
    },
    Sunday: {
      breakfast: ['Vegetable pancake (2) + peanut chutney + sprouts or cornflakes + hot milk'],
      lunch: ['Chicken biryani with aloo + half egg / basanti pulao + paneer pasanda, dhania-pudina raita + ice-cream'],
      snacks: ['Sweetcorn chat or bread + peanut butter / plain butter'],
      dinner: ['Dal tadka + jalebi (2)']
    }
  };
  const common = {
    breakfast: ['Banana (2) / boiled egg (1) + banana (1), tea, bread, butter, jam'],
    lunch: ['Rice, dal, sambhar, roti, salad, onion, green chilli'],
    snacks: ['Tea (Monday–Friday) / coffee (Saturday–Sunday)'],
    dinner: ['Rice, dal, sambhar, roti, onion, green chilli']
  };
  const days = Object.keys(originalWeek);
  const meals = ['breakfast', 'lunch', 'snacks', 'dinner'];
  const mealNames = {breakfast:'Breakfast', lunch:'Lunch', snacks:'Snacks', dinner:'Dinner'};
  const mealTimes = {breakfast:'7:00 AM — 10:00 AM', lunch:'12:00 PM — 2:00 PM', snacks:'4:00 PM — 6:00 PM', dinner:'7:00 PM — 9:00 PM'};
  const MENU_KEY = 'hallbite-menu-v2';
  const COMPLAINT_KEY = 'hallbite-complaints-v2';
  const FEEDBACK_KEY = 'hallbite-feedback-v2';
  const POLL_KEY = 'hallbite-poll-v2';
  const VOTED_KEY = 'hallbite-poll-voted-v2';
  let weeklyMenu = read(MENU_KEY, JSON.parse(JSON.stringify(originalWeek)));
  let currentMeal = 'breakfast';
  let mealStars = 0;
  let feedbackStars = 0;

  // Role selection — IDs match index.html exactly.
  function chooseRole(role) {
    $('roleScreen').classList.add('hidden');
    $('studentApp').classList.toggle('hidden', role !== 'student');
    $('adminApp').classList.toggle('hidden', role !== 'admin');
    window.scrollTo(0, 0);
    if (role === 'admin') renderAdmin();
  }
  function backToRoles() {
    $('studentApp').classList.add('hidden');
    $('adminApp').classList.add('hidden');
    $('roleScreen').classList.remove('hidden');
    window.scrollTo(0, 0);
  }
  $('studentChoice').addEventListener('click', () => chooseRole('student'));
  $('adminChoice').addEventListener('click', () => chooseRole('admin'));
  $('switchRoleAdmin').addEventListener('click', backToRoles);
  $('switchRoleAdminBottom').addEventListener('click', backToRoles);

  // Header dates and next meal card.
  const now = new Date();
  $('todayDate').textContent = now.toLocaleDateString('en-IN', {day:'numeric', month:'short'});
  $('menuDate').textContent = now.toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'short', year:'numeric'});
  const hour = now.getHours();
  if (hour < 10) { $('nextMeal').textContent = 'Lunch'; $('nextMealTime').textContent = 'Today · 12:00 PM'; }
  else if (hour < 14) { $('nextMeal').textContent = 'Snacks'; $('nextMealTime').textContent = 'Today · 4:00 PM'; }
  else if (hour < 18) { $('nextMeal').textContent = 'Dinner'; $('nextMealTime').textContent = 'Today · 7:00 PM'; }
  else { $('nextMeal').textContent = 'Breakfast'; $('nextMealTime').textContent = 'Tomorrow · 7:00 AM'; }

  function dishesFor(day, meal) {
    return [...(weeklyMenu[day]?.[meal] || []), ...(common[meal] || [])];
  }
  function renderMeal(meal) {
    currentMeal = meal;
    const day = new Date().toLocaleDateString('en-US', {weekday:'long'});
    const items = dishesFor(day, meal);
    $('mealKicker').textContent = `ORIGINAL MESS MENU · ${day.toUpperCase()}`;
    $('mealTitle').textContent = mealNames[meal];
    $('mealTime').textContent = mealTimes[meal];
    $('foodList').innerHTML = items.map(item => `<div class="food-item"><span class="food-emoji">🍽️</span><div><strong>${safe(item)}</strong><small>From the weekly mess schedule</small></div></div>`).join('');
    document.querySelectorAll('.meal-tab').forEach(button => button.classList.toggle('active', button.dataset.meal === meal));
  }
  document.querySelectorAll('.meal-tab').forEach(button => button.addEventListener('click', () => renderMeal(button.dataset.meal)));
  renderMeal('breakfast');

  // Sidebar smooth scrolling.
  document.querySelectorAll('[data-scroll]').forEach(button => button.addEventListener('click', () => {
    $(button.dataset.scroll)?.scrollIntoView({behavior:'smooth', block:'start'});
    document.querySelectorAll('.side-link').forEach(link => link.classList.remove('active'));
    button.classList.add('active');
  }));

  // Monthly calendar uses the weekly schedule for each matching weekday.
  let monthCursor = new Date(now.getFullYear(), now.getMonth(), 1);
  function renderCalendar() {
    const year = monthCursor.getFullYear(), month = monthCursor.getMonth();
    $('monthTitle').textContent = monthCursor.toLocaleDateString('en-IN', {month:'long', year:'numeric'});
    const firstDay = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    const headings = ['Su','Mo','Tu','We','Th','Fr','Sa'];
    $('monthlyCalendar').innerHTML = headings.map(day => `<div class="calendar-day">${day}</div>`).join('');
    for (let i = 0; i < firstDay; i++) $('monthlyCalendar').insertAdjacentHTML('beforeend', '<div class="calendar-date empty"></div>');
    for (let date = 1; date <= count; date++) {
      const button = document.createElement('button');
      button.className = 'calendar-date'; button.textContent = date;
      button.addEventListener('click', () => {
        $('monthlyCalendar').querySelectorAll('.calendar-date').forEach(item => item.classList.remove('selected'));
        button.classList.add('selected');
        const selectedDate = new Date(year, month, date);
        const weekday = selectedDate.toLocaleDateString('en-US', {weekday:'long'});
        $('monthlyDetail').innerHTML = `<strong>${date} ${selectedDate.toLocaleDateString('en-IN',{month:'long'})} · ${weekday}</strong>` + meals.map(meal => `<span><b>${mealNames[meal]}:</b> ${dishesFor(weekday, meal).map(safe).join('; ')}</span>`).join('');
      });
      $('monthlyCalendar').appendChild(button);
    }
  }
  $('prevMonth').addEventListener('click', () => { monthCursor.setMonth(monthCursor.getMonth() - 1); renderCalendar(); });
  $('nextMonth').addEventListener('click', () => { monthCursor.setMonth(monthCursor.getMonth() + 1); renderCalendar(); });
  renderCalendar();

  // Student meal rating.
  document.querySelectorAll('[data-meal-rating]').forEach(button => button.addEventListener('click', () => {
    mealStars = Number(button.dataset.mealRating);
    document.querySelectorAll('[data-meal-rating]').forEach(star => star.classList.toggle('selected', Number(star.dataset.mealRating) <= mealStars));
  }));
  $('submitMealRating').addEventListener('click', () => {
    const review = $('mealReview').value.trim();
    if (!mealStars) { $('mealRatingMessage').textContent = 'Please choose a star rating.'; return; }
    const entries = read(FEEDBACK_KEY, []);
    entries.unshift({type:'Meal rating', meal:$('ratedMeal').value, rating:mealStars, review:review || 'No comment', date:new Date().toLocaleString()});
    write(FEEDBACK_KEY, entries);
    $('mealRatingMessage').textContent = 'Thanks! Your rating has been saved in this browser demo.';
    $('mealReview').value = ''; mealStars = 0;
    document.querySelectorAll('[data-meal-rating]').forEach(star => star.classList.remove('selected'));
  });

  // General feedback stars and submission.
  document.querySelectorAll('[data-rating]').forEach(button => button.addEventListener('click', () => {
    feedbackStars = Number(button.dataset.rating);
    document.querySelectorAll('[data-rating]').forEach(star => star.classList.toggle('selected', Number(star.dataset.rating) <= feedbackStars));
  }));
  $('submitFeedback').addEventListener('click', () => {
    const review = $('feedbackText').value.trim();
    if (!feedbackStars || !review) { $('feedbackMessage').textContent = 'Please select a rating and write a short comment.'; return; }
    const entries = read(FEEDBACK_KEY, []);
    entries.unshift({type:'General feedback', rating:feedbackStars, review, date:new Date().toLocaleString()});
    write(FEEDBACK_KEY, entries);
    $('feedbackMessage').textContent = 'Thank you! Your feedback has been saved in this browser demo.';
    $('feedbackText').value = ''; feedbackStars = 0;
    document.querySelectorAll('[data-rating]').forEach(star => star.classList.remove('selected'));
  });

  // Poll: one vote per browser.
  function renderPollResults() {
    const votes = read(POLL_KEY, {'Jeera rice':0, 'Lemon rice':0});
    const total = votes['Jeera rice'] + votes['Lemon rice'];
    $('pollResults').classList.remove('hidden');
    $('pollResults').innerHTML = ['Jeera rice','Lemon rice'].map(option => {
      const percent = total ? Math.round(votes[option] / total * 100) : 0;
      return `<div class="poll-result-row"><div class="poll-result-label"><span>${option}</span><strong>${percent}% · ${votes[option]} votes</strong></div><div class="poll-bar"><span style="width:${percent}%"></span></div></div>`;
    }).join('');
  }
  $('votePoll').addEventListener('click', () => {
    const choice = document.querySelector('input[name="ricePoll"]:checked');
    if (!choice) { $('pollMessage').textContent = 'Choose Jeera rice or Lemon rice first.'; return; }
    if (localStorage.getItem(VOTED_KEY)) { $('pollMessage').textContent = 'You have already voted on this browser.'; renderPollResults(); return; }
    const votes = read(POLL_KEY, {'Jeera rice':0, 'Lemon rice':0});
    votes[choice.value] = (votes[choice.value] || 0) + 1;
    write(POLL_KEY, votes); localStorage.setItem(VOTED_KEY, 'yes');
    $('pollMessage').textContent = 'Your vote has been counted on this device!';
    renderPollResults();
  });

  // Community complaints and one upvote per complaint per browser.
  const starterComplaints = [
    {id:1, category:'Food quality', title:'Lunch dal was too watery', description:'Could the consistency be checked for the next few lunches?', votes:12, status:'Under review'},
    {id:2, category:'Hygiene', title:'More regular table cleaning', description:'Some tables need cleaning between meal batches.', votes:8, status:'Open'},
    {id:3, category:'Meal timings', title:'Dinner queue gets long', description:'Could serving counters be managed to reduce waiting?', votes:5, status:'Open'}
  ];
  function getComplaints() { return read(COMPLAINT_KEY, starterComplaints); }
  function renderComplaints() {
    const complaints = getComplaints();
    $('complaintList').innerHTML = complaints.length ? complaints.map(item => `<article class="complaint-item"><button class="complaint-vote" data-upvote="${item.id}" aria-label="Upvote complaint">▲<span>${item.votes}</span></button><div><div class="complaint-title">${safe(item.title)}</div><div class="complaint-meta">${safe(item.category)} · Community complaint</div><div class="complaint-desc">${safe(item.description)}</div><span class="complaint-status">${safe(item.status || 'Open')}</span></div></article>`).join('') : '<p class="complaint-empty">No complaints yet. You can be the first to raise one.</p>';
    $('complaintList').querySelectorAll('[data-upvote]').forEach(button => button.addEventListener('click', () => {
      const id = Number(button.dataset.upvote), voted = read('hallbite-upvoted-v2', []);
      if (voted.includes(id)) { $('complaintMessage').textContent = 'You have already upvoted this complaint on this browser.'; return; }
      const updated = getComplaints().map(item => item.id === id ? {...item, votes:item.votes + 1} : item);
      write(COMPLAINT_KEY, updated); voted.push(id); write('hallbite-upvoted-v2', voted); renderComplaints();
    }));
  }
  $('submitComplaint').addEventListener('click', () => {
    const description = $('complaintText').value.trim();
    if (description.length < 8) { $('complaintMessage').textContent = 'Please describe the issue in at least a few words.'; return; }
    const complaints = getComplaints();
    complaints.unshift({id:Date.now(), category:$('complaintCategory').value, title:description.length > 55 ? description.slice(0,52) + '…' : description, description, votes:0, status:'Open'});
    write(COMPLAINT_KEY, complaints); $('complaintText').value = '';
    $('complaintMessage').textContent = 'Complaint added to this browser demo board.';
    renderComplaints();
  });
  renderComplaints();

  // Admin menu editor.
  days.forEach(day => $('adminDay').add(new Option(day, day)));
  function renderDishEditor() {
    const day = $('adminDay').value, meal = $('adminMeal').value;
    const list = weeklyMenu[day][meal] || [];
    $('adminDishList').innerHTML = list.length ? list.map((dish,index) => `<div class="admin-dish-row"><span>${safe(dish)}</span><button type="button" data-remove-dish="${index}">Remove</button></div>`).join('') : '<div class="admin-empty">No dishes for this meal.</div>';
    $('adminDishList').querySelectorAll('[data-remove-dish]').forEach(button => button.addEventListener('click', () => {
      weeklyMenu[day][meal].splice(Number(button.dataset.removeDish), 1); renderDishEditor();
    }));
  }
  $('adminDay').addEventListener('change', renderDishEditor);
  $('adminMeal').addEventListener('change', renderDishEditor);
  $('addDish').addEventListener('click', () => {
    const input = $('newDish'), dish = input.value.trim();
    if (!dish) { $('adminMenuMessage').textContent = 'Enter a dish name first.'; return; }
    weeklyMenu[$('adminDay').value][$('adminMeal').value].push(dish);
    input.value = ''; renderDishEditor(); $('adminMenuMessage').textContent = 'Dish added. Click Publish menu updates to save it.';
  });
  $('saveMenu').addEventListener('click', () => {
    write(MENU_KEY, weeklyMenu);
    $('adminMenuMessage').textContent = 'Menu saved in this browser. The student menu and monthly calendar now reflect your changes.';
    renderMeal(currentMeal); renderCalendar();
  });
  renderDishEditor();

  // Admin overview: complaints, student feedback and poll results.
  function renderAdmin() {
    const complaints = getComplaints();
    $('adminComplaints').innerHTML = complaints.length ? complaints.map(item => `<div class="admin-complaint-row"><div><strong>${safe(item.title)}</strong><small>${safe(item.category)} · ▲ ${item.votes}</small></div><select data-complaint-status="${item.id}"><option ${item.status === 'Open' ? 'selected' : ''}>Open</option><option ${item.status === 'Under review' ? 'selected' : ''}>Under review</option><option ${item.status === 'Resolved' ? 'selected' : ''}>Resolved</option></select></div>`).join('') : '<p class="admin-empty">No complaints yet.</p>';
    $('adminComplaints').querySelectorAll('[data-complaint-status]').forEach(select => select.addEventListener('change', () => {
      const id = Number(select.dataset.complaintStatus);
      write(COMPLAINT_KEY, getComplaints().map(item => item.id === id ? {...item, status:select.value} : item));
      renderComplaints(); renderAdmin();
    }));
    const feedback = read(FEEDBACK_KEY, []);
    $('adminFeedback').innerHTML = feedback.length ? feedback.map(item => `<div class="admin-review-row"><strong>${'★'.repeat(item.rating)}${'☆'.repeat(5-item.rating)} · ${safe(item.type || 'Feedback')} · ${safe(item.date)}</strong><div>${item.meal ? safe(item.meal) + ' — ' : ''}${safe(item.review)}</div></div>`).join('') : '<p class="admin-empty">No feedback submitted on this browser yet.</p>';
    const votes = read(POLL_KEY, {'Jeera rice':0, 'Lemon rice':0});
    const total = votes['Jeera rice'] + votes['Lemon rice'];
    $('adminPollResults').innerHTML = ['Jeera rice','Lemon rice'].map(option => `<div class="admin-poll-line"><span>${option}</span><b>${votes[option]} votes · ${total ? Math.round(votes[option]/total*100) : 0}%</b></div><div class="admin-poll-bar"><span style="width:${total ? votes[option]/total*100 : 0}%"></span></div>`).join('') + `<p>${total} total votes on this device</p>`;
  }
  renderAdmin();
})();
