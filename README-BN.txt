SHADOW LEAP — ESCAPE THE TRAPS
==============================

এটি একটি 2D platform puzzle game-এর সম্পূর্ণ source project। প্রথমে Android ছাড়াই browser-এ পরীক্ষা করা যাবে। Android APK/AAB বানাতে কম্পিউটারে Node.js এবং Android Studio লাগবে।

নতুন ডিজাইন আপডেট:
- Purple fantasy theme, নতুন branded main menu
- Splash screen, launcher icon এবং PWA icon assets
- Hero character artwork ও নতুন level/settings UI

গেমে আছে:
- ২০টি লেভেল ও level unlock
- চলন্ত / ভুয়া platform, spike trap, key ও exit door
- Touch control, keyboard control, pause/restart
- Coin, life, score/progress save
- Capacitor Android wrapper এবং AdMob plugin dependency

১) কম্পিউটারে চালানো:
   Node.js LTS ইনস্টল করো
   এই ফোল্ডারে Terminal খুলে চালাও:
   npm install
   npm run dev
   দেখানো local URL browser-এ খোলো।

২) Android project তৈরি:
   npm run build
   npx cap add android
   npx cap sync android
   npx cap open android
   Android Studio-তে Gradle sync করে Build > Generate Signed Bundle / APK থেকে APK অথবা AAB তৈরি করো।

৩) App Icon / Native Splash:
   public/assets/app-icon.png হলো launcher icon-এর artwork এবং public/assets/splash-screen.png হলো 1080x1920 splash artwork। Android Studio-এর Image Asset দিয়ে launcher icon তৈরি করো। HTML splash screen ইতিমধ্যে যুক্ত আছে। Native splash আলাদাভাবে যোগ করতে চাইলে Capacitor Splash Screen plugin ও Android 12+ splash resource সেটআপ করতে হবে।

৪) AdMob বিজ্ঞাপন চালু:
   - Google AdMob account-এ app register করে নিজের Android App ID, Banner Ad Unit ID এবং Interstitial Ad Unit ID নাও।
   - src/main.js ফাইলের adConfig-এ নিজের ID বসাও।
   - Android app-এর AndroidManifest.xml-এ AdMob App ID metadata যোগ করো (Google-এর বর্তমান AdMob নির্দেশনা অনুসরণ করো)।
   - npm install-এর পরে npx cap sync android চালাও।
   - প্রথমে Google-এর test ad unit ID দিয়ে পরীক্ষা করবে। নিজের live ad-এ যাওয়ার আগে consent, privacy policy এবং Google Play ads policy মেনে চলবে।
   - App ID এবং Ad Unit ID এক জিনিস নয়। App ID সাধারণত ca-app-pub-...~... এবং Ad Unit ID ca-app-pub-.../... ফরম্যাটের।

গুরুত্বপূর্ণ:
- এই ZIP-এ তৈরি APK/AAB নেই; এটি source project।
- বিজ্ঞাপন এখন placeholder ID-তে আছে। নিজের AdMob ID না বসানো পর্যন্ত বিজ্ঞাপন দেখাবে না।
- Play Store-এ প্রকাশের জন্য Play Console account, app icon, screenshots, privacy policy, content rating, target API এবং signing লাগবে।
- APKPure/Uptodown-এর নিজস্ব submission ও policy requirements আলাদাভাবে পূরণ করতে হবে।
- কোনো স্টোরে প্রকাশ বা অনুমোদন নিশ্চিত নয়।
- অ্যাপের নাম, package ID, icon, privacy policy ও বিজ্ঞাপনের সেটআপ প্রকাশের আগে যাচাই করবে।


V2.1 ANDROID / ADMOB UPDATE
---------------------------
- Native Android launcher icon resources প্রস্তুত: android-resources/app/src/main/res/
- Capacitor asset source: assets/icon-only.png এবং assets/splash.png
- AdMob code-এ Google official TEST IDs সেট করা আছে; নিজের ID পেলে src/main.js ও AndroidManifest.xml-এ বসাতে হবে।
- বিস্তারিত Android APK/AAB ও AdMob নির্দেশনা: android-setup/ANDROID-BUILD-BN.txt
- এই ZIP-এ compile করা APK/AAB নেই; Android SDK ও Gradle build environment দরকার।


V2.2 ADMOB ID CONFIGURATION
----------------------------
- App ID: ca-app-pub-3328372425543902~2125768059
- Banner: ca-app-pub-3328372425543902/1287329104
- Interstitial: ca-app-pub-3328372425543902/9022348898
- Rewarded: ca-app-pub-3328372425543902/5076858318
- Main menu-তে "WATCH AD FOR COINS" বাটন যোগ করা হয়েছে। Rewarded ad সম্পন্ন হলে SDK reward result অনুযায়ী coin যোগ হয়।
- /3725469384 ID এই build-এ ব্যবহার করা হয়নি।
- ZIP-টি source project; compile করা APK/AAB নয়। প্রথমে test ad দিয়ে পরীক্ষা করো। নিজের live ad নিজে click করবে না।


V5 NOTE (2026-11-30)
-------------------
- Vite base path is set to './' for relative asset paths in built output.
- AdMob App ID and the three supplied ad unit IDs are configured in src/main.js.
- Do not open index.html directly from the extracted folder. Run the Vite dev server or build the web assets first.
- This is source code, not a ready-to-install APK/AAB. Live ad serving requires app review and policy/privacy setup.


V6 UPDATE — DOWNLOAD BUTTON + GITHUB APK BUILD
- Main menu-তে DOWNLOAD GAME বাটন যোগ করা হয়েছে।
- বাটনটি GitHub Releases-এর latest SHADOW-LEAP.apk ফাইলে যায়।
- .github/workflows/android-apk.yml যোগ করা হয়েছে; GitHub Actions Debug APK build করে Artifact হিসেবে দেবে।
- প্রথম Release না হওয়া পর্যন্ত Download Game বাটনে APK পাওয়া যাবে না।
- GitHub-এ আপলোডের সময় এই ফোল্ডারের ভেতরের সব ফাইল repository root-এ রাখবে; shadow-leap-game নামে nested folder করবে না।
- Actions > Build Shadow Leap Android APK > Artifacts থেকে APK পাওয়া যাবে।
- এই ZIP source project; APK এখনো build করা হয়নি।


V7 FIX — GITHUB PAGES LOADING
-----------------------------
আগের GitHub Pages-এ source index.html সরাসরি দেখানো হচ্ছিল, তাই Vite-এর package import resolve হয়নি এবং splash screen আটকে ছিল।
এখন .github/workflows/deploy-pages.yml যোগ করা হয়েছে:
- GitHub Actions-এ Vite build করে dist তৈরি করবে।
- dist GitHub Pages-এ deploy হবে।
- GitHub Repository > Settings > Pages > Build and deployment > Source = GitHub Actions নির্বাচন করবে।
- ZIP-এর shadow-leap-game ফোল্ডারের ভেতরের সব ফাইল repository-র root-এ আপলোড করবে; nested shadow-leap-game folder নয়।
- GitHub Actions-এ Deploy Shadow Leap Web Game সফল হলে Pages URL reload করবে।
