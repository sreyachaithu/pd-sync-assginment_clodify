Pipedrive Data Synchronization Assignment
📌 Overview
syncPdPerson() reads a person's data from src/mappings/inputData.json, maps it to a Pipedrive person payload using the field mappings in src/mappings/mappings.json, searches Pipedrive for an existing person by name, and either updates that person or creates a new one.
🚀 How to run
Step 1: Install dependencies
npm install

Step 2: Create a .env file in the project root
PIPEDRIVE_API_KEY=your_api_token
PIPEDRIVE_COMPANY_DOMAIN=your_company_subdomain

Step 3: Run the synchronization
npm run dev

Verification: Running it once creates the person in Pipedrive. Running it again updates the same person instead of creating a duplicate (verified by the unchanged id and updated update_time in the logged output).
🛠️ Approach
Generic path resolution: getByPath() resolves dotted paths (e.g., "phoneNumber.home") from inputData.json so the mapping logic isn't hardcoded to specific field names and works with any valid mapping configuration.

Search-before-write: The value mapped to pipedriveKey: "name" is used to search Pipedrive (/persons/search) before writing. A match triggers a PUT (update); no match triggers a POST (create).

Field shape translation: Pipedrive requires email/phone/im as arrays of { label, value, primary } rather than plain strings, so these fields are transformed automatically when building the payload.

🛡️ Edge cases handled
Unresolvable mapping path: mappings.json maps phone to "phone.home", but the actual field in inputData.json is nested under "phoneNumber.home". Instead of throwing, getByPath() returns undefined for any path segment that doesn't exist, and that field is skipped with a console warning so the rest of the sync still completes. (Tested manually: correcting the mapping to "phoneNumber.home" causes the phone number to populate correctly with no warning, confirming the resolver itself works — the original mapping in this submission is left as-given so the warning path is visible on a normal run.)

Create vs. update / no duplicates: Before writing, the code searches Pipedrive by the value mapped to name. If a match is found, it updates that person by ID (PUT); otherwise it creates a new one (POST). Verified by running the script twice: the second run logged Updating existing person id=1 and returned the same ID, rather than creating a second "Jason".

Ambiguous name matches: If Pipedrive's search returns more than one person with the same name, the code does not guess which one to update. It throws a clear error identifying the name in question, since silently picking one risks overwriting the wrong person's data. The sync fails safely rather than causing unintended changes.

Distinct API failure modes: HTTP errors from Pipedrive are handled per status code rather than through one generic catch: 401 (invalid token), 404 (resource not found), and 429 (rate limited) each produce a specific, actionable error message.
