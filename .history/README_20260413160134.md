# 🎮 Resource Rush

> A BFS-powered interactive grid game built with React and Supabase.  
> Collect money, manage your energy, and beat the leaderboard.

---

## 📖 Table of Contents

- [About the Project](#about-the-project)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [How the BFS Algorithm Works](#how-the-bfs-algorithm-works)
- [Game Rules](#game-rules)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Try It Live](#try-it-live)

---

## About the Project

Resource Rush is a browser-based grid game where the player navigates an 8×8 toroidal grid, collecting money bags to earn points and food items to replenish energy. Every move costs energy, the game speeds up over time, and the grid wraps at all edges — walk off the right side and reappear on the left.

The core challenge is energy management. Energy that hits zero means starvation. Energy that exceeds the 350 limit means overload. Both end the game. The player must strike a balance between chasing money and staying alive.

What makes this project unique is that item placement is not random — it uses **Breadth-First Search (BFS)** to always spawn items at the farthest available empty cell from the player, ensuring the game remains genuinely challenging at every moment.

---

![alt text](image.png)

## Tech Stack

| Layer      | Technology                         |
| ---------- | ---------------------------------- |
| Frontend   | React 18 (Create React App)        |
| Language   | JavaScript (ES6+)                  |
| Styling    | Custom CSS3 (no framework)         |
| Database   | Supabase (PostgreSQL)              |
| Deployment | Vercel                             |
| Fonts      | Google Fonts — Fredoka One, Nunito |
| Audio      | Web Audio API (native browser)     |
| Algorithm  | Breadth-First Search (BFS)         |

---

## Features

- **BFS Item Placement** — Items always spawn at the farthest empty cell from the player using BFS traversal, never right beside them
- **Toroidal Grid** — The 8×8 grid wraps at all four edges, making it borderless and seamless
- **Dual Death Condition** — Game ends if energy hits 0 (starvation) OR exceeds 350 (overload)
- **Level Scaling** — Every 30 seconds, the level increases and movement costs more energy
- **Configurable Timer** — Choose game duration from 1 to 30 minutes at login
- **Persistent Leaderboard** — Top 20 players stored in Supabase, updated after every session
- **Avatar System** — 8 unique playable characters to choose from at registration
- **Sound Settings** — Toggle background music, SFX, collect sounds, and game over sound independently
- **Mobile D-Pad** — On-screen directional controls for touch devices
- **Keyboard Support** — Arrow keys and WASD both work

---

## How the BFS Algorithm Works

When the player collects any item, `replenishItems()` is called immediately to restore the item count. Instead of placing the new item randomly, it calls `findFarEmptyCell()` which runs BFS from the player's current position.

```
Player position → BFS explores outward level by level
                → Tracks the farthest empty cell found (dist > bestDist)
                → Returns that cell as the spawn point
                → Item placed at grid[r][c]
```

The grid wraps using modular arithmetic:

```js
const nr = (r + dr + GRID_SIZE) % GRID_SIZE;
const nc = (c + dc + GRID_SIZE) % GRID_SIZE;
```

This ensures BFS correctly crosses all four edges of the toroidal grid without missing any cells. Time complexity is O(V + E) = O(64 + 256) per placement call — effectively constant and fast enough to run synchronously within a single game tick.

---

## Game Rules

| Rule                 | Detail                                      |
| -------------------- | ------------------------------------------- |
| Movement             | Arrow keys / WASD / on-screen D-Pad         |
| Energy cost per move | 1 EP at level 1, increases by 0.5 per level |
| 🍔 Burger            | +35 energy                                  |
| 🍎 Apple             | +20 energy                                  |
| 💰 Money bag         | +50 score points                            |
| Energy min           | 0 → game over (Energy Depleted)             |
| Energy max           | 350 → game over (Energy Overloaded)         |
| Level up             | Every 30 seconds                            |
| Grid                 | 8×8, wraps at all edges                     |

---

## Project Structure

```
resource-rush/
├── public/
│   ├── index.html          # HTML shell React mounts into
│   ├── logo_rr.jpg         # Game logo shown in navbar
│   └── sounds/
│       ├── jazz.mp3        # Background music
│       └── apple_crunch.mp3 # Game over sound
├── src/
│   ├── App.jsx             # Root component — routing, auth, score saving
│   ├── index.js            # Entry point — mounts React into the DOM
│   ├── styles.css          # Global stylesheet — all components
│   ├── constants.js        # All game constants (grid size, energy limits, avatars)
│   ├── gameLogic.js        # BFS functions and grid helpers (pure JS, no React)
│   ├── supabase.js         # All database functions (get, create, update, leaderboard)
│   └── components/
│       ├── GamePage.jsx    # The game screen — grid, HUD, movement, game over
│       ├── HomePage.jsx    # Landing page — hero, features, leaderboard
│       ├── Navbar.jsx      # Fixed top bar — logo, profile, settings
│       ├── Modal.jsx       # Reusable popup wrapper used by all modals
│       ├── RegisterModal.jsx  # Login and register forms with duration picker
│       ├── ContactModal.jsx   # Support contact details popup
│       ├── FeedbackModal.jsx  # Star rating and comment form
│       ├── RulebookModal.jsx  # Scrollable game rules popup
│       ├── SoundModal.jsx     # Sound toggle switches
│       └── TermsModal.jsx     # Terms and conditions popup
├── .env                    # Supabase credentials (never commit this)
├── .gitignore
├── vercel.json             # Vercel deployment config
├── requirements.txt        # Project dependency notes
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18 or above
- npm v9 or above
- A [Supabase](https://supabase.com) account with a project set up

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/resource-rush.git
cd resource-rush

# 2. Install dependencies
npm install

# 3. Start the development server
npm start
```

The app will open at `http://localhost:3000`.

### Supabase Table Setup

Create a `players` table in your Supabase project with the following columns:

| Column          | Type | Notes                       |
| --------------- | ---- | --------------------------- |
| `id`            | uuid | Primary key, auto-generated |
| `username`      | text | Unique                      |
| `passkey`       | text | Plain text password         |
| `avatar_id`     | int  | 1–8                         |
| `best_score`    | int  | Default 0                   |
| `total_games`   | int  | Default 0                   |
| `last_played`   | text | IST timestamp string        |
| `time_survived` | int  | Seconds                     |
| `game_duration` | int  | Minutes                     |

---

## Try It Live

The game is deployed and fully playable at:

**🔗 [https://resource-rush.vercel.app/](https://resource-rush.vercel.app/)**

Register an account, pick your avatar, choose how long you want to play, and try to top the leaderboard.

---

> Built as a mini-project for **21CSC204J – Design & Analysis of Algorithms**  
> SRM Institute of Science and Technology, Ramapuram Campus, Chennai – 600089
