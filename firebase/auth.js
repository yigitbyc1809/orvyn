import { auth, db } from './config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    sendPasswordResetEmail, 
    sendEmailVerification, 
    onAuthStateChanged, 
    GoogleAuthProvider, 
    signInWithPopup,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Register new user
export const register = async (email, password) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Firestore'da users/{uid} dokümanını otomatik oluştur (veri altyapısı)
        await setDoc(doc(db, 'users', user.uid), {
            profile: {
                email: user.email,
                createdAt: new Date().toISOString()
            }
        }, { merge: true });
        
        return user;
    } catch (error) {
        console.log("FirebaseAuthError:", error.code, error.message);
        throw error;
    }
};

// Login user
export const login = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    } catch (error) {
        throw error;
    }
};

// Login with Google Popup
export const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        // Ensure user document exists (creates it if new, merges if returning)
        await setDoc(doc(db, 'users', user.uid), {
            profile: {
                email: user.email,
                // Only set createdAt if it doesn't exist to not overwrite original signup date
                // We'll let merge handle it. We can add a lastLogin here if we want, but sticking to basics.
            }
        }, { merge: true });
        
        return user;
    } catch (error) {
        throw error;
    }
};

// Login as Guest (Anonymous)
export const loginAsGuest = async () => {
    try {
        const userCredential = await signInAnonymously(auth);
        const user = userCredential.user;
        
        await setDoc(doc(db, 'users', user.uid), {
            profile: {
                isAnonymous: true,
                createdAt: new Date().toISOString()
            }
        }, { merge: true });
        
        return user;
    } catch (error) {
        throw error;
    }
};

// Logout user
export const logout = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        throw error;
    }
};

// Reset Password
export const resetPassword = async (email) => {
    try {
        await sendPasswordResetEmail(auth, email);
    } catch (error) {
        throw error;
    }
};

// Send email verification
export const sendVerification = async () => {
    if (auth.currentUser) {
        try {
            await sendEmailVerification(auth.currentUser);
        } catch (error) {
            throw error;
        }
    }
};

// Get current logged in user synchronously
export const getCurrentUser = () => {
    return auth.currentUser;
};

// Listen to auth state changes
export const onAuthStateChange = (callback) => {
    return onAuthStateChanged(auth, callback);
};
