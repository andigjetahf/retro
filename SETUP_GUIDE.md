# Database Game Setup Guide

## 📋 Files Created

### Backend (PHP)
- `db_config.php` - Database connection settings
- `db_setup.php` - Creates database and tables (run once, then delete)
- `signup.php` - Handles user registration
- `login_api.php` - Handles user login
- `save_progress.php` - Saves game progress to database
- `get_progress.php` - Retrieves saved game progress
- `logout.php` - Logs out user and clears session

### Frontend (JavaScript)
- `game_manager.js` - Helper functions to manage game saves and user accounts

### Updated HTML Files
- `web2.html` - Login page (connects to database)
- `web3.html` - Sign-up page (connects to database)

---

## 🚀 Quick Start

### Step 1: Start XAMPP
1. Open **XAMPP Control Panel**
2. Click **Start** for **Apache**
3. Click **Start** for **MySQL**

### Step 2: Move Files to XAMPP
1. Go to: `C:\xampp\htdocs`
2. Create folder: `game`
3. Copy ALL files there (HTML, PHP, JS)

### Step 3: Create Database
1. Open browser: `http://localhost/game/db_setup.php`
2. You should see:
   ```
   ✓ Database created successfully
   ✓ Users table created
   ✓ Game progress table created
   ```
3. **DELETE** `db_setup.php` after this (it's only needed once)

### Step 4: Test It
1. Go to: `http://localhost/game/web.html`
2. Click **Sign Up** → Create account
3. Data saves to database
4. Click **Login** → Enter your credentials
5. You're logged in and game progress loads!

---

## 💾 How Game Progress Works

### When User Signs Up
- New user account created in `users` table
- Empty game progress record created in `game_progress` table

### When User Logs In
- Account validated
- Game progress automatically loaded from database
- Stored in browser's `localStorage`

### During Gameplay
Use this in your game code to save progress:

```javascript
// Save game progress
gameManager.saveProgress(
    level,      // Current level (number)
    score,      // Current score (number)
    gameData    // Any game state (object/array)
);

// Example:
gameManager.saveProgress(3, 1500, { enemies: 5, lives: 3 });
```

### Load Saved Progress
```javascript
// Load player's saved progress
const progress = await gameManager.loadProgress();
console.log(progress.level);  // Get saved level
console.log(progress.score);  // Get saved score
console.log(progress.game_data);  // Get saved game state
```

### Check If User is Logged In
```javascript
if (gameManager.isLoggedInUser()) {
    // User is logged in - can save progress
    console.log('Playing as: ' + gameManager.getUsername());
} else {
    // User is guest - cannot save
    console.log('Playing as guest');
}
```

---

## 📝 Updating web.html

Add this in the `<head>` section of web.html:

```html
<script src="game_manager.js"></script>
```

Add this in your navbar to show login status:

```html
<div id="login-status" style="display:none; padding: 10px; color: #b8fff3;"></div>
```

---

## 🗄️ Database Structure

### Users Table
```sql
- id (Primary Key)
- username (Unique)
- email (Unique)
- password (Hashed)
- created_at (Timestamp)
```

### Game Progress Table
```sql
- id (Primary Key)
- user_id (Foreign Key → users.id)
- level (Default: 0)
- score (Default: 0)
- game_data (JSON format)
- last_played (Timestamp)
```

---

## 🔐 Security Features

✓ Passwords hashed with `PASSWORD_DEFAULT` (bcrypt)
✓ Sessions used for login validation
✓ Prepared statements prevent SQL injection
✓ Email validation
✓ Duplicate username/email checking

---

## ❓ Troubleshooting

### "Connection failed" error
- Check MySQL is running in XAMPP Control Panel
- Verify database name in `db_config.php`

### "File not found" error
- Make sure files are in `C:\xampp\htdocs\game\`
- Check file names match exactly

### Users not saving
- Verify db_setup.php was run successfully
- Check `game_progress` table exists in phpMyAdmin

### Check Database in phpMyAdmin
1. Go to: `http://localhost/phpmyadmin`
2. Click **game_db** in left sidebar
3. Click **users** table to see registered users
4. Click **game_progress** table to see saved games

---

## 📱 Example: Full Game Save Implementation

```javascript
// In your game code
let currentLevel = 1;
let currentScore = 0;

function saveGameState() {
    if (gameManager.isLoggedInUser()) {
        const gameState = {
            position: { x: 100, y: 50 },
            inventory: ['sword', 'shield'],
            enemies_defeated: 5
        };
        
        gameManager.saveProgress(currentLevel, currentScore, gameState);
    }
}

// Save when player completes level
function completeLevel() {
    currentLevel++;
    currentScore += 100;
    saveGameState();
}

// Load on page start
window.addEventListener('load', async function() {
    if (gameManager.isLoggedInUser()) {
        const progress = await gameManager.loadProgress();
        if (progress) {
            currentLevel = progress.level;
            currentScore = progress.score;
            // Restore game state
            console.log('Game restored!');
        }
    }
});
```

---

## 🎮 Testing Account

Once set up:
1. Username: `testuser`
2. Email: `test@example.com`
3. Password: `password123`

You can create any account and log back in to retrieve saved progress!
