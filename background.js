// background.js
// Service worker for FitMate extension

chrome.runtime.onInstalled.addListener(() => {
  console.log("FitMate Extension installed successfully.");
  
  // Initialize default settings if not present
  chrome.storage.sync.get(['fitmate_preferences'], (result) => {
    if (!result.fitmate_preferences) {
      const defaultPrefs = {
        skinTone: '',
        style: 'casual',
        budget: 'medium',
        favoriteColors: ['blue', 'black', 'white']
      };
      chrome.storage.sync.set({ fitmate_preferences: defaultPrefs });
    }
  });
});

// Listener for messages from content scripts or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "log") {
    console.log("Log from content script:", request.message);
  }
});
