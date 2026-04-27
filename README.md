# Cook Together

A real iPhone app for sharing recipes with friends. Create cookbooks, paste in recipes from anywhere, save the ones you want to try, and share whole cookbooks via WhatsApp.

Built with **Expo + React Native** so you can run it directly on your iPhone using the free **Expo Go** app — no Mac, no Xcode, no App Store needed for testing.

## What's in here

```
cookTogether/
├── App.js                    main entry — routing + persistence
├── app.json                  Expo config (app name, bundle id, etc.)
├── package.json              dependencies
├── babel.config.js
├── src/
│   ├── theme.js              colors + fonts
│   ├── storage.js            AsyncStorage persistence
│   ├── share.js              WhatsApp deep-link helper
│   ├── parser.js             best-effort recipe parser
│   ├── data.js               sample cookbooks shown on first launch
│   ├── atoms.js              reusable buttons / inputs / chips
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── SignupScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── BookDetailScreen.js
│   │   ├── RecipeScreen.js
│   │   └── SavedScreen.js
│   └── modals/
│       ├── NewBookModal.js     emoji picker + name
│       └── ShareSheet.js       WhatsApp / Share / Email / SMS
├── cook-together.html         old web prototype (kept as design reference)
└── ios-frame.jsx              old iOS frame from prototype
```

## How to run on your iPhone

You'll need: **Node.js 18+** on your computer and the **Expo Go** app on your iPhone (free, in the App Store).

1. Install Expo Go on your iPhone — search "Expo Go" in the App Store.
2. Make sure your iPhone and your computer are on the **same Wi-Fi network**.
3. Open a terminal in this folder (`C:\Users\nogah\Desktop\react\cookTogether`) and run:

   ```
   npm install
   npx expo start
   ```

4. A QR code will appear in your terminal. Open the **Camera app** on your iPhone, point it at the QR code, and tap the Expo notification. The app will open in Expo Go.

That's it. Saving a file on your computer reloads instantly on your phone.

### If you want to run on a simulator instead

- **iOS Simulator** (Mac only): press `i` in the Expo terminal.
- **Web preview**: press `w` in the Expo terminal — opens at `http://localhost:8081`.

## Features

- **Cookbooks** — create new cookbooks with an emoji + name, browse the ones you have.
- **Add recipes by paste** — tap the orange `+ Add a Recipe` button on the home screen, paste a recipe from any source, the parser splits it into ingredients + steps, then pick which cookbook to save it to.
- **Save for later** — tap the heart on any recipe; saved recipes are accessible from the ❤️ button at top-right of the dashboard.
- **Share via WhatsApp** — opens WhatsApp directly with a pre-filled message listing your cookbook and its recipes. If you enter a phone number it goes straight to that contact.
- **Persistence** — everything is saved to your device via AsyncStorage; cookbooks and recipes survive app restarts.
- **Other share options** — Email, SMS, or the native iOS share sheet.

## Going to the App Store later

When you're ready to ship a real installable app:

1. Create an [Expo account](https://expo.dev/) (free).
2. Run `npx eas build --platform ios` — Expo builds the `.ipa` for you in the cloud, no Mac required for the build itself.
3. To submit to the App Store you do need an Apple Developer account ($99/yr) and a Mac (or use EAS Submit).

## Notes

- Custom fonts (Playfair Display, DM Sans) are stand-ins right now — using system serif and sans. To use the real fonts, install `expo-font` + `@expo-google-fonts/playfair-display` + `@expo-google-fonts/dm-sans` and load them in `App.js`.
- WhatsApp deep-linking falls back from `whatsapp://` (the installed app) to `https://wa.me/` (the web link) automatically.
- The login/signup screens currently accept any input — they're stubs. Wire them to a real auth backend (Firebase Auth, Supabase, Clerk, etc.) when you're ready.
