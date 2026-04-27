// content/scraper.js

window.FitMateScraper = {
  scrapeProductDetails: function() {
    const details = {
      title: this.getTitle(),
      price: this.getPrice(),
      color: this.getColor(),
      category: this.getCategory(),
      brand: this.getBrand(),
      gender: this.getGender(),
      isProductPage: false
    };

    const url = window.location.href;
    const isAmazon = url.includes('amazon.com') || url.includes('amazon.in') || url.includes('amazon.');
    
    if (url.includes('/s?') || url.includes('/search') || url.includes('?q=')) {
      details.isProductPage = false;
      return details;
    }

    if (isAmazon) {
      details.isProductPage = url.includes('/dp/') || url.includes('/gp/product/');
    } else if (url.includes('hm.com')) {
      details.isProductPage = url.includes('/productpage.');
    } else if (url.includes('zara.com')) {
      details.isProductPage = url.includes('-p0') || url.includes('.html');
    } else if (url.includes('myntra.com')) {
      details.isProductPage = url.includes('/buy');
    } else {
      details.isProductPage = !!(details.title && details.price);
    }
    return details;
  },

  getTitle: function() {
    // Try multiple title selectors for different sites
    const selectors = [
      '#productTitle', // Amazon
      'h1', // Generic
      '[data-testid="product-name"]', // H&M / Generic
      '.product-name',
      '.pdp-product-name',
      'meta[property="og:title"]'
    ];

    for (let selector of selectors) {
      if (selector.startsWith('meta')) {
        const meta = document.querySelector(selector);
        if (meta && meta.content) return meta.content.split('|')[0].split('-')[0].trim();
      } else {
        const el = document.querySelector(selector);
        if (el && el.innerText.trim()) return el.innerText.trim();
      }
    }

    return document.title.split('|')[0].split('-')[0].trim();
  },

  getPrice: function() {
    // Check common price selectors
    const selectors = [
      '#corePriceDisplay_desktop_feature_div .a-price .a-offscreen', // Amazon modern
      '.a-price .a-offscreen', // Amazon fallback
      '.price', '.product-price', '.pdp-price', // Generic
      '[data-test="product-price"]', '[data-testid="product-price"]',
      '#product-price', '.price-value', '[itemprop="price"]', '#price',
      '.pdp-price strong' // Myntra
    ];

    for (let selector of selectors) {
      const el = document.querySelector(selector);
      if (el && el.innerText.match(/\d/)) {
        return el.innerText.trim();
      }
    }
    return '';
  },

  getColor: function() {
    // Look for color labels or selection blocks
    const selectors = [
      '#variation_color_name .selection', // Amazon classic
      '#twister-plus-inline-twister-text-color_name', // Amazon modern
      '.po-color .a-span9', // Amazon table
      '.color-name', '.product-color', '.pdp-color'
    ];

    for (let selector of selectors) {
      const el = document.querySelector(selector);
      if (el && el.innerText.trim()) return el.innerText.trim();
    }

    // Secondary Amazon fallback if .selection is missing
    const varColorEl = document.querySelector('#variation_color_name') || document.querySelector('#inline-twister-row-color_name');
    if (varColorEl) {
      let text = varColorEl.innerText.trim();
      if (text.toLowerCase().startsWith('color:')) {
        let extracted = text.substring(6).split('\n')[0].trim();
        if (extracted) return extracted;
      }
    }

    // Ultimate fallback: Regex search on the visible text of the page
    const pageText = document.body.innerText.substring(0, 8000);
    const colorMatch = pageText.match(/Colou?r:\s*([^\n]+)/i);
    if (colorMatch && colorMatch[1]) {
      let extracted = colorMatch[1].trim();
      if (extracted.length > 0 && extracted.length < 30) {
        return extracted;
      }
    }

    // Fallback: look in the title
    const title = this.getTitle().toLowerCase();
    const commonColors = ['blue', 'black', 'white', 'red', 'green', 'yellow', 'grey', 'gray', 'navy', 'beige', 'brown', 'olive', 'pink', 'purple', 'maroon', 'gold', 'silver', 'rose gold'];
    for (let c of commonColors) {
      if (title.includes(c)) return c.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '); // Capitalize all for things like Rose Gold
    }
    
    return '';
  },

  getCategory: function() {
    let text = this.getTitle().toLowerCase();
    
    // Add breadcrumbs to help with categorization, avoid body text to prevent matching nav links
    const breadcrumbs = document.querySelector('#wayfinding-breadcrumbs_container') || 
                        document.querySelector('.breadcrumbs, .breadcrumb, [data-testid="breadcrumb"], nav[aria-label="Breadcrumb"], nav.breadcrumbs, [itemprop="breadcrumb"]');
    if (breadcrumbs) {
      text += ' ' + breadcrumbs.innerText.toLowerCase();
    }
    
    if (text.includes('t-shirt') || text.includes('tshirt')) return 'T-Shirt';
    if (text.includes('shirt') || text.includes('top') || text.includes('blouse') || text.includes('polo')) return 'Shirt';
    if (text.includes('blazer') || text.includes('suit jacket')) return 'Blazer';
    if (text.includes('sweater') || text.includes('hoodie') || text.includes('sweatshirt') || text.includes('cardigan')) return 'Sweater';
    if (text.includes('jeans')) return 'Jeans';
    if (text.includes('chino') || text.includes('trousers') || text.includes('pants') || text.includes('leggings') || text.includes('joggers') || text.includes('cargo')) return 'Pants';
    if (text.includes('shorts')) return 'Shorts';
    if (text.includes('dress')) return 'Dress';
    if (text.includes('skirt')) return 'Skirt';
    if (text.includes('watch')) return 'Watch';
    if (text.includes('belt')) return 'Belt';
    if (text.includes('shoes') || text.includes('sneakers') || text.includes('boots') || text.includes('loafers')) return 'Shoes';

    return '';
  },

  getBrand: function() {
    const selectors = [
      '#bylineInfo', // Amazon
      '.brand-name', '.pdp-brand'
    ];

    for (let selector of selectors) {
      const el = document.querySelector(selector);
      if (el) return el.innerText.trim();
    }

    // Heuristics: sometimes brand is the first word in the title
    const titleParts = this.getTitle().split(' ');
    if (titleParts.length > 0) return titleParts[0];

    return 'Unknown';
  },

  getGender: function() {
    let text = this.getTitle().toLowerCase();
    
    // Add breadcrumbs
    const breadcrumbs = document.querySelector('#wayfinding-breadcrumbs_container') || 
                        document.querySelector('.breadcrumbs, .breadcrumb, [data-testid="breadcrumb"], nav[aria-label="Breadcrumb"], nav.breadcrumbs');
    if (breadcrumbs) {
      text += ' ' + breadcrumbs.innerText.toLowerCase();
    }
    
    if (text.includes("women") || text.includes("ladies") || text.match(/\bgirls?\b/)) return "Women's";
    if (text.match(/\bmen\'?s?\b/) || text.match(/\bboys?\b/)) return "Men's";

    return "";
  }
};
