// content/ui-injector.js

(function() {
  let attempts = 0;
  let lastScrapedString = "";

  const tryInject = (overrideData) => {
    attempts++;
    const productData = overrideData || window.FitMateScraper.scrapeProductDetails();
    lastScrapedString = JSON.stringify(productData);
    
    if (!productData.isProductPage || !productData.category) {
      if (attempts < 5) {
        setTimeout(tryInject, 1500); // Try again up to 7.5 seconds for slow Amazon pages
      } else {
        // If we gave up, ensure the sidebar is removed
        const existingSidebar = document.getElementById('fitmate-sidebar');
        if (existingSidebar) {
          existingSidebar.remove();
          document.body.style.paddingRight = '0';
        }
        const existingToggle = document.getElementById('fitmate-toggle-btn');
        if (existingToggle) existingToggle.remove();
      }
      return;
    }

    console.log("FitMate: Product Page Detected", productData);

    const existingSidebar = document.getElementById('fitmate-sidebar');
    if (existingSidebar) {
      existingSidebar.remove();
    }
    const existingToggle = document.getElementById('fitmate-toggle-btn');
    if (existingToggle) existingToggle.remove();

    const injectSidebar = (prefs) => {
      // Shift body to act as a true right pane
      document.body.style.paddingRight = '320px';

      const sidebar = document.createElement('div');
      sidebar.id = 'fitmate-sidebar';
      sidebar.classList.add('fitmate-open');
      document.body.appendChild(sidebar);

      const updateSidebarContent = (currentPrefs, dynamicData) => {
        const dataToUse = dynamicData || productData;
        const recommendations = window.FitMateRecommender.getRecommendations(dataToUse, currentPrefs);

        sidebar.innerHTML = `
          <div class="fitmate-header">
            <h2 class="fitmate-title">👔 Complete This Look</h2>
            <button class="fitmate-close">&times;</button>
          </div>
          <div class="fitmate-content">
            <div class="fitmate-product-info">
              <strong>Viewing:</strong> ${(dataToUse.color + ' ' + dataToUse.category).trim() || 'This Product'}
            </div>
            
            <div class="fitmate-score">
              <div class="fitmate-score-label">Style Score</div>
              <div class="fitmate-score-value">${recommendations.score}/10</div>
            </div>

            <div class="fitmate-items-title">Recommended Pairings</div>
            
            ${recommendations.items.map(item => {
              const queryPrefix = dataToUse.gender ? dataToUse.gender + ' ' : '';
              const rawQuery = queryPrefix + item.name;
              const searchQuery = encodeURIComponent(rawQuery);
              
              // Determine platform-specific search URL
              const hostname = window.location.hostname;
              let searchUrl = `https://www.amazon.com/s?k=${searchQuery}`; // Default
              
              if (hostname.includes('amazon')) {
                searchUrl = `https://${hostname}/s?k=${searchQuery}`;
              } else if (hostname.includes('hm.com')) {
                // Try to preserve region if possible, else default to en_us
                const regionMatch = window.location.href.match(/hm\.com\/([a-z]{2}_[a-z]{2})\//);
                const region = regionMatch ? regionMatch[1] : 'en_us';
                searchUrl = `https://www2.hm.com/${region}/search-results.html?q=${searchQuery}`;
              } else if (hostname.includes('zara.com')) {
                const langMatch = window.location.href.match(/zara\.com\/([a-z]{2}\/[a-z]{2})\//);
                const lang = langMatch ? langMatch[1] : 'us/en';
                searchUrl = `https://www.zara.com/${lang}/search?searchTerm=${searchQuery}`;
              } else if (hostname.includes('myntra.com')) {
                searchUrl = `https://www.myntra.com/${rawQuery.replace(/\s+/g, '-')}`;
              }

              return `
              <a href="${searchUrl}" target="_blank" class="fitmate-item" style="text-decoration: none;">
                <div class="fitmate-item-left">
                  <span class="fitmate-item-type">${item.type}</span>
                  <span class="fitmate-item-name">${item.name}</span>
                </div>
              </a>
            `}).join('')}
          </div>
        `;

        sidebar.querySelector('.fitmate-close').addEventListener('click', () => {
          sidebar.classList.remove('fitmate-open');
          document.body.style.paddingRight = '0';
          
          if (!document.getElementById('fitmate-toggle-btn')) {
            const toggleBtn = document.createElement('button');
            toggleBtn.id = 'fitmate-toggle-btn';
            toggleBtn.innerHTML = '👔';
            document.body.appendChild(toggleBtn);
            
            toggleBtn.addEventListener('click', () => {
              const currentSidebar = document.getElementById('fitmate-sidebar');
              if (currentSidebar) {
                currentSidebar.classList.add('fitmate-open');
                document.body.style.paddingRight = '320px';
              }
              const currentToggleBtn = document.getElementById('fitmate-toggle-btn');
              if (currentToggleBtn) {
                currentToggleBtn.style.display = 'none';
              }
            });
          } else {
            const currentToggleBtn = document.getElementById('fitmate-toggle-btn');
            if (currentToggleBtn) {
              currentToggleBtn.style.display = 'block';
            }
          }
        });
      };

      updateSidebarContent(prefs);

      window.fitmateUpdateSidebar = updateSidebarContent;

      if (!window.fitmateListenerAdded) {
        window.fitmateListenerAdded = true;
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
          if (request.action === "update_preferences" && typeof window.fitmateUpdateSidebar === 'function') {
            // Keep the latest product data if available
            const latestData = window.FitMateScraper.scrapeProductDetails();
            window.fitmateUpdateSidebar(request.prefs, latestData);
          }
        });
      }
    };

    // Check if extension context was invalidated (e.g. extension was refreshed but page wasn't)
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.sync) {
      console.warn("FitMate: Extension context invalidated. Please reload the page.");
      return;
    }

    chrome.storage.sync.get(['fitmate_preferences'], (result) => {
      const prefs = result.fitmate_preferences || { style: 'casual', budget: '2' };
      injectSidebar(prefs);
    });
  };

  let currentUrl = location.href;
  
  // Watch for SPA navigation AND in-page DOM changes (like clicking color variations)
  setInterval(() => {
    const newData = window.FitMateScraper.scrapeProductDetails();
    const isUrlChange = currentUrl !== location.href;
    
    if (isUrlChange && (!newData.isProductPage || !newData.category)) {
      currentUrl = location.href;
      // Clean up UI immediately on navigation to non-product pages
      const existingSidebar = document.getElementById('fitmate-sidebar');
      if (existingSidebar) {
        existingSidebar.remove();
        document.body.style.paddingRight = '0';
      }
      const existingToggle = document.getElementById('fitmate-toggle-btn');
      if (existingToggle) existingToggle.remove();
      return;
    }

    if (newData.isProductPage && newData.category) {
      currentUrl = location.href;
      const newDataString = JSON.stringify(newData);
      
      // Only react if the scraped product data actually changed (e.g. user selected new color)
      if (newDataString !== lastScrapedString) {
        lastScrapedString = newDataString;
        
        const existingSidebar = document.getElementById('fitmate-sidebar');
        if (existingSidebar && typeof window.fitmateUpdateSidebar === 'function') {
          // Sidebar is already open, gracefully update its contents without flashing
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.get(['fitmate_preferences'], (result) => {
              const prefs = result.fitmate_preferences || { style: 'casual', budget: '2' };
              window.fitmateUpdateSidebar(prefs, newData);
            });
          }
        } else if (!existingSidebar) {
          // Sidebar doesn't exist, inject from scratch
          attempts = 0;
          tryInject(newData);
        }
      }
    }
  }, 1000);

  // Start initialization
  setTimeout(tryInject, 1500);
})();
