# 🐾 PawRescue – Stray Animal Rescue, Adoption and Veterinary Coordination App

**PawRescue** is a production-ready mobile platform engineered to unify and streamline stray animal rescue reporting, pet adoptions, and veterinary care coordination into a single modern Android application built with React Native, Expo, TypeScript, and Firebase.

---

## 📱 Features Overview

### 1. 🚨 Stray & Injured Animal Rescue
- **Emergency Reporting**: Report injured, distressed, or stray animals with species tags (Dog, Cat, Other).
- **GPS Location Detection**: Seamlessly captures device latitude, longitude, and reverse-geocodes into street addresses, with fallback for manual entry.
- **Photo Uploads**: Multi-photo capture and display for precise animal identification.
- **Rescue Progress Tracking**: Real-time status pipeline (`Pending` ➔ `Accepted` ➔ `Rescue In Progress` ➔ `Rescued` ➔ `Completed`).
- **Volunteer Coordination**: Volunteers can review pending rescue alerts, accept cases, and publish live field notes.

### 2. 🐶 Adoption Marketplace
- **Shelter Pet Catalog**: Browse available rescued pets with age, breed, gender, and clinical health status.
- **Search & Filters**: Instant filtering by category (Dog, Cat, Other) and keyword queries.
- **Adoption Applications**: Prospective pet owners can submit housing conditions, pet experience, and family details.
- **Administrative Decision Flow**: Admins and rescue coordinators can approve or reject applications, automatically transitioning animal status to `Adopted`.

### 3. 🩺 Veterinary Hub & Medical Records
- **Veterinarian Directory**: Comprehensive profiles of certified veterinary surgeons, clinics, contact details, and ratings.
- **Appointment Scheduling**: Pet parents can book visits with preferred dates, time slots, and symptom descriptions.
- **Protected Medical Charts**: Only authorized Veterinarians and Admins can log clinical diagnoses, prescriptions, treatment protocols, and vaccination history.

### 4. 👥 4-Tier Role-Based Architecture
- **General User**: Report stray animals, browse adoption catalog, book vet visits, view pet health history.
- **Rescue Volunteer**: Volunteer dashboard with rescue statistics, incoming alert radar, and case management tools.
- **Veterinarian Doctor**: Clinical dashboard, patient appointment calendar, and medical chart generation.
- **System Administrator**: Protected central command portal with real-time operations metrics, dispatch oversight, and adoption approvals.

> 💡 **College Presentation Feature**: The app includes a dedicated **Live Role Simulator** in the Profile & Sign-In screens, allowing one-tap switching between any of the 4 roles during demonstrations.

---

## 🛠️ Technology Stack

- **Framework**: React Native 0.88 with Expo SDK 58
- **Language**: TypeScript (strict type check: `npx tsc --noEmit` passing with 0 errors)
- **State & Data**: React Context API (`AuthContext`, `DataContext`) + Firebase Cloud Firestore
- **Authentication**: Firebase Authentication (Email/Password with protected role enforcement)
- **Storage**: Firebase Storage for rescue & adoption photographs
- **Hardware Integrations**:
  - `expo-location` (GPS coordinates & reverse geocoding)
  - `expo-image-picker` (Camera & gallery upload)
  - `@expo/vector-icons` (Material Community Icons)
- **Design Theme**: Forest Green (`#236B45`), Warm Orange (`#F2A65A`), Light Cream (`#F7F6EF`), White cards, soft elevation shadows.

---

## 🗄️ Cloud Firestore Collections Schema

| Collection Name | Document ID | Key Fields | Access Control |
|---|---|---|---|
| `users` | `{uid}` | `email`, `displayName`, `role`, `phone`, `createdAt` | Owner read/write; Admin read/write |
| `rescue_reports` | Auto ID | `reporterId`, `animalType`, `description`, `photos`, `location: {latitude, longitude, address}`, `status`, `volunteerId`, `volunteerName`, `rescueNotes`, `createdAt`, `updatedAt` | Public create/read; Volunteers & Admins update |
| `adoption_animals` | Auto ID | `name`, `type`, `breed`, `age`, `gender`, `healthInfo`, `photos`, `status: 'Available' \| 'Pending' \| 'Adopted'`, `postedBy` | Public read; Volunteer/Admin write |
| `adoption_requests`| Auto ID | `animalId`, `animalName`, `applicantId`, `applicantName`, `applicantPhone`, `housingType`, `hasOtherPets`, `experienceDescription`, `status: 'Pending' \| 'Approved' \| 'Rejected'` | Applicant & Admin read; Admin update |
| `veterinarians` | `{uid}` | `name`, `clinicName`, `specialization`, `phone`, `email`, `address`, `experienceYears`, `rating`, `avatarUrl` | Public read; Vet/Admin update |
| `appointments` | Auto ID | `userId`, `userName`, `vetId`, `vetName`, `petName`, `animalType`, `preferredDate`, `preferredTime`, `reason`, `status` | Patient & Vet read/update |
| `medical_records`| Auto ID | `animalName`, `ownerId`, `vetId`, `vetName`, `diagnosis`, `treatment`, `vaccinations[]`, `date` | Owner & Vet read; Authorized Vet create/update |

---

## 🚀 Setup & Execution Guide

### 1. Prerequisites
- Node.js (v18+)
- Android Studio with Android Virtual Device (AVD) OR Expo Go on a physical phone.

### 2. Environment Configuration
Copy `.env.example` to `.env` and fill in your Firebase project credentials:
```bash
cp .env.example .env
```
*(The application already includes pre-configured demo credentials and fallback mock data for testing immediately without active keys).*

### 3. Running the App Locally
```bash
# Start Expo development server
npx expo start
```
- Press `a` in the terminal to launch on an Android emulator.
- Or scan the QR code using the **Expo Go** Android app.

### 4. Compiling a Release Android APK (EAS Build)
1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```
2. Log in to your Expo account:
   ```bash
   eas login
   ```
3. Configure project for Android APK:
   ```bash
   eas build:configure
   ```
4. Build the standalone APK:
   ```bash
   eas build -p android --profile preview
   ```
   Download the generated `.apk` and install directly onto any Android phone.

---

## 🔒 Security Rules

The project includes production-ready security rules:
- `firestore.rules`: Enforces role-based permissions (preventing non-admins from modifying administrative documents or medical records).
- `storage.rules`: Protects media uploads and limits file sizes.
