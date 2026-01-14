# ⚔️ To Do Quest - Epic Task Manager

A gamified To Do List application with RPG elements. Complete quests, earn XP, and level up!

## 🎮 Features

- **User Authentication** - Register/Login with JWT tokens
- **Quest Management** - Create, edit, delete tasks (quests)
- **Priority System** - Common, Rare, Epic, Legendary quests
- **XP & Leveling** - Earn experience for completing quests
- **Image Uploads** - Attach images to quests
- **Reminders** - Set reminders with notifications
- **Dark Fantasy Theme** - Immersive game-style UI

## 🛠️ Tech Stack

**Backend:** Node.js, Express, MySQL2, JWT, Bcrypt, Multer  
**Frontend:** React, React Router DOM, Axios

## 🚀 Quick Start

### 1. Database Setup
```sql
-- Run database.sql in MySQL
mysql -u root -p < database.sql
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm start
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get user profile |
| GET | /api/tasks/user/:id | Get user's tasks |
| POST | /api/tasks/user/:id | Create task |
| GET | /api/tasks/:id | Get task by ID |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/tasks/reminders | Get reminders |

## 🎯 XP Rewards

| Priority | XP Reward |
|----------|-----------|
| ⚪ Common | +10 XP |
| 🔵 Rare | +25 XP |
| 🟣 Epic | +50 XP |
| 🟡 Legendary | +100 XP |

Level up every 100 XP!
