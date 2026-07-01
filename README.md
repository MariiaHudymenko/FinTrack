# FinTrack

## Overview

FinTrack is a full-stack web application designed to simplify financial management for businesses, entrepreneurs, and freelancers. The platform centralizes financial operations by providing tools for income and expense tracking, budgeting, financial analytics, and reporting within a modern web interface.

The project was developed as an academic software engineering project, demonstrating full-stack web development, database design, REST API development, and financial data management.

The application aims to help users gain better control over their financial activities, improve decision-making through analytics, and reduce manual accounting processes.

---

## Features

The platform provides functionality for:

- User authentication and authorization.
- Income and expense management.
- Budget planning.
- Financial transaction management.
- Financial analytics and reporting.
- Interactive dashboards for data visualization.
- Business performance monitoring.
- Financial forecasting.
- Responsive user interface.
- Secure data storage and management.

---

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- CSS

### Backend

- Node.js
- Express.js
- REST API

### Database

- PostgreSQL

### Additional Tools

- Git
- Docker
- JWT Authentication

---

## Project Structure

```text
fintrack/
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── .env
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## System Architecture

FinTrack follows a client-server architecture.

The frontend is built with React and communicates with the backend through REST APIs. The backend processes business logic, performs financial calculations, manages authentication, and interacts with the PostgreSQL database.

This separation of responsibilities improves maintainability, scalability, and security while allowing independent development of frontend and backend components.

---

## Main Modules

### Authentication

Secure user registration, login, and session management.

### Dashboard

Provides an overview of financial performance, key indicators, and summarized statistics.

### Income & Expense Management

Allows users to create, update, categorize, and monitor financial transactions.

### Budget Management

Supports budget planning and expense control.

### Financial Analytics

Generates insights into business performance through charts, summaries, and financial indicators.

### Reporting

Creates financial reports based on recorded transactions.

---

## Installation

Clone the repository.

```bash
git clone https://github.com/MariiaHudymenko/FinTrack.git

cd FinTrack
```

### Backend

Navigate to the backend directory.

```bash
cd backend
```

Install dependencies.

```bash
npm install
```

Create a `.env` file.

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_secret_key
```

Start the backend server.

```bash
npm start
```

---

### Frontend

Navigate to the client directory.

```bash
cd client
```

Install dependencies.

```bash
npm install
```

Start the development server.

```bash
npm run dev
```

---

## Database

The application uses PostgreSQL to store:

- user accounts;
- financial transactions;
- income records;
- expense records;
- budgets;
- financial reports.

The database schema is designed to ensure data consistency while supporting efficient financial data processing.

---

## Security

The application includes several security mechanisms:

- JWT-based authentication;
- password encryption;
- protected API endpoints;
- input validation;
- secure database communication.

---

## Future Improvements

Future versions of FinTrack may include:

- AI-powered financial forecasting;
- automated budgeting recommendations;
- bank API integration;
- Google Sheets synchronization;
- export to Excel and PDF;
- recurring transaction management;
- multi-currency support;
- role-based access control;
- advanced business intelligence dashboards.

---

## Purpose

The purpose of FinTrack is to provide a centralized financial management platform that helps businesses and individuals monitor financial performance, automate accounting processes, and make data-driven financial decisions through modern web technologies.

---

## License

This project was developed for educational and portfolio purposes.