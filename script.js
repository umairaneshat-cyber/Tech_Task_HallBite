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
  const ATTENDANCE_KEY = 'hallbite-attendance-v1';
  const POLL_KEY = 'hallbite-poll-v2';
  const VOTED_KEY = 'hallbite-poll-voted-v2';
  let weeklyMenu = read(MENU_KEY, JSON.parse(JSON.stringify(originalWeek)));
  let currentMeal = 'breakfast';
  let mealStars = 0;
  let selectedComplaintImage = '';
  const mealPhotoUrls = {
    breakfast: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1200&q=80',
    lunch: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
    snacks: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80',
    dinner: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80'
  };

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

  // Header dates and live meal timing alerts (times are taken from the mess menu).
  const now = new Date();
  $('todayDate').textContent = now.toLocaleDateString('en-IN', {day:'numeric', month:'short'});
  $('menuDate').textContent = now.toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'short', year:'numeric'});
  const mealSchedule = [
    {key:'breakfast', start:7, end:10},
    {key:'lunch', start:12, end:14},
    {key:'snacks', start:16, end:18},
    {key:'dinner', start:19, end:21}
  ];
  const formatClock = (hour) => new Date(2000,0,1,hour,0).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
  let lastAlertKey = '';
  function updateMealClock() {
    const current = new Date();
    const minuteOfDay = current.getHours()*60 + current.getMinutes();
    const active = mealSchedule.find(m => minuteOfDay >= m.start*60 && minuteOfDay < m.end*60);
    const next = mealSchedule.find(m => minuteOfDay < m.start*60) || mealSchedule[0];
    let text;
    if (active) {
      if (minuteOfDay - active.start*60 < 2) showMealToast(`${mealNames[active.key]} service has started`, `${current.toDateString()}-${active.key}-started`);
      const remaining = active.end*60 - minuteOfDay;
      $('nextMeal').textContent = mealNames[active.key];
      $('nextMealTime').textContent = `Closes at ${formatClock(active.end)}`;
      text = remaining <= 30
        ? `${mealNames[active.key]} is closing in ${remaining} minute${remaining===1?'':'s'} — head to the mess!`
        : `${mealNames[active.key]} is being served now · closes at ${formatClock(active.end)}.`;
      if (remaining <= 30 && remaining > 0) showMealToast(`${mealNames[active.key]} closing in ${remaining} minutes`, `${current.toDateString()}-${active.key}-closing`);
    } else {
      const nextStart = next.start*60;
      const minutesUntil = minuteOfDay < nextStart ? nextStart-minuteOfDay : (24*60-minuteOfDay)+7*60;
      const nextKey = minuteOfDay < nextStart ? next.key : 'breakfast';
      $('nextMeal').textContent = mealNames[nextKey];
      $('nextMealTime').textContent = `Starts at ${formatClock(mealSchedule.find(m=>m.key===nextKey).start)}`;
      text = `Next up: ${mealNames[nextKey]} at ${formatClock(mealSchedule.find(m=>m.key===nextKey).start)}.`;
    }
    $('mealAlertText').textContent = text;
    $('mealAlert').classList.toggle('is-urgent', !!active && active.end*60-minuteOfDay <= 30);
  }
  function showMealToast(message, stableKey = message) {
    const key = stableKey;
    if (lastAlertKey === key) return;
    lastAlertKey = key;
    $('mealToast').textContent = `⏰ ${message}`;
    $('mealToast').classList.remove('hidden');
    window.setTimeout(() => $('mealToast')?.classList.add('hidden'), 6500);
  }
  updateMealClock();
  window.setInterval(updateMealClock, 30000);

  function dishesFor(day, meal) {
    return [...(weeklyMenu[day]?.[meal] || []), ...(common[meal] || [])];
  }
  function attendanceForToday() {
    const all = read(ATTENDANCE_KEY, {});
    return all[new Date().toLocaleDateString('en-CA')] || {};
  }
  function renderAttendance() {
    const all = read(ATTENDANCE_KEY, {});
    const todayKey = new Date().toLocaleDateString('en-CA');
    const today = all[todayKey] || {};
    const had = Object.values(today).filter(v => v === 'had').length;
    const skipped = Object.values(today).filter(v => v === 'skipped').length;
    $('mealTrackerSummary').textContent = `Today: ${had} had · ${skipped} skipped`;
    const status = today[currentMeal];
    $('hadMealBtn').classList.toggle('chosen', status === 'had');
    $('skippedMealBtn').classList.toggle('chosen', status === 'skipped');
    $('mealTrackerMessage').textContent = status === 'had' ? 'Marked as had. Nice!' : status === 'skipped' ? 'Marked as skipped.' : 'Mark it after your meal, or choose skipped.';
  }
  function setMealAttendance(status) {
    const all = read(ATTENDANCE_KEY, {});
    const todayKey = new Date().toLocaleDateString('en-CA');
    all[todayKey] = all[todayKey] || {};
    all[todayKey][currentMeal] = status;
    write(ATTENDANCE_KEY, all);
    renderAttendance();
  }
  $('hadMealBtn').addEventListener('click', () => setMealAttendance('had'));
  $('skippedMealBtn').addEventListener('click', () => setMealAttendance('skipped'));

  function renderMeal(meal) {
    currentMeal = meal;
    const day = new Date().toLocaleDateString('en-US', {weekday:'long'});
    const items = dishesFor(day, meal);
    $('mealKicker').textContent = `ORIGINAL MESS MENU · ${day.toUpperCase()}`;
    $('mealTitle').textContent = mealNames[meal];
    $('mealTime').textContent = mealTimes[meal];
    $('foodList').innerHTML = items.map(item => `<div class="food-item"><span class="food-emoji">🍽️</span><div><strong>${safe(item)}</strong><small>From the weekly mess schedule</small></div></div>`).join('');
    const photo = mealPhotoUrls[meal];
    $('mealPhoto').classList.toggle('hidden', !photo);
    if (photo) $('mealPhoto').src = photo;
    $('mealPhoto').alt = photo ? `Photo of ${items.join(', ')}` : '';
    $('mealPhotoCaption').textContent = photo ? `Menu photo: ${items.join(', ')}` : `Dish photos not yet provided · showing the exact scheduled dishes below`;
    document.querySelectorAll('.meal-tab').forEach(button => button.classList.toggle('active', button.dataset.meal === meal));
    renderAttendance();
  }

  document.querySelectorAll('.meal-tab').forEach(button => button.addEventListener('click', () => renderMeal(button.dataset.meal)));
  renderMeal('breakfast');

  // Sidebar smooth scrolling.
  document.querySelectorAll('[data-scroll]').forEach(button => button.addEventListener('click', () => {
    $(button.dataset.scroll)?.scrollIntoView({behavior:'smooth', block:'start'});
    document.querySelectorAll('.side-link').forEach(link => link.classList.remove('active'));
    button.classList.add('active');
  }));

  // Weekly menu repeats by weekday; date picker resolves selected date to its weekday.
  const weekdayOrder = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function showDateMenu(dateValue) {
    if (!dateValue) return;
    const selectedDate = new Date(`${dateValue}T12:00:00`);
    const weekday = selectedDate.toLocaleDateString('en-US', {weekday:'long'});
    $('monthlyDetail').innerHTML = `<strong>${selectedDate.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})} · ${weekday}</strong>` +
      meals.map(meal => `<span><b>${mealNames[meal]}:</b> ${dishesFor(weekday, meal).map(safe).join('; ')}</span>`).join('');
  }
  function renderWeeklyMenu() {
    $('monthTitle').textContent = 'Current weekly menu';
    $('weeklyMenuGrid').innerHTML = days.map(day => `<article class="weekday-menu"><h3>${day}</h3>${meals.map(meal => `<div><b>${mealNames[meal]}</b><p>${dishesFor(day,meal).map(safe).join('; ')}</p></div>`).join('')}</article>`).join('');
  }
  const picker = $('menuDatePicker');
  picker.value = new Date().toLocaleDateString('en-CA');
  picker.addEventListener('change', () => showDateMenu(picker.value));
  $('showWeeklyMenu').addEventListener('click', renderWeeklyMenu);
  renderWeeklyMenu(); showDateMenu(picker.value);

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
    $('complaintList').innerHTML = complaints.length ? complaints.map(item => `<article class="complaint-item"><button class="complaint-vote" data-upvote="${item.id}" aria-label="Upvote complaint">▲<span>${item.votes}</span></button><div><div class="complaint-title">${safe(item.title)}</div><div class="complaint-meta">${safe(item.category)} · Community complaint</div><div class="complaint-desc">${safe(item.description)}</div>${item.image ? `<img class="complaint-attachment" src="${item.image}" alt="Photo attached to complaint">` : ''}<span class="complaint-status">${safe(item.status || 'Open')}</span></div></article>`).join('') : '<p class="complaint-empty">No complaints yet. You can be the first to raise one.</p>';
    $('complaintList').querySelectorAll('[data-upvote]').forEach(button => button.addEventListener('click', () => {
      const id = Number(button.dataset.upvote), voted = read('hallbite-upvoted-v2', []);
      if (voted.includes(id)) { $('complaintMessage').textContent = 'You have already upvoted this complaint on this browser.'; return; }
      const updated = getComplaints().map(item => item.id === id ? {...item, votes:item.votes + 1} : item);
      write(COMPLAINT_KEY, updated); voted.push(id); write('hallbite-upvoted-v2', voted); renderComplaints();
    }));
  }
  // Optional complaint photo: resize/compress before saving to browser storage.
  $('complaintImage').addEventListener('change', () => {
    const file = $('complaintImage').files[0];
    selectedComplaintImage = '';
    $('complaintImagePreview').classList.add('hidden');
    $('complaintImagePreview').innerHTML = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { $('complaintMessage').textContent = 'Please choose an image file.'; return; }
    if (file.size > 5 * 1024 * 1024) { $('complaintMessage').textContent = 'Please choose an image under 5 MB.'; $('complaintImage').value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, 900 / image.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        selectedComplaintImage = canvas.toDataURL('image/jpeg', 0.72);
        $('complaintImagePreview').innerHTML = `<img src="${selectedComplaintImage}" alt="Complaint attachment preview"><span>Photo attached</span>`;
        $('complaintImagePreview').classList.remove('hidden');
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  $('submitComplaint').addEventListener('click', () => {
    const description = $('complaintText').value.trim();
    if (description.length < 8) { $('complaintMessage').textContent = 'Please describe the issue in at least a few words.'; return; }
    const complaints = getComplaints();
    complaints.unshift({id:Date.now(), category:$('complaintCategory').value, title:description.length > 55 ? description.slice(0,52) + '…' : description, description, image:selectedComplaintImage, votes:0, status:'Open'});
    write(COMPLAINT_KEY, complaints); $('complaintText').value = ''; $('complaintImage').value = ''; selectedComplaintImage = ''; $('complaintImagePreview').classList.add('hidden'); $('complaintImagePreview').innerHTML = '';
    $('complaintMessage').textContent = 'Complaint added to this browser demo board.';
    renderComplaints();
  });
  renderComplaints();

  // Demo-only admin gate: accepts any numeric ID; not secure authentication.
  $('adminLoginBtn').addEventListener('click', () => {
    const name = $('adminName').value.trim(), id = $('adminId').value.trim();
    if (!name || !/^\\d+$/.test(id)) { $('adminLoginMessage').textContent = 'Enter your name and a numeric ID.'; return; }
    $('adminWelcome').textContent = `Welcome, ${name} · Mess Admin`;
    $('adminLogin').classList.add('hidden');
    $('adminBoard').classList.remove('hidden');
    renderAdmin();
  });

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
    $('adminComplaints').innerHTML = complaints.length ? complaints.map(item => `<div class="admin-complaint-row"><div><strong>${safe(item.title)}</strong><small>${safe(item.category)} · ▲ ${item.votes}${item.image ? ' · 📷 photo attached' : ''}</small>${item.image ? `<img class="admin-complaint-photo" src="${item.image}" alt="Complaint photo">` : ''}</div><select data-complaint-status="${item.id}"><option ${item.status === 'Open' ? 'selected' : ''}>Open</option><option ${item.status === 'Under review' ? 'selected' : ''}>Under review</option><option ${item.status === 'Resolved' ? 'selected' : ''}>Resolved</option></select></div>`).join('') : '<p class="admin-empty">No complaints yet.</p>';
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
    const today = new Date().toLocaleDateString('en-IN');
    const todayRatings = feedback.filter(x => x.date && x.date.includes(today));
    const pending = complaints.filter(x => x.status !== 'Resolved').length;
    $('adminOverview').innerHTML = `<div class="overview-tile"><b>${complaints.length}</b><span>Total complaints</span></div><div class="overview-tile"><b>${pending}</b><span>Pending complaints</span></div><div class="overview-tile"><b>${todayRatings.length}</b><span>Today's ratings</span></div><div class="overview-tile"><b>${feedback.length ? (feedback.reduce((n,x)=>n+Number(x.rating||0),0)/feedback.length).toFixed(1) : '—'}</b><span>Average rating / 5</span></div>`;
    const rated = feedback.filter(x => x.rating);
    const dishGroups = {};
    rated.forEach(x => { const dish = (x.meal || 'Unspecified meal').replace(/^Today's |^Yesterday's /,''); (dishGroups[dish] ||= []).push(Number(x.rating)); });
    const ranked = Object.entries(dishGroups).map(([dish,arr])=>({dish,avg:arr.reduce((a,b)=>a+b,0)/arr.length,count:arr.length})).sort((a,b)=>b.avg-a.avg);
    $('dishInsights').innerHTML = `<h3>Dish ratings</h3><p>Ratings are based on student submissions stored in this browser.</p>${ranked.length ? `<p><b>Highest:</b> ${safe(ranked[0].dish)} (${ranked[0].avg.toFixed(1)}/5)</p><p><b>Lowest:</b> ${safe(ranked[ranked.length-1].dish)} (${ranked[ranked.length-1].avg.toFixed(1)}/5)</p>` : '<p class="admin-empty">No dish ratings yet. Dish-level history will appear as students submit ratings.</p>'}<p><b>Today's ratings:</b> ${todayRatings.length}</p>`;
    const notices = read('hallbite-notices-v1', []);
    $('adminNotices').innerHTML = notices.map(n=>`<div class="admin-review-row"><b>${safe(n.title)}</b><p>${safe(n.body)}</p></div>`).join('');

  }
  $('publishNotice').addEventListener('click', () => {
    const title = $('noticeTitle').value.trim(), body = $('noticeBody').value.trim();
    if (!title || !body) return;
    const notices = read('hallbite-notices-v1', []);
    notices.unshift({title,body,date:new Date().toISOString()});
    write('hallbite-notices-v1', notices);
    $('noticeTitle').value=''; $('noticeBody').value=''; renderAdmin();
  });
  renderAdmin();
})();
