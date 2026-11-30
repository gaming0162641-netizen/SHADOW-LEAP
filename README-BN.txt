SHADOW LEAP — ROOT UPLOAD EDITION (V8)

গুরুত্বপূর্ণ: ZIP Extract করার পর ভেতরের সব ফাইল ও .github ফোল্ডার GitHub repository-এর main branch-এর ROOT-এ আপলোড করবে। কোনো আলাদা shadow-leap-game ফোল্ডারের ভেতরে রাখবে না।

ওয়েবসাইট:
- GitHub Actions -> Deploy Shadow Leap Web Game workflow build করে dist প্রকাশ করবে।
- GitHub Settings -> Pages -> Source: GitHub Actions রাখতে হবে।
- Deploy workflow সবুজ (success) হলে ওয়েবসাইট refresh করবে।

Android APK:
- GitHub Actions -> Build Shadow Leap Android APK workflow debug APK তৈরি করবে।
- Workflow সফল হলে Artifacts থেকে SHADOW-LEAP-debug-apk ডাউনলোড করা যাবে।
- এটি debug APK; Play Store release-এর জন্য signed release AAB/APK, privacy policy, consent এবং store requirements আলাদাভাবে সম্পন্ন করতে হবে।

AdMob IDs (user-provided):
- App ID: ca-app-pub-3328372425543902~2125768059
- Banner: ca-app-pub-3328372425543902/1287329104
- Interstitial: ca-app-pub-3328372425543902/9022348898
- Rewarded: ca-app-pub-3328372425543902/5076858318

সতর্কতা:
- নতুন Ad Unit তৈরি করলে বিজ্ঞাপন চালু হতে কিছু সময় লাগতে পারে; AdMob review/approval প্রযোজ্য।
- Live ads দিয়ে নিজের অ্যাপে বারবার পরীক্ষা করবে না; AdMob test ads ব্যবহার করবে।
- ZIP হলো source project, APK নয়। APK GitHub Actions build সফল হলে পাওয়া যাবে।
- Android AdMob integration native app build-এ কার্যকর; GitHub Pages browser-এ AdMob plugin বিজ্ঞাপন দেখাবে না।


V9 FIX NOTES
- HTML ও web manifest-এর icon/hero image path root folder অনুযায়ী সংশোধিত।
- GitHub Pages workflow Vite build করে dist/ deploy করবে।
- npm cache option বাদ দেওয়া হয়েছে, কারণ repository-তে lockfile নাও থাকতে পারে।
- Android APK workflow আলাদা manual workflow_dispatch হিসেবে রাখা হয়েছে।
- ZIP-এর সব ফাইল repository root-এ upload করতে হবে; ZIP-এর ভেতরের folder নয়।
- GitHub Pages Settings > Build and deployment > Source: GitHub Actions রাখবে।
- Android workflow থেকে APK তৈরি না হওয়া পর্যন্ত Download Game লিংক APK দিতে পারবে না।
- এই ZIP source code; APK আগে থেকে তৈরি করা নেই।
