# BitCipher Mobile - Quick Start Guide

GitHub Repository: `https://github.com/bitglhacks/bitcipher-mobile`

## Project Structure

```
bitcipher-mobile/
├── app/
│   └── index.tsx              # Main app entry with navigation
├── src/
│   ├── components/
│   │   ├── ActionButton.tsx   # Reusable button component
│   │   ├── InputBox.tsx       # Reusable input component
│   │   └── ResultBox.tsx      # Reusable result display
│   ├── constants/
│   │   └── theme.ts           # Color palette and styling constants
│   ├── screens/
│   │   ├── EncryptScreen.tsx  # Text encryption interface
│   │   ├── DecryptScreen.tsx  # Text decryption interface
│   │   └── PasswordScreen.tsx # Password generation interface
│   └── services/
│       ├── api.ts             # API communication layer
│       └── crypto.ts          # Local crypto utilities
├── app.json                   # Expo configuration
├── package.json               # Dependencies
└── tsconfig.json             # TypeScript configuration
```

## Running the Application

### Development Mode

```bash
# Install dependencies
npm install

# Start development server
npm start

# In another terminal, run on Android
npm run android
```

### Production Build

```bash
# Build for Android (APK)
npx expo build:android -t apk

# Build for Google Play Store (AAB)
npx expo build:android -t app-bundle

# Or using EAS Build (recommended)
npx eas build --platform android
```

## Features Implemented

### 1. Encrypt Screen

- Text input for plaintext
- Password input with validation
- Encrypt button with loading state
- Ciphertext result display
- Copy to clipboard functionality

### 2. Decrypt Screen

- Text input for ciphertext
- Password input with validation
- Decrypt button with loading state
- Plaintext result display
- Copy to clipboard functionality

### 3. Password Generator

- Customizable password length (8-128 characters)
- Toggle between API and local generation
- Strong password generation
- Copy to clipboard functionality

## Security Features

- HTTPS-only API communication
- No local storage of sensitive data
- Password validation (min 8 characters)
- Input sanitization
- Secure error handling
- Clipboard integration for easy sharing

## UI/UX Features

- Dark theme with cybersecurity aesthetic
- Bottom tab navigation
- Responsive design
- Touch-friendly controls
- Loading states and feedback
- Consistent styling system

## API Integration

Connects to: `https://bitcipher.onrender.com/api`
Endpoints used:

- POST `/encrypt` - Text encryption
- POST `/decrypt` - Text decryption
- POST `/generate-password` - Password generation

## Dependencies

- react-native
- expo
- @react-navigation/native
- @react-navigation/bottom-tabs
- axios
- expo-clipboard
- TypeScript

The application is ready for production deployment on Android devices.

## Android APK

Download the latest BitCipher Android app:

[Download BitCipher APK](https://drive.google.com/file/d/1bQDjAeKIinUYPsdQlHBlpXIv5fPgoaA0/view?usp=sharing)
