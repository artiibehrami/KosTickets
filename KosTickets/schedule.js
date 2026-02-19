// schedule.js - schedule & seatmap logic (standalone)
// Works with same localStorage dataset seeded on the home page.
// Keys used:
//   kostickets_demo_items_v1      - items (from home)
//   kostickets_seats_v1          - seat state per schedule (object)
//   kostickets_holds_v1          - transient holds (array)
//   kostickets_bookings_v1       - confirmed bookings (array)

const ITEM_KEY = 'kostickets_demo_items_v1';
const SEATS_KEY = 'kostickets_seats_v1';
const HOLDS_KEY = 'kostickets_holds_v1';
const BOOKINGS_KEY = 'kostickets_bookings_v1';
const HOLD_DURATION_MIN = 10; // minutes

// Notification system
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed; top: 20px; right: 20px; padding: 16px 24px;
    background: ${type === 'error' ? '#fee2e2' : type === 'success' ? '#dcfce7' : '#e0f2fe'};
    color: ${type === 'error' ? '#dc2626' : type === 'success' ? '#16a34a' : '#0ea5e9'};
    border-radius: 8px; box-shadow: 0 8px 24px rgba(12,18,31,0.06); z-index: 1000;
    animation: slideIn 0.3s ease; max-width: 300px;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

// helper: read query string param
function qs(name){
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

// ensure structures exist
function ensureStorage() {
  if(!localStorage.getItem(SEATS_KEY)) localStorage.setItem(SEATS_KEY, JSON.stringify({}));
  if(!localStorage.getItem(HOLDS_KEY)) localStorage.setItem(HOLDS_KEY, JSON.stringify([]));
  if(!localStorage.getItem(BOOKINGS_KEY)) localStorage.setItem(BOOKINGS_KEY, JSON.stringify([]));
}
ensureStorage();

// clean expired holds on load
function cleanExpiredHolds(){
  const holds = JSON.parse(localStorage.getItem(HOLDS_KEY) || '[]');
  const seats = JSON.parse(localStorage.getItem(SEATS_KEY) || '{}');
  const now = Date.now();
  let changed = false;
  const remaining = holds.filter(h=>{
    if(h.expires_at <= now){
      // release held seats
      if(seats[h.scheduleKey]){
        h.seats.forEach(sCode=>{
          if(seats[h.scheduleKey][sCode] && seats[h.scheduleKey][sCode].status === 'held') {
            seats[h.scheduleKey][sCode].status = 'available';
            changed = true;
          }
        });
      }
      return false; // drop this hold
    }
    return true;
  });
  if(changed) localStorage.setItem(SEATS_KEY, JSON.stringify(seats));
  localStorage.setItem(HOLDS_KEY, JSON.stringify(remaining));
}
cleanExpiredHolds();

// get item by id (from home seed or storage)
function getItemById(id){
  const all = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  return all.find(x=>x.id === id);
}

// create mock departure times for the item (multiple)
function createDepartures(item){
  // For events, show different start times (e.g., different days/times)
  // For flights/buses, show different departure times same day
  const baseDate = item.date || new Date().toISOString().slice(0,10);
  const times = [];
  if(item.type === 'event'){
    // 3 dates: day-1, day, day+1
    const d = new Date(baseDate);
    [-1,0,1].forEach(offset=>{
      const dt = new Date(d); dt.setDate(d.getDate() + offset);
      dt.setHours(19, 0, 0, 0);
      times.push({ id: item.id + '-t' + offset, at: dt.toISOString(), label: dt.toLocaleString() });
    });
  } else {
    // create 4 times same day
    const d = new Date(baseDate);
    [8,11,15,19].forEach(h=>{
      const dt = new Date(d); dt.setHours(h, 30, 0, 0);
      times.push({ id: item.id + '-t' + h, at: dt.toISOString(), label: dt.toLocaleString() });
    });
  }
  return times;
}

// seat map generators per type (realistic-ish)
function generateSeatMapFor(scheduleKey, item){
  // scheduleKey is a unique key per item+departure (we'll use it as object key)
  const seatsState = JSON.parse(localStorage.getItem(SEATS_KEY) || '{}');
  if(seatsState[scheduleKey]) return seatsState[scheduleKey]; // already generated

  let map = {};
  if(item.type === 'bus'){
    // 10 rows, layout: [A,B] aisle [C,D] (4 seats per row)
    let seatNumber = 1;
    for(let r=1;r<=10;r++){
      ['A','B','C','D'].forEach((col, ci)=>{
        const code = `${r}${col}`;
        map[code] = { code, row:r, col:ci, status: Math.random() < 0.08 ? 'sold' : 'available', price: item.price + (col === 'A' || col === 'D' ? 1 : 0) };
        seatNumber++;
      });
    }
  } else if(item.type === 'flight'){
    // 20 rows, layout: ABC DEF (3+aisle+3) typical economy
    for(let r=1;r<=20;r++){
      ['A','B','C','D','E','F'].forEach((col, ci)=>{
        const code = `${r}${col}`;
        const soldChance = r <= 2 ? 0.5 : (Math.random() < 0.07);
        map[code] = { code, row:r, col:ci, status: soldChance ? 'sold' : 'available', price: item.price + (col === 'A' || col === 'F' ? 15 : (col === 'B' || col === 'E' ? 8 : 0)) };
      });
    }
  } else { // event
    // Reserved seating: grid 12 rows x 20 columns labelled like R1C1
    for(let r=1;r<=12;r++){
      for(let c=1;c<=20;c++){
        const code = `R${r}C${c}`;
        map[code] = { code, row:r, col:c, status: Math.random() < 0.03 ? 'sold' : 'available', price: item.price + (r<=3 ? 10 : (r<=7 ? 5 : 0)) };
      }
    }
  }

  seatsState[scheduleKey] = map;
  localStorage.setItem(SEATS_KEY, JSON.stringify(seatsState));
  return map;
}

// render item header & info
function renderItemHeader(item){
  const area = document.getElementById('itemTitleArea');
  area.innerHTML = `
    <h2>${item.title}</h2>
    <p class="muted">${item.type.toUpperCase()} • ${item.date || '—'} ${item.from ? ' • ' + item.from + ' → ' + item.to : ''} ${item.venue ? ' • ' + item.venue : ''}</p>
  `;

  const infoCard = document.getElementById('infoCard');
  infoCard.innerHTML = `
    <h3>${item.title}</h3>
    <p class="muted">${item.type.toUpperCase()} • Base price from <strong>${item.price} €</strong></p>
    <p style="margin-top:8px;">Seats total: ${item.seats_total || '—'}</p>
    <p style="margin-top:8px;color:var(--muted)">Select a departure on the left, then choose seats on the map.</p>
  `;
}

// render departure times
function renderDepartures(times, scheduleKeyCallback){
  const list = document.getElementById('timesList');
  list.innerHTML = '';
  times.forEach(t=>{
    const el = document.createElement('div');
    el.className = 'times-list-item';
    el.innerHTML = `<div><strong>${new Date(t.at).toLocaleString()}</strong></div>`;
    const btn = document.createElement('button');
    btn.textContent = 'Select';
    btn.onclick = ()=>{
      // when user selects a time, we generate seatmap and display
      const scheduleKey = t.id; // unique key per departure
      scheduleKeyCallback(scheduleKey, t);
      // highlight selected
      Array.from(document.querySelectorAll('.times-list-item')).forEach(n=>n.style.borderColor = '#f1f5f9');
      el.style.borderColor = 'rgba(11,118,239,0.2)';
    };
    el.appendChild(btn);
    list.appendChild(el);
  });
}

// render seat map for a scheduleKey
let CURRENT = { scheduleKey: null, item: null, seatMap: {}, selected: new Set() };

function renderSeatMap(scheduleKey, item){
  // ensure seat map exists
  const generated = generateSeatMapFor(scheduleKey, item);
  CURRENT.scheduleKey = scheduleKey;
  CURRENT.item = item;
  CURRENT.seatMap = generated;
  CURRENT.selected = new Set();

  const wrap = document.getElementById('seatMapWrap');
  const legend = document.getElementById('seatLegend');
  legend.innerHTML = `
    <span class="dot available"></span> Available
    <span class="dot selected" style="margin-left:10px"></span> Selected
    <span class="dot held" style="margin-left:10px"></span> Held
    <span class="dot sold" style="margin-left:10px"></span> Sold
  `;

  // build grid differently depending on type
  wrap.innerHTML = '';
  if(item.type === 'bus'){
    // grid 10 rows x (left 2 + gap + right 2)
    const rows = 10;
    const cols = 5; // using 5 columns where col 3 is aisle (empty)
    const grid = document.createElement('div');
    grid.className = 'seatmap';
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;

    for(let r=1;r<=rows;r++){
      ['A','B','','C','D'].forEach(col=>{
        if(col === ''){
          const empty = document.createElement('div'); empty.className = 'seat empty'; empty.setAttribute('aria-hidden','true');
          grid.appendChild(empty);
        } else {
          const code = `${r}${col}`;
          const s = generated[code];
          const el = renderSeatElement(s, scheduleKey);
          grid.appendChild(el);
        }
      });
    }
    wrap.appendChild(grid);
  } else if(item.type === 'flight'){
    // rows 1..20 with 6 seats each: A B C  _  D E F  (with aisle gap)
    const rows = 20;
    const cols = 7; // 3 + gap + 3
    const grid = document.createElement('div');
    grid.className = 'seatmap';
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    for(let r=1;r<=rows;r++){
      ['A','B','C','','D','E','F'].forEach(col=>{
        if(col === ''){
          const empty = document.createElement('div'); empty.className = 'seat empty'; empty.setAttribute('aria-hidden','true');
          grid.appendChild(empty);
        } else {
          const code = `${r}${col}`;
          const s = generated[code];
          const el = renderSeatElement(s, scheduleKey);
          grid.appendChild(el);
        }
      });
    }
    wrap.appendChild(grid);
  } else {
    // event: create rows x cols grid
    // determine cols from map keys (we used 20 cols)
    const rows = 12;
    const cols = 20;
    const grid = document.createElement('div');
    grid.className = 'seatmap';
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    for(let r=1;r<=rows;r++){
      for(let c=1;c<=cols;c++){
        const code = `R${r}C${c}`;
        const s = generated[code];
        const el = renderSeatElement(s, scheduleKey);
        grid.appendChild(el);
      }
    }
    wrap.appendChild(grid);
  }
  updateSummaryUI();
}

// helper to render single seat element
function renderSeatElement(s, scheduleKey){
  const el = document.createElement('button');
  el.className = 'seat';
  if(!s) { el.classList.add('empty'); el.disabled = true; return el; }
  el.setAttribute('data-code', s.code);
  el.title = `${s.code} — ${s.price} € — ${s.status}`;
  // classes for status
  if(s.status === 'sold') el.classList.add('sold');
  if(s.status === 'held') el.classList.add('held');
  // content
  el.innerHTML = `<div>${s.code}</div><small>${s.price}€</small>`;
  if(s.status !== 'sold' && s.status !== 'held'){
    el.addEventListener('click', () => {
      toggleSelectSeat(s.code);
      el.classList.toggle('selected', CURRENT.selected.has(s.code));
      updateSummaryUI();
    });
  } else {
    // allow clicking a 'held' seat if it's held by current user? For now treat as not selectable
    el.disabled = true;
  }
  return el;
}

function toggleSelectSeat(code){
  if(CURRENT.selected.has(code)){
    CURRENT.selected.delete(code);
  } else {
    // prevent selecting sold or held
    const s = CURRENT.seatMap[code];
    if(!s || s.status === 'sold' || s.status === 'held') return;
    CURRENT.selected.add(code);
  }
}

// update summary UI
function updateSummaryUI(){
  const count = CURRENT.selected.size;
  let total = 0;
  CURRENT.selected.forEach(code=>{
    const s = CURRENT.seatMap[code];
    if(s) total += s.price;
  });
  document.getElementById('selCount').textContent = count;
  document.getElementById('selTotal').textContent = total.toFixed(2);
}

// buy seats immediately (no hold modal)
function buySeatsNow(){
  if(CURRENT.selected.size === 0){
    showNotification('Please select at least one seat first.', 'error');
    return;
  }

  try {
    // create booking record directly
    const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
    const id = 'BK' + Date.now().toString(36).toUpperCase();
    const total = Array.from(CURRENT.selected).reduce((acc,c)=> acc + (CURRENT.seatMap[c]?.price || 0), 0);
    
    const booking = {
      id,
      scheduleKey: CURRENT.scheduleKey,
      itemId: CURRENT.item.id,
      seats: Array.from(CURRENT.selected),
      seatPrices: Array.from(CURRENT.selected).reduce((acc, code) => {
        acc[code] = CURRENT.seatMap[code]?.price || 0;
        return acc;
      }, {}),
      total,
      currency: 'EUR',
      createdAt: new Date().toISOString(),
      status: 'pending',
      departure: CURRENT.selectedDeparture
    };
    
    bookings.push(booking);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

    // mark seats as held until payment is confirmed
    const seatsState = JSON.parse(localStorage.getItem(SEATS_KEY) || '{}');
    if(seatsState[CURRENT.scheduleKey]){
      CURRENT.selected.forEach(code=>{
        if(seatsState[CURRENT.scheduleKey][code]) {
          seatsState[CURRENT.scheduleKey][code].status = 'held';
          seatsState[CURRENT.scheduleKey][code].bookingId = id;
        }
      });
      localStorage.setItem(SEATS_KEY, JSON.stringify(seatsState));
    }

    CURRENT.selected = new Set();
    
    showNotification('Redirecting to checkout...', 'success');
    setTimeout(() => {
      window.location.href = `checkout.html?booking=${encodeURIComponent(id)}`;
    }, 800);
    
  } catch (error) {
    console.error('Error creating booking:', error);
    showNotification('Failed to create booking. Please try again.', 'error');
  }
}

// render only visuals from CURRENT.seatMap to reflect new statuses (keeps selection)
function renderSeatMapVisualOnly(){
  // fast approach: re-run renderSeatMap but preserve selected set (CURRENT.selected)
  renderSeatMap(CURRENT.scheduleKey, CURRENT.item);
  // reapply selected class to selected seats
  CURRENT.selected.forEach(code=>{
    const node = document.querySelector(`[data-code="${code}"]`);
    if(node) node.classList.add('selected');
  });
}

// modal open
function openSummaryModal(holdRecord){
  const modal = document.getElementById('summaryModal');
  modal.setAttribute('aria-hidden','false');
  // fill body
  const body = document.getElementById('modalBody');
  body.innerHTML = '';
  const list = document.createElement('ul');
  list.style.paddingLeft = '18px';
  holdRecord.seats.forEach(code=>{
    const li = document.createElement('li');
    const s = CURRENT.seatMap[code] || {};
    li.textContent = `${code} — ${s.price || '—'} €`;
    list.appendChild(li);
  });
  const total = holdRecord.seats.reduce((acc,c)=> acc + (CURRENT.seatMap[c]?.price || 0), 0);
  body.appendChild(list);
  const ttl = document.createElement('div'); ttl.style.marginTop = '10px'; ttl.innerHTML = `<strong>Total: ${total.toFixed(2)} €</strong>`;
  body.appendChild(ttl);
  // show expiry countdown
  const expiryEl = document.createElement('div'); expiryEl.style.marginTop = '8px'; expiryEl.id = 'modalExpiry';
  body.appendChild(expiryEl);
  startModalCountdown(holdRecord.expires_at);
}

// modal countdown
let modalTimer = null;
function startModalCountdown(expiresAt){
  clearInterval(modalTimer);
  function tick(){
    const now = Date.now();
    const diff = Math.max(0, expiresAt - now);
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    document.getElementById('modalExpiry').textContent = `Hold expires in ${mins}:${secs.toString().padStart(2,'0')}`;
    if(diff <= 0){
      clearInterval(modalTimer);
      closeModal();
      cleanExpiredHolds();
      renderSeatMap(CURRENT.scheduleKey, CURRENT.item);
      alert('Hold expired.');
    }
  }
  tick();
  modalTimer = setInterval(tick, 1000);
}

// close modal
function closeModal(){
  const modal = document.getElementById('summaryModal');
  modal.setAttribute('aria-hidden','true');
  clearInterval(modalTimer);
}

// modal confirm -> create booking and redirect to checkout
function confirmHoldCreateBooking(){
  try {
    // find last hold for this schedule by seats + scheduleKey
    const holds = JSON.parse(localStorage.getItem(HOLDS_KEY) || '[]');
    const selectedArray = Array.from(CURRENT.selected).sort();
    let target = null;
    
    for(let i=holds.length-1;i>=0;i--){
      const h = holds[i];
      if(h.scheduleKey === CURRENT.scheduleKey){
        const arr = (h.seats || []).slice().sort();
        if(JSON.stringify(arr) === JSON.stringify(selectedArray)){ 
          target = h; 
          break; 
        }
      }
    }
    
    if(!target){
      showNotification('No hold found. Please try again.', 'error');
      closeModal();
      renderSeatMap(CURRENT.scheduleKey, CURRENT.item);
      return;
    }

    // Verify hold hasn't expired
    if(target.expires_at <= Date.now()){
      showNotification('Hold has expired. Please select seats again.', 'error');
      closeModal();
      cleanExpiredHolds();
      renderSeatMap(CURRENT.scheduleKey, CURRENT.item);
      return;
    }

    // create booking record with enhanced data
    const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
    const id = 'BK' + Date.now().toString(36).toUpperCase();
    const total = target.seats.reduce((acc,c)=> acc + (CURRENT.seatMap[c]?.price || 0), 0);
    
    const booking = {
      id,
      scheduleKey: target.scheduleKey,
      itemId: CURRENT.item.id,
      seats: target.seats,
      seatPrices: target.seats.reduce((acc, code) => {
        acc[code] = CURRENT.seatMap[code]?.price || 0;
        return acc;
      }, {}),
      total,
      currency: 'EUR',
      createdAt: new Date().toISOString(),
      status: 'pending', // Changed to pending for checkout flow
      departure: CURRENT.selectedDeparture
    };
    
    bookings.push(booking);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

    // mark seats as held (not sold yet) until payment is confirmed
    const seatsState = JSON.parse(localStorage.getItem(SEATS_KEY) || '{}');
    if(seatsState[target.scheduleKey]){
      target.seats.forEach(code=>{
        if(seatsState[target.scheduleKey][code]) {
          seatsState[target.scheduleKey][code].status = 'held';
          seatsState[target.scheduleKey][code].bookingId = id;
        }
      });
      localStorage.setItem(SEATS_KEY, JSON.stringify(seatsState));
    }

    // remove the hold record
    const holdsNew = JSON.parse(localStorage.getItem(HOLDS_KEY) || '[]').filter(h => h.id !== target.id);
    localStorage.setItem(HOLDS_KEY, JSON.stringify(holdsNew));

    // close modal and redirect to checkout
    closeModal();
    CURRENT.selected = new Set();
    
    showNotification('Booking created! Redirecting to checkout...', 'success');
    setTimeout(() => {
      window.location.href = `checkout.html?booking=${encodeURIComponent(id)}`;
    }, 1000);
    
  } catch (error) {
    console.error('Error creating booking:', error);
    showNotification('Failed to create booking. Please try again.', 'error');
  }
}

// reset selection
function resetSelection(){
  CURRENT.selected = new Set();
  renderSeatMap(CURRENT.scheduleKey, CURRENT.item);
}

// render seat map visuals only (helper)
function renderSeatMapVisualOnly(){
  // using the same renderSeatMap function will regenerate; to avoid loops call it
  renderSeatMap(CURRENT.scheduleKey, CURRENT.item);
}

// wire up modal buttons & hold button
document.getElementById('holdBtn').addEventListener('click', buySeatsNow);
document.getElementById('resetBtn').addEventListener('click', ()=>{
  if(confirm('Reset selection?')) resetSelection();
});
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalCancel').addEventListener('click', closeModal);
document.getElementById('modalConfirm').addEventListener('click', confirmHoldCreateBooking);

// main init: read id from query and render
function init(){
  document.getElementById('yearSchedule').textContent = new Date().getFullYear();
  const id = qs('id');
  if(!id) {
    document.getElementById('itemTitleArea').innerHTML = '<p>No item specified. <a href="home.html">Back to home</a></p>';
    return;
  }
  const item = getItemById(id);
  if(!item){
    document.getElementById('itemTitleArea').innerHTML = '<p>Item not found. <a href="home.html">Back to home</a></p>';
    return;
  }
  renderItemHeader(item);
  const deps = createDepartures(item);
  renderDepartures(deps, (scheduleKey, t)=>{
    // when user selects a departure, generate seatmap and render
    // scheduleKey here is unique departure id
    // store scheduleKey on global CURRENT
    // generate seat map if not present
    generateSeatMapFor(scheduleKey, item);
    // load seat map into CURRENT and render
    renderSeatMap(scheduleKey, item);
    // store selected departure info aside for future reference
    CURRENT.selectedDeparture = t;
    // update hold expiry label
    document.getElementById('holdExpiryLabel').textContent = HOLD_DURATION_MIN;
  });

  // if query string also contains a time id param, optionally auto-select it
  const autoTime = qs('time');
  if(autoTime){
    // try to click the matching times item
    setTimeout(()=>{
      const buttons = Array.from(document.querySelectorAll('.times-list-item button'));
      for(const b of buttons){
        const parent = b.parentElement;
        if(parent && parent.textContent.includes(autoTime)) { b.click(); break; }
      }
    }, 300);
  }
}

init();
