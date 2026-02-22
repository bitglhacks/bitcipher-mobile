# BitCipher Mobile - Production Build Guide

## Prerequisites

- Node.js 18+
- Expo CLI
- Android Studio (for Android builds)
- Physical Android device or emulator

## Installation

```bash
npm install
```

## Development

```bash
# Start development server
npm start

# Run on Android device/emulator
npm run android
```

## Production Build

### 1. Environment Setup

Ensure you have:

- Android keystore file for signing
- Proper app.json configuration
- Internet permissions enabled

### 2. Build Commands

```bash
# Build APK for local testing
npx expo build:android -t apk

# Build AAB for Google Play Store
npx expo build:android -t app-bundle

# Or use EAS Build (recommended)
npx eas build --platform android
```

### 3. EAS Build Setup (Recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for production
eas build --profile production --platform android
```

## Security Features

- HTTPS-only API communication
- No local storage of plaintext or passwords
- Secure password validation
- Input sanitization
- Error handling without exposing sensitive data

## Testing Checklist

- [ ] Encryption works with various text inputs
- [ ] Decryption works with valid passwords
- [ ] Password generation produces strong passwords
- [ ] Copy to clipboard functionality works
- [ ] Error handling for invalid inputs
- [ ] Network error handling
- [ ] App doesn't crash with edge cases
- [ ] Dark theme renders correctly
- [ ] Responsive layout on different screen sizes

## Deployment

1. Test thoroughly on physical devices
2. Generate signed APK/AAB
3. Upload to Google Play Console
4. Complete store listing requirements
5. Submit for review

## Troubleshooting

- Clear cache: `npx expo r -c`
- Check logs: `adb logcat`
- Verify permissions in app.json
- Ensure API endpoint is HTTPS
