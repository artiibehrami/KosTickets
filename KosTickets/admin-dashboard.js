const BOOKING_KEY = 'kostickets_bookings_v1';
const ITEM_KEY = 'kostickets_demo_items_v1';
const ADMIN_KEY = 'kostickets_admin_session_v1';
const ADMIN_CREDS_KEY = 'kostickets_admin_credentials_v1'; // store admin password
const USERS_KEY = 'kostickets_users_v1';

// Get all registered users
function getAllUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

// Count registered users
function countRegisteredUsers() {
  return getAllUsers().length;
}

// Admin authentication with password protection
function ensureAdminCredentials(){
  // initialize credentials storage with default if missing
  const creds = JSON.parse(localStorage.getItem(ADMIN_CREDS_KEY) || '{}');
  if (!creds.password) {
    // default password (can be changed later)
    creds.password = 'admin123';
    localStorage.setItem(ADMIN_CREDS_KEY, JSON.stringify(creds));
  }
  return creds.password;
}

function checkAdminAuth(){
  const adminSession = localStorage.getItem(ADMIN_KEY);
  if(!adminSession){
    // Show login modal instead of alert
    const loginModal = document.getElementById('adminLoginModal');
    if(loginModal) {
      loginModal.style.display = 'flex';
      const loginForm = document.getElementById('adminLoginForm');
      if(loginForm) {
        loginForm.onsubmit = (e) => {
          e.preventDefault();
          const adminPassword = document.getElementById('adminPassword').value;
          const CORRECT_PASSWORD = ensureAdminCredentials();
          
          if(adminPassword === CORRECT_PASSWORD){
            localStorage.setItem(ADMIN_KEY, 'authenticated');
            loginModal.style.display = 'none';
            location.reload(); // Reload to show dashboard
          } else {
            alert('❌ Incorrect password. Try again.');
            document.getElementById('adminPassword').value = '';
            document.getElementById('adminPassword').focus();
          }
        };
        document.getElementById('adminPassword').focus();
      }
    }
    return false;
  }
  return true;
}

// Admin logout
function adminLogout(){
  localStorage.removeItem(ADMIN_KEY);
  window.location.href = 'login.html';
}

function getAllBookings(){ return JSON.parse(localStorage.getItem(BOOKING_KEY)||'[]'); }
function getItemById(id){ return JSON.parse(localStorage.getItem(ITEM_KEY)||'[]').find(x=>x.id===id); }

function renderAnalyticsCards(){
  const container = document.getElementById('analyticsCards');
  const bookings = getAllBookings();
  const items = JSON.parse(localStorage.getItem(ITEM_KEY)||'[]');
  const registeredUsers = getAllUsers();
  
  // Calculate analytics
  const totalBookings = bookings.length;
  const paidBookings = bookings.filter(b => b.status === 'paid').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const totalUsers = registeredUsers.length;
  const activeUsers = registeredUsers.filter(u => u.isActive !== false).length;
  
  // Calculate revenue
  let totalRevenue = 0;
  let todayRevenue = 0;
  const today = new Date().toDateString();
  
  // Calculate unique passengers
  const uniquePassengers = new Set();
  bookings.forEach(booking => {
    if(booking.status === 'paid') {
      const item = getItemById(booking.itemId);
      const price = item ? (booking.total || item.price || 0) : (booking.total || 0);
      totalRevenue += price;
      
      // Check if booking was made today
      const bookingDate = new Date(booking.createdAt || Date.now()).toDateString();
      if(bookingDate === today) {
        todayRevenue += price;
      }
      
      if(booking.passenger && booking.passenger.email) {
        uniquePassengers.add(booking.passenger.email);
      }
    }
  });
  
  // Calculate conversion rate
  const conversionRate = totalBookings > 0 ? Math.round((paidBookings / totalBookings) * 100) : 0;
  
  container.innerHTML = `
    <div class="analytics-card success">
      <h3>Registered Users</h3>
      <div class="value">${totalUsers}</div>
      <div class="change positive">${activeUsers} active users</div>
    </div>
    
    <div class="analytics-card info">
      <h3>Total Bookings</h3>
      <div class="value">${totalBookings}</div>
      <div class="change neutral">All time bookings</div>
    </div>
    
    <div class="analytics-card success">
      <h3>Paid Bookings</h3>
      <div class="value">${paidBookings}</div>
      <div class="change positive">${conversionRate}% conversion rate</div>
    </div>
    
    <div class="analytics-card warning">
      <h3>Pending Payments</h3>
      <div class="value">${pendingBookings}</div>
      <div class="change ${pendingBookings > 0 ? 'negative' : 'positive'}">${pendingBookings > 0 ? 'Needs attention' : 'All caught up!'}</div>
    </div>
    
    <div class="analytics-card success">
      <h3>Total Revenue</h3>
      <div class="value">€${totalRevenue.toFixed(2)}</div>
      <div class="change positive">All time earnings</div>
    </div>
    
    <div class="analytics-card info">
      <h3>Today's Revenue</h3>
      <div class="value">€${todayRevenue.toFixed(2)}</div>
      <div class="change ${todayRevenue > 0 ? 'positive' : 'neutral'}">${todayRevenue > 0 ? 'Great day!' : 'No sales today'}</div>
    </div>
    
    <div class="analytics-card ${conversionRate >= 80 ? 'success' : conversionRate >= 60 ? 'warning' : 'danger'}">
      <h3>Conversion Rate</h3>
      <div class="value">${conversionRate}%</div>
      <div class="change ${conversionRate >= 80 ? 'positive' : conversionRate >= 60 ? 'neutral' : 'negative'}">${conversionRate >= 80 ? 'Excellent!' : conversionRate >= 60 ? 'Good' : 'Needs improvement'}</div>
    </div>
    
    <div class="analytics-card info">
      <h3>Total Passengers</h3>
      <div class="value">${uniquePassengers.size}</div>
      <div class="change neutral">Unique customers</div>
    </div>
  `;
  
  // Render charts after cards
  setTimeout(() => {
    renderCharts();
  }, 100);
}

// Render charts using Canvas API
function renderCharts() {
  const bookings = getAllBookings();
  const items = JSON.parse(localStorage.getItem(ITEM_KEY)||'[]');
  
  // Bookings per day (last 7 days)
  const bookingsChart = document.getElementById('bookingsChart');
  if (bookingsChart) {
    renderBookingsChart(bookingsChart, bookings);
  }
  
  // Revenue trend
  const revenueChart = document.getElementById('revenueChart');
  if (revenueChart) {
    renderRevenueChart(revenueChart, bookings, items);
  }
  
  // Passenger distribution
  const passengersChart = document.getElementById('passengersChart');
  if (passengersChart) {
    renderPassengersChart(passengersChart, bookings);
  }
}

function renderBookingsChart(canvas, bookings) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  
  // Calculate bookings per day for last 7 days
  const days = [];
  const counts = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toDateString();
    days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
    
    const count = bookings.filter(b => {
      const bookingDate = new Date(b.createdAt || Date.now()).toDateString();
      return bookingDate === dateStr;
    }).length;
    counts.push(count);
  }
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Draw grid
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = (height / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  // Draw bars
  const maxCount = Math.max(...counts, 1);
  const barWidth = width / days.length - 10;
  const barSpacing = 10;
  
  ctx.fillStyle = '#0b76ef';
  counts.forEach((count, i) => {
    const barHeight = (count / maxCount) * (height - 40);
    const x = i * (barWidth + barSpacing) + 5;
    const y = height - barHeight - 20;
    
    ctx.fillRect(x, y, barWidth, barHeight);
    
    // Draw value on top
    ctx.fillStyle = '#0f172a';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(count.toString(), x + barWidth / 2, y - 5);
    ctx.fillStyle = '#0b76ef';
  });
  
  // Draw labels
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px Inter';
  days.forEach((day, i) => {
    const x = i * (barWidth + barSpacing) + barWidth / 2 + 5;
    ctx.fillText(day, x, height - 5);
  });
}

function renderRevenueChart(canvas, bookings, items) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  
  // Calculate revenue per day for last 7 days
  const days = [];
  const revenues = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toDateString();
    days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
    
    const revenue = bookings.filter(b => {
      if (b.status !== 'paid') return false;
      const bookingDate = new Date(b.createdAt || Date.now()).toDateString();
      return bookingDate === dateStr;
    }).reduce((sum, b) => {
      const item = items.find(i => i.id === b.itemId);
      return sum + (b.total || item?.price || 0);
    }, 0);
    revenues.push(revenue);
  }
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Draw grid
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = (height / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  // Draw line chart
  const maxRevenue = Math.max(...revenues, 1);
  const pointSpacing = width / (days.length - 1);
  
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 3;
  ctx.beginPath();
  
  revenues.forEach((revenue, i) => {
    const x = i * pointSpacing;
    const y = height - 20 - (revenue / maxRevenue) * (height - 40);
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();
  
  // Draw points
  ctx.fillStyle = '#10b981';
  revenues.forEach((revenue, i) => {
    const x = i * pointSpacing;
    const y = height - 20 - (revenue / maxRevenue) * (height - 40);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  
  // Draw labels
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px Inter';
  days.forEach((day, i) => {
    const x = i * pointSpacing;
    ctx.fillText(day, x, height - 5);
  });
}

function renderPassengersChart(canvas, bookings) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  
  // Calculate status distribution
  const statuses = ['paid', 'pending', 'cancelled'];
  const counts = statuses.map(status => 
    bookings.filter(b => (b.status || 'pending') === status).length
  );
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Draw pie chart
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 3;
  
  const colors = ['#10b981', '#f59e0b', '#ef4444'];
  let startAngle = 0;
  
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  
  counts.forEach((count, i) => {
    const sliceAngle = (count / total) * Math.PI * 2;
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    
    // Draw label
    const labelAngle = startAngle + sliceAngle / 2;
    const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
    const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(count.toString(), labelX, labelY);
    
    startAngle += sliceAngle;
  });
  
  // Draw legend
  ctx.fillStyle = '#0f172a';
  ctx.font = '11px Inter';
  statuses.forEach((status, i) => {
    const y = height - 60 + i * 20;
    ctx.fillStyle = colors[i];
    ctx.fillRect(10, y - 8, 12, 12);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';
    ctx.fillText(status.charAt(0).toUpperCase() + status.slice(1), 28, y);
  });
}

// Dark mode toggle
function initDarkModeToggle() {
  const toggle = document.getElementById('darkModeToggle');
  const icon = document.getElementById('darkModeIcon');
  const text = document.getElementById('darkModeText');
  
  if (!toggle) return;
  
  // Check current theme
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  
  // Update UI
  if (currentTheme === 'dark') {
    icon.textContent = '☀️';
    text.textContent = 'Light Mode';
  } else {
    icon.textContent = '🌙';
    text.textContent = 'Dark Mode';
  }
  
  toggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('kostickets_theme', newTheme);
    
    // Update UI
    if (newTheme === 'dark') {
      icon.textContent = '☀️';
      text.textContent = 'Light Mode';
    } else {
      icon.textContent = '🌙';
      text.textContent = 'Dark Mode';
    }
    
    // Re-render charts with new theme
    setTimeout(() => renderCharts(), 100);
  });
}

function renderAdminDashboard(){
  // Check admin authentication first
  if(!checkAdminAuth()) return;

  document.getElementById('yearAdmin').textContent = new Date().getFullYear();
  renderAnalyticsCards();
  const container = document.getElementById('adminContent');
  const bookings = getAllBookings();

  // Build table with controls if bookings exist
  if(!bookings.length){
    container.innerHTML = '<p>No bookings yet. Use "Create Sample Bookings" to generate test data.</p>';
    return;
  }

  const table = document.createElement('table');
  table.className = 'admin-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>ID</th><th>Item</th><th>Seats</th><th>Passenger</th><th>Status</th><th>Created</th><th>Actions</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;
  const tbody = table.querySelector('tbody');

  bookings.slice().reverse().forEach(b=>{
    const item = getItemById(b.itemId) || { title: 'N/A', type: 'n/a' };
    const tr = document.createElement('tr');
    tr.innerHTML=`
      <td>${b.id}</td>
      <td>${item.title}</td>
      <td>${Array.isArray(b.seats)?b.seats.join(', '):b.seats}</td>
      <td>${b.passenger?b.passenger.name:'-'}</td>
      <td class="status-${b.status}">${(b.status||'unknown').toUpperCase()}</td>
      <td>${new Date(b.createdAt||Date.now()).toLocaleString()}</td>
      <td>
        ${b.status==='pending'?'<button class="action-btn action-pay">Mark Paid</button>':''}
        <button class="action-btn action-ticket">View Ticket</button>
        <button class="action-btn action-delete">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);

    // mark paid button
    const payBtn = tr.querySelector('.action-pay');
    if(payBtn){
      payBtn.addEventListener('click', ()=>{
        b.status='paid';
        b.passenger = b.passenger || {name:'Admin Override', email:'admin@example.com'};
        const all = getAllBookings();
        const idx = all.findIndex(x=>x.id===b.id);
        if(idx>-1){ all[idx]=b; localStorage.setItem(BOOKING_KEY, JSON.stringify(all)); }
        renderAnalyticsCards(); // refresh analytics
        renderAdminDashboard(); // re-render
      });
    }

    // view ticket button
    tr.querySelector('.action-ticket').addEventListener('click', ()=>{
      renderTicketModal(b,item);
    });

    // delete booking
    tr.querySelector('.action-delete').addEventListener('click', ()=>{
      if(!confirm('Delete booking "'+b.id+'"?')) return;
      const all = getAllBookings().filter(x=>x.id!==b.id);
      localStorage.setItem(BOOKING_KEY, JSON.stringify(all));
      renderAnalyticsCards();
      renderAdminDashboard();
    });
  });

  container.innerHTML = '';
  container.appendChild(table);
  // always render/manage user accounts area
  renderUserAccounts();
  initUserCreation();
}

// ----- user management helpers -----
function renderUserAccounts(filter = ''){
  let users = getAllUsers();
  if(filter){
    const term = filter.toLowerCase();
    users = users.filter(u=>
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      (u.role && u.role.toLowerCase().includes(term))
    );
  }
  const container = document.getElementById('userAccounts');
  if(!container) return;
  if(!users.length){
    container.innerHTML = '<p>No users found.</p>';
    return;
  }
  let html = '<table class="admin-table"><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Password</th><th>Role</th><th>Active</th><th>Actions</th></tr></thead><tbody>';
  users.forEach(u=>{
    html += `<tr data-id="${u.id}"><td>${u.id}</td><td>${u.name}</td><td>${u.email}</td><td>${u.password}</td><td>${u.role}</td><td>${u.isActive? 'Yes':'No'}</td><td><button class="action-btn action-edit-user" data-id="${u.id}">Edit</button><button class="action-btn action-delete-user" data-id="${u.id}">Delete</button></td></tr>`;
  });
  html += '</tbody></table>';
  container.innerHTML = html;
  container.querySelectorAll('.action-delete-user').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      if(!confirm('Delete user?')) return;
      const id = btn.getAttribute('data-id');
      const all = getAllUsers().filter(x=>x.id!==id);
      localStorage.setItem(USERS_KEY, JSON.stringify(all));
      renderUserAccounts(filter);
    });
  });
  container.querySelectorAll('.action-edit-user').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-id');
      editUser(id);
    });
  });
}

function initUserCreation(){
  const form = document.getElementById('createUserForm');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('newName').value.trim();
    const email = document.getElementById('newEmail').value.trim().toLowerCase();
    const pass = document.getElementById('newPassword').value;
    const users = getAllUsers();
    if(users.find(u=>u.email===email)){
      alert('Email already registered');
      return;
    }
    const newUser = {
      id: 'USER' + Date.now().toString(36).toUpperCase(),
      name: name || 'User',
      email: email,
      password: pass,
      created: new Date().toISOString(),
      isActive: true,
      role: 'user',
      preferences: { notifications: true, marketing: false },
      lastLogin: null
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    alert('User added');
    form.reset();
    renderUserAccounts();
  });
}

function editUser(id){
  const users = getAllUsers();
  const user = users.find(u=>u.id===id);
  if(!user) return;
  const name = prompt('Name:', user.name);
  if(name===null) return;
  const email = prompt('Email:', user.email);
  if(email===null) return;
  let password = prompt('Password (leave blank to keep current):');
  if(password===null) return;
  const active = confirm('Should account be active?');
  user.name = name.trim() || user.name;
  user.email = email.trim().toLowerCase() || user.email;
  if(password) user.password = password;
  user.isActive = active;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  renderUserAccounts(document.getElementById('userSearch')?.value);
}

function exportUsersCSV(){
  const users = getAllUsers();
  if(!users.length){ alert('No users to export'); return; }
  const header = ['id','name','email','password','role','isActive','created'];
  const rows = users.map(u=>[u.id,u.name,u.email,u.password,u.role,u.isActive,u.created].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(','));
  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'users.csv'; document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}


// call user management functions when initializing
function renderAdminDashboard(){
  // Check admin authentication first
  if(!checkAdminAuth()) return;

  document.getElementById('yearAdmin').textContent = new Date().getFullYear();
  renderAnalyticsCards();
  const container = document.getElementById('adminContent');
  let bookings = getAllBookings();
  const filterText = document.getElementById('bookingSearch')?.value?.toLowerCase() || '';
  if(filterText){
    bookings = bookings.filter(b=>{
      const passenger = b.passenger?.name || '';
      return b.id.toLowerCase().includes(filterText) || passenger.toLowerCase().includes(filterText);
    });
  }
  
  // Build table with controls if bookings exist
  if(!bookings.length){
    container.innerHTML = '<p>No bookings yet. Use "Create Sample Bookings" to generate test data.</p>';
    renderUserAccounts();
    initUserCreation();
    return;
  }
  ... (rest unchanged)

// Simple modal for ticket view
function renderTicketModal(booking,item){
  const modal = document.createElement('div');
  modal.style.position='fixed'; modal.style.top=0; modal.style.left=0; modal.style.width='100%'; modal.style.height='100%';
  modal.style.background='rgba(0,0,0,0.5)'; modal.style.display='flex'; modal.style.alignItems='center'; modal.style.justifyContent='center'; modal.style.zIndex=9999;

  const card = document.createElement('div');
  card.style.background='#fff'; card.style.padding='20px'; card.style.borderRadius='12px'; card.style.maxWidth='400px'; card.style.width='90%'; card.style.textAlign='center';
  card.innerHTML=`
    <h3>Ticket Preview</h3>
    <p><strong>${item.title}</strong> (${item.type.toUpperCase()})</p>
    <p>Seats: ${booking.seats.join(', ')}</p>
    <p>Passenger: ${booking.passenger?booking.passenger.name:'-'}</p>
    <p>Email: ${booking.passenger?booking.passenger.email:'-'}</p>
    <button id="closeModal" class="btn" style="margin-top:10px">Close</button>
  `;

  modal.appendChild(card);
  document.body.appendChild(modal);

  document.getElementById('closeModal').addEventListener('click', ()=>{
    document.body.removeChild(modal);
  });
}

// Utility: create some sample bookings (non-destructive append)
function generateSampleBookings(count = 5) {
  const items = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  if (!items.length) return 0;
  const bookings = getAllBookings();
  for (let i = 0; i < count; i++) {
    const item = items[Math.floor(Math.random() * items.length)];
    const seats = [];
    const seatsToPick = Math.max(1, Math.floor(Math.random() * 3));
    for (let s = 0; s < seatsToPick; s++) seats.push((Math.floor(Math.random() * (item.seats_total || 40)) + 1).toString());
    const booking = {
      id: 'BK-' + Math.random().toString(36).slice(2,10).toUpperCase(),
      itemId: item.id,
      seats: Array.from(new Set(seats)),
      passenger: { name: ['Alice','Bob','Charlie','Dana'][Math.floor(Math.random()*4)] , email: 'guest@example.com' },
      status: Math.random() > 0.3 ? 'paid' : 'pending',
      createdAt: Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 7)
    };
    bookings.push(booking);
  }
  localStorage.setItem(BOOKING_KEY, JSON.stringify(bookings));
  return count;
}

function exportBookingsCSV(){
  const bookings = getAllBookings();
  if(!bookings.length){ alert('No bookings to export'); return; }
  const header = ['id','itemId','itemTitle','seats','passengerName','passengerEmail','status','createdAt'];
  const items = JSON.parse(localStorage.getItem(ITEM_KEY)||'[]');
  const rows = bookings.map(b=>{
    const item = items.find(i=>i.id===b.itemId) || {title:''};
    return [b.id,b.itemId,item.title,Array.isArray(b.seats)?b.seats.join('|'):b.seats,(b.passenger&&b.passenger.name)||'', (b.passenger&&b.passenger.email)||'', b.status, new Date(b.createdAt||Date.now()).toISOString()].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',');
  });
  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'bookings.csv'; document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function clearAllBookings(){
  if(!confirm('Clear ALL bookings? This cannot be undone.')) return;
  localStorage.removeItem(BOOKING_KEY);
  renderAnalyticsCards();
  renderAdminDashboard();
}

function attachAdminControls(){
  const gen = document.getElementById('generateSample');
  const exp = document.getElementById('exportCsv');
  const clr = document.getElementById('clearBookings');
  const ref = document.getElementById('refreshDashboard');
  const changePass = document.getElementById('changeAdminPass');
  const bookingSearch = document.getElementById('bookingSearch');
  if(gen) gen.addEventListener('click', ()=>{ const n = generateSampleBookings(6); showTemporaryAlert(`Created ${n} sample bookings`); renderAnalyticsCards(); renderAdminDashboard(); });
  if(exp) exp.addEventListener('click', exportBookingsCSV);
  if(clr) clr.addEventListener('click', clearAllBookings);
  if(ref) ref.addEventListener('click', ()=>{ renderAnalyticsCards(); renderAdminDashboard(); });
  if(changePass) changePass.addEventListener('click', ()=>{
    const newPass = prompt('Enter new admin password:');
    if(newPass !== null && newPass.trim() !== ''){
      const creds = JSON.parse(localStorage.getItem(ADMIN_CREDS_KEY) || '{}');
      creds.password = newPass;
      localStorage.setItem(ADMIN_CREDS_KEY, JSON.stringify(creds));
      alert('Admin password updated');
    }
  });
  if(bookingSearch){
    bookingSearch.addEventListener('input', ()=>{
      renderAnalyticsCards();
      renderAdminDashboard();
    });
  }
  const userSearch = document.getElementById('userSearch');
  if(userSearch){
    userSearch.addEventListener('input', ()=>{
      renderUserAccounts(userSearch.value);
    });
  }
  const exportUsersBtn = document.getElementById('exportUsersCsv');
  if(exportUsersBtn) exportUsersBtn.addEventListener('click', exportUsersCSV);
}

function showTemporaryAlert(msg){
  // lightweight toast
  const t = document.createElement('div'); t.className='admin-toast'; t.textContent = msg;
  Object.assign(t.style,{position:'fixed',bottom:'16px',right:'16px',background:'#222',color:'#fff',padding:'8px 12px',borderRadius:'8px',zIndex:99999});
  document.body.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; setTimeout(()=>t.remove(),300); },2000);
}

// Initialize on DOM ready so translations/dark-mode can set up first
document.addEventListener('DOMContentLoaded', ()=>{
  // If translations script sets up language, it will already run; proceed with auth and UI
  if(!checkAdminAuth()) return;
  initDarkModeToggle();
  attachAdminControls();
  renderAdminDashboard();
});
