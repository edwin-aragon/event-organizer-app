# Event Organizer App

React Native event management application.

## Setup Instructions

### 1. Prerequisites
- Node.js (v14 or higher)
- npm
- Expo CLI (`npm install -g expo-cli`)
- Firebase account

### 2. Installation

1. Install dependencies:
```bash
npm install
```


### 3. Project Structure

```
event-organizer-app/
├── App.js
├── src/
│   └── screens/
│       ├── SignInScreen.js
│       ├── SignUpScreen.js
│       ├── DashboardScreen.js
│       ├── CreateEventScreen.js
│       ├── EditEventScreen.js
│       └── FavoritesScreen.js
├── package.json
└── README.md
```

### 4. Running the App

```bash
# Start the development server
expo start

# Run on iOS simulator
expo start --ios

# Run on Android emulator
expo start --android
```