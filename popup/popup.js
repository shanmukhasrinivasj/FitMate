document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('preferencesForm');
  const statusMessage = document.getElementById('statusMessage');

  // Load existing preferences
  chrome.storage.sync.get(['fitmate_preferences'], (result) => {
    if (result.fitmate_preferences) {
      const prefs = result.fitmate_preferences;
      
      if (prefs.skinTone) document.getElementById('skinTone').value = prefs.skinTone;
      if (prefs.height) document.getElementById('height').value = prefs.height;
      if (prefs.weight) document.getElementById('weight').value = prefs.weight;
      if (prefs.weightUnit) document.getElementById('weightUnit').value = prefs.weightUnit;
      if (prefs.budget) document.getElementById('budget').value = prefs.budget;
      
      if (prefs.style) {
        const styleRadios = document.querySelectorAll('input[name="style"]');
        styleRadios.forEach(radio => {
          if (radio.value === prefs.style) radio.checked = true;
        });
      }
    }
  });

  // Save preferences on submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const styleSelected = document.querySelector('input[name="style"]:checked').value;
    
    const prefs = {
      skinTone: document.getElementById('skinTone').value,
      height: document.getElementById('height').value,
      weight: document.getElementById('weight').value,
      weightUnit: document.getElementById('weightUnit').value,
      style: styleSelected,
      budget: document.getElementById('budget').value
    };

    chrome.storage.sync.set({ fitmate_preferences: prefs }, () => {
      // Show success message
      statusMessage.classList.remove('hidden');
      setTimeout(() => {
        statusMessage.classList.add('hidden');
      }, 2000);
      
      // Notify active tab that preferences have changed so it can update suggestions
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {action: "update_preferences", prefs: prefs});
        }
      });
    });
  });
});
