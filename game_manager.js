// Game Progress Helper Functions
class GameManager {
    constructor() {
        this.user_id = localStorage.getItem('user_id');
        this.username = localStorage.getItem('username');
        this.isLoggedIn = !!this.user_id;
    }

    async saveProgress(level, score, gameData) {
        if (!this.isLoggedIn) {
            console.log('Not logged in. Progress not saved to database.');
            return false;
        }

        try {
            const response = await fetch('save_progress.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    level: level,
                    score: score,
                    game_data: gameData
                })
            });

            const data = await response.json();
            if (data.success) {
                console.log('Progress saved to database');
                return true;
            } else {
                console.log('Failed to save: ' + data.message);
                return false;
            }
        } catch (error) {
            console.error('Error saving progress:', error);
            return false;
        }
    }

    async loadProgress() {
        if (!this.isLoggedIn) {
            console.log('Not logged in.');
            return null;
        }

        try {
            const response = await fetch('get_progress.php');
            const data = await response.json();
            if (data.success) {
                console.log('Progress loaded from database');
                return data.progress;
            } else {
                console.log('No saved progress found');
                return null;
            }
        } catch (error) {
            console.error('Error loading progress:', error);
            return null;
        }
    }

    logout() {
        localStorage.removeItem('user_id');
        localStorage.removeItem('username');
        localStorage.removeItem('gameProgress');
        window.location.href = 'logout.php';
    }

    getUsername() {
        return this.username;
    }

    isLoggedInUser() {
        return this.isLoggedIn;
    }
}

// Create global instance
const gameManager = new GameManager();

// Display login status on page
document.addEventListener('DOMContentLoaded', function() {
    const statusDiv = document.getElementById('login-status');
    if (statusDiv) {
        if (gameManager.isLoggedInUser()) {
            statusDiv.innerHTML = `<span>Logged in as: <strong>${gameManager.getUsername()}</strong> | <a href="#" onclick="gameManager.logout(); return false;">Logout</a></span>`;
            statusDiv.style.display = 'block';
        }
    }
});
