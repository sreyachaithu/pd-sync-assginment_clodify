import dotenv from 'dotenv';
import inputData from './mappings/inputData.json';
import mappings from './mappings/mappings.json';

// Load environment variables
dotenv.config();

const API_KEY = process.env.PIPEDRIVE_API_KEY;
const COMPANY_DOMAIN = process.env.PIPEDRIVE_COMPANY_DOMAIN;

// ==========================================
// Types & Interfaces
// ==========================================

export interface MappingRule {
  pipedriveKey: string;
  inputKey: string;
}

export interface PipedrivePersonPayload {
  name?: string;
  email?: Array<{ value: string; primary?: boolean }> | string;
  phone?: Array<{ value: string; primary?: boolean }> | string;
  [key: string]: any;
}

export interface PipedrivePersonResponse {
  id: number;
  name: string;
  email?: Array<{ value: string; primary: boolean }>;
  phone?: Array<{ value: string; primary: boolean }>;
  [key: string]: any;
}

export interface PipedriveApiResponse<T> {
  success: boolean;
  data: T;
  additional_data?: any;
  error?: string;
  error_info?: string;
}

// ==========================================
// Utility Functions
// ==========================================

/**
 * Safely extracts a value from a nested JSON object using a dot-notation path (e.g. "phoneNumber.work").
 * Handles Edge Case 1: Missing or deeply nested undefined keys safely.
 */
export function getValueByPath(obj: any, path: string): any {
  if (!obj || typeof obj !== 'object' || !path) {
    return undefined;
  }
  return path.split('.').reduce((acc, part) => {
    return acc && typeof acc === 'object' && part in acc ? acc[part] : undefined;
  }, obj);
}

/**
 * Helper function for executing authenticated Pipedrive API requests.
 */
async function pipedriveFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<PipedriveApiResponse<T>> {
  if (!API_KEY || !COMPANY_DOMAIN) {
    throw new Error('Missing PIPEDRIVE_API_KEY or PIPEDRIVE_COMPANY_DOMAIN in environment variables.');
  }

  const baseUrl = `https://${COMPANY_DOMAIN}.pipedrive.com/api/v1`;
  const url = `${baseUrl}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_token=${API_KEY}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const json: PipedriveApiResponse<T> = await response.json();

  if (!response.ok || !json.success) {
    const errorMsg = json.error || json.error_info || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(`Pipedrive API Error: ${errorMsg}`);
  }

  return json;
}

/**
 * Searches for an existing person by exact name in Pipedrive.
 */
async function searchPersonByName(name: string): Promise<PipedrivePersonResponse | null> {
  const endpoint = `/persons/search?term=${encodeURIComponent(name)}&fields=name&exact_match=true`;
  const response = await pipedriveFetch<any>(endpoint);

  const items = response.data?.items || [];
  if (items.length > 0) {
    // Return the first matched person record
    return items[0].item as PipedrivePersonResponse;
  }

  return null;
}

/**
 * Creates a new Person record in Pipedrive.
 */
async function createPerson(payload: PipedrivePersonPayload): Promise<PipedrivePersonResponse> {
  const response = await pipedriveFetch<PipedrivePersonResponse>('/persons', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return response.data;
}

/**
 * Updates an existing Person record in Pipedrive.
 */
async function updatePerson(personId: number, payload: PipedrivePersonPayload): Promise<PipedrivePersonResponse> {
  const response = await pipedriveFetch<PipedrivePersonResponse>(`/persons/${personId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

  return response.data;
}

// ==========================================
// Main Function
// ==========================================

/**
 * Synchronizes input person data into Pipedrive using array mappings.
 */
export async function syncPdPerson(): Promise<PipedrivePersonResponse | null> {
  try {
    const mappingRules = mappings as MappingRule[];
    const payload: PipedrivePersonPayload = {};

    // 1. Map inputData to Pipedrive Person payload based on mappings.json
    for (const rule of mappingRules) {
      const value = getValueByPath(inputData, rule.inputKey);
      if (value !== undefined && value !== null && value !== '') {
        payload[rule.pipedriveKey] = value;
      }
    }

    // 2. Identify the field mapped to "name" in Pipedrive
    const nameMapping = mappingRules.find((rule) => rule.pipedriveKey === 'name');
    const personName = nameMapping ? getValueByPath(inputData, nameMapping.inputKey) : payload.name;

    // Edge Case 2: Validation for required 'name' field
    if (!personName || typeof personName !== 'string' || !personName.trim()) {
      throw new Error('Validation Error: Target person name is missing or invalid in input payload.');
    }

    console.log(`[Sync] Processing sync for person: "${personName}"`);

    // 3. Check if person exists in Pipedrive
    const existingPerson = await searchPersonByName(personName.trim());

    let resultPerson: PipedrivePersonResponse;

    if (existingPerson) {
      console.log(`[Sync] Existing person found (ID: ${existingPerson.id}). Updating...`);
      resultPerson = await updatePerson(existingPerson.id, payload);
      console.log(`[Sync] Successfully updated Person ID: ${resultPerson.id}`);
    } else {
      console.log(`[Sync] No existing person found. Creating new Person...`);
      resultPerson = await createPerson(payload);
      console.log(`[Sync] Successfully created Person ID: ${resultPerson.id}`);
    }

    return resultPerson;
  } catch (error: any) {
    // Edge Case 3: Centralized Error Handling with clear logs
    console.error(`[Sync Failed] Error during syncPdPerson execution: ${error.message}`);
    return null;
  }
}

// Execute the main process
syncPdPerson();