# 🛍️ MyShop – MERN Stack E-commerce Website

MyShop is a full-stack e-commerce web application built using the MERN stack. It provides a shopping experience for customers and a separate admin dashboard for managing products, orders, and customers.

## 🚀 Features

### 👤 Customer Features
- User registration and login
- Browse available products
- Product search and filtering
- Add products to shopping cart
- Increase or decrease product quantities
- Remove products from cart
- Place orders through checkout
- View personal order history
- Responsive user interface

### 🔐 Admin Features
- Separate admin dashboard
- Dashboard overview
- Add, edit, and delete products
- View and manage customer orders
- Update order status
- View and search customers
- Protected admin routes

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

**Backend**
- Node.js
- Express.js
- REST API
- JWT Authentication

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Visual Studio Code
- Git & GitHub
- npm

## 📁 Project Structure

```text
MyShop/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── adminorders.jsx
│   │   │   ├── adminproducts.jsx
│   │   │   ├── auth.jsx
│   │   │   ├── checkout.jsx
│   │   │   ├── customers.jsx
│   │   │   ├── dashboard.jsx
│   │   │   ├── orders.jsx
│   │   │   └── product.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── order.js
│   │   ├── product.js
│   │   └── user.js
│   ├── routes/
│   │   ├── authroutes.js
│   │   └── productroutes.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Akshaydhobi/MyShop.git
```

```bash
cd MyShop
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` folder.

```env
PORT=5000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the example values with your own MongoDB connection string and JWT secret.

### 4. Start the Backend

```bash
npm run dev
```

Backend runs at:

`https://myshop-api-axo5.onrender.com`

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔒 Security

- JWT-based authentication
- Protected user routes
- Admin authorization middleware
- Environment variables for sensitive configuration
- `.env` files excluded from Git

## 🌐 GitHub Repository

[Akshaydhobi/MyShop](https://github.com/Akshaydhobi/MyShop)

## 👨‍💻 Developer

**Akshay Dhobi**

- GitHub: [@Akshaydhobi](https://github.com/Akshaydhobi)
- Project: MyShop – MERN Stack E-commerce Website

---

⭐ If you find this project useful, consider giving it a star on GitHub!

**Built with ❤️ using the MERN Stack.**