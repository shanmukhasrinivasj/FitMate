# FitMate Chrome Extension

FitMate is a smart, AI-powered Chrome Extension designed to elevate your online shopping experience. When you browse clothing or accessories on Amazon, FitMate acts as your personal stylist. It automatically analyzes the item you are viewing and instantly recommends a curated outfit (shirts, pants, shoes, and accessories) to complete your look!

## Features

- **Real-Time Style Recommendations**: FitMate seamlessly injects a non-intrusive, beautifully styled sidebar into your shopping page.
- **Context-Aware AI Styling Engine**: The extension detects the category, color, and target gender of the product you are viewing, using advanced fuzzy-matching algorithms to dynamically update its outfit suggestions. For instance, if you view a Gold Watch, it recommends warm-toned clothing to match!
- **Dynamic DOM Polling**: FitMate effortlessly handles Single Page Application (SPA) navigation and in-page variation clicks (e.g. changing the color of a shirt) without ever needing a page refresh.
- **Ultimate Fallback Scraper**: Built with a robust web scraper that uses intelligent Regex parsing to pull data from even the most dynamically obfuscated Amazon page structures.
- **Customizable User Preferences**: Easily toggle your preferred budget range, fashion style (Formal/Casual), and measurement units from the popup menu!

## Installation

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the `FitMate` directory.
5. The extension is now installed! You can access the preferences by clicking the FitMate icon in your browser toolbar.

## Architecture

- **Manifest V3**: Built using the latest, most secure Chrome Extension standards.
- **Content Scripts**: 
  - `scraper.js`: A robust, heuristic-based DOM parser that extracts product details.
  - `recommender.js`: A sophisticated rule-based engine that maps colors and categories to stylistically appropriate pairings.
  - `ui-injector.js`: Handles the seamless, flicker-free injection of the FitMate sidebar, powered by dynamic data-polling to support complex SPA interactions.
- **Popup UI**: An intuitive HTML/CSS/JS interface for managing `chrome.storage.sync` user preferences.

## Usage

1. Open Amazon and navigate to any fashion item or accessory (watches, shirts, shoes, etc.).
2. The FitMate styling sidebar will automatically slide into the right side of your screen.
3. Click any of the recommended items to instantly search Amazon for that exact style!
4. If you close the sidebar, you can easily re-open it at any time by clicking the 👔 toggle button floating on the right side of your screen.
