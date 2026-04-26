# ShopHub - Flipkart Clone Setup Instructions

This project is a full-stack e-commerce platform built with Next.js, Express, and MongoDB.

## Tech Stack
- **Frontend**: Next.js 16 (App Router), Tailwind CSS 4, Lucide React, Framer Motion.
- **Backend**: Node.js, Express, Mongoose, JWT, Multer.
- **Database**: MongoDB.

## Prerequisites
- Node.js installed.
- MongoDB running locally or a MongoDB Atlas string.

## Getting Started

### 1. Backend Setup
1. Open a terminal in the `backend` folder.
2. The `.env` file is already created with default values. Update `MONGO_URI` if needed.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Seed the database with dummy data:
   ```bash
   node seeder.js
   ```
5. Start the server:
   ```bash
   node index.js
   ```

### 2. Frontend Setup
1. Open a terminal in the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Features Implemented
- [x] **Premium Layout**: Flipkart-style Navbar, Category Menu, and Footer.
- [x] **Homepage**: Dynamic Carousel and Horizontal Scrollable Product Rows.
- [x] **Product Listing**: Sidebar filters for Price, Brand, and Rating.
- [x] **Product Detail**: Image gallery, detailed highlights, and offer sections.
- [x] **Global State**: Authentication and Cart Management using React Context.
- [x] **Admin Panel**: Dashboard with stats and product management table.
- [x] **Responsive Design**: Mobile-friendly grid layouts.
- [x] **Advanced UI**: Order Timeline tracking component.
