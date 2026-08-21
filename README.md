Pipedrive Data Synchronization Assignment
📌 Project Overview
This project syncs customer data into Pipedrive CRM.

It reads person details from src/mappings/inputData.json and uses the rules in src/mappings/mappings.json to map those details to Pipedrive's database structure. Before adding anyone, it checks Pipedrive to see if that person already exists:

If found: It updates their existing profile.

If not found: It creates a brand-new profile.

🚀 How to Run the Project
1. Install Dependencies
Bash
npm install
2. Set Up Environment Variables
Create a .env file in the main project folder and add your Pipedrive credentials:

Code snippet
PIPEDRIVE_API_KEY=your_actual_api_token
PIPEDRIVE_COMPANY_DOMAIN=your_company_subdomain
3. Run the Script
Bash
npm run dev
What happens when you run it:

First run: Creates a new person in Pipedrive.

Second run: Recognizes the person already exists and updates their details instead of creating a duplicate.

🛠️ How It Works (Technical Approach)
Flexible Field Reading (getByPath): Reads nested JSON fields (like phoneNumber.home or address.city) dynamically. You can change mappings.json without touching the code.

Search Before Saving: Looks up the person by their name in Pipedrive before making changes.

Automatic Format Conversion: Converts simple strings (like emails and phone numbers) into Pipedrive's required array format ([{ label, value, primary }]).

🛡️ Edge Cases Handled
Missing or Broken Field Paths: If mappings.json points to a path that doesn't exist in inputData.json, the app won't crash. It logs a friendly warning, skips that single field, and syncs the rest of the data safely.

Preventing Duplicate Contacts: Before creating a record, the app searches Pipedrive by name. If a match exists, it updates that person's profile using their existing ID instead of creating a duplicate.

Multiple People with the Same Name: If a search returns multiple contacts with the exact same name, the app stops and logs a clear error instead of guessing and overwriting the wrong person's data.

Clear API Error Messaging: Instead of generic error messages, the app identifies exact API failures (e.g., 401 Unauthorized for bad API keys, 404 Not Found, or 429 Rate Limited).
