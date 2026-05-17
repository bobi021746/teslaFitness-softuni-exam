# React Native - Exam Project: Functional Guide & Setup

## 1. Project Overview
* **Application Name:** `Tesla Fitness` (`teslafitness`)
* **Application Category / Topic:** Fitness & Health Tracker
* **Main Purpose:** `Tesla Fitness` is a mobile application developed with React Native and Expo, designed to help users monitor their daily physical activity and log workouts. The app solves the problem of manual step-tracking by integrating native hardware sensors to count steps in real-time, combined with a cloud database to persistently store workout metrics (cardio and strength sessions) and display weekly progress charts.

---

## 2. User Access & Permissions
* **Guest (Not Authenticated):** Unauthenticated users can use "Guest Mode" to explore the application. They can view the Home screen and the Progress screen layouts, and their live steps are counted using the device sensor. However, they have restricted write permissions. If a Guest attempts to log a workout or modify profile data, the app blocks the request and triggers a native validation alert: *"В режим Гост профилът не може да се запазва."*
* **Authenticated User:** Logged-in users have unrestricted access to all operations. They can securely log their cardio and strength training data, save individual settings, sync their progress to their account, view their historical weekly charts, and securely log out.

---

## 3. Authentication & Session Handling
* **Authentication Flow:**
  1. When the app initializes, it checks the authentication state via Firebase Auth.
  2. If a valid user token is active, the user bypasses the login screen and enters the main tab dashboard.
  3. If unauthenticated, the user can choose to sign in, sign up with email/password, or use the "Guest Mode" option.
  4. On successful login/registration, a unique user identifier (`uid`) is assigned, and data is synced with Firestore.
  5. Clicking **"ИЗХОД ОТ ПРОФИЛА"** on the Profile screen instantly signs out the user and clears the session stack.
* **Session Persistence:** Managed securely via Firebase Authentication SDK. User sessions persist automatically across application restarts, ensuring a frictionless user experience unless an explicit logout occurs.

---

## 4. Navigation Structure
* **Root Navigation Logic:** Split dynamically using a conditional state checking whether `user` is null, an anonymous guest, or a registered account, directing them to the appropriate entry screens.
* **Main Navigation:** Uses an optimized **Bottom Tab Navigation** structure featuring three responsive tabs:
  * **Начало (Home):** Shows the current daily status and real-time step progress.
  * **Прогрес (Progress):** Houses the analytics charts, workout logs, and training forms.
  * **Профил (Profile):** Displays profile information, account status, and the sign-out action.
* **Nested Navigation / Overlays:** Employs modular UI overlays and native alert components to reveal localized diagnostic logs and daily breakdowns without cluttering the screen real estate.

---

## 5. List -> Details Flow
* **List / Overview Screen:** The **Прогрес** tab acts as the primary list/overview screen. It features a list component displaying the "Последни записани тренировки" (Recent Logged Workouts) along with an interactive weekly bar chart representing step history.
* **Details Screen:** Users tap on specific historical day indicators within the chart interface to trigger a detailed pop-up overlay. This details view extracts specific route parameters containing the logged stats for that specific day, such as target achievements (e.g., `10 / 50000 steps`) and exact workout data (e.g., `Cardio: 8 km/h | 25 min`).

---

## 6. Data Source & Backend
* **Backend Type:** Real backend powered by **Firebase Firestore** (NoSQL Database) and **Firebase Authentication**.

---

## 7. Data Operations (CRUD)
* **Read (GET):** The application fetches step targets, profile configurations, and weekly performance numbers directly from Firestore using real-time listeners (`onSnapshot`), meaning the UI updates instantly when database changes occur.
* **Create (POST):** Implemented via specific workout logs. Users enter data into the input panels and click **"ЗАПАЗИ КАРДИО"** or **"ЗАПАЗИ СИЛА"**. This invokes `setDoc()` or `addDoc()` to feed new workout instances into the user's specific sub-collections in Firestore.
* **Update / Sync:** Handled via custom interactive elements including a **Pull-to-Refresh** controller (`RefreshControl`) at the top of the Progress screen, enabling users to force-sync and refresh backend statistics instantly.

---

## 8. Forms & Validation
* **Forms Used:**
  1. **Cardio Workout Form:** Inputs for running speed (km/h) and total runtime duration (minutes).
  2. **Strength Training Form:** Inputs for Target Muscle Group, Lifted Weight (kg), and Completed Repetitions.
* **Validation Rules:**
  * Strict null and type validations are written in TypeScript.
  * *Rule 1:* Required field check. If fields are left empty, an alert is triggered (e.g., `if (!cardioTime) { Alert.alert('Грешка', 'Моля, въведете време на бягане.'); }`).
  * *Rule 2:* Numerical validation. Inputs must be positive numbers to ensure proper database schema structure.

---

## 10. Native Device Features
* **Used Native Feature:** Device Sensors — **Pedometer (Hardware Step Counter)**
* **Usage Description:** Seamlessly integrated via the `expo-sensors` library. The app establishes a background-safe hardware listener that tracks the user's continuous step count. The fetched step values feed directly into the state management architecture, allowing the application to live-update the circular progress tracker on the dashboard and calculate remaining fitness goals dynamically.

---

## 11. Typical User Flow
1. **Launch & Auth:** User opens `Tesla Fitness`, logs into their account (or signs up / selects Guest Mode).
2. **Dashboard Review:** The home dashboard welcomes the user, showing their live sensor step count and remaining weekly goals.
3. **Logging Activity:** The user completes a gym session, navigates to the **Прогрес** tab, fills out the Speed and Duration metrics, and clicks **"ЗАПАЗИ КАРДИО"**.
4. **Analytics Check:** The weekly bar chart re-renders instantly to include the newly submitted physical data. User clicks the chart to view their granular stats.

---

## 12. Error & Edge Case Handling
* **TypeScript Null Safeguards:** The codebase is compiled under strict mode. Potential runtime crashes caused by reading undefined accounts (e.g., `auth.currentUser`) are neutralized using advanced Optional Chaining (`user?.uid`) and fallbacks.
* **Form Validation Alerts:** Prevents corrupted or partial data payloads from reaching Firestore by blocking form submission if any inputs fail the structural checks.
* **Guest Permissions Boundary:** The system intercepts database writes for anonymous sessions, preventing empty database garbage collection and notifying the user politely via alerts.

---
---

# 🛠️ HOW TO RUN THE APPLICATION (ИНСТРУКЦИИ ЗА СТАРТИРАНЕ)

### Prerequisites (Предварителни изисквания)
Make sure you have **Node.js** (v18 or higher) installed on your system. You also need the **Expo Go** application installed on your Android or iOS device to test the native pedometer sensor.

### Step 1: Clone the Repository (Сваляне на проекта)
Clone the project from GitLab using the terminal:
```bash
git clone [https://gitlab.com/bobi56bogdanov/teslafitness.git](https://gitlab.com/bobi56bogdanov/teslafitness.git)

Navigate into the project directory:

step 1: cd teslafitness

Step 2: Install Dependencies (Инсталиране на пакети)
Install all required Node modules and Expo packages listed in package.json:

Step 3: Start the Application (Стартиране)
Run the development server with a clean cache to initialize the components:
npx expo start -c

Step 4: Run on Device (Тестване)
Using Expo Go: Scan the QR code displayed in your terminal using your phone's camera (iOS) or the Expo Go app (Android). Make sure your phone and computer are connected to the same Wi-Fi network.

Using an Emulator: Press a for Android Emulator or i for iOS Simulator directly from the terminal control menu.
