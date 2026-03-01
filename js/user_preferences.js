/**
 * User Preferences Management
 * Handles user preferences like currency, theme, etc.
 */

class UserPreferences {
    constructor() {
        this.preferences = this.loadPreferences();
        this.initListeners();
    }

    // Default preferences
    getDefaultPreferences() {
        return {
            currency: 'INR',
            theme: 'light',
            notifications: true,
            lastUpdated: new Date().toISOString()
        };
    }

    // Load preferences from localStorage
    loadPreferences() {
        const savedPreferences = localStorage.getItem('stackfit_preferences');
        if (savedPreferences) {
            try {
                return JSON.parse(savedPreferences);
            } catch (e) {
                console.error('Error parsing saved preferences:', e);
                return this.getDefaultPreferences();
            }
        }
        return this.getDefaultPreferences();
    }

    // Save preferences to localStorage
    savePreferences() {
        this.preferences.lastUpdated = new Date().toISOString();
        localStorage.setItem('stackfit_preferences', JSON.stringify(this.preferences));
        this.notifyPreferencesChanged();
    }

    // Get a specific preference
    getPreference(key) {
        return this.preferences[key];
    }

    // Set a specific preference
    setPreference(key, value) {
        this.preferences[key] = value;
        this.savePreferences();
    }

    // Set currency preference
    setCurrency(currencyCode) {
        if (this.preferences.currency !== currencyCode) {
            this.preferences.currency = currencyCode;
            this.savePreferences();
            
            // Dispatch currency change event
            const event = new CustomEvent('currencyChange', {
                detail: { currency: currencyCode }
            });
            document.dispatchEvent(event);
        }
    }

    // Get current currency
    getCurrentCurrency() {
        return this.preferences.currency;
    }

    // Set theme preference
    setTheme(theme) {
        if (this.preferences.theme !== theme) {
            this.preferences.theme = theme;
            this.savePreferences();
            
            // Apply theme
            document.body.setAttribute('data-theme', theme);
            
            // Dispatch theme change event
            const event = new CustomEvent('themeChange', {
                detail: { theme: theme }
            });
            document.dispatchEvent(event);
        }
    }

    // Toggle theme
    toggleTheme() {
        const newTheme = this.preferences.theme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    // Notify that preferences have changed
    notifyPreferencesChanged() {
        const event = new CustomEvent('preferencesChanged', {
            detail: { preferences: this.preferences }
        });
        document.dispatchEvent(event);
    }

    // Initialize event listeners
    initListeners() {
        // Apply current theme on load
        document.body.setAttribute('data-theme', this.preferences.theme);
        
        // Listen for currency selectors in the UI
        document.addEventListener('DOMContentLoaded', () => {
            // Update current currency display
            const currentCurrencyElements = document.querySelectorAll('.current-currency');
            currentCurrencyElements.forEach(element => {
                element.textContent = this.preferences.currency;
            });
            
            // Handle dropdown currency selectors
            const currencySelectors = document.querySelectorAll('.currency-selector');
            currencySelectors.forEach(selector => {
                // For <select> elements
                if (selector.tagName === 'SELECT') {
                    selector.value = 'INR';
                    selector.innerHTML = '<option value="INR">INR (₹)</option>';
                    selector.addEventListener('change', (e) => {
                        this.setCurrency('INR');
                    });
                }
                // For dropdown with links
                else {
                    const currencyLinks = selector.querySelectorAll('[data-currency]');
                    currencyLinks.forEach(link => {
                        if (link.getAttribute('data-currency') !== 'INR') {
                            link.style.display = 'none';
                        } else {
                            link.addEventListener('click', (e) => {
                                e.preventDefault();
                                this.setCurrency('INR');
                                
                                // Update current currency display
                                currentCurrencyElements.forEach(element => {
                                    element.textContent = 'INR';
                                });
                            });
                        }
                    });
                }
            });
            
            // Theme toggle listeners
            const themeToggles = document.querySelectorAll('.theme-toggle');
            themeToggles.forEach(toggle => {
                toggle.addEventListener('click', () => {
                    this.toggleTheme();
                });
            });
        });
    }
}

// Initialize user preferences
const userPreferences = new UserPreferences();

// Export for use in other scripts
window.userPreferences = userPreferences;