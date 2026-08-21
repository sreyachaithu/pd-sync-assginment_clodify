# Pipedrive Data Synchronization Assignment

## 📌 Overview

`syncPdPerson()` reads a person's data from `src/mappings/inputData.json`.

It maps data to a Pipedrive payload using `src/mappings/mappings.json`.

It searches Pipedrive for an existing person by name.

It updates that person if found, or creates a new one if not found.

---

## 🚀 How to run

Step 1: Install dependencies
```bash
npm install
Step 2: Create a .env file in the project root
```bash
PIPEDRIVE_API_KEY=your_api_token
PIPEDRIVE_COMPANY_DOMAIN=your_company_subdomain
Step 3: Run the synchronization
```bash
npm run dev

Verification:
Running it once creates the person in Pipedrive.

Running it again updates the same person instead of creating a duplicate.
🛠️ Approach
Generic path resolution:
getByPath() resolves dotted paths (e.g., "phoneNumber.home") from inputData.json.

Search-before-write:
The name value is used to search Pipedrive (/persons/search) before writing.

Field shape translation:
Pipedrive requires email/phone as arrays of { label, value, primary }.

🛡️ Edge cases handled
Unresolvable mapping path:
Skipped with a console warning so the rest of the sync still completes.

Create vs. update / no duplicates:
Updates existing record by ID instead of creating duplicate contacts.

Ambiguous name matches:
Throws an error if multiple records share the same name to avoid overwriting data.

Distinct API failure modes:
Handles specific HTTP codes like 401, 404, and 429 individually.

          
