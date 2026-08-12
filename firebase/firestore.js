import { db } from './config.js';
import { getCurrentUser } from './auth.js';
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Helper to get user document reference
const getUserDocRef = () => {
    const user = getCurrentUser();
    if (!user) throw new Error("Kullanıcı girişi yapılmamış.");
    return doc(db, 'users', user.uid);
};

// Generic save function for a specific section
const saveSection = async (sectionKey, data) => {
    const userRef = getUserDocRef();
    try {
        await setDoc(userRef, { [sectionKey]: data }, { merge: true });
    } catch (error) {
        console.error(`Error saving ${sectionKey}:`, error);
        throw error;
    }
};

// Generic load function for a specific section
const loadSection = async (sectionKey) => {
    const userRef = getUserDocRef();
    try {
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
            return docSnap.data()[sectionKey] || null;
        }
        return null;
    } catch (error) {
        console.error(`Error loading ${sectionKey}:`, error);
        throw error;
    }
};

export const saveUserProfile = (data) => saveSection('profile', data);
export const loadUserProfile = () => loadSection('profile');

export const saveTodos = (data) => saveSection('todos', data);
export const loadTodos = () => loadSection('todos');

export const savePlans = (data) => saveSection('plans', data);
export const loadPlans = () => loadSection('plans');

export const saveSettings = (data) => saveSection('settings', data);
export const loadSettings = () => loadSection('settings');

export const saveStatistics = (data) => saveSection('statistics', data);
export const loadStatistics = () => loadSection('statistics');

export const savePomodoro = (data) => saveSection('pomodoro', data);
export const loadPomodoro = () => loadSection('pomodoro');
