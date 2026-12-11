# Inventory Management System

A web-based Inventory Management System built using Java, Spring Boot, MySQL, HTML, CSS, and JavaScript. It helps manage products, monitor stock levels, and view inventory information through an interactive dashboard.

## 🚀 Features

- Admin Login and Authentication
- Interactive Dashboard
- Product Management (Add, Update, Delete, View)
- Stock Management
- MySQL Database Integration
- Responsive User Interface
- Secure Logout Functionality

## 🛠️ Technologies Used

**Backend**
- Java 17
- Spring Boot 3
- Spring Data JPA
- Spring Security
- Maven

**Frontend**
- HTML5
- CSS3
- JavaScript

**Database**
- MySQL

**Development Tools**
- Visual Studio Code
- Git
- GitHub
- MySQL Workbench

## 📂 Project Structure

```text
inventory-management-system/
│
├── src/main/java/com/sabari/inventory/
│   ├── config/
│   ├── controller/
│   ├── dto/
│   ├── model/
│   ├── repository/
│   └── InventoryApplication.java
│
├── src/main/resources/
│   ├── static/
│   │   ├── index.html
│   │   ├── styles.css
│   │   └── app.js
│   └── application.properties
│
├── pom.xml
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sabari1120/Inventory-management-system.git
```

### 2. Open the Project

```bash
cd Inventory-management-system
```

### 3. Create MySQL Database

```sql
CREATE DATABASE inventory_db;
```

### 4. Configure Environment Variables

Configure these variables in your environment:

```text
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password
PORT=8080
```

Never publish actual passwords or credentials on GitHub.

### 5. Run the Application

```bash
mvn spring-boot:run
```

### 6. Open in Browser

```text
http://localhost:8080
```

## 📸 Screenshots

Add your project screenshots here:

- Login Page
- Admin Dashboard
- Product Management
- Stock Management

## 👨‍💻 Developer

**Sabareeshwaran S**

BE Computer Science and Engineering

GitHub: https://github.com/sabari1120

## 🎯 Project Objective

The main objective of this project is to simplify inventory operations, manage product information, monitor stock levels, and provide an easy-to-use dashboard for administrators.

---

⭐ If you find this project useful, feel free to explore the repository!
