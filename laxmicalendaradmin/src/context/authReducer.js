export const initialAuthState = {
  admin: null,
  isAuthenticated: false,
  isLoading: false,
  authChecked: false,
  sessionExpired: false,
};

export function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        admin: action.payload,
        isAuthenticated: true,
        isLoading: false,
        authChecked: true,
        sessionExpired: false,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        admin: null,
        isAuthenticated: false,
        isLoading: false,
        authChecked: true,
      };
    case 'LOGOUT':
      return {
        ...state,
        admin: null,
        isAuthenticated: false,
        isLoading: false,
        authChecked: true,
        sessionExpired: false,
      };
    case 'SESSION_EXPIRED':
      return {
        ...state,
        admin: null,
        isAuthenticated: false,
        isLoading: false,
        authChecked: true,
        sessionExpired: true,
      };
    default:
      return state;
  }
}
