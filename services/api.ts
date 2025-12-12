/**
 * API Service Layer
 * Centralized API client for frontend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

// Helper to make API requests
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; message?: string; [key: string]: any }> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Request failed',
        ...data,
      };
    }

    return {
      success: true,
      ...data,
    };
  } catch (error: any) {
    console.error('API request error:', error);
    return {
      success: false,
      message: error.message || 'Network error',
    };
  }
}

// Auth API
export const authAPI = {
  register: async (userData: {
    username: string;
    password: string;
    role: 'admin' | 'ps' | 'sdpo';
    police_station?: string;
    subdivision_stations?: string[];
  }) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  login: async (credentials: { username: string; password: string }) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  getProfile: async () => {
    return apiRequest('/auth/profile');
  },

  getMe: async () => {
    return apiRequest('/auth/me');
  },
};

// FIR API
export const firAPI = {
  getAllFIRs: async (params: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
    urgency?: string;
    policeStation?: string;
  } = {}) => {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    if (params.urgency) queryParams.append('urgency', params.urgency);
    if (params.policeStation) queryParams.append('policeStation', params.policeStation);

    const queryString = queryParams.toString();
    const url = queryString ? `/firs?${queryString}` : '/firs';
    
    return apiRequest<any[]>(url);
  },

  getFIR: async (id: string) => {
    return apiRequest(`/firs/${id}`);
  },

  createFIR: async (firData: any) => {
    return apiRequest('/firs', {
      method: 'POST',
      body: JSON.stringify(firData),
    });
  },

  updateFIR: async (id: string, firData: any) => {
    return apiRequest(`/firs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(firData),
    });
  },

  deleteFIR: async (id: string) => {
    return apiRequest(`/firs/${id}`, {
      method: 'DELETE',
    });
  },
};

export default apiRequest;

