# How to Check Registered Users

## 🎯 Quick Methods

### Method 1: Admin Dashboard (Easiest)
1. Go to **admin-dashboard.html**
2. Look at the first card labeled **"Registered Users"**
3. The number shows total registered users
4. The subtitle shows how many are active

### Method 2: Browser Console (For Quick Check)
Open your browser's Developer Tools (F12) and run:

```javascript
// Get total registered users count
JSON.parse(localStorage.getItem('kostickets_users_v1') || '[]').length

// See all registered users with details
JSON.parse(localStorage.getItem('kostickets_users_v1') || '[]')

// Count active users only
JSON.parse(localStorage.getItem('kostickets_users_v1') || '[]').filter(u => u.isActive !== false).length

// See user emails
JSON.parse(localStorage.getItem('kostickets_users_v1') || '[]').map(u => u.email)
```

### Method 3: Admin Dashboard Code
Call these functions in the console:
```javascript
// Get all registered users
getAllUsers()

// Count registered users
countRegisteredUsers()
```

## 📊 User Data Structure

Each registered user has:
- `id` - Unique user ID
- `name` - Full name
- `email` - Email address
- `password` - Encrypted (stored as plain in this demo)
- `created` - Registration date
- `isActive` - User status (true/false)
- `role` - User role (usually "user")
- `lastLogin` - Last login timestamp
- `preferences` - User preferences

## 🔍 Example Output

When you run `JSON.parse(localStorage.getItem('kostickets_users_v1') || '[]')`, you'll see:

```json
[
  {
    "id": "USER2025XXXX",
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "created": "2025-01-15T10:30:00Z",
    "isActive": true,
    "role": "user",
    "preferences": {
      "notifications": true,
      "marketing": false
    },
    "lastLogin": null
  }
]
```

## 📈 Dashboard Card Info

The admin dashboard now shows:
- **Registered Users** - Total number of accounts created
- **Active Users** - Number of users with isActive = true

This data updates in real-time as new users register.

## 🔐 Production Note

In a production environment:
- Store users in a database (MongoDB, PostgreSQL, etc.)
- Hash passwords using bcrypt or similar
- Use JWT tokens for sessions
- Never store passwords in localStorage
- Implement proper authentication backend
