// content/recommender.js

window.FitMateRecommender = {
  // Simple rule base
  colorRules: {
    'Blue': {
      shirts: ['White Oxford Shirt', 'Grey T-Shirt', 'Light Blue Button-down'],
      pants: ['Beige Chinos', 'Navy Trousers', 'White Jeans', 'Grey Slacks'],
      shoes: ['White Sneakers', 'Brown Loafers', 'Navy Suede Shoes'],
      accessories: ['Silver Minimal Watch', 'Brown Leather Belt']
    },
    'White': {
      shirts: ['Navy Polo', 'Black T-Shirt', 'Olive Overshirt'],
      pants: ['Navy Chinos', 'Olive Trousers', 'Black Jeans', 'Grey Slacks'],
      shoes: ['Black Derbies', 'White Sneakers', 'Brown Oxfords'],
      accessories: ['Black Leather Belt', 'Gold Vintage Watch']
    },
    'Black': {
      shirts: ['White Oxford Shirt', 'Grey T-Shirt', 'Black Polo'],
      pants: ['Grey Trousers', 'Black Jeans', 'Beige Chinos'],
      shoes: ['Black Boots', 'White Sneakers', 'Black Loafers'],
      accessories: ['Black Leather Belt', 'Silver Chronograph']
    },
    'Grey': {
      shirts: ['White T-Shirt', 'Black Button-down', 'Navy Polo'],
      pants: ['Navy Chinos', 'Black Jeans', 'White Trousers'],
      shoes: ['White Sneakers', 'Black Derbies', 'Burgundy Loafers'],
      accessories: ['Silver Watch', 'Black Belt']
    },
    'Brown': {
      shirts: ['White Oxford Shirt', 'Navy Polo', 'Cream T-Shirt'],
      pants: ['Navy Chinos', 'Dark Wash Jeans', 'Olive Trousers'],
      shoes: ['Brown Loafers', 'White Sneakers', 'Brown Boots'],
      accessories: ['Brown Leather Belt', 'Gold Vintage Watch']
    },
    'Unknown': {
      shirts: ['White T-Shirt', 'Navy Button-down'],
      pants: ['Dark Wash Jeans', 'Khaki Chinos'],
      shoes: ['White Sneakers', 'Brown Boots'],
      accessories: ['Canvas Belt', 'Minimalist Watch']
    }
  },

  // Fallback map if exact match isn't found
  fallbackRules: {
    shirts: ['White T-Shirt', 'Black Button-down'],
    pants: ['Dark Blue Jeans', 'Beige Chinos'],
    shoes: ['White Sneakers', 'Brown Loafers'],
    accessories: ['Brown Belt', 'Silver Watch']
  },

  getMatchedColorRule: function(colorString) {
    const c = colorString.toLowerCase();
    if (c.includes('black')) return this.colorRules['Black'];
    if (c.includes('blue') || c.includes('navy')) return this.colorRules['Blue'];
    if (c.includes('white') || c.includes('cream')) return this.colorRules['White'];
    if (c.includes('grey') || c.includes('gray') || c.includes('silver')) return this.colorRules['Grey'];
    if (c.includes('gold') || c.includes('brown') || c.includes('tan') || c.includes('khaki') || c.includes('beige')) return this.colorRules['Brown'];
    if (c.includes('red') || c.includes('burgundy')) return this.colorRules['Black']; // Fallback for red
    return this.colorRules['Unknown'];
  },

  getRecommendations: function(productData, userPrefs) {
    const color = productData.color || 'Unknown';
    const rules = this.getMatchedColorRule(color);
    
    // Adjust logic based on style preference
    let styleFactor = userPrefs.style || 'casual';
    let recommendations = [];

    let items = [];
    const cat = productData.category || '';

    // Select Shirt (if not viewing a top or dress)
    if (!['Shirt', 'T-Shirt', 'Sweater', 'Blazer', 'Dress'].includes(cat)) {
      let suggestedShirt = rules.shirts ? rules.shirts[0] : this.fallbackRules.shirts[0];
      if (styleFactor === 'formal') suggestedShirt = rules.shirts?.find(s => s.includes('Oxford') || s.includes('Button-down')) || rules.shirts?.[0];
      if (styleFactor === 'casual') suggestedShirt = rules.shirts?.find(s => s.includes('T-Shirt') || s.includes('Polo')) || rules.shirts?.[0];
      items.push({ type: 'Shirt', name: suggestedShirt, mockPrice: this.getMockPrice(userPrefs.budget, 'Shirt') });
    }

    // Select Pants (if not viewing bottoms or dress)
    if (!['Pants', 'Jeans', 'Shorts', 'Dress'].includes(cat)) {
      let suggestedPants = rules.pants[0];
      if (styleFactor === 'formal') suggestedPants = rules.pants.find(p => p.includes('Trousers') || p.includes('Slacks')) || rules.pants[0];
      if (styleFactor === 'casual') suggestedPants = rules.pants.find(p => p.includes('Jeans') || p.includes('Chinos')) || rules.pants[0];
      items.push({ type: 'Pant', name: suggestedPants, mockPrice: this.getMockPrice(userPrefs.budget, 'Pant') });
    }

    // Select Shoes (if not viewing shoes)
    if (!['Shoes'].includes(cat)) {
      let suggestedShoes = rules.shoes[0];
      if (styleFactor === 'formal') suggestedShoes = rules.shoes.find(s => s.includes('Derbies') || s.includes('Oxfords') || s.includes('Loafers')) || rules.shoes[0];
      if (styleFactor === 'casual') suggestedShoes = rules.shoes.find(s => s.includes('Sneakers') || s.includes('Boots')) || rules.shoes[0];
      items.push({ type: 'Shoes', name: suggestedShoes, mockPrice: this.getMockPrice(userPrefs.budget, 'Shoes') });
    }

    // Select Watch (if not viewing watch)
    if (!['Watch'].includes(cat)) {
      let suggestedWatch = rules.accessories.find(a => a.toLowerCase().includes('watch')) || this.fallbackRules.accessories[1];
      items.push({ type: 'Watch', name: suggestedWatch, mockPrice: this.getMockPrice(userPrefs.budget, 'Watch') });
    }

    // Select Belt (if not viewing belt and we need more items to reach 4)
    if (!['Belt'].includes(cat) && items.length < 4) {
      let suggestedBelt = rules.accessories.find(a => a.toLowerCase().includes('belt')) || this.fallbackRules.accessories[0];
      items.push({ type: 'Belt', name: suggestedBelt, mockPrice: this.getMockPrice(userPrefs.budget, 'Belt') });
    }

    // Calculate a mock score based on budget and match (just for UI flair)
    let baseScore = 8.5;
    if (userPrefs.favoriteColors && userPrefs.favoriteColors.includes(color.toLowerCase())) {
      baseScore += 1.0;
    }
    
    // Cap score at 9.9
    let finalScore = Math.min(baseScore + (Math.random() * 0.5), 9.9).toFixed(1);

    return {
      score: finalScore,
      items: items
    };
  },

  getMockPrice: function(budgetLevel, type) {
    // 1: low, 2: med, 3: high
    let multipliers = { '1': 1, '2': 2.5, '3': 5 };
    let mult = multipliers[budgetLevel] || 2;
    
    let basePrices = { 'Pant': 30, 'Shirt': 25, 'Shoes': 50, 'Watch': 100, 'Belt': 20 };
    let finalPrice = Math.floor(basePrices[type] * mult * (0.8 + Math.random() * 0.4));
    
    return '$' + finalPrice;
  }
};
