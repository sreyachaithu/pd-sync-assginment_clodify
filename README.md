# Pipedrive Data Synchronization Assignment

## 📌 Project Overview
This project syncs person data from `src/mappings/inputData.json` to Pipedrive CRM based on field mapping rules in `src/mappings/mappings.json`. It searches Pipedrive for an existing person by name:
* **If found:** Updates the existing person record.
* **If not found:** Creates a new person record.

---

## 🚀 How to Run the Project

### Step 1: Install dependencies
```bash
npm install
### Step 2: Create a .env file in the root directory
PIPEDRIVE_API_KEY=your_api_token
PIPEDRIVE_COMPANY_DOMAIN=your_company_subdomain
### Step 3: Run the project
npm run dev

** Verification: Running the command once creates the person in Pipedrive. Running it a second time updates the existing record instead of creating a duplicate.
🛠️ Implementation Approach
Dynamic Path Resolution: Uses getByPath() to resolve nested JSON paths (e.g., phoneNumber.home), ensuring mapping logic works dynamically with any field layout.

Search Before Write: Checks Pipedrive via /persons/search using the mapped name value before executing a PUT (update) or POST (create) request.

Field Formatting: Automatically structures plain string fields into Pipedrive's expected array format ([{ label, value, primary }]).

🛡️ Edge Cases Handled
Missing Mapping Paths: If a key path in mappings.json does not exist in inputData.json, getByPath() returns undefined. The field is skipped with a warning, allowing the rest of the sync to finish safely.

Duplicate Prevention: Always searches Pipedrive by name first. If an existing record ID is found, it updates that record instead of creating a duplicate contact.

Ambiguous Name Matches: If search returns multiple people with the exact same name, the process halts and logs a clear error to prevent overwriting the wrong person's data.

Specific API Errors: Catches and logs explicit HTTP status errors (such as 401 Unauthorized for bad tokens or 429 Rate Limited) rather than failing silently with a generic error.
