# Inventory Management System

A beginner-friendly inventory application built with **HTML, CSS, JavaScript, Java 17, Spring Boot and MySQL**.

## Features in this starter version

- Dashboard: total products, total units, low-stock count and stock value
- Product CRUD: create, view, search, update and delete products
- Stock in: add purchased/restocked quantities
- Stock out: reduce quantities for sales or usage
- Stock movement history: latest 20 changes
- Low-stock indicator based on each product's reorder level
- Validation for required fields, duplicate SKUs and insufficient stock

> This is a learning/MVP project. It does not yet include user authentication, supplier management, invoices, role permissions or production deployment.

## 1. Install the required software

1. Install **JDK 17**.
2. Install **MySQL Server** and start the MySQL service.
3. Install **IntelliJ IDEA** or **VS Code** (with Java extensions).
4. Install **Maven** if your IDE does not provide Maven support.

Check Java in Command Prompt:

```bash
java -version
```

You should see Java 17 or later.

## 2. Create the database

Open MySQL Workbench and run:

```sql
CREATE DATABASE inventory_db;
```

You can also let the JDBC URL create it automatically if your MySQL user has permission.

## 3. Configure your MySQL password

Open:

`src/main/resources/application.properties`

Change this line to your actual MySQL password:

```properties
spring.datasource.password=CHANGE_ME
```

If your MySQL username is not `root`, change `spring.datasource.username` too.

## 4. Open and run the backend

1. Extract the ZIP file.
2. Open the extracted `inventory-management-system` folder in IntelliJ IDEA or VS Code.
3. Wait for Maven dependencies to download.
4. Run `InventoryApplication.java`.

Or run in the project folder:

```bash
mvn spring-boot:run
```

The server starts at:

`http://localhost:8080`

Spring Boot creates/updates the tables using JPA because `ddl-auto=update` is configured.

## 5. Open the application

Visit this address in your browser:

`http://localhost:8080`

The frontend is served by Spring Boot, so you do not need a separate frontend server.

## 6. Test the application in this order

1. Click **Add product**.
2. Add a product such as: Name `Wireless Mouse`, SKU `MOU-001`, Category `Accessories`, Price `650`, Quantity `10`, Reorder level `3`.
3. Add another product with a unique SKU.
4. Search for a product using its name or SKU.
5. Edit a product and save.
6. In Stock movement, select a product and choose **Stock in** with quantity `5`. The quantity should increase by 5.
7. Choose **Stock out** with quantity `2`. The quantity should decrease by 2.
8. Try to remove more units than available. The application should reject the operation.
9. Delete a product you no longer need.
10. Check that dashboard values update after each operation.

## 7. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard` | Dashboard totals |
| GET | `/api/products` | List products |
| GET | `/api/products?search=mouse` | Search by name or SKU |
| GET | `/api/products/{id}` | Get one product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| POST | `/api/stock/in` | Increase stock |
| POST | `/api/stock/out` | Decrease stock |
| GET | `/api/stock/movements` | Recent stock movements |

Example JSON for creating a product:

```json
{
  "name": "Wireless Mouse",
  "sku": "MOU-001",
  "category": "Accessories",
  "price": 650.00,
  "quantity": 10,
  "reorderLevel": 3
}
```

Example JSON for stock in/out:

```json
{
  "productId": 1,
  "quantity": 5,
  "note": "New supplier delivery"
}
```

## 8. Project folder structure

```text
inventory-management-system/
├── pom.xml
├── README.md
└── src/
    └── main/
        ├── java/com/sabari/inventory/
        │   ├── InventoryApplication.java
        │   ├── controller/
        │   │   ├── DashboardController.java
        │   │   ├── ProductController.java
        │   │   └── StockController.java
        │   ├── dto/
        │   │   └── StockRequest.java
        │   ├── model/
        │   │   ├── Product.java
        │   │   └── StockMovement.java
        │   └── repository/
        │       ├── ProductRepository.java
        │       └── StockMovementRepository.java
        └── resources/
            ├── application.properties
            └── static/
                ├── index.html
                ├── styles.css
                └── app.js
```

## 9. Suggested next improvements

Build these only after the starter application runs correctly:

1. Add login and admin authentication (Spring Security).
2. Add supplier and purchase-order modules.
3. Add customer and sales/invoice modules.
4. Add date filters and downloadable reports.
5. Add unit tests and validation/error handling.
6. Deploy the application and configure production database credentials securely.

## Troubleshooting

- **Access denied for user**: verify username and password in `application.properties`.
- **Communications link failure**: start MySQL Server and check port `3306`.
- **Port 8080 already in use**: stop the other application using that port or change `server.port`.
- **Maven dependency errors**: check your internet connection and reload Maven.
- **Page loads but dashboard fails**: check the Spring Boot console and database connection.

Never commit your real database password to a public GitHub repository.


## Admin login and security (added)

The application now uses Spring Security with a BCrypt-encoded admin password.

### Local run

1. Start MySQL Server and make sure the `inventory_db` database is available.
2. In `src/main/resources/application.properties`, replace the local database password placeholder with your own MySQL password. Do not share or commit real passwords.
3. Run the application:

   ```bash
   mvn spring-boot:run
   ```

4. Open `http://localhost:8080`. Spring Security will show its login page.
5. Local development login:
   - Username: `admin`
   - Password: `ChangeThisLocalPassword123!`

   Change this local password before sharing the application or deploying it.

### What is protected

- Dashboard and product/stock GET requests are publicly readable.
- Product creation, editing and deletion require an authenticated admin.
- Stock IN/OUT changes require an authenticated admin.
- The app uses session-based login, BCrypt password hashing, and CSRF protection for state-changing requests.

### Deployment environment variables

Configure these in your hosting provider's environment settings. Never put production secrets in GitHub.

- `PORT` (usually supplied by the host)
- `DB_URL` (full JDBC URL, for example `jdbc:mysql://HOST:3306/DATABASE?useSSL=true&allowPublicKeyRetrieval=true&serverTimezone=UTC`)
- `DB_USERNAME`
- `DB_PASSWORD`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD` (use a long, unique password)

The current admin account is kept in application memory; it is not stored in MySQL. For a multi-admin production system, use persistent user records, account recovery, rate limiting, and role management.
