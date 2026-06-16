import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { mockApi } from '../services/mockApi';

const AppContext = createContext(null);

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  assignments: [],
  submissions: [],
  tests: [],
  notifications: [],
  testResults: [],
  questions: [],
  activeTest: null,
  testSession: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'LOGIN':
      return { ...state, user: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { ...initialState };
    case 'SET_ASSIGNMENTS':
      return { ...state, assignments: action.payload };
    case 'SET_SUBMISSIONS':
      return { ...state, submissions: action.payload };
    case 'SET_TESTS':
      return { ...state, tests: action.payload };
    case 'SET_NOTIFICATIONS':
      return { ...state, notifications: action.payload };
    case 'SET_TEST_RESULTS':
      return { ...state, testResults: action.payload };
    case 'SET_QUESTIONS':
      return { ...state, questions: action.payload };
    case 'SET_ACTIVE_TEST':
      return { ...state, activeTest: action.payload };
    case 'SET_TEST_SESSION':
      return { ...state, testSession: action.payload };
    case 'CLEAR_TEST_SESSION':
      return { ...state, activeTest: null, testSession: null };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    const savedUser = localStorage.getItem('sap_user');
    if (savedUser) {
      try {
        dispatch({ type: 'LOGIN', payload: JSON.parse(savedUser) });
      } catch {
        localStorage.removeItem('sap_user');
      }
    }
  }, []);

  const login = useCallback(async (email, password) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const user = await mockApi.login(email, password);
      localStorage.setItem('sap_user', JSON.stringify(user));
      dispatch({ type: 'LOGIN', payload: user });
      return user;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sap_user');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const loadAssignments = useCallback(async () => {
    const data = await mockApi.getAssignments();
    dispatch({ type: 'SET_ASSIGNMENTS', payload: data });
    return data;
  }, []);

  const loadSubmissions = useCallback(async () => {
    const data = await mockApi.getSubmissions();
    dispatch({ type: 'SET_SUBMISSIONS', payload: data });
    return data;
  }, []);

  const loadTests = useCallback(async () => {
    const data = await mockApi.getTests();
    dispatch({ type: 'SET_TESTS', payload: data });
    return data;
  }, []);

  const loadNotifications = useCallback(async (userId) => {
    const data = await mockApi.getNotifications(userId);
    dispatch({ type: 'SET_NOTIFICATIONS', payload: data });
    return data;
  }, []);

  const loadTestResults = useCallback(async (testId) => {
    const data = await mockApi.getTestResults(testId);
    dispatch({ type: 'SET_TEST_RESULTS', payload: data });
    return data;
  }, []);

  const loadQuestions = useCallback(async () => {
    const data = await mockApi.getQuestions();
    dispatch({ type: 'SET_QUESTIONS', payload: data });
    return data;
  }, []);

  const value = {
    ...state,
    dispatch,
    login,
    logout,
    loadAssignments,
    loadSubmissions,
    loadTests,
    loadNotifications,
    loadTestResults,
    loadQuestions,
    mockApi,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
