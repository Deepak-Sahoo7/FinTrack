# 💰 FinTrack – Personal Finance Tracker

FinTrack is a full-stack web application that helps users manage their personal finances easily. Users can track income, expenses, transactions, and savings goals in one place.

## 🚀 Features

- User Registration and Login
- Secure Authentication using JWT
- Add, Edit and Delete Transactions
- Track Income and Expenses
- Dashboard with Financial Summary
- Analytics and Charts
- Create and Manage Savings Goals
- Update User Profile
- Change Password
- Responsive Design

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt.js

## 📁 Project Structure

```text
FinTrack/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Deepak-Sahoo7/FinTrack.git
cd FinTrack
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown in your terminal.

## 🔐 Security

- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Protected APIs require a valid token.
- Environment variables are used for sensitive configuration.

## 👨‍💻 Author

**Deepak Sahoo**

- GitHub: https://github.com/Deepak-Sahoo7
- LinkedIn: https://www.linkedin.com/in/deepak-kumar-sahoo-b6687535b/

## 📄 License

This project is created for educational and portfolio purposes.
