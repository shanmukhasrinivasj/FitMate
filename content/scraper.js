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
    } else {
      details.isProductPage = !!(details.title && details.price);
    }
    return details;
  },

  getTitle: function() {
    const amazonTitle = document.querySelector('#productTitle');
    if (amazonTitle) return amazonTitle.innerText.trim();

    // Amazon, Myntra, Zara, H&M commonly use h1 for product titles
    const h1 = document.querySelector('h1');
    if (h1) return h1.innerText.trim();
    
    const metaTitle = document.querySelector('meta[property="og:title"]');
    if (metaTitle) return metaTitle.content;

    return document.title;
  },

  getPrice: function() {
    // Check common price selectors
    const selectors = [
      '#corePriceDisplay_desktop_feature_div .a-price .a-offscreen', // Amazon modern
      '.a-price .a-offscreen', // Amazon fallback
      '.price', '.product-price', '.pdp-price', // Generic
      '[data-test="product-price"]',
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
    const text = (this.getTitle() + ' ' + document.body.innerText.substring(0, 5000)).toLowerCase();
    
    if (text.includes('shirt') && !text.includes('t-shirt') && !text.includes('tshirt') && !text.includes('sweatshirt')) return 'Shirt';
    if (text.includes('t-shirt') || text.includes('tshirt')) return 'T-Shirt';
    if (text.includes('blazer') || text.includes('suit jacket')) return 'Blazer';
    if (text.includes('sweater') || text.includes('hoodie') || text.includes('sweatshirt')) return 'Sweater';
    if (text.includes('jeans')) return 'Jeans';
    if (text.includes('chino') || text.includes('trousers') || text.includes('pants')) return 'Pants';
    if (text.includes('shorts')) return 'Shorts';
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
    const text = this.getTitle().toLowerCase();
    
    if (text.includes("women") || text.includes("ladies") || text.match(/\bgirls?\b/)) return "Women's";
    if (text.match(/\bmen\'?s?\b/) || text.match(/\bboys?\b/)) return "Men's";

    // Fallback to breadcrumbs or first chunk of page text
    const bodyText = document.body.innerText.substring(0, 1500).toLowerCase();
    if (bodyText.includes("women") || bodyText.includes("ladies")) return "Women's";
    if (bodyText.match(/\bmen\'?s\b/)) return "Men's";

    return "";
  }
};
