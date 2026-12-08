# Travel Diary

Travel Diary is my React Native course project. Users can save places they have visited, add photos and keep their travel memories.

## Links

- [Download APK](https://github.com/smdev58/Travel-Diary/releases/download/v1.0.0/travel-diary.v1.0.0.apk)
- [Release v1.0.0](https://github.com/smdev58/Travel-Diary/releases/tag/v1.0.0)
- [EAS build](https://expo.dev/accounts/ssa1212/projects/travel-diary/builds/59175924-b159-4022-986a-6c670234809e)

## Installation

Install Node.js LTS and Expo Go on your phone.

1. Clone the repository and open its folder.
2. Install the packages.

```bash
npm install
```

3. Copy `.env.example` to `.env` and fill in the Supabase project URL and publishable key.

```env
EXPO_PUBLIC_SUPABASE_URL=your-project-url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

4. Start the development server.

```bash
npx expo start --lan
```

5. Connect your phone and computer to the same Wi-Fi network and open the project in Expo Go. On a physical iPhone, sign in to Expo Go and Expo CLI with the same Expo account using `npx expo login`.

For a new Supabase backend, enable email/password authentication, disable Confirm email for direct login after registration, and run `supabase/trips.sql`, followed by `supabase/trip-management.sql`, in the SQL Editor. These scripts create the trips table, private photo bucket and access policies.

## Test Account

- Email: `tester@example.com`
- Password: `TravelTest!68pQ4`

The test account is already confirmed and contains sample visits. Use it with the existing Travel Diary backend.

## AI Assistance

AI tools were used to help improve the visual design, including the colors, cards, buttons and forms.

## Functional Guide

### 1. Project Overview

**Application Name:** Travel Diary

**Application Category / Topic:** Travel

**Main Purpose:** Travel Diary is a personal diary for visited places. Users can write about a visit, choose its date and add a photo. Each user has a separate collection of travel memories.

### 2. User Access & Permissions

#### Guest (Not Authenticated)

Guests can open Login and Register.

#### Authenticated User

Logged-in users can open My Trips, Profile, About, Add Trip, Trip Details and Edit Trip. They can create, view, edit and delete their own visits. Supabase row-level security checks ownership, and uploaded photos are stored in the user's own folder in a private bucket.

### 3. Authentication & Session Handling

#### Authentication Flow

1. When the app starts, it checks for a saved Supabase session and shows a loading indicator.
2. A user with a session sees the main tabs. A user who needs to sign in sees Login and Register.
3. Login sends the email and password to Supabase. Successful login opens My Trips.
4. Registration creates an account and opens My Trips. Email confirmation is disabled for this course project.
5. Log out is available in Profile. It signs out the current device and returns the user to Login.

#### Session Persistence

Supabase saves the session through Expo SecureStore. The app restores it after a restart. Supabase refreshes expired access tokens and listens for authentication changes. Automatic token refresh runs while the app is active.

### 4. Navigation Structure

#### Root Navigation Logic

AuthContext supplies the current user. The root navigator chooses between the authentication screens and the main application.

#### Main Navigation

There are two bottom tabs.

- **My Trips** opens the travel diary.
- **Profile** shows the user's email and Log out button.

#### Nested Navigation

My Trips contains a Native Stack Navigator with Trips, About, Add Trip, Trip Details and Edit Trip. Login and Register use a separate Native Stack Navigator.

### 5. List â†’ Details Flow

#### List / Overview Screen

My Trips loads the user's visits from Supabase. A FlatList shows the place name, country, visit date and photo when one is available. The newest visit dates appear first. Pull-to-refresh reloads the list from the server.

#### Details Screen

Tapping a visit opens Trip Details and passes its `tripId` through route parameters. The details screen loads that record for the current user. It shows the description, date, photo and whether the user would visit again. Edit and Delete are available on this screen.

### 6. Data Source & Backend

#### Backend Type

The app uses a real Supabase backend.

- **Authentication** handles email/password accounts.
- **PostgreSQL** stores visits in the `trips` table.
- **Storage** stores uploaded photos in the private `trip-photos` bucket.

A trip contains an ID, owner ID, place name, country, description, visit date, revisit choice, photo reference and creation time. Records remain in the database between visits to the app. The sample visits are also stored in Supabase.

### 7. Data Operations (CRUD)

#### Read (GET)

My Trips fetches the current user's records. Trip Details and Edit Trip load a single record by its ID and owner ID. Uploaded photos use temporary signed URLs.

#### Create (POST)

The Add trip button opens the form. The user enters the visit details and can choose a photo. Save trip validates the fields, uploads the chosen image and creates the database record. The app then opens its details.

#### Update / Delete (Mutation)

Edit trip opens the same form with the saved values. Saving updates the existing record and returns to its details. The user can also choose a replacement photo.

Delete trip asks for confirmation before removing the record. After deletion, the app returns to My Trips and reloads the list. It also tries to remove the record's uploaded photo. If photo cleanup fails, the app shows a message.

### 8. Forms & Validation

#### Forms Used

- Login
- Register
- Add Trip
- Edit Trip

#### Validation Rules

| Field | Rules |
| --- | --- |
| Email | Required and must have a valid email format |
| Login password | Required |
| Registration password | Required and at least 8 characters |
| Confirm password | Must match the password |
| Place name | Required, 3 to 80 characters after trimming |
| Country | Required, 2 to 60 characters after trimming |
| Description | Required, 10 to 1000 characters after trimming |
| Visit date | Required and must be today or earlier |
| Photo | Optional, uploaded JPEG must be at most 5 MB |

The form uses DateTimePicker for the date and a Switch for Would visit again. Text fields are controlled with React state. Forms use ScrollView and KeyboardAvoidingView, and saving buttons are disabled while a request is running.

### 9. Native Device Features

#### Used Native Feature(s)

Image Picker provides access to the phone's photo library.

#### Usage Description

Choose photo is available in Add Trip and Edit Trip. The app requests photo access and opens the gallery. The user can select and crop an image, then see a preview in the form. The image is converted to JPEG and compressed before upload. Images wider than 1400 pixels are resized. Saving uploads the photo to Supabase and links it to the visit.

### 10. Typical User Flow

1. Register to enter the app, or log in with the test account.
2. Open My Trips and tap Add trip.
3. Enter a place name, country and description.
4. Choose the visit date, set Would visit again and optionally choose a photo.
5. Save the visit and view its details.
6. Return to My Trips and pull down to refresh.
7. Open a visit to edit it or delete it after confirmation.
8. Open Profile to log out.

### 11. Error & Edge Case Handling

- Authentication and validation errors appear on the relevant form.
- A loading indicator appears while restoring the session or loading records.
- A failed session restore offers Try again.
- Failed list and details requests show an error and a retry button.
- A new account sees an empty diary message.
- An unavailable record shows a message and a way back to My Trips.
- Denied photo permission explains that access can be enabled in the phone settings.
- Canceling photo selection keeps the form.
- A failed save keeps the entered values and shows an error.
- Deletion requires confirmation and reports failures.
- Requests are canceled when the list or details screen loses focus.
