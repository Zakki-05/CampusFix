const API_BASE_URL = 'http://127.0.0.1:8000';

/**
 * Basic login authentication (demo session).
 */
export async function loginUser(username = 'admin', password = 'password123') {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    throw new Error('Authentication failed');
  }

  return response.json();
}

/**
 * Fetch all issues with optional filtering by status and category.
 */
export async function getIssues(filters = {}) {
  const params = new URLSearchParams();
  
  if (filters.status && filters.status !== 'all') {
    params.append('status', filters.status);
  }
  
  if (filters.category && filters.category !== 'all') {
    params.append('category', filters.category);
  }

  const queryString = params.toString() ? `?${params.toString()}` : '';
  const response = await fetch(`${API_BASE_URL}/issues${queryString}`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Failed to fetch issues (${response.status})`);
  }

  return response.json();
}

/**
 * Create a new campus issue.
 */
export async function createIssue(issueData) {
  const response = await fetch(`${API_BASE_URL}/issues`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(issueData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to create issue (${response.status})`);
  }

  return data;
}

/**
 * Update an existing issue's status, title, description, or category.
 */
export async function updateIssue(id, updateData) {
  const response = await fetch(`${API_BASE_URL}/issues/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(updateData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to update issue (${response.status})`);
  }

  return data;
}

/**
 * Delete an issue by ID.
 */
export async function deleteIssue(id) {
  const response = await fetch(`${API_BASE_URL}/issues/${id}`, {
    method: 'DELETE',
    headers: {
      'Accept': 'application/json',
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to delete issue (${response.status})`);
  }

  return data;
}
