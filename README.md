# React Native - Exam Project: Functional Guide & Setup

## 1. Project Overview
- **Application Name:** `Tesla Fitness` (`teslafitness`)
- **Application Category / Topic:** Fitness & Health Tracker
- **Main Purpose:** `Tesla Fitness` is a mobile application developed with React Native (0.81.5) and Expo (SDK 54), designed to help users monitor their daily physical activity and log workouts. The app integrates native hardware sensors (`expo-sensors` pedometer) to track steps in real time, combined with Firebase Firestore to persistently store workout metrics (cardio and strength sessions) and display weekly progress charts.

---

## 2. User Access & Permissions
- **Guest (Not Authenticated):** Unauthenticated users can use "Guest Mode" to explore the application. They can view the Home and Progress screen layouts, and live steps are counted via the device sensor. Write operations are restricted; attempting to log a workout or modify profile data triggers a native alert: *"В режим Гост профилът не може да се запазва."*
- **Authenticated User:** Logged-in users have access to cardio and strength workout logging, individual settings, cloud sync with Firestore, weekly history charts, and sign-out.

---

## 3. Authentication & Session Handling
- **Authentication Flow:**
  1. On startup, the app checks the authentication state via Firebase Auth.
  2. Active sessions go straight to the main tab dashboard.
  3. Unauthenticated users can sign in, register with email/password, or continue in Guest Mode.
  4. Authenticated users are mapped to their `uid` for Firestore persistence.
  5. Clicking **"ИЗХОД ОТ ПРОФИЛА"** signs out and clears the session state.
- **Session Persistence:** Handled via Firebase Authentication SDK across app restarts until explicit sign-out.

---

## 4. Navigation Structure
- **Root Navigation Logic:** Dynamically switches based on authentication/guest state.
- **Main Navigation:** Bottom Tab Navigation with three tabs:
  - **Начало (Home):** Daily status and live step progress.
  - **Прогрес (Progress):** Analytics charts, workout logs, and training forms.
  - **Профил (Profile):** Profile details, account status, and sign-out action.
- **Nested Navigation / Overlays:** Modular overlays and native alerts for diagnostics and daily breakdowns.

---

## 5. List -> Details Flow
- **List / Overview Screen:** The **Прогрес** tab displays recent logged workouts (*"Последни записани тренировки"*) alongside an interactive weekly bar chart.
- **Details Screen:** Tapping a day indicator opens a detailed overlay with that day's logged metrics (e.g., step targets and cardio/strength entries).

---

## 6. Data Source & Backend
- **Backend Type:** Firebase Firestore (NoSQL) and Firebase Authentication.

---

## 7. Data Operations (CRUD)
- **Read (GET):** Real-time Firestore listeners (`onSnapshot`) for step targets, profile settings, and weekly metrics.
- **Create (POST):** Cardio (**"ЗАПАЗИ КАРДИО"**) and strength (**"ЗАПАЗИ СИЛА"**) forms write entries to the user's Firestore collections.
- **Update / Sync:** Pull-to-refresh (`RefreshControl`) on the Progress screen triggers manual re-sync.

---

## 8. Forms & Validation
- **Forms Used:**
  1. **Cardio Workout Form:** Speed (km/h) and duration (minutes).
  2. **Strength Training Form:** Target muscle group, weight (kg), and repetitions.
- **Validation Rules:**
  - Strict TypeScript checks.
  - Required fields (e.g., alerting when cardio duration is missing).
  - Positive numeric validation before persistence.

---

## 9. Native Device Features
- **Used Native Feature:** Hardware Pedometer (`expo-sensors`).
- **Usage Description:** Reads device step counts to update dashboard progress indicators and remaining targets.

---

## 10. Typical User Flow
1. Launch `Tesla Fitness` and authenticate (or select Guest Mode).
2. Review daily sensor steps and goals on **Начало**.
3. Log cardio or strength activity on **Прогрес**.
4. Inspect updated weekly charts and daily details.

---

## 11. Error & Edge Case Handling
- **TypeScript Strict Mode:** Optional chaining (`user?.uid`) and safe fallbacks for auth state.
- **Form Validation Alerts:** Blocks incomplete/invalid submissions.
- **Guest Permissions Boundary:** Prevents unauthorized Firestore writes.

---

## 12. Environment & API Configuration
Do **not** commit real API keys or secrets to Git. Use `.env.example` as a reference and create a local `.env` file (or configure EAS Environment Variables):

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
How to Run the Application
Prerequisites
Node.js (v18+)

Expo Go (for local development testing) or an Android device/emulator for standalone preview builds.

Step 1: Clone the Repository
Bash
git clone [https://github.com/bobi021746/teslaFitness-softuni-exam.git](https://github.com/bobi021746/teslaFitness-softuni-exam.git)
cd teslaFitness-softuni-exam
Step 2: Install Dependencies
Bash
npm install
Step 3: Start Development Server
Bash
npx expo start
Step 4: Run on Device
Expo Go: Scan the QR code from the terminal on the same Wi-Fi network.

Emulator / CLI: Press a for Android or i for iOS in the Expo CLI menu.

Android Preview Build (EAS)
npx expo-doctor: 18/18 checks passed (duplicate native modules resolved and deduplicated).

Build profile: preview (eas build -p android --profile preview --clear-cache).

Build link: https://expo.dev/accounts/bobi56/projects/tesla-fitness/builds/8eba0863-2987-4513-8c9d-73fcba8e357a