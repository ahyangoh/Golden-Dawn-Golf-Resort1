# Golden Dawn Golf Resort — Website Guide

Welcome! This is the **Golden Dawn Golf Resort (Ibaraki, Japan)** Stay & Play Concierge website.

---

## Option 1: View Online (Easiest — No Setup Required)

If you just want to view and test the website without installing anything, open the live link below in your browser:

- **Live Website:** https://golden-dawn-golf-resort.pages.dev/
- **Submitted Inquiries Spreadsheet:** https://docs.google.com/spreadsheets/d/1pZL-yvCxF6zjCPqflzMtfR_Nsz_I1nFvLopwRvo7LCs/edit?usp=sharing

---

## Option 2: Run on Your Computer (Step-by-Step)

If you want to run the website from the source folder on your own computer, please follow these 5 simple steps:

### Step 1: Install Node.js (One-time setup)
1. Go to **[https://nodejs.org/](https://nodejs.org/)**
2. Download and install the **LTS** version (just click *Next* → *Next* → *Finish*).

### Step 2: Unzip the Project Folder
- If you received a `.zip` file, right-click it and select **Extract All** (Windows) or double-click it (Mac).

### Step 3: Open Terminal in the Project Folder
- **Windows:** Open the extracted folder, click the address bar at the top, type `cmd`, and press **Enter**.
- **Mac:** Right-click the extracted folder and choose **New Terminal at Folder**.

### Step 4: Install & Start the Website
Copy and paste the first command below, press **Enter**, and wait about 30 seconds until it finishes:

```bash
npm install
```

Next, copy and paste this command and press **Enter**:

```bash
npm run dev
```

### Step 5: Open in Your Browser
Once you see `http://localhost:3000/` in the terminal, open Chrome / Edge / Safari and go to:

👉 **http://localhost:3000/**

*(To stop the website later, go back to the terminal window and press `Ctrl + C`.)*

---

## How to Test the Website

1. Open the website in your browser.
2. Scroll through the resort overview, course scorecard, and gallery.
3. Try the **3-Step Trip Configurator**:
   - **Step 1 (Stay & Tee Times):** Choose your dates, number of nights, number of guests, and preferred tee-off times.
   - **Step 2 (Rental Clubs):** Choose whether you need rental golf clubs and select preferences for each set.
   - **Step 3 (Guest Details):** Fill in contact details (e.g., name, email, phone) and click **Request Custom Itinerary**.
4. A confirmation pop-up will appear with a unique Reference ID (e.g., `GD-REF-1234`) and your full trip summary.

---

## Note on Inquiry Data (Google Sheets)

- When running locally without a `.env` file, the form runs in **Preview Mode** (you can still test the entire website and see the confirmation pop-up, but inquiries won't be saved to a spreadsheet).
- To connect a Google Sheet locally, create a file named `.env` in the project root folder and add:

  ```env
  VITE_GOOGLE_SHEETS_WEBHOOK_URL="YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"
  ```

  Then restart `npm run dev`.
