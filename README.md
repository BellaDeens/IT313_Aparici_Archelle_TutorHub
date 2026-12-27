# TutorHub

TutorHub is a React Native and Expo mobile application that lets students browse weekly peer tutoring sessions, filter by subject or category, book sessions with conflict detection, check in via GPS, and schedule local reminders.

---

# Download Here!!

https://expo.dev/accounts/belladeens/projects/tutorhub/builds/27bfae7d-f9fe-4172-9953-bdaac5d93884
---

## Screenshots

| Login | Sessions | Book Session | My Bookings |
| :---: | :---: | :---: | :---: |
| ![Login Screen](https://drive.google.com/file/d/1ZLrIUTJ55G2c5UPZdpm0zIVVKaZOytDJ/view?usp=drive_link) | ![Sessions Screen](https://drive.google.com/file/d/16aVFqgpgnLGUKe2W_Ly_p_3nIMssbcVq/view?usp=sharing) | ![Book Session Screen](https://drive.google.com/file/d/1hNGrtWMkyQdnnIQ7mDJbFPioRBrHZd2_/view?usp=drive_link) | ![My Bookings Screen](https://drive.google.com/file/d/1iYDkJae4gXVkPQZBm2ql8w_kIwBieHA6/view?usp=drive_link) |

---

## Features

- **Account authentication:** Register a new account, sign in, stay logged in across app restarts, and sign out securely.
- **Browse, search, and filter sessions:** View weekly tutoring sessions from Supabase, search by subject or tutor name, filter by category chip, and clear filters with one tap.
- **Persistent filters:** Search and category filters stay saved locally even after closing and reopening the app.
- **Book and manage sessions:** Enter a student ID and topic to book a session, see a live badge count on the **My Bookings** tab, and cancel bookings anytime.
- **Conflict detection:** Sessions that overlap in time with an already-booked session on the same day display a **Conflict** badge and a schedule conflict warning before booking.
- **GPS check-in:** Verify attendance on booked sessions using a 200 m location check against the tutoring room.
- **Local reminders:** Schedule a local notification reminder directly from **Session Details**.
- **Profile photo:** Take a new photo with the camera or pick one from the gallery; saved per account on the device.
- **Offline error handling:** Pull down to refresh with clear error states and a **Retry** button when the network is unavailable.

---

## Tools Used

| Tool | Purpose |
| :--- | :--- |
| **React Native & Expo** | Cross-platform mobile app framework and development tooling. |
| **TypeScript** | Static typing for screens, components, hooks, and navigation routes. |
| **React Navigation** | Manages the Auth Stack, Bottom Tabs, Root Stack, and modal flows. |
| **Zustand** | Stores client-side search and category filter state. |
| **TanStack Query** | Fetches, caches, refetches, and invalidates server state for sessions and bookings. |
| **Supabase** | Provides user authentication, PostgreSQL database storage, and Row Level Security (RLS). |
| **AsyncStorage** | Persists Zustand filters and per-account base64 profile photos locally on the device. |
| **expo-location** | Checks whether the student is within 200 m of the tutoring room during check-in. |
| **expo-notifications** | Schedules local reminder notifications for booked sessions. |
| **expo-image-picker** | Lets users take or choose a profile photo from the camera or photo library. |
| **Jest & React Native Testing Library** | Runs unit, component, and screen tests. |
| **EAS Build** | Builds the standalone Android preview APK in the cloud. |

---

## Navigation Structure & Route Params

The app switches between an **Auth Stack** (when signed out) and a **Root Stack** containing the **Bottom Tabs** (when signed in):

- **AuthStack (`AuthStackParamList`)**
  - `Login`: `undefined`
  - `Register`: `undefined`
- **AppTabs (`AppTabsParamList`)**
  - `Sessions` (Tab title: *TutorHub*): `undefined`
  - `MyBookings` (Tab title: *My Bookings*, live badge count): `undefined`
  - `Profile` (Tab title: *Profile*): `undefined`
- **RootStack (`RootStackParamList`)**
  - `Tabs`: `undefined`
  - `SessionDetails`: `{ sessionId: string }`
  - `BookSession` (presented as modal): `{ sessionId: string }`

---

## State Management

- **Filter state (search query & category) → Zustand + AsyncStorage:** Lightweight client-side UI state that needs to survive app restarts without hitting the database.
- **Sessions & bookings → TanStack Query:** Server state from Supabase that benefits from caching, loading/error states, pull-to-refresh, and automatic invalidation after booking, checking in, or canceling.
- **Authentication session → AuthContext:** Global app state required everywhere from the root navigator down to booking mutations and profile photo storage keys.

---

## Conflict Rule & Enhancement

### Conflict Rule (`hasConflict`)
Two sessions conflict if they fall on the **same day** and their time ranges overlap (`startA < endB && startB < endA`). Any unbooked session that overlaps an existing booking shows a **Conflict** badge on the list and a warning on `BookSessionScreen`.

### My Enhancement: Grouped `SectionList` on My Bookings
Instead of a flat list, **My Bookings** uses a `SectionList` to group booked sessions chronologically by weekday (**Monday → Saturday**), making a student's weekly schedule easier to scan at a glance.

---

## How to Run

1. **Install dependencies:**
   ```bash
   npm install
