import usersData from '../data/users.json';
import assignmentsData from '../data/assignments.json';
import submissionsData from '../data/submissions.json';
import testsData from '../data/tests.json';
import mcqQuestions from '../data/mcqQuestions.json';
import notificationsData from '../data/notifications.json';
import testResultsData from '../data/testResults.json';

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const STORAGE_KEYS = {
  assignments: 'sap_assignments',
  submissions: 'sap_submissions',
  tests: 'sap_tests',
  notifications: 'sap_notifications',
  testResults: 'sap_test_results',
};

function getStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [...fallback];
  } catch {
    return [...fallback];
  }
}

function setStored(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export const mockApi = {
  async login(email, password) {
    await delay();
    const user = usersData.find(
      (u) => u.email === email && u.password === password
    );
    if (!user) throw new Error('Invalid email or password');
    const { password: _, ...safeUser } = user;
    return safeUser;
  },

  async getAssignments() {
    await delay();
    return getStored(STORAGE_KEYS.assignments, assignmentsData);
  },

  async createAssignment(assignment) {
    await delay();
    const assignments = getStored(STORAGE_KEYS.assignments, assignmentsData);
    const newAssignment = {
      ...assignment,
      id: `a${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: assignment.status || 'active',
    };
    assignments.unshift(newAssignment);
    setStored(STORAGE_KEYS.assignments, assignments);
    return newAssignment;
  },

  async updateAssignment(id, updates) {
    await delay();
    const assignments = getStored(STORAGE_KEYS.assignments, assignmentsData);
    const index = assignments.findIndex((a) => a.id === id);
    if (index === -1) throw new Error('Assignment not found');
    assignments[index] = { ...assignments[index], ...updates };
    setStored(STORAGE_KEYS.assignments, assignments);
    return assignments[index];
  },

  async deleteAssignment(id) {
    await delay();
    const assignments = getStored(STORAGE_KEYS.assignments, assignmentsData);
    const filtered = assignments.filter((a) => a.id !== id);
    setStored(STORAGE_KEYS.assignments, filtered);
    return true;
  },

  async getSubmissions() {
    await delay();
    return getStored(STORAGE_KEYS.submissions, submissionsData);
  },

  async submitAssignment(submission) {
    await delay();
    const submissions = getStored(STORAGE_KEYS.submissions, submissionsData);
    const newSubmission = {
      ...submission,
      id: `s${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'submitted',
      grade: null,
      feedback: null,
    };
    submissions.unshift(newSubmission);
    setStored(STORAGE_KEYS.submissions, submissions);
    return newSubmission;
  },

  async gradeSubmission(id, grade, feedback) {
    await delay();
    const submissions = getStored(STORAGE_KEYS.submissions, submissionsData);
    const index = submissions.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Submission not found');
    submissions[index] = {
      ...submissions[index],
      grade,
      feedback,
      status: 'graded',
    };
    setStored(STORAGE_KEYS.submissions, submissions);
    return submissions[index];
  },

  async getTests() {
    await delay();
    return getStored(STORAGE_KEYS.tests, testsData);
  },

  async createTest(test) {
    await delay();
    const tests = getStored(STORAGE_KEYS.tests, testsData);
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    const newTest = {
      ...test,
      id: `t${Date.now()}`,
      pin,
      totalQuestions: 50,
      questionSetId: 'qs1',
      createdAt: new Date().toISOString().split('T')[0],
      status: test.status || 'active',
    };
    tests.unshift(newTest);
    setStored(STORAGE_KEYS.tests, tests);
    return newTest;
  },

  async getTestByPin(pin) {
    await delay();
    const tests = getStored(STORAGE_KEYS.tests, testsData);
    return tests.find((t) => t.pin === pin && t.status === 'active');
  },

  async getQuestions() {
    await delay();
    return mcqQuestions;
  },

  async uploadMcqFile(_file) {
    await delay(800);
    return {
      success: true,
      questionCount: mcqQuestions.length,
      questions: mcqQuestions,
      message: `Successfully loaded ${mcqQuestions.length} MCQ questions from file.`,
    };
  },

  async getNotifications(userId) {
    await delay();
    const notifications = getStored(STORAGE_KEYS.notifications, notificationsData);
    return notifications.filter((n) => n.userId === userId);
  },

  async markNotificationRead(id) {
    await delay(100);
    const notifications = getStored(STORAGE_KEYS.notifications, notificationsData);
    const index = notifications.findIndex((n) => n.id === id);
    if (index !== -1) {
      notifications[index].read = true;
      setStored(STORAGE_KEYS.notifications, notifications);
    }
    return true;
  },

  async getTestResults(testId) {
    await delay();
    const results = getStored(STORAGE_KEYS.testResults, testResultsData);
    return testId ? results.filter((r) => r.testId === testId) : results;
  },

  async submitTestResult(result) {
    await delay();
    const results = getStored(STORAGE_KEYS.testResults, testResultsData);
    const newResult = {
      ...result,
      id: `r${Date.now()}`,
      completedAt: new Date().toISOString(),
    };
    results.unshift(newResult);
    setStored(STORAGE_KEYS.testResults, results);
    return newResult;
  },

  async getStudentResults(studentId) {
    await delay();
    const results = getStored(STORAGE_KEYS.testResults, testResultsData);
    return results.filter((r) => r.studentId === studentId);
  },
};

export function generatePin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatTimeTaken(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}
