# Firebase Setup Guide for Toko Buah Online

## Step 1: Create Firebase Project

### 1.1 Access Firebase Console
1. Open your web browser and go to: https://console.firebase.google.com/
2. Sign in with your Google account (Gmail)

### 1.2 Create New Project
1. Click the **"Create a project"** button (or "Add project" if you have existing projects)
2. Enter project details:
   - **Project name**: `toko-buah-online`
   - **Project ID**: This will auto-generate as `toko-buah-online` (you can change if needed)
3. Check the box for **"I accept the Firebase terms"**
4. Click **"Continue"**

### 1.3 Configure Google Analytics (Optional but Recommended)
1. Toggle **"Enable Google Analytics for this project"** to ON
2. Choose or create a Google Analytics account
3. Click **"Create project"**

### 1.4 Wait for Project Creation
- Firebase will take 1-2 minutes to create your project
- Once ready, click **"Continue"**

---

## Step 2: Enable Authentication

### 2.1 Access Authentication
1. In your Firebase project dashboard, click **"Authentication"** in the left sidebar
2. Click **"Get started"**

### 2.2 Configure Sign-in Methods
1. Go to the **"Sign-in method"** tab
2. Enable the following providers:

#### Google Sign-In:
1. Click on **"Google"** in the provider list
2. Toggle the **"Enable"** switch
3. Enter your project support email (your Gmail)
4. Click **"Save"**

#### Email/Password:
1. Click on **"Email/Password"** in the provider list
2. Toggle the **"Enable"** switch
3. Click **"Save"**

#### Anonymous:
1. Click on **"Anonymous"** in the provider list
2. Toggle the **"Enable"** switch
3. Click **"Save"**

### 2.3 Configure Authorized Domains (Optional)
- Your app will work on `localhost` for testing
- When deploying to GitHub Pages, add your GitHub Pages domain

---

## Step 3: Set Up Firestore Database

### 3.1 Create Database
1. Click **"Firestore Database"** in the left sidebar
2. Click **"Create database"**

### 3.2 Choose Security Rules
1. Select **"Start in test mode"**
   - Note: This allows anyone to read/write (temporary for development)
   - You'll update security rules later for production

### 3.3 Select Location
1. Choose a location closest to your users:
   - `asia-southeast1` (Singapore) - Good for Southeast Asia
   - `asia-southeast2` (Jakarta) - Best for Indonesia
   - `us-central1` (Iowa) - Default, works globally
2. Click **"Done"**

### 3.4 Wait for Setup
- Firestore will take a moment to initialize
- You'll see your database dashboard once ready

---

## Step 4: Get Firebase Configuration

### 4.1 Access Project Settings
1. Click the gear icon (⚙️) next to **"Project Overview"**
2. Select **"Project settings"**

### 4.2 Add Web App
1. Scroll down to **"Your apps"** section
2. Click the **"</>"** icon (Web app)

### 4.3 Register App
1. **App nickname**: `Toko Buah Online`
2. **Also set up Firebase Hosting**: ✅ Check this box (for future deployment)
3. Click **"Register app"**

### 4.4 Copy Configuration
1. You'll see a code block with your Firebase config
2. **Copy the entire config object** (looks like this):

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC_XXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "toko-buah-online.firebaseapp.com",
  projectId: "toko-buah-online",
  storageBucket: "toko-buah-online.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdefghijklmnop"
};
```

### 4.5 Update Your Code
1. Open `firebase-config.js` in your project
2. Replace the placeholder config with your copied config
3. Save the file

---

## Step 5: Set Up Security Rules (Production Ready)

### 5.1 Access Firestore Rules
1. Go to **"Firestore Database"** → **"Rules"** tab

### 5.2 Update Rules
Replace the existing rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Products and categories are publicly readable
    match /products/{product} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }

    match /categories/{category} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }

    // Orders: Users can read/write their own, admins can read all
    match /orders/{order} {
      allow read, write: if request.auth != null &&
        (request.auth.uid == resource.data.userId ||
         request.auth.token.admin == true);
      allow create: if request.auth != null;
    }

    // Subscriptions: Users can read/write their own
    match /subscriptions/{subscription} {
      allow read, write: if request.auth != null &&
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }

    // Analytics: Admin only
    match /analytics/{document} {
      allow read, write: if request.auth != null && request.auth.token.admin == true;
    }
  }
}
```

### 5.3 Publish Rules
1. Click **"Publish"**

---

## Step 6: Add Sample Data (Optional)

### 6.1 Access Firestore Data
1. Go to **"Firestore Database"** → **"Data"** tab

### 6.2 Create Collections
Create these collections manually or use the import feature:

#### Products Collection
Add documents with fields like:
- `name`: "Apel Fuji"
- `category`: "Buah Lokal"
- `price`: 45000
- `unit`: "kg"
- `freshness`: "Very Fresh"
- `nutrition`: {calories: 52, vitaminC: "4.6mg", fiber: "2.4g"}
- `origin`: "Local"
- `organic`: true
- `seasonal`: false
- `image`: "https://images.unsplash.com/photo-..."

#### Categories Collection
- `name`: "Buah Lokal"
- `description`: "Buah-buahan lokal berkualitas"
- `icon`: "fas fa-apple-alt"

---

## Step 7: Test Your Setup

### 7.1 Open Your App
1. Open `index.html` in your web browser
2. Try the following:
   - Click "Masuk" to test authentication
   - Try Google sign-in
   - Try anonymous login
   - Add items to cart
   - Test subscription feature

### 7.2 Check Browser Console
- Press F12 → Console tab
- Look for any Firebase errors
- Verify authentication and database connections

---

## Troubleshooting

### Authentication Issues
- **"Auth domain not authorized"**: Add your domain to authorized domains in Authentication settings
- **Google sign-in not working**: Check that Google provider is enabled and configured

### Firestore Issues
- **Permission denied**: Check your security rules
- **Data not loading**: Verify collection names match your code

### Config Issues
- **"Invalid API key"**: Double-check your firebase-config.js file
- **"Project not found"**: Ensure project ID is correct

---

## Next Steps

1. **Test locally**: Everything should work now
2. **Deploy to GitHub Pages**: Push your code and enable Pages
3. **Add real products**: Populate your database with actual fruit data
4. **Customize**: Modify the app design and features as needed

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify all steps were completed correctly
3. Ensure your firebase-config.js has the correct values
4. Test with a fresh browser/incognito window

Your Firebase setup is now complete! 🎉
