(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  const read = (key, fallback) => {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  };

  const write = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));

  const safe = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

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

  const mealNames = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    snacks: 'Snacks',
    dinner: 'Dinner'
  };

  const MENU_KEY = 'hallbite-menu-v2';
  const COMPLAINT_KEY = 'hallbite-complaints-v2';
  const FEEDBACK_KEY = 'hallbite-feedback-v2';
  const ATTENDANCE_KEY = 'hallbite-attendance-v1';
  const POLL_KEY = 'hallbite-poll-v2';
  const VOTED_KEY = 'hallbite-poll-voted-v2';
  const TIMING_KEY = 'hallbite-meal-timings-v1';
  const NOTICE_KEY = 'hallbite-notices-v1';
  const VOTE_KEY = 'hallbite-complaint-votes-v1';

  let weeklyMenu = read(
    MENU_KEY,
    JSON.parse(JSON.stringify(originalWeek))
  );

  let currentMeal = 'breakfast';
  let mealStars = 0;
  let selectedComplaintImage = '';

  const defaultTimings = {
    breakfast: { start: '07:00', end: '10:00' },
    lunch: { start: '12:00', end: '14:00' },
    snacks: { start: '16:00', end: '18:00' },
    dinner: { start: '19:00', end: '21:00' }
  };

  let timings = read(TIMING_KEY, defaultTimings);

  const timeMinutes = t => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  const displayTime = t => {
    const [h, m] = t.split(':').map(Number);
    return new Date(2000, 0, 1, h, m)
      .toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit'
      });
  };

  const formatRange = key =>
    `${displayTime(timings[key].start)} — ${displayTime(timings[key].end)}`;

  const now = new Date();

  $('todayDate').textContent = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short'
  });

  $('menuDate').textContent = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  // ROLE SELECTION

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

  // ADMIN DEMO LOGIN

  $('adminLoginBtn').addEventListener('click', () => {
    const name = $('adminName').value.trim();
    const id = $('adminId').value.trim();

    if (!name || !/^\d+$/.test(id)) {
      $('adminLoginMessage').textContent =
        'Enter a name and numeric demo ID.';
      return;
    }

    $('adminLogin').classList.add('hidden');
    $('adminBoard').classList.remove('hidden');
    $('adminWelcome').textContent = `Welcome, ${name}`;

    renderAdmin();
  });

  // HERO CAROUSEL

  let slide = 0;

  const slides = [...document.querySelectorAll('.carousel-slide')];
  const dots = [...document.querySelectorAll('[data-go-slide]')];

  function showSlide(n) {
    slide = (n + slides.length) % slides.length;

    slides.forEach((s, i) =>
      s.classList.toggle('active', i === slide)
    );

    dots.forEach((d, i) =>
      d.classList.toggle('active', i === slide)
    );
  }

  $('carouselPrev').addEventListener('click', () => showSlide(slide - 1));
  $('carouselNext').addEventListener('click', () => showSlide(slide + 1));

  dots.forEach(d =>
    d.addEventListener('click', () => showSlide(Number(d.dataset.goSlide)))
  );

  window.setInterval(() => showSlide(slide + 1), 6000);

  // MENU AND FOOD IMAGES

  function dishesFor(day, meal) {
    return [
      ...(weeklyMenu[day]?.[meal] || []),
      ...(common[meal] || [])
    ];
  }

  const dishImages = [
    [/idli|vada|sambhar|uttap|dosa/i,
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=85',
      'South Indian breakfast'],

    [/chilla|pancake|paratha|kachori/i,
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1200&q=85',
      'Indian breakfast plate'],

    [/fish curry|egg curry|rajma|kadi|chhole|chana|dal|sukto/i,
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=85',
      'Indian curry and rice'],

    [/biryani|pulao/i,
      'https://images.unsplash.com/photo-1563379091339-03246963d51a?auto=format&fit=crop&w=1200&q=85',
      'Biryani'],

    [/momo/i,
      'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=1200&q=85',
      'Momos'],

    [/samosa|patties|pasta|sweetcorn|vermicelli/i,
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=85',
      'Mess snack'],

    [/puri|aloo dum|chicken kosa|palak paneer|avial|khichdi|gobi/i,
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1200&q=85',
      'Indian dinner']
  ];

  function getDishImage(day, meal) {
    const first = (weeklyMenu[day]?.[meal] || [])[0] || '';
    const found = dishImages.find(([re]) => re.test(first));

    return found
      ? { url: found[1], label: found[2] }
      : {
          url: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
          label: 'Mess meal'
        };
  }

  function renderMeal(meal) {
    currentMeal = meal;

    const day = new Date().toLocaleDateString('en-US', {
      weekday: 'long'
    });

    const items = dishesFor(day, meal);

    $('mealKicker').textContent =
      `ORIGINAL MESS MENU · ${day.toUpperCase()}`;

    $('mealTitle').textContent = mealNames[meal];
    $('mealTime').textContent = formatRange(meal);

    $('foodList').innerHTML = items.map(item => `
      <div class="food-item">
        <span class="food-emoji">🍽️</span>
        <div>
          <strong>${safe(item)}</strong>
          <small>From the weekly mess schedule</small>
        </div>
      </div>
    `).join('');

    const photo = getDishImage(day, meal);

    $('mealPhoto').src = photo.url;
    $('mealPhoto').alt =
      `Illustrative ${photo.label} image for ${items[0] || mealNames[meal]}`;

    $('mealPhotoCaption').textContent =
      `Illustrative ${photo.label} · check the listed menu for today's exact dishes`;

    document.querySelectorAll('.meal-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.meal === meal);
      b.querySelector('small').textContent = formatRange(b.dataset.meal);
    });

    renderAttendance();
  }

  // MEAL TRACKER

  function renderAttendance() {
    const all = read(ATTENDANCE_KEY, {});
    const key = new Date().toLocaleDateString('en-CA');
    const today = all[key] || {};

    const had = Object.values(today).filter(v => v === 'had').length;
    const skipped = Object.values(today).filter(v => v === 'skipped').length;

    const status = today[currentMeal];

    $('mealTrackerSummary').textContent =
      `Today: ${had} had · ${skipped} skipped`;

    $('hadMealBtn').classList.toggle('chosen', status === 'had');
    $('skippedMealBtn').classList.toggle('chosen', status === 'skipped');

    $('mealTrackerMessage').textContent =
      status === 'had'
        ? 'Marked as had.'
        : status === 'skipped'
          ? 'Marked as skipped.'
          : 'Mark it after your meal, or choose skipped.';
  }

  function setAttendance(status) {
    const all = read(ATTENDANCE_KEY, {});
    const key = new Date().toLocaleDateString('en-CA');

    all[key] = all[key] || {};
    all[key][currentMeal] = status;

    write(ATTENDANCE_KEY, all);
    renderAttendance();
  }

  $('hadMealBtn').addEventListener('click', () => setAttendance('had'));
  $('skippedMealBtn').addEventListener('click', () => setAttendance('skipped'));

  document.querySelectorAll('.meal-tab').forEach(b =>
    b.addEventListener('click', () => renderMeal(b.dataset.meal))
  );

  renderMeal('breakfast');

  // MEAL TIMINGS AND ALERTS

  let lastAlertKey = '';

  function updateMealClock() {
    const current = new Date();
    const minute = current.getHours() * 60 + current.getMinutes();

    const schedule = meals.map(key => ({
      key,
      start: timeMinutes(timings[key].start),
      end: timeMinutes(timings[key].end)
    }));

    const active = schedule.find(m =>
      minute >= m.start && minute < m.end
    );

    const next = schedule.find(m => minute < m.start);

    let msg;

    if (active) {
      const remaining = active.end - minute;

      $('nextMeal').textContent = mealNames[active.key];
      $('nextMealTime').textContent =
        `Closes at ${displayTime(timings[active.key].end)}`;

      msg = remaining <= 30
        ? `${mealNames[active.key]} is closing in ${remaining} minute${remaining === 1 ? '' : 's'} — head to the mess!`
        : `${mealNames[active.key]} is being served now · closes at ${displayTime(timings[active.key].end)}.`;

      if (remaining <= 30 && remaining > 0) {
        toast(
          `${mealNames[active.key]} closing in ${remaining} minutes`,
          `${current.toDateString()}-${active.key}-closing`
        );
      }

      if (minute - active.start < 2) {
        toast(
          `${mealNames[active.key]} service has started`,
          `${current.toDateString()}-${active.key}-started`
        );
      }

    } else {
      const upcoming = next || schedule[0];
      const label = next ? upcoming.key : 'breakfast';

      $('nextMeal').textContent = mealNames[label];
      $('nextMealTime').textContent =
        `Starts at ${displayTime(timings[label].start)}`;

      msg = `Next up: ${mealNames[label]} at ${displayTime(timings[label].start)}.`;
    }

    $('mealAlertText').textContent = msg;

    $('mealAlert').classList.toggle(
      'is-urgent',
      !!active && active.end - minute <= 30
    );
  }

  function toast(msg, key) {
    if (lastAlertKey === key) return;

    lastAlertKey = key;

    $('mealToast').textContent = `⏰ ${msg}`;
    $('mealToast').classList.remove('hidden');

    setTimeout(() => {
      $('mealToast').classList.add('hidden');
    }, 6500);
  }

  updateMealClock();
  setInterval(updateMealClock, 30000);

  // WEEKLY MENU EXPLORER

  function renderWeeklyMenu() {
    const grid = $('weeklyMenuGrid');

    grid.innerHTML = days.map(day => `
      <article class="weekday-menu">
        <h3>${day}</h3>
        ${meals.map(m => `
          <div>
            <b>${mealNames[m]}</b>
            <p>${dishesFor(day, m).map(safe).join('; ')}</p>
          </div>
        `).join('')}
      </article>
    `).join('');
  }

  $('menuDatePicker').value = new Date().toLocaleDateString('en-CA');

  function showDateMenu(dateValue) {
    if (!dateValue) return;

    const d = new Date(`${dateValue}T12:00:00`);

    const day = d.toLocaleDateString('en-US', {
      weekday: 'long'
    });

    $('monthlyDetail').innerHTML = `
      <strong>
        ${d.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })} · ${day}
      </strong>
      ${meals.map(m => `
        <span>
          <b>${mealNames[m]}:</b>
          ${dishesFor(day, m).map(safe).join('; ')}
        </span>
      `).join('')}
    `;
  }

  $('menuDatePicker').addEventListener('change', e =>
    showDateMenu(e.target.value)
  );

  $('showWeeklyMenu').addEventListener('click', () => {
    $('weeklyMenuGrid').scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  });

  renderWeeklyMenu();
  showDateMenu($('menuDatePicker').value);

  document.querySelectorAll('[data-scroll]').forEach(b => {
    b.addEventListener('click', () => {
      $(b.dataset.scroll)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

      document.querySelectorAll('.side-link').forEach(x =>
        x.classList.remove('active')
      );

      if (b.classList.contains('side-link')) {
        b.classList.add('active');
      }
    });
  });

  // MEAL RATINGS

  document.querySelectorAll('[data-meal-rating]').forEach(b => {
    b.addEventListener('click', () => {
      mealStars = Number(b.dataset.mealRating);

      document.querySelectorAll('[data-meal-rating]').forEach(s =>
        s.classList.toggle(
          'selected',
          Number(s.dataset.mealRating) <= mealStars
        )
      );
    });
  });

  $('submitMealRating').addEventListener('click', () => {
    const review = $('mealReview').value.trim();

    if (!mealStars) {
      $('mealRatingMessage').textContent =
        'Please choose a star rating.';
      return;
    }

    const entries = read(FEEDBACK_KEY, []);

    entries.unshift({
      type: 'Meal rating',
      meal: $('ratedMeal').value,
      rating: mealStars,
      review: review || 'No comment',
      date: new Date().toLocaleString()
    });

    write(FEEDBACK_KEY, entries);

    $('mealRatingMessage').textContent =
      'Thanks! Rating saved in this browser demo.';

    $('mealReview').value = '';
    mealStars = 0;

    document.querySelectorAll('[data-meal-rating]').forEach(s =>
      s.classList.remove('selected')
    );
  });

  // FOOD POLL

  function renderPollResults() {
    const votes = read(POLL_KEY, {
      'Jeera rice': 0,
      'Lemon rice': 0
    });

    const total = votes['Jeera rice'] + votes['Lemon rice'];

    $('pollResults').classList.remove('hidden');

    $('pollResults').innerHTML = ['Jeera rice', 'Lemon rice'].map(o => {
      const pct = total
        ? Math.round(votes[o] / total * 100)
        : 0;

      return `
        <div class="poll-result-row">
          <div class="poll-result-label">
            <span>${o}</span>
            <strong>${pct}% · ${votes[o]} votes</strong>
          </div>
          <div class="poll-bar">
            <span style="width:${pct}%"></span>
          </div>
        </div>
      `;
    }).join('');
  }

  $('votePoll').addEventListener('click', () => {
    const choice = document.querySelector(
      'input[name="ricePoll"]:checked'
    );

    if (!choice) {
      $('pollMessage').textContent = 'Choose an option first.';
      return;
    }

    if (localStorage.getItem(VOTED_KEY)) {
      $('pollMessage').textContent =
        'You have already voted on this browser.';

      renderPollResults();
      return;
    }

    const votes = read(POLL_KEY, {
      'Jeera rice': 0,
      'Lemon rice': 0
    });

    votes[choice.value] = (votes[choice.value] || 0) + 1;

    write(POLL_KEY, votes);
    localStorage.setItem(VOTED_KEY, 'yes');

    $('pollMessage').textContent =
      'Your vote has been counted on this device.';

    renderPollResults();
  });

  // COMPLAINTS

  const starterComplaints = [
    {
      id: 1,
      category: 'Food quality',
      title: 'Lunch dal was too watery',
      description: 'Could the consistency be checked for the next few lunches?',
      upvotes: 12,
      downvotes: 0,
      status: 'Under review'
    },
    {
      id: 2,
      category: 'Hygiene',
      title: 'More regular table cleaning',
      description: 'Some tables need cleaning between meal batches.',
      upvotes: 8,
      downvotes: 0,
      status: 'Open'
    },
    {
      id: 3,
      category: 'Meal timings',
      title: 'Dinner queue gets long',
      description: 'Could serving counters be managed to reduce waiting?',
      upvotes: 5,
      downvotes: 0,
      status: 'Open'
    }
  ];

  function getComplaints() {
    return read(COMPLAINT_KEY, starterComplaints).map(c => ({
      ...c,
      upvotes: c.upvotes ?? c.votes ?? 0,
      downvotes: c.downvotes ?? 0
    }));
  }

  function renderComplaints() {
    const list = getComplaints();
    const myVotes = read(VOTE_KEY, {});

    $('complaintList').innerHTML = list.length
      ? list.map(c => {
          const mine = myVotes[c.id] || '';

          return `
            <article class="complaint-item">
              <div class="vote-stack">
                <button
                  class="complaint-vote ${mine === 'up' ? 'vote-selected' : ''}"
                  data-vote="up"
                  data-id="${c.id}"
                  aria-label="Agree with complaint"
                >
                  ▲<span>${c.upvotes}</span>
                </button>

                <button
                  class="complaint-vote downvote ${mine === 'down' ? 'vote-selected' : ''}"
                  data-vote="down"
                  data-id="${c.id}"
                  aria-label="Disagree with complaint"
                >
                  ▼<span>${c.downvotes}</span>
                </button>
              </div>

              <div class="complaint-content">
                <div class="complaint-title">${safe(c.title)}</div>
                <div class="complaint-meta">
                  ${safe(c.category)} · Community complaint
                </div>
                <div class="complaint-desc">
                  ${safe(c.description)}
                </div>

                ${c.image
                  ? `<img class="complaint-attachment" src="${c.image}" alt="Photo attached to complaint">`
                  : ''
                }

                <span class="complaint-status">
                  ${safe(c.status || 'Open')}
                </span>
              </div>
            </article>
          `;
        }).join('')
      : '<p class="complaint-empty">No complaints yet. You can be the first to raise one.</p>';

    $('complaintList').querySelectorAll('[data-vote]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.dataset.id;
        const type = b.dataset.vote;

        const votes = read(VOTE_KEY, {});
        const previous = votes[id] || '';

        const updated = getComplaints().map(c => {
          if (String(c.id) !== String(id)) return c;

          if (previous === 'up') {
            c.upvotes = Math.max(0, c.upvotes - 1);
          }

          if (previous === 'down') {
            c.downvotes = Math.max(0, c.downvotes - 1);
          }

          if (previous !== type) {
            if (type === 'up') c.upvotes++;
            else c.downvotes++;
          }

          return c;
        });

        votes[id] = previous === type ? '' : type;

        write(VOTE_KEY, votes);
        write(COMPLAINT_KEY, updated);

        renderComplaints();
      });
    });
  }

  // COMPLAINT IMAGE UPLOAD

  $('complaintImage').addEventListener('change', () => {
    const file = $('complaintImage').files[0];

    selectedComplaintImage = '';

    $('complaintImagePreview').classList.add('hidden');
    $('complaintImagePreview').innerHTML = '';

    if (!file) return;

    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      $('complaintMessage').textContent =
        'Choose an image under 5 MB.';

      $('complaintImage').value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const scale = Math.min(1, 900 / img.width);

        const canvas = document.createElement('canvas');

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        canvas.getContext('2d').drawImage(
          img,
          0,
          0,
          canvas.width,
          canvas.height
        );

        selectedComplaintImage =
          canvas.toDataURL('image/jpeg', 0.72);

        $('complaintImagePreview').innerHTML = `
          <img src="${selectedComplaintImage}" alt="Preview">
          <span>Photo attached</span>
        `;

        $('complaintImagePreview').classList.remove('hidden');
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });

  // POST COMPLAINT

  $('submitComplaint').addEventListener('click', () => {
    const description = $('complaintText').value.trim();

    if (description.length < 8) {
      $('complaintMessage').textContent =
        'Please describe the issue in a few words.';
      return;
    }

    const list = getComplaints();

    list.unshift({
      id: Date.now(),
      category: $('complaintCategory').value,
      title: description.length > 55
        ? description.slice(0, 52) + '…'
        : description,
      description,
      image: selectedComplaintImage,
      upvotes: 0,
      downvotes: 0,
      status: 'Open'
    });

    write(COMPLAINT_KEY, list);

    $('complaintText').value = '';
    $('complaintImage').value = '';

    selectedComplaintImage = '';

    $('complaintImagePreview').classList.add('hidden');

    $('complaintMessage').textContent =
      'Complaint posted in this browser demo.';

    renderComplaints();
  });

  renderComplaints();

  // ADMIN WEEKLY MENU EDITOR

  days.forEach(day =>
    $('adminDay').add(new Option(day, day))
  );

  function renderDishEditor() {
    const day = $('adminDay').value;
    const meal = $('adminMeal').value;
    const list = weeklyMenu[day][meal] || [];

    $('adminDishList').innerHTML = list.length
      ? list.map((dish, i) => `
          <div class="admin-dish-row">
            <span>${safe(dish)}</span>
            <button type="button" data-remove-dish="${i}">
              Remove
            </button>
          </div>
        `).join('')
      : '<div class="admin-empty">No dishes for this meal.</div>';

    $('adminDishList').querySelectorAll('[data-remove-dish]').forEach(b => {
      b.addEventListener('click', () => {
        weeklyMenu[day][meal].splice(
          Number(b.dataset.removeDish),
          1
        );

        renderDishEditor();
      });
    });
  }

  $('adminDay').addEventListener('change', renderDishEditor);
  $('adminMeal').addEventListener('change', renderDishEditor);

  $('addDish').addEventListener('click', () => {
    const input = $('newDish');
    const dish = input.value.trim();

    if (!dish) {
      $('adminMenuMessage').textContent =
        'Enter a dish name first.';
      return;
    }

    weeklyMenu[$('adminDay').value][$('adminMeal').value].push(dish);

    input.value = '';

    renderDishEditor();

    $('adminMenuMessage').textContent =
      'Dish added. Publish to save.';
  });

  $('saveMenu').addEventListener('click', () => {
    write(MENU_KEY, weeklyMenu);

    $('adminMenuMessage').textContent =
      'Menu saved in this browser.';

    renderMeal(currentMeal);
    renderWeeklyMenu();
    showDateMenu($('menuDatePicker').value);
  });

  renderDishEditor();

  // ADMIN MEAL TIMINGS

  function renderTimingFields() {
    $('adminTimingFields').innerHTML = meals.map(m => `
      <div class="timing-row">
        <strong>${mealNames[m]}</strong>

        <label>
          Opens
          <input type="time" id="${m}Start" value="${timings[m].start}">
        </label>

        <label>
          Closes
          <input type="time" id="${m}End" value="${timings[m].end}">
        </label>
      </div>
    `).join('');
  }

  renderTimingFields();

  $('saveTimings').addEventListener('click', () => {
    for (const m of meals) {
      const start = $(`${m}Start`).value;
      const end = $(`${m}End`).value;

      if (!start || !end || timeMinutes(end) <= timeMinutes(start)) {
        $('timingMessage').textContent =
          `Check ${mealNames[m]} timing: closing must be after opening.`;
        return;
      }

      timings[m] = { start, end };
    }

    write(TIMING_KEY, timings);

    $('timingMessage').textContent =
      'Meal timings updated in this browser.';

    renderMeal(currentMeal);
    updateMealClock();
  });

  // ADMIN NOTICES

  function renderNotices() {
    const notices = read(NOTICE_KEY, []);

    $('studentNotices').innerHTML = notices.length
      ? notices.map(n => `
          <article class="notice-card">
            <div class="notice-symbol mint">✦</div>
            <div>
              <div class="notice-meta">
                MESS UPDATE <span>·</span> ${safe(n.date)}
              </div>
              <h3>${safe(n.title)}</h3>
              <p>${safe(n.body)}</p>
            </div>
          </article>
        `).join('')
      : '<p class="admin-empty">No new notices right now.</p>';

    $('adminNotices').innerHTML = notices.length
      ? notices.map(n => `
          <div class="admin-review-row">
            <strong>${safe(n.title)}</strong>
            <div>${safe(n.body)}</div>
            <small>${safe(n.date)}</small>
          </div>
        `).join('')
      : '<p class="admin-empty">No notices published yet.</p>';
  }

  $('publishNotice').addEventListener('click', () => {
    const title = $('noticeTitle').value.trim();
    const body = $('noticeBody').value.trim();

    if (!title || !body) {
      $('adminNotices').textContent =
        'Enter both a title and message.';
      return;
    }

    const notices = read(NOTICE_KEY, []);

    notices.unshift({
      title,
      body,
      date: new Date().toLocaleDateString('en-IN')
    });

    write(NOTICE_KEY, notices);

    $('noticeTitle').value = '';
    $('noticeBody').value = '';

    renderNotices();
  });

  renderNotices();

  // ADMIN DASHBOARD

  function renderAdmin() {
    const complaints = getComplaints();

    $('adminComplaints').innerHTML = complaints.length
      ? complaints.map(c => `
          <div class="admin-complaint-row">
            <div>
              <strong>${safe(c.title)}</strong>

              <small>
                ${safe(c.category)} · ▲ ${c.upvotes} · ▼ ${c.downvotes}
                ${c.image ? ' · 📷 photo attached' : ''}
              </small>

              ${c.image
                ? `<img class="admin-complaint-photo" src="${c.image}" alt="Complaint photo">`
                : ''
              }
            </div>

            <select data-complaint-status="${c.id}">
              <option ${c.status === 'Open' ? 'selected' : ''}>Open</option>
              <option ${c.status === 'Under review' ? 'selected' : ''}>Under review</option>
              <option ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
            </select>
          </div>
        `).join('')
      : '<p class="admin-empty">No complaints yet.</p>';

    $('adminComplaints').querySelectorAll('[data-complaint-status]').forEach(s => {
      s.addEventListener('change', () => {
        const id = s.dataset.complaintStatus;

        write(
          COMPLAINT_KEY,
          getComplaints().map(c =>
            String(c.id) === String(id)
              ? { ...c, status: s.value }
              : c
          )
        );

        renderComplaints();
        renderAdmin();
      });
    });

    const feedback = read(FEEDBACK_KEY, []);

    $('adminFeedback').innerHTML = feedback.length
      ? feedback.map(f => `
          <div class="admin-review-row">
            <strong>
              ${'★'.repeat(f.rating)}${'☆'.repeat(5 - f.rating)}
              · ${safe(f.type || 'Feedback')} · ${safe(f.date)}
            </strong>

            <div>
              ${f.meal ? safe(f.meal) + ' — ' : ''}
              ${safe(f.review)}
            </div>
          </div>
        `).join('')
      : '<p class="admin-empty">No feedback submitted on this browser yet.</p>';

    const poll = read(POLL_KEY, {
      'Jeera rice': 0,
      'Lemon rice': 0
    });

    const total = poll['Jeera rice'] + poll['Lemon rice'];

    $('adminPollResults').innerHTML =
      ['Jeera rice', 'Lemon rice'].map(o => `
        <div class="admin-poll-line">
          <span>${o}</span>
          <b>
            ${poll[o]} votes ·
            ${total ? Math.round(poll[o] / total * 100) : 0}%
          </b>
        </div>

        <div class="admin-poll-bar">
          <span style="width:${total ? poll[o] / total * 100 : 0}%"></span>
        </div>
      `).join('') +
      `<p>${total} total votes on this device</p>`;

    $('adminOverview').innerHTML = `
      <div class="overview-tile">
        <b>${complaints.length}</b>
        <span>Complaints</span>
      </div>

      <div class="overview-tile">
        <b>${feedback.length}</b>
        <span>Meal ratings</span>
      </div>

      <div class="overview-tile">
        <b>${total}</b>
        <span>Poll votes</span>
      </div>

      <div class="overview-tile">
        <b>${read(NOTICE_KEY, []).length}</b>
        <span>Notices</span>
      </div>
    `;

    renderNotices();
  }

  renderAdmin();

})();
