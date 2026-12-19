(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const read = (key, fallback) => { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const safe = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const clone = o => JSON.parse(JSON.stringify(o));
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
    breakfast:['Banana (2) / boiled egg (1) + banana (1), tea, bread, butter, jam'],
    lunch:['Rice, dal, sambhar, roti, salad, onion, green chilli'],
    snacks:['Tea (Monday–Friday) / coffee (Saturday–Sunday)'],
    dinner:['Rice, dal, sambhar, roti, onion, green chilli']
  };
  const days = Object.keys(originalWeek), meals = ['breakfast','lunch','snacks','dinner'];
  const mealNames = {breakfast:'Breakfast',lunch:'Lunch',snacks:'Snacks',dinner:'Dinner'};
  const MENU_KEY='hallbite-menu-v2', COMPLAINT_KEY='hallbite-complaints-v2', FEEDBACK_KEY='hallbite-feedback-v2', ATTENDANCE_KEY='hallbite-attendance-v1', POLL_KEY='hallbite-poll-v2', VOTED_KEY='hallbite-poll-voted-v2';
  const TIMING_KEY='hallbite-meal-timings-v1', NOTICE_KEY='hallbite-notices-v1', VOTE_KEY='hallbite-complaint-votes-v1', COMMON_KEY='hallbite-common-menu-v1';
  let weeklyMenu=read(MENU_KEY,clone(originalWeek)), commonMenu=read(COMMON_KEY,clone(common)), currentMeal='breakfast', mealStars=0, selectedComplaintImage='';
  const defaultTimings={breakfast:{start:'07:00',end:'10:00'},lunch:{start:'12:00',end:'14:00'},snacks:{start:'16:00',end:'18:00'},dinner:{start:'19:00',end:'21:00'}};
  let timings=read(TIMING_KEY,defaultTimings);
  const timeMinutes=t=>{const [h,m]=t.split(':').map(Number);return h*60+m;};
  const displayTime=t=>{const [h,m]=t.split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});};
  const formatRange=key=>`${displayTime(timings[key].start)} — ${displayTime(timings[key].end)}`;
  const now=new Date();
  $('todayDate').textContent=now.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  $('menuDate').textContent=now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short',year:'numeric'});
  (()=>{const h=now.getHours();$('greeting').textContent=h<12?'Good morning':h<17?'Good afternoon':'Good evening';})();

  function chooseRole(role){$('roleScreen').classList.add('hidden');$('studentApp').classList.toggle('hidden',role!=='student');$('adminApp').classList.toggle('hidden',role!=='admin');window.scrollTo(0,0);if(role==='admin')renderAdmin();}
  function backToRoles(){resetAdminLogin();$('studentApp').classList.add('hidden');$('adminApp').classList.add('hidden');$('roleScreen').classList.remove('hidden');window.scrollTo(0,0);}
  function resetAdminLogin(){$('adminBoard').classList.add('hidden');$('adminLogin').classList.remove('hidden');$('adminName').value='';$('adminId').value='';$('adminLoginMessage').textContent='';$('adminWelcome').textContent='';}
  $('studentChoice').addEventListener('click',()=>chooseRole('student'));$('adminChoice').addEventListener('click',()=>chooseRole('admin'));$('switchRoleAdmin').addEventListener('click',backToRoles);$('switchRoleAdminBottom').addEventListener('click',backToRoles);

  
  function enterAdmin(){const name=$('adminName').value.trim(),id=$('adminId').value.trim(),msg=$('adminLoginMessage');
    if(!name){msg.textContent='Please enter your name.';return;}
    if(!/^\d+$/.test(id)){msg.textContent='Verification ID must be numbers only (any number works in this demo).';return;}
    msg.textContent='';$('adminLogin').classList.add('hidden');$('adminBoard').classList.remove('hidden');$('adminWelcome').textContent=`Welcome, ${name} · Demo ID ${id}`;renderAdmin();window.scrollTo(0,0);}
  $('adminLoginBtn').addEventListener('click',enterAdmin);[$('adminName'),$('adminId')].forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter')enterAdmin();}));


  function dishesFor(day,meal){return [...(weeklyMenu[day]?.[meal]||[]),...(commonMenu[meal]||[])];}
  // Dish photos
  const dishImages=[
    [/idli|vada|sambhar|uttap|dosa/i,'https://i.pinimg.com/736x/6f/bc/e3/6fbce39972f068532eed86887530df6d.jpg','South Indian breakfast'],
    [/chilla|pancake|paratha|kachori/i,'https://organicmandya.com/cdn/shop/files/recipe-besan-chilla-v1.jpg?v=1794238138&width=1600','Indian breakfast plate'],
    [/fish curry|egg curry|rajma|kadi|chhole|chana|dal|sukto/i,'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80','Indian curry and rice'],
    [/biryani|pulao/i,'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80','Biryani'],
    [/momo/i,'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=1200&q=85','Momos'],
    [/samosa|patties|pasta|sweetcorn|vermicelli/i,'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQITlfErmxgWLtv0wvdqG3IQnwPR6-x2RLJyd6-Y1EC1fIHr1-gk8UcRBGl&s=10','Mess snack'],
    [/puri|aloo dum|chicken kosa|palak paneer|avial|khichdi|gobi/i,'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1200&q=80','Indian dinner']
  ];
  function getDishImage(day,meal){const first=(weeklyMenu[day]?.[meal]||[])[0]||'';const found=dishImages.find(([re])=>re.test(first));return found?{url:found[1],label:found[2]}:{url:'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',label:'Mess meal'};}

  function renderMeal(meal){currentMeal=meal;const day=new Date().toLocaleDateString('en-US',{weekday:'long'});const items=dishesFor(day,meal);$('mealKicker').textContent=`ORIGINAL MESS MENU · ${day.toUpperCase()}`;$('mealTitle').textContent=mealNames[meal];$('mealTime').textContent=formatRange(meal);$('foodList').innerHTML=items.map(item=>`<div class="food-item"><span class="food-emoji">🍽️</span><div><strong>${safe(item)}</strong><small>From the weekly mess schedule</small></div></div>`).join('');const photo=getDishImage(day,meal);$('mealPhoto').onerror=()=>{$('mealPhoto').onerror=null;$('mealPhoto').src='https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80';};$('mealPhoto').src=photo.url;$('mealPhoto').alt=`Illustrative ${photo.label} image for ${items[0]||mealNames[meal]}`;$('mealPhotoCaption').textContent=`Illustrative ${photo.label} · check the listed menu for today's exact dishes`;document.querySelectorAll('.meal-tab').forEach(b=>{b.classList.toggle('active',b.dataset.meal===meal);const key=b.dataset.meal;b.querySelector('small').textContent=formatRange(key);});renderAttendance();}
  function renderAttendance(){const all=read(ATTENDANCE_KEY,{}),key=new Date().toLocaleDateString('en-CA'),today=all[key]||{},had=Object.values(today).filter(v=>v==='had').length,skipped=Object.values(today).filter(v=>v==='skipped').length,status=today[currentMeal];$('mealTrackerSummary').textContent=`Today: ${had} had · ${skipped} skipped`;$('hadMealBtn').classList.toggle('chosen',status==='had');$('skippedMealBtn').classList.toggle('chosen',status==='skipped');$('mealTrackerMessage').textContent=status==='had'?'Marked as had.':status==='skipped'?'Marked as skipped.':'Mark it after your meal, or choose skipped.';renderStats();}
  function setAttendance(status){const all=read(ATTENDANCE_KEY,{}),key=new Date().toLocaleDateString('en-CA');all[key]=all[key]||{};all[key][currentMeal]=status;write(ATTENDANCE_KEY,all);renderAttendance();}
  function renderStats(){
    const fb=read(FEEDBACK_KEY,[]).filter(f=>f.rating),avg=fb.length?fb.reduce((s,f)=>s+f.rating,0)/fb.length:0;
    $('statRating').textContent=fb.length?`${avg.toFixed(1)} / 5`:'—';$('statRatingSub').textContent=fb.length?`${fb.length} rating${fb.length===1?'':'s'} so far`:'No ratings yet';
    let open=0;try{open=getComplaints().filter(c=>(c.status||'Open')!=='Resolved').length;}catch(e){}
    $('statComplaints').textContent=open;
    const today=read(ATTENDANCE_KEY,{})[new Date().toLocaleDateString('en-CA')]||{},had=Object.values(today).filter(v=>v==='had').length;
    $('statParticipation').textContent=`${Math.round(had/meals.length*100)}%`;$('statParticipationSub').textContent=`${had} of ${meals.length} meals today`;
  }
  $('hadMealBtn').addEventListener('click',()=>setAttendance('had'));$('skippedMealBtn').addEventListener('click',()=>setAttendance('skipped'));document.querySelectorAll('.meal-tab').forEach(b=>b.addEventListener('click',()=>renderMeal(b.dataset.meal)));renderMeal('breakfast');

  let lastAlertKey='';function updateMealClock(){const current=new Date(),minute=current.getHours()*60+current.getMinutes(),schedule=meals.map(key=>({key,start:timeMinutes(timings[key].start),end:timeMinutes(timings[key].end)}));const active=schedule.find(m=>minute>=m.start&&minute<m.end),next=schedule.find(m=>minute<m.start);let msg;if(active){const remaining=active.end-minute;$('nextMealLine').textContent=`Now: ${mealNames[active.key]} · closes ${displayTime(timings[active.key].end)}`;msg=remaining<=30?`${mealNames[active.key]} is closing in ${remaining} minute${remaining===1?'':'s'} — head to the mess!`:`${mealNames[active.key]} is being served now · closes at ${displayTime(timings[active.key].end)}.`;if(remaining<=30&&remaining>0)toast(`${mealNames[active.key]} closing in ${remaining} minutes`,`${current.toDateString()}-${active.key}-closing`);if(minute-active.start<2)toast(`${mealNames[active.key]} service has started`,`${current.toDateString()}-${active.key}-started`);}else{const upcoming=next||schedule[0],label=next?upcoming.key:'breakfast';$('nextMealLine').textContent=`Next: ${mealNames[label]} · starts ${displayTime(timings[label].start)}`;msg=`Next up: ${mealNames[label]} at ${displayTime(timings[label].start)}.`;} $('mealAlertText').textContent=msg;$('mealAlert').classList.toggle('is-urgent',!!active&&active.end-minute<=30);}
  function toast(msg,key){if(lastAlertKey===key)return;lastAlertKey=key;$('mealToast').textContent=`⏰ ${msg}`;$('mealToast').classList.remove('hidden');setTimeout(()=>$('mealToast').classList.add('hidden'),6500);}
  updateMealClock();setInterval(updateMealClock,30000);

  // Date picker + weekly menu explorer
  function renderWeeklyMenu(){const grid=$('weeklyMenuGrid'),today=new Date().toLocaleDateString('en-US',{weekday:'long'});grid.innerHTML=days.map(day=>`<details class="weekday-menu"${day===today?' open':''}><summary><span>${day}</span>${day===today?'<em class="today-badge">Today</em>':''}</summary><div class="day-body">${meals.map(m=>`<div><b>${mealNames[m]}</b><p>${dishesFor(day,m).map(safe).join('; ')}</p></div>`).join('')}</div></details>`).join('');}
  $('menuDatePicker').value=new Date().toLocaleDateString('en-CA');function showDateMenu(dateValue){if(!dateValue)return;const d=new Date(`${dateValue}T12:00:00`),day=d.toLocaleDateString('en-US',{weekday:'long'});$('monthlyDetail').innerHTML=`<strong>${d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})} · ${day}</strong>`+meals.map(m=>`<span><b>${mealNames[m]}:</b> ${dishesFor(day,m).map(safe).join('; ')}</span>`).join('');}
  $('menuDatePicker').addEventListener('change',e=>showDateMenu(e.target.value));$('showWeeklyMenu').addEventListener('click',()=>{$('weeklyMenuGrid').scrollIntoView({behavior:'smooth',block:'center'});});renderWeeklyMenu();showDateMenu($('menuDatePicker').value);
  // Four required student tabs with contextual shortcuts.
  const studentApp=$('studentApp');
  const tabNames={home:'Home',menu:'Mess Menu',food:'Food-O-Meter',community:'Community & Feedback'};
  const targetTabs={overview:'home',menu:'menu',monthly:'menu',rateMeal:'food',poll:'community',complaints:'community',notices:'community',messHead:'community'};
  function setTab(tab){
    if(!tabNames[tab])tab='home';
    studentApp.dataset.view=tab;
    document.querySelectorAll('.tab-panel').forEach(panel=>panel.classList.toggle('active',panel.dataset.panel===tab));
    document.querySelectorAll('.side-link[data-tab]').forEach(link=>link.classList.toggle('active',link.dataset.tab===tab));
    const bc=document.querySelector('.breadcrumb strong');if(bc)bc.textContent=tabNames[tab];
    window.scrollTo({top:0,behavior:'smooth'});
  }
  document.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>setTab(button.dataset.tab)));
  document.querySelectorAll('[data-scroll],[data-view]').forEach(button=>button.addEventListener('click',()=>{
    const target=button.dataset.scroll;
    const tab=button.dataset.tab || (button.dataset.view==='monthly'?'menu':button.dataset.view==='overview'?'home':targetTabs[target]) || 'home';
    setTab(tab);
    if(target)setTimeout(()=>$(target)?.scrollIntoView({behavior:'smooth',block:'start'}),180);
    else if(button.dataset.view==='monthly')setTimeout(()=>$('monthly')?.scrollIntoView({behavior:'smooth',block:'start'}),180);
  }));

  // Meal ratings
  document.querySelectorAll('[data-meal-rating]').forEach(b=>b.addEventListener('click',()=>{mealStars=Number(b.dataset.mealRating);document.querySelectorAll('[data-meal-rating]').forEach(s=>s.classList.toggle('selected',Number(s.dataset.mealRating)<=mealStars));}));
  $('submitMealRating').addEventListener('click',()=>{const review=$('mealReview').value.trim();if(!mealStars){$('mealRatingMessage').textContent='Please choose a star rating.';return;}const entries=read(FEEDBACK_KEY,[]);entries.unshift({type:'Meal rating',meal:$('ratedMeal').value,dish:$('ratedDish').value.trim()||$('ratedMeal').value,rating:mealStars,review:review||'No comment',date:new Date().toLocaleString(),timestamp:new Date().toISOString()});write(FEEDBACK_KEY,entries);$('mealRatingMessage').textContent='Thanks! Rating saved in this browser demo.';renderStats();$('mealReview').value='';mealStars=0;document.querySelectorAll('[data-meal-rating]').forEach(s=>s.classList.remove('selected'));});

  function renderPollResults(){const votes=read(POLL_KEY,{'Jeera rice':0,'Lemon rice':0}),total=votes['Jeera rice']+votes['Lemon rice'];$('pollResults').classList.remove('hidden');$('pollResults').innerHTML=['Jeera rice','Lemon rice'].map(o=>{const pct=total?Math.round(votes[o]/total*100):0;return `<div class="poll-result-row"><div class="poll-result-label"><span>${o}</span><strong>${pct}% · ${votes[o]} votes</strong></div><div class="poll-bar"><span style="width:${pct}%"></span></div></div>`;}).join('');}
  $('votePoll').addEventListener('click',()=>{const choice=document.querySelector('input[name="ricePoll"]:checked');if(!choice){$('pollMessage').textContent='Choose an option first.';return;}if(localStorage.getItem(VOTED_KEY)){$('pollMessage').textContent='You have already voted on this browser.';renderPollResults();return;}const votes=read(POLL_KEY,{'Jeera rice':0,'Lemon rice':0});votes[choice.value]=(votes[choice.value]||0)+1;write(POLL_KEY,votes);localStorage.setItem(VOTED_KEY,'yes');$('pollMessage').textContent='Your vote has been counted on this device.';renderPollResults();});

  const starterComplaints=[{id:1,category:'Food quality',title:'Lunch dal was too watery',description:'Could the consistency be checked for the next few lunches?',upvotes:12,downvotes:0,status:'Under review'},{id:2,category:'Hygiene',title:'More regular table cleaning',description:'Some tables need cleaning between meal batches.',upvotes:8,downvotes:0,status:'Open'},{id:3,category:'Meal timings',title:'Dinner queue gets long',description:'Could serving counters be managed to reduce waiting?',upvotes:5,downvotes:0,status:'Open'}];
  function getComplaints(){return read(COMPLAINT_KEY,starterComplaints).map(c=>({...c,upvotes:c.upvotes??c.votes??0,downvotes:c.downvotes??0}));}
  function renderComplaints(){const list=getComplaints(),myVotes=read(VOTE_KEY,{});renderStats();$('complaintList').innerHTML=list.length?list.map(c=>{const mine=myVotes[c.id]||'';return `<article class="complaint-item"><div class="vote-stack"><button class="complaint-vote ${mine==='up'?'vote-selected':''}" data-vote="up" data-id="${c.id}" aria-label="Agree with complaint">▲<span>${c.upvotes}</span></button><button class="complaint-vote downvote ${mine==='down'?'vote-selected':''}" data-vote="down" data-id="${c.id}" aria-label="Disagree with complaint">▼<span>${c.downvotes}</span></button></div><div class="complaint-content"><div class="complaint-title">${safe(c.title)}</div><div class="complaint-meta">${safe(c.category)} · Community complaint</div><div class="complaint-desc">${safe(c.description)}</div>${c.image?`<img class="complaint-attachment" src="${safe(c.image)}" alt="Photo attached to complaint">`:''}<span class="complaint-status" data-status="${safe(c.status||'Open')}">${safe(c.status||'Open')}</span></div></article>`;}).join(''):'<p class="complaint-empty">No complaints yet. You can be the first to raise one.</p>';
    $('complaintList').querySelectorAll('[data-vote]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.id,type=b.dataset.vote,votes=read(VOTE_KEY,{}),previous=votes[id]||'',updated=getComplaints().map(c=>{if(String(c.id)!==String(id))return c;if(previous==='up')c.upvotes=Math.max(0,c.upvotes-1);if(previous==='down')c.downvotes=Math.max(0,c.downvotes-1);if(previous!==type){if(type==='up')c.upvotes++;else c.downvotes++;}return c;});votes[id]=previous===type?'':type;write(VOTE_KEY,votes);write(COMPLAINT_KEY,updated);renderComplaints();}));}
  $('complaintImage').addEventListener('change',()=>{const file=$('complaintImage').files[0];selectedComplaintImage='';$('complaintImagePreview').classList.add('hidden');$('complaintImagePreview').innerHTML='';if(!file)return;if(!file.type.startsWith('image/')||file.size>5*1024*1024){$('complaintMessage').textContent='Choose an image under 5 MB.';$('complaintImage').value='';return;}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,900/img.width),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);selectedComplaintImage=canvas.toDataURL('image/jpeg',.72);$('complaintImagePreview').innerHTML=`<img src="${selectedComplaintImage}" alt="Preview"><span>Photo attached</span>`;$('complaintImagePreview').classList.remove('hidden');};img.src=reader.result;};reader.readAsDataURL(file);});
  $('submitComplaint').addEventListener('click',()=>{const description=$('complaintText').value.trim();if(description.length<8){$('complaintMessage').textContent='Please describe the issue in a few words.';return;}const list=getComplaints();list.unshift({id:Date.now(),category:$('complaintCategory').value,title:description.length>55?description.slice(0,52)+'…':description,description,image:selectedComplaintImage,upvotes:0,downvotes:0,status:'Open'});write(COMPLAINT_KEY,list);$('complaintText').value='';$('complaintImage').value='';selectedComplaintImage='';$('complaintImagePreview').classList.add('hidden');$('complaintMessage').textContent='Complaint posted in this browser demo.';renderComplaints();});renderComplaints();

  // Admin weekly menu editor: edits go to a draft and reach students only when published
  const COMMON_DAY='__common__';let draft={week:clone(weeklyMenu),common:clone(commonMenu)},editing=-1;
  days.forEach(day=>$('adminDay').add(new Option(day,day)));$('adminDay').add(new Option('Every day (common items)',COMMON_DAY));
  const draftList=()=>{const day=$('adminDay').value,meal=$('adminMeal').value,src=day===COMMON_DAY?draft.common:(draft.week[day]=draft.week[day]||{});return src[meal]=src[meal]||[];};
  const menuNote=(t,warn)=>{$('adminMenuMessage').textContent=t;$('adminMenuMessage').classList.toggle('is-warn',!!warn);};
  const markDirty=()=>menuNote('You have unpublished changes. Press “Publish menu updates” to show them to students.',true);
  function renderDishEditor(){const list=draftList();
    $('adminDishList').innerHTML=list.length?list.map((dish,i)=>editing===i
      ?`<div class="admin-dish-row editing"><input class="admin-input" id="editDishInput" value="${safe(dish)}" aria-label="Edit dish"><span class="dish-actions"><button type="button" data-save-dish="${i}">Save</button><button type="button" data-cancel-dish>Cancel</button></span></div>`
      :`<div class="admin-dish-row"><span>${safe(dish)}</span><span class="dish-actions"><button type="button" data-edit-dish="${i}">Edit</button><button type="button" data-remove-dish="${i}">Remove</button></span></div>`).join(''):'<div class="admin-empty">No dishes for this meal.</div>';
    const box=$('adminDishList');
    box.querySelectorAll('[data-edit-dish]').forEach(b=>b.addEventListener('click',()=>{editing=Number(b.dataset.editDish);renderDishEditor();$('editDishInput')?.focus();}));
    box.querySelectorAll('[data-remove-dish]').forEach(b=>b.addEventListener('click',()=>{list.splice(Number(b.dataset.removeDish),1);editing=-1;markDirty();renderDishEditor();}));
    box.querySelectorAll('[data-save-dish]').forEach(b=>b.addEventListener('click',()=>{const v=$('editDishInput').value.trim();if(!v){menuNote('A dish name cannot be empty.',true);return;}list[Number(b.dataset.saveDish)]=v;editing=-1;markDirty();renderDishEditor();}));
    box.querySelectorAll('[data-cancel-dish]').forEach(b=>b.addEventListener('click',()=>{editing=-1;renderDishEditor();}));
    $('editDishInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')box.querySelector('[data-save-dish]').click();if(e.key==='Escape'){editing=-1;renderDishEditor();}});}
  const changeSelection=()=>{editing=-1;renderDishEditor();};
  $('adminDay').addEventListener('change',changeSelection);$('adminMeal').addEventListener('change',changeSelection);
  function addDish(){const input=$('newDish'),dish=input.value.trim();if(!dish){menuNote('Enter a dish name first.',true);return;}draftList().push(dish);input.value='';markDirty();renderDishEditor();}
  $('addDish').addEventListener('click',addDish);$('newDish').addEventListener('keydown',e=>{if(e.key==='Enter')addDish();});
  $('saveMenu').addEventListener('click',()=>{weeklyMenu=clone(draft.week);commonMenu=clone(draft.common);write(MENU_KEY,weeklyMenu);write(COMMON_KEY,commonMenu);editing=-1;renderDishEditor();renderMeal(currentMeal);renderWeeklyMenu();showDateMenu($('menuDatePicker').value);menuNote('Published! Students now see the updated menu.',false);});
  $('discardMenu').addEventListener('click',()=>{draft={week:clone(weeklyMenu),common:clone(commonMenu)};editing=-1;renderDishEditor();menuNote('Unpublished changes discarded.',false);});
  $('resetMenu').addEventListener('click',()=>{draft={week:clone(originalWeek),common:clone(common)};editing=-1;renderDishEditor();markDirty();});
  renderDishEditor();

  // Import a full weekly menu from JSON or CSV (day,meal,dish).
  $('uploadWeeklyMenu').addEventListener('click',async()=>{
    const file=$('weeklyMenuFile').files[0],msg=$('bulkMenuMessage');
    if(!file){msg.textContent='Choose a JSON or CSV menu file first.';return;}
    try{
      const raw=await file.text(); let imported={};
      if(file.name.toLowerCase().endsWith('.json')) imported=JSON.parse(raw);
      else {
        const rows=raw.split(/\r?\n/).filter(Boolean).slice(1);
        for(const row of rows){const [day,meal,...dishParts]=row.split(',');const dish=dishParts.join(',').trim();const d=(day||'').trim(),m=(meal||'').trim().toLowerCase();
          if(!days.includes(d)||!meals.includes(m)||!dish)continue;
          imported[d]??={};imported[d][m]??=[];imported[d][m].push(dish);
        }
      }
      const next={};
      for(const day of days){if(!imported[day])throw new Error(`Missing ${day} in the uploaded menu.`);next[day]={};for(const meal of meals){const list=imported[day][meal];if(!Array.isArray(list)||!list.length)throw new Error(`Add at least one ${meal} dish for ${day}.`);next[day][meal]=list.map(x=>String(x).trim()).filter(Boolean);}}
      draft.week=next;editing=-1;renderDishEditor();markDirty();msg.textContent='Weekly menu imported into the editor. Press “Publish menu updates” to make it live.';
    }catch(err){msg.textContent=err.message||'Could not read this menu file. Check the JSON/CSV format.';msg.classList.add('is-warn');}
  });

  // Meal timing admin controls
  function renderTimingFields(){$('adminTimingFields').innerHTML=meals.map(m=>`<div class="timing-row"><strong>${mealNames[m]}</strong><label>Opens<input type="time" id="${m}Start" value="${timings[m].start}"></label><label>Closes<input type="time" id="${m}End" value="${timings[m].end}"></label></div>`).join('');}
  renderTimingFields();$('saveTimings').addEventListener('click',()=>{for(const m of meals){const start=$(`${m}Start`).value,end=$(`${m}End`).value;if(!start||!end||timeMinutes(end)<=timeMinutes(start)){$('timingMessage').textContent=`Check ${mealNames[m]} timing: closing must be after opening.`;return;}timings[m]={start,end};}write(TIMING_KEY,timings);$('timingMessage').textContent='Meal timings updated in this browser.';renderMeal(currentMeal);updateMealClock();});

  $('resetTimings').addEventListener('click',()=>{timings=clone(defaultTimings);renderTimingFields();$('timingMessage').textContent='Default timings restored in the form. Press “Save meal timings” to apply.';});

  // Specials: admin-managed cards rendered on the student Home tab.
  const SPECIAL_KEY='hallbite-specials-v1';
  const starterSpecials=[{id:'new-year-2027',title:'New Year Special',dish:'Hyderabadi Veg Dum Biryani',description:'Aromatic basmati rice layered with vegetables, mint and traditional spices.',date:'2027-01-01',image:'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=1000&q=85'}];
  function renderSpecials(){const list=read(SPECIAL_KEY,starterSpecials);$('studentSpecials').innerHTML=list.length?list.map(x=>`<article class="home-special-card"><img src="${safe(x.image)}" alt="${safe(x.dish)}"><div><span class="special-pill">${safe(x.title)}</span><h3>${safe(x.dish)}</h3><p>${safe(x.description)}</p><strong>${x.date?new Date(x.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'Special menu'}</strong></div></article>`).join(''):'<p class="admin-empty">No specials announced right now.</p>';
    $('adminSpecialList').innerHTML=list.length?list.map(x=>`<div class="admin-review-row special-admin-row"><div><strong>${safe(x.title)}</strong><div>${safe(x.dish)} · ${safe(x.date||'No date')}</div></div><button type="button" class="mini-danger" data-delete-special="${safe(x.id)}">Delete</button></div>`).join(''):'<p class="admin-empty">No specials added yet.</p>';
    $('adminSpecialList').querySelectorAll('[data-delete-special]').forEach(b=>b.addEventListener('click',()=>{write(SPECIAL_KEY,read(SPECIAL_KEY,starterSpecials).filter(x=>String(x.id)!==b.dataset.deleteSpecial));renderSpecials();renderAdmin();}));}
  $('addAdminSpecial').addEventListener('click',()=>{const title=$('specialAdminTitle').value.trim(),dish=$('specialAdminDish').value.trim(),description=$('specialAdminDescription').value.trim(),date=$('specialAdminDate').value,image=$('specialAdminImage').value.trim();const msg=$('specialAdminMessage');if(!title||!dish||!description||!date||!image){msg.textContent='Complete all fields before adding a special.';return;}const list=read(SPECIAL_KEY,starterSpecials);list.unshift({id:Date.now(),title,dish,description,date,image});write(SPECIAL_KEY,list);['specialAdminTitle','specialAdminDish','specialAdminDescription','specialAdminDate','specialAdminImage'].forEach(id=>$(id).value='');msg.textContent='Special added to the student Home tab.';renderSpecials();});renderSpecials();

  // Notices: admin publishes, student panel renders the same local data
  function renderNotices(){const notices=read(NOTICE_KEY,[]);$('studentNotices').innerHTML=notices.length?notices.map(n=>`<article class="notice-card"><div class="notice-symbol mint">✦</div><div><div class="notice-meta">MESS UPDATE <span>·</span> ${safe(n.date)}</div><h3>${safe(n.title)}</h3><p>${safe(n.body)}</p></div></article>`).join(''):'<p class="admin-empty">No new notices right now.</p>';
    $('adminNotices').innerHTML=notices.length?notices.map((n,i)=>`<div class="admin-review-row"><strong>${safe(n.title)}</strong><div>${safe(n.body)}</div><small>${safe(n.date)}</small><button type="button" class="mini-danger" data-del-notice="${i}">Delete</button></div>`).join(''):'<p class="admin-empty">No notices published yet.</p>';
    $('adminNotices').querySelectorAll('[data-del-notice]').forEach(b=>b.addEventListener('click',()=>{const list=read(NOTICE_KEY,[]);list.splice(Number(b.dataset.delNotice),1);write(NOTICE_KEY,list);renderNotices();renderAdmin();}));}
  $('publishNotice').addEventListener('click',()=>{const title=$('noticeTitle').value.trim(),body=$('noticeBody').value.trim(),msg=$('noticeMessage');if(!title||!body){msg.textContent='Enter both a title and a message.';return;}const notices=read(NOTICE_KEY,[]);notices.unshift({title,body,date:new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})});write(NOTICE_KEY,notices);$('noticeTitle').value='';$('noticeBody').value='';msg.textContent='Notice published. Students can see it now.';renderNotices();renderAdmin();});renderNotices();

  const starText=n=>'★'.repeat(n)+'☆'.repeat(5-n);
  function openLightbox(src){let box=$('photoLightbox');if(!box){box=document.createElement('div');box.id='photoLightbox';box.className='lightbox hidden';box.innerHTML='<button type="button" class="lightbox-close" aria-label="Close photo">×</button><img alt="Complaint photo, full size">';document.body.appendChild(box);box.addEventListener('click',e=>{if(e.target===box||e.target.classList.contains('lightbox-close'))box.classList.add('hidden');});document.addEventListener('keydown',e=>{if(e.key==='Escape')box.classList.add('hidden');});}box.querySelector('img').src=src;box.classList.remove('hidden');}
  function renderAdmin(){
    const all=getComplaints(),feedback=read(FEEDBACK_KEY,[]).filter(f=>f.rating),notices=read(NOTICE_KEY,[]);
    const openCount=all.filter(c=>(c.status||'Open')!=='Resolved').length,avg=feedback.length?feedback.reduce((s,f)=>s+f.rating,0)/feedback.length:0;
    const poll=read(POLL_KEY,{'Jeera rice':0,'Lemon rice':0}),total=poll['Jeera rice']+poll['Lemon rice'];
    const today=read(ATTENDANCE_KEY,{})[new Date().toLocaleDateString('en-CA')]||{},had=Object.values(today).filter(v=>v==='had').length;
    // Overview cards
    $('adminOverview').innerHTML=[
      [openCount,'Open complaints',`${all.length-openCount} resolved · ${all.length} total`],
      [feedback.length?avg.toFixed(1)+' / 5':'—','Average rating',`${feedback.length} meal rating${feedback.length===1?'':'s'}`],
      [total,'Poll votes',total?(poll['Jeera rice']===poll['Lemon rice']?'Tied':(poll['Jeera rice']>poll['Lemon rice']?'Jeera rice':'Lemon rice')+' leads'):'No votes yet'],
      [notices.length,'Notices live',notices[0]?safe(notices[0].title):'None published'],
      [`${had}/${meals.length}`,'Meals marked today','Student attendance check-ins']
    ].map(([b,l,s])=>`<div class="overview-tile"><b>${b}</b><span>${l}</span><small>${s}</small></div>`).join('');
    // Complaints with photo preview + status
    const filter=$('adminComplaintFilter').value,shown=all.filter(c=>filter==='All'||(c.status||'Open')===filter);
    $('adminComplaints').innerHTML=shown.length?shown.map(c=>{const st=c.status||'Open';return `<div class="admin-complaint-row"><div class="admin-complaint-main"><strong>${safe(c.title)}</strong><small>${safe(c.category)} · ▲ ${c.upvotes} · ▼ ${c.downvotes}${c.image?' · 📷 photo attached':''}</small>${c.description&&c.description!==c.title?`<p class="admin-complaint-desc">${safe(c.description)}</p>`:''}${c.image?`<button type="button" class="photo-thumb" data-photo="${c.id}" aria-label="View complaint photo"><img class="admin-complaint-photo" src="${safe(c.image)}" alt="Complaint photo"><span>Tap to enlarge</span></button>`:''}</div><div class="status-wrap"><span class="complaint-status" data-status="${safe(st)}">${safe(st)}</span><select data-complaint-status="${c.id}" aria-label="Change complaint status"><option ${st==='Open'?'selected':''}>Open</option><option ${st==='Under review'?'selected':''}>Under review</option><option ${st==='Resolved'?'selected':''}>Resolved</option></select></div></div>`;}).join(''):'<p class="admin-empty">No complaints to show.</p>';
    $('adminComplaints').querySelectorAll('[data-complaint-status]').forEach(s=>s.addEventListener('change',()=>{const id=s.dataset.complaintStatus;write(COMPLAINT_KEY,getComplaints().map(c=>String(c.id)===String(id)?{...c,status:s.value}:c));renderComplaints();renderAdmin();}));
    $('adminComplaints').querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{const c=getComplaints().find(x=>String(x.id)===b.dataset.photo);if(c&&c.image)openLightbox(c.image);}));
    // Ratings
    const dist=[5,4,3,2,1].map(n=>[n,feedback.filter(f=>f.rating===n).length]),perMeal={};feedback.forEach(f=>{const k=f.meal||'Other';(perMeal[k]=perMeal[k]||[]).push(f.rating);});
    $('adminRatingSummary').innerHTML=feedback.length?`<div class="rating-summary"><div class="rating-big"><b>${avg.toFixed(1)}</b><span>${starText(Math.round(avg))}</span><small>${feedback.length} rating${feedback.length===1?'':'s'}</small></div><div class="rating-bars">${dist.map(([n,c])=>`<div class="rating-bar-row"><span>${n}★</span><div class="admin-poll-bar"><span style="width:${c/feedback.length*100}%"></span></div><em>${c}</em></div>`).join('')}</div></div><div class="per-meal">${Object.entries(perMeal).map(([m,r])=>`<span class="meal-chip">${safe(m)} · ${(r.reduce((a,b)=>a+b,0)/r.length).toFixed(1)} (${r.length})</span>`).join('')}</div>`:'';
    $('adminFeedback').innerHTML=feedback.length?feedback.slice(0,25).map(f=>`<div class="admin-review-row"><strong>${starText(f.rating)} · ${safe(f.type||'Feedback')} · ${safe(f.date)}</strong><div>${f.meal?safe(f.meal)+' — ':''}${safe(f.review)}</div></div>`).join(''):'<p class="admin-empty">No meal ratings submitted on this browser yet.</p>';
    // Poll
    $('adminPollResults').innerHTML=['Jeera rice','Lemon rice'].map(o=>`<div class="admin-poll-line"><span>${o}</span><b>${poll[o]} vote${poll[o]===1?'':'s'} · ${total?Math.round(poll[o]/total*100):0}%</b></div><div class="admin-poll-bar"><span style="width:${total?poll[o]/total*100:0}%"></span></div>`).join('')+`<p>${total} total vote${total===1?'':'s'} on this device</p>`;
    const cutoff=Date.now()-7*24*60*60*1000,byDish={};
    feedback.forEach(f=>{const ts=f.timestamp?Date.parse(f.timestamp):NaN;if(!Number.isFinite(ts)||ts<cutoff)return;const dish=(f.dish||f.meal||'Unspecified dish').trim();(byDish[dish]??=[]).push(Number(f.rating));});
    const ranked=Object.entries(byDish).map(([dish,ratings])=>({dish,avg:ratings.reduce((a,b)=>a+b,0)/ratings.length,count:ratings.length})).sort((a,b)=>b.avg-a.avg).slice(0,6);
    $('weeklyDishChart').innerHTML=ranked.length?ranked.map(x=>`<div class="weekly-chart-row"><div class="weekly-chart-label"><strong>${safe(x.dish)}</strong><span>${x.avg.toFixed(1)} / 5 · ${x.count} rating${x.count===1?'':'s'}</span></div><div class="weekly-chart-track"><span style="width:${x.avg/5*100}%"></span></div></div>`).join(''):'<p class="admin-empty">No ratings from the last seven days yet. New ratings will appear here automatically.</p>';
  }
  $('adminComplaintFilter').addEventListener('change',renderAdmin);
  renderAdmin();renderStats();
})();
