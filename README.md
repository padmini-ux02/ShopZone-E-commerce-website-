# ShopZone — MERN Microservices E-Commerce Platform

A highly scalable, production-ready E-Commerce platform built using a modern **Microservices Architecture** with the **MERN Stack** (MongoDB, Express, React, Node.js). 

### 🌟 Project Overview

ShopZone is not just another standard web store. It is a fully decoupled, enterprise-grade architecture designed to handle massive scale. Instead of relying on a monolithic backend that processes everything at once, ShopZone splits its core business logic into **four independent microservices**, all securely orchestrated by a central **API Gateway**. 

This repository demonstrates advanced full-stack development patterns, including:
* **Microservices Communication:** Seamless proxy routing and request interception.
* **Security First:** Robust JWT token rotation (Access/Refresh tokens) stored efficiently in memory and databases.
* **Complex Data Aggregation:** Real-time chart analytics and full-text MongoDB search indexing.
* **Frictionless UI/UX:** A highly responsive React SPA with centralized Context state, glassmorphism UI elements, and zero-reload transitions.
* **Third-Party Integration:** Secure Razorpay payment capturing with server-side HMAC signature verification.

Whether you're browsing the massive 50-item seeded catalog, testing out the custom "Demo Mode" checkout bypass, or analyzing revenue graphs in the Admin Dashboard, ShopZone represents a complete, polished, and breathtaking end-to-end e-commerce solution.

![ShopZone Demo](https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1200)

## 🚀 Features

### Frontend (React.js SPA)
- **Stunning UI/UX**: Built with Bootstrap 5, custom CSS, and subtle micro-animations for a premium feel.
- **Global State Management**: Context API for Cart and Authentication state.
- **Centralized API**: Custom Axios instance with interceptors for seamless JWT Token refreshing.
- **Admin Dashboard**: Comprehensive charts (Recharts) and tables for managing products, orders, and users.
- **Checkout Flow**: Multi-step checkout with cart management, dynamic tax calculation, and order tracking.

### Backend Microservices
1. **API Gateway (`port: 5000`)**: Uses `http-proxy-middleware` and Express Rate Limiting to route all `/api/*` traffic securely.
2. **Auth Service (`port: 5001`)**: JWT-based authentication (Access + Refresh tokens), Bcrypt password hashing, and Role-Based Access Control (RBAC).
3. **Product Service (`port: 5002`)**: Full-text MongoDB search indexing, complex filtering (price range, category, sorting), and review management.
4. **Order Service (`port: 5003`)**: Order lifecycle management from cart-to-door, tax calculation, and cancellation logic.
5. **Payment Service (`port: 5004`)**: Razorpay integration with Webhook listeners, secure HMAC SHA256 signature verification, and a built-in **"Demo Mode"** bypass for easy testing.

---

## 🛠️ Tech Stack

* **Frontend:** React, React Router Dom, Bootstrap 5, Axios, Recharts, React Toastify.
* **Backend:** Node.js, Express.js, Mongoose.
* **Database:** MongoDB (Local/Atlas).
* **Payment Gateway:** Razorpay (with simulated demo fallback).
* **Architecture:** Microservices + API Gateway Orchestration.

---

## 💻 Installation & Setup

### 1. Prerequisites
Ensure you have the following installed:
* Node.js (v16+)
* MongoDB (running locally on `mongodb://localhost:27017` or an Atlas URI)

### 2. Clone and Install Dependencies
To install dependencies for the API gateway, all 4 microservices, and the React frontend simultaneously:
```bash
# In the root folder of the project:
npm run install:all
```

### 3. Environment Variables
Each microservice has its own `.env` file. You can configure them as follows:

**`services/auth-service/.env`**
```env
AUTH_PORT=5001
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
```

**`services/payment-service/.env`**
```env
PAYMENT_PORT=5004
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_ACCESS_SECRET=your_super_secret_access_key
# To use real payments, put your real keys here. 
# Leaving "XXX" activates the built-in Demo Mock Payment flow.
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

### 4. Seed the Database (Optional but Recommended)
To populate the database with 50 highly discounted dummy products across 5 categories, run the seeder script:
```bash
cd services/product-service
node seed.js
```

### 5. Start the Application
To launch the API Gateway, all Microservices, and the React Frontend concurrently with a single command:
```bash
# From the root folder (ecommerce-platform)
npm run start:all
```
* **Frontend UI:** `http://localhost:3000`
* **API Gateway:** `http://localhost:5000`

---

## ⌨️ Full Terminal Commands Cheat Sheet

If you prefer to run services individually or need specific commands, here is the complete list of available root commands. Make sure you are in the `ecommerce-platform` root directory before running these:

**Setup & Installation**
```bash
# Installs dependencies for the root, frontend, gateway, and ALL microservices at once
npm run install:all
```

**Starting Everything Together**
```bash
# Starts the Frontend + Gateway + All 4 Microservices concurrently
npm run start:all
```

**Starting Services Individually**
```bash
# Start ONLY the React Frontend
npm run start:frontend

# Start ONLY the API Gateway
npm run start:gateway

# Start ONLY the Auth Microservice
npm run start:auth

# Start ONLY the Product Microservice
npm run start:product

# Start ONLY the Order Microservice
npm run start:order

# Start ONLY the Payment Microservice
npm run start:payment
```

**Database Seeding Command**
```bash
# Navigates to the product service and runs the seed script to inject 50 items
cd services/product-service
node seed.js
cd ../..
```

---

## 🏃 How to Run & Test the Application (End-to-End Walkthrough)

To fully experience the features of this microservices platform, follow these steps:

1. **Start the Servers**: Run `npm run start:all` in the root directory. Wait for the React compiler to finish and open `http://localhost:3000`.
2. **Register an Account**: Click "Register" in the top right. Create a new user account (e.g., `test@shop.com`). You will be automatically logged in.
3. **Browse Products**: Scroll through the homepage or go to the "Products" page to view the seeded catalog. Use the sidebar to filter by category or price.
4. **Add to Cart**: Click "Add to Cart" on a few items. A toast notification will pop up.
5. **Checkout Process**:
   - Click the Shopping Cart icon.
   - Review your items and click **Proceed to Checkout**.
   - Enter a dummy shipping address and click **Continue to Payment**.
   - Select **Pay with Razorpay**. The built-in Demo Mode will intercept this, show a loading simulation, and securely confirm your order without needing a real credit card.
6. **Track Your Order**: You will be redirected to the Order Summary page. You can always view this later under the "Profile -> My Orders" dropdown.
7. **Test Admin Features**: 
   - Open MongoDB Compass and change your user's `role` from `"user"` to `"admin"`.
   - Refresh the page and click the new **Admin** dropdown -> **Dashboard**.
   - Here, you can visually track sales analytics, change the status of the order you just placed (e.g., from `placed` to `shipped`), and manage the product catalog!

---

## 💳 Testing Payments (Demo Mode)

This platform includes a smart fallback for testing the checkout flow.
If the `RAZORPAY_KEY_ID` in your `payment-service/.env` file contains `XXX` or is set to a mock key, the frontend will **bypass the real Razorpay API** and visually simulate a successful payment transaction. This allows you to verify the entire checkout, order confirmation, and database update lifecycle without needing real Razorpay credentials!

---

## 📜 License

This project is licensed under the MIT License. Feel free to use it for personal portfolios, educational purposes, or as a starting block for your own production microservice architectures.
