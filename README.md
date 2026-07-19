# Yovi Backend API

This repository contains the backend API for the Yovi e-commerce platform, built with Node.js, Express, and MongoDB (Mongoose).

## Features

*   **User Management:** Customer, Seller, Agent, and Admin roles with authentication and authorization.
*   **Product Management:** Create, view, update products, including collective buying options.
*   **Order Processing:** Create orders, manage payment status, and track delivery.
*   **Escrow System:** Securely hold payments until rider-confirmed delivery.
*   **Save Up Feature:** Allows customers to save gradually for products.
*   **Agent Referral System:** Track agent commissions and generate referral links.
*   **Review Systems:** Product reviews and logistics partner reviews.
*   **Admin Panel:** Dashboard for managing users, orders, transactions, and seller verifications.

## Technologies Used

*   **Node.js**
*   **Express.js**
*   **MongoDB** (via Mongoose ODM)
*   **JWT** for authentication
*   **Bcrypt.js** for password hashing
*   **Dotenv** for environment variable management
*   **CORS, Helmet, Morgan** for security and logging
*   **Express-Async-Handler** for simplified error handling in async routes

## Setup and Installation

1.  **Clone the repository:**

    ```bash
    git clone <repository_url>
    cd yovi-backend
    ```

2.  **Install dependencies:**

    ```bash
    pnpm install
    ```

3.  **Create a `.env` file:**

    Create a file named `.env` in the root directory and add the following environment variables. Replace the placeholder values with your actual keys.

    ```
    NODE_ENV=development
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/yovi
    JWT_SECRET=your_jwt_secret_key

    # External API Keys (Placeholders - obtain these from respective service providers)
    PAYSTACK_SECRET_KEY=your_paystack_secret_key
    FLUTTERWAVE_SECRET_KEY=your_flutterwave_secret_key
    SMS_API_KEY=your_sms_api_key
    ID_VERIFICATION_API_KEY=your_id_verification_api_key
    LOGISTICS_API_KEY=your_logistics_api_key

    # Cloudinary Configuration
    CLOUDINARY_CLOUD_NAME=your_cloud_name
    CLOUDINARY_API_KEY=your_api_key
    CLOUDINARY_API_SECRET=your_api_secret
    ```

4.  **Start MongoDB:**

    Ensure you have a MongoDB instance running. If running locally, you can start it using:

    ```bash
    sudo systemctl start mongod
    ```

5.  **Run the application:**

    *   **Development mode (with nodemon):**

        ```bash
        pnpm run dev
        ```

    *   **Production mode:**

        ```bash
        pnpm start
        ```

    The API will be running on `http://localhost:5000` (or your specified PORT).

## API Endpoints

### Authentication & User Management

| Method | Endpoint                       | Description                                   | Access         |
| :----- | :----------------------------- | :-------------------------------------------- | :------------- |
| `POST` | `/api/auth/register`           | Register a new user (customer, seller, agent) | Public         |
| `POST` | `/api/auth/login`              | Log in a user                                 | Public         |
| `GET`  | `/api/auth/me`                 | Get current user profile                      | Authenticated  |
| `POST` | `/api/users/sellers/verify`    | Initiate seller verification (ID, facial)     | Authenticated (Seller) |
| `GET`  | `/api/admin/sellers/pending-verification`| Get sellers awaiting verification             | Authenticated (Admin) |
| `PUT`  | `/api/admin/sellers/:id/verify`| Manually verify a seller                      | Authenticated (Admin) |

### Product Management

| Method | Endpoint                       | Description                                   | Access         |
| :----- | :----------------------------- | :-------------------------------------------- | :------------- |
| `POST` | `/api/products`                | Create a new product listing                  | Authenticated (Seller) |
| `GET`  | `/api/products`                | Get all products (with filters/pagination)    | Public         |
| `GET`  | `/api/products/:id`            | Get a single product by ID                    | Public         |
| `PUT`  | `/api/products/:id`            | Update a product listing                      | Authenticated (Seller, Owner) |
| `POST` | `/api/products/:id/reviews`    | Submit a product review                       | Authenticated (Customer) |
| `GET`  | `/api/products/:id/reviews`    | Get reviews for a product                     | Public         |

### Order & Escrow Management

| Method | Endpoint                       | Description                                   | Access         |
| :----- | :----------------------------- | :-------------------------------------------- | :------------- |
| `POST` | `/api/orders`                  | Create a new order                            | Authenticated (Customer) |
| `GET`  | `/api/orders/:id`              | Get a single order by ID                      | Authenticated (Customer, Seller, Admin) |
| `PUT`  | `/api/orders/:id/pay`          | Update order to paid                          | Authenticated (Customer) |
| `PUT`  | `/api/orders/:id/status`       | Update order status (e.g., shipped)           | Authenticated (Seller, Admin) |
| `POST` | `/api/orders/:id/delivery-confirm`| Rider confirms delivery                       | Authenticated (Rider/Logistics) |

### Save Up Feature

| Method | Endpoint                       | Description                                   | Access         |
| :----- | :----------------------------- | :-------------------------------------------- | :------------- |
| `POST` | `/api/orders/saveup`           | Create a new Save Up goal                     | Authenticated (Customer) |
| `GET`  | `/api/orders/saveup`           | Get current user's Save Up goals              | Authenticated (Customer) |
| `POST` | `/api/orders/saveup/:id/deposit`| Deposit funds into a Save Up goal             | Authenticated (Customer) |

### Agent & Commission Management

| Method | Endpoint                       | Description                                   | Access         |
| :----- | :----------------------------- | :-------------------------------------------- | :------------- |
| `GET`  | `/api/agents/stats`            | Get current agent's stats and commissions     | Authenticated (Agent) |
| `POST` | `/api/agents/referral-code`    | Generate agent referral code                  | Authenticated (Agent) |

### Admin Endpoints

| Method | Endpoint                       | Description                                   | Access         |
| :----- | :----------------------------- | :-------------------------------------------- | :------------- |
| `GET`  | `/api/admin/stats`             | Get dashboard statistics                      | Authenticated (Admin) |
| `GET`  | `/api/admin/users`             | Get all users                                 | Authenticated (Admin) |
| `GET`  | `/api/admin/orders`            | Get all orders                                | Authenticated (Admin) |
| `GET`  | `/api/admin/transactions`      | Get all transactions                          | Authenticated (Admin) |

## Project Structure

```
.yovi-backend/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── agentController.js
│   │   ├── authController.js
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── sellerController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── CollectiveBuyingGroup.js
│   │   ├── Escrow.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Review.js
│   │   ├── SaveUp.js
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── agentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── userRoutes.js
│   ├── services/ (for external integrations like OTP, ID verification, payment gateways)
│   └── utils/ (for utility functions)
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Future Enhancements

*   **OTP Verification:** Implement actual SMS OTP service integration.
*   **ID & Facial Verification:** Integrate with a third-party ID and facial recognition API.
*   **Payment Gateway Webhooks:** Full implementation of Paystack/Flutterwave webhooks for payment confirmation and escrow management.
*   **Real-time Logistics Tracking:** Integration with logistics partners for real-time updates.
*   **Collective Buying Logic:** Implement the full logic for group formation, discount application, and refunds.
*   **Notifications:** Implement push notifications or email notifications for various events.
*   **Image Uploads:** Cloudinary integration for product images and seller verification documents.
*   **Comprehensive Error Handling:** More granular error handling and custom error classes.
*   **Testing:** Unit and integration tests.
*   **Deployment:** Dockerization and deployment scripts.

---

**Manus AI**
June 19, 2026
