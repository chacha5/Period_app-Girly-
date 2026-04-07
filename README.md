# Period App

A period tracking application built with Node.js, Express.js, MongoDB, and EJS.

## Main Features

- Add new period data
- Display all period data in Dashboard
- Edit period data
- Delete period data
- View statistics and summaries

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Frontend**: EJS (Embedded JavaScript Templates), HTML, CSS, JavaScript
- **Others**: Bootstrap (for CSS framework)

## Installation and Running the Project

### Prerequisites

- Node.js (version 14 or higher)
- MongoDB (install and run MongoDB server)

### Installation Steps

1. Clone or download this project to your machine.

2. Navigate to the project folder:
   ```
   cd Period_app
   ```

3. Install dependencies:
   ```
   npm install
   ```

4. Configure MongoDB:
   - Ensure MongoDB server is running
   - Edit `config/db.js` if necessary to set the connection string

5. Run the application:
   ```
   npm start
   ```

6. Open your browser and go to `http://localhost:3000`

## Project Structure

```
Period_app/
├── app.js                 # Main application file
├── package.json           # Dependencies and scripts definition
├── config/
│   └── db.js              # Database connection configuration
├── controllers/
│   ├── controllerMongoose.js  # Controller for Mongoose operations
│   └── periodController.js    # Controller for managing periods
├── models/
│   └── Period.js          # Period data model
├── public/
│   ├── css/
│   │   └── styles.css     # CSS file
│   └── js/
│       └── script.js      # Client-side JavaScript file
├── routes/
│   └── periodRoutes.js    # Routes for period operations
├── views/
│   ├── add-period.ejs     # Add period page
│   ├── dashboard.ejs      # Dashboard page
│   ├── edit-period.ejs    # Edit period page
│   ├── error.ejs          # Error display page
│   ├── home.ejs           # Home page
│   └── partials/
│       ├── footer.ejs     # Footer partial
│       └── header.ejs     # Header partial
└── README.md              # This file
```

## API Endpoints

- `GET /` - Home page
- `GET /dashboard` - Display Dashboard
- `GET /add-period` - Add period page
- `POST /add-period` - Add new period
- `GET /edit-period/:id` - Edit period page
- `POST /edit-period/:id` - Update period
- `POST /delete-period/:id` - Delete period

