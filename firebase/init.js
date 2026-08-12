import { app, auth, db } from './config.js';
import * as authFuncs from './auth.js';
import * as firestoreFuncs from './firestore.js';

// Expose Firebase functionality globally for the rest of the application
window.FirebaseApp = {
    app,
    auth,
    db,
    ...authFuncs,
    ...firestoreFuncs,
    
    // Helper to sync the entire store data to Firestore
    syncDataToFirestore: async (data) => {
        if (!auth.currentUser) return;
        try {
            // We can save different parts separately, or just save the whole blob
            await firestoreFuncs.saveUserProfile(data.profile);
            await firestoreFuncs.saveTodos(data.tasks);
            await firestoreFuncs.savePlans(data.plans);
            await firestoreFuncs.saveSettings(data.settings);
            await firestoreFuncs.saveStatistics(data.statistics);
            // etc. Or we can just save it under a general 'appData' key if we want.
            // Based on user requirements, let's stick to the granular saves.
        } catch (e) {
            console.error("Firebase sync failed:", e);
        }
    },
    
    // Helper to fetch data and merge it into the local store
    fetchDataFromFirestore: async () => {
        if (!auth.currentUser) return null;
        try {
            const profile = await firestoreFuncs.loadUserProfile();
            const tasks = await firestoreFuncs.loadTodos();
            const plans = await firestoreFuncs.loadPlans();
            const settings = await firestoreFuncs.loadSettings();
            const statistics = await firestoreFuncs.loadStatistics();
            
            const fetchedData = {};
            if (profile) fetchedData.profile = profile;
            if (tasks) fetchedData.tasks = tasks;
            if (plans) fetchedData.plans = plans;
            if (settings) fetchedData.settings = settings;
            if (statistics) fetchedData.statistics = statistics;
            
            return fetchedData;
        } catch (e) {
            console.error("Firebase fetch failed:", e);
            return null;
        }
    }
};

// Also dispatch an event when init is done
window.dispatchEvent(new Event('firebase:initialized'));

// Listen to auth state changes to handle routing
authFuncs.onAuthStateChange(async (user) => {
    if (user) {
        console.log("Firebase Auth: Logged in as", user.email);
        const fbData = await window.FirebaseApp.fetchDataFromFirestore();
        if (fbData && Object.keys(fbData).length > 0) {
            // Update local store with remote data
            if (window.OrvynStore) {
                const currentData = JSON.parse(localStorage.getItem('orvyn_data')) || {};
                // Deep merge top-level objects to preserve keys not present in Firestore (like new settings)
                for (const key of Object.keys(fbData)) {
                    if (fbData[key] && typeof fbData[key] === 'object' && !Array.isArray(fbData[key])) {
                        currentData[key] = { ...currentData[key], ...fbData[key] };
                    } else {
                        currentData[key] = fbData[key];
                    }
                }
                localStorage.setItem('orvyn_data', JSON.stringify(currentData));
                
                if (typeof window.OrvynStore.reloadData === 'function') {
                    window.OrvynStore.reloadData();
                    if (window.OrvynTheme && typeof window.OrvynTheme.init === 'function') {
                        window.OrvynTheme.init();
                    }
                }
            }
        } else {
            // First login: No data in Firestore. Migrate existing localStorage data to Firestore exactly once.
            if (window.OrvynStore) {
                const currentData = JSON.parse(localStorage.getItem('orvyn_data'));
                if (currentData) {
                    await window.FirebaseApp.syncDataToFirestore(currentData);
                    console.log("Firebase Auth: Mevcut yerel veriler Firestore'a aktarıldı.");
                }
            }
        }
        window.dispatchEvent(new CustomEvent('firebase:authChanged', { detail: { user } }));
    } else {
        console.log("Firebase Auth: Logged out");
        window.dispatchEvent(new CustomEvent('firebase:authChanged', { detail: { user: null } }));
    }
});
