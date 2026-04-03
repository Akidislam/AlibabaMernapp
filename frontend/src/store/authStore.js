import { create } from 'zustand';

// Zustand is an incredibly lightweight state management library.
// We use this so the entire app knows if the user is logged in
// without having to pass "props" down 10 levels deep!

export const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    isAuthenticated: !!localStorage.getItem('user'),

    // Call this when successfully logging in
    login: (userData) => {
        localStorage.setItem('user', JSON.stringify(userData));
        set({ user: userData, isAuthenticated: true });
    },

    // Call this when logging out
    logout: () => {
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        set({ user: null, isAuthenticated: false });
    },

    // Call this to update isolated pieces of the profile locally
    updateUser: (updates) => set((state) => {
        const updatedUser = { ...state.user, ...updates };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return { user: updatedUser };
    })
}));
