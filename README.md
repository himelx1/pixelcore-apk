# PixelCore — Android APK Source

Complete source code to build **PixelCore** (Isometric Pixel Studio) as an installable Android APK using GitHub Actions. All original features, UI, IndexedDB/localStorage saving, drawing tools, layers, and settings are kept intact.

## What was adapted for Android
- **Offline Bundled WebView (`WebViewAssetLoader`)**: Serves the compiled Vite app locally from `https://appassets.androidplatform.net/assets/www/index.html` so IndexedDB, localStorage, canvas, and ES modules work identically to Chrome.
- **Native Export Bridge (`ExportModal.tsx` + `MainActivity.kt`)**: PNG and JSON exports save directly to `Downloads/PixelCore/` on Android via `MediaStore` with a toast confirmation.
- **Native File Picker**: `<input type="file">` imports in Settings and Sprite Library open the Android file picker.
- **Android UI Polish**: Matching dark `#0D0E11` status & navigation bars, double-back-to-exit guard, hidden web "Install" prompt, and launcher icons generated from `public/pwa-512x512.png`.
- **Relative Vite Build Paths**: `base: './'` in `vite.config.ts` and relative icon/manifest links in `index.html`.
- **Service Worker Skipped in APK**: Avoids caching conflicts since assets are already bundled inside the APK.

## Push with Termux & Build APK
1. Create a new empty repository on GitHub (e.g. `pixelcore-apk`).
2. Extract this zip in Termux, then run:
   ```bash
   cd pixelcore-android
   git init
   git branch -M main
   git add .
   git commit -m "Initial PixelCore Android APK source"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. Open your repository on GitHub → **Actions** tab → click the **Build Android APK** workflow run → download **PixelCore-APK** artifact, unzip it, and install `PixelCore-installable.apk` on your phone.
