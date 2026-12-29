import React from 'react';
import { GatedScript, GatedFrame } from '@cookieyes/react';
import Header from './components/Header';
import ProductGrid from './components/ProductGrid';
import Footer from './components/Footer';
import { YouTubeEmbed } from './components/YouTubeEmbed';
import { useEssentialCookies, usePreferenceCookies } from './hooks/useCookies';
import './styles.css';

function App() {
  const { cart, updateCart } = useEssentialCookies();
  const { preferences } = usePreferenceCookies();

  const handleCategoryChange = (_category: string) => {};

  const handleAddToCart = (product: any) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      const updatedCart = cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      updateCart(updatedCart);
    } else {
      updateCart([...cart, { product, quantity: 1 }]);
    }
  };

  return (
    <div className={`App ${preferences.theme}`}>
        <GatedScript id="gtag-js" src="https://www.googletagmanager.com/gtag/js?id=G-ZW7XSENMVP" category="analytics" />
        <Header cartCount={cart.reduce((total, item) => total + item.quantity, 0)} />
        <main>
          <div id="product_title">
            <div>
              <h2>Shop Our Products</h2>
            </div>
          </div>
          <ProductGrid
            onCategoryChange={handleCategoryChange}
            onAddToCart={handleAddToCart}
          />

          <div style={{ padding: '1rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <button
              onClick={() => {
                console.log('Firing test fetch to google-analytics.com...');
                fetch('https://www.google-analytics.com/collect?v=1&t=pageview&tid=UA-TEST&cid=test')
                  .then(() => console.log('fetch SUCCEEDED — blockNetwork did not intercept'))
                  .catch((err) => console.log('fetch FAILED/BLOCKED:', err.message));
              }}
              style={{ padding: '0.5rem 1rem', background: '#eb5756', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
            >
              Test: Fire GA fetch
            </button>
          </div>

          <div style={{ padding: '2rem', maxWidth: '1200px', margin: '2rem auto' }}>
            <h2 style={{ marginBottom: '1rem' }}>Featured Video</h2>
            <YouTubeEmbed
              videoId="https://www.youtube.com/watch?v=HHi8qOtHnhE"
              title="Featured Product Video"
            />
          </div>

          <div style={{ padding: '2rem', maxWidth: '1200px', margin: '2rem auto' }}>
            <h2 style={{ marginBottom: '1rem' }}>Find Us</h2>
            <GatedFrame
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3151.835!2d-122.4194!3d37.7749!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80858064d4528bff%3A0xa64f1147f4897e1d!2sSan%20Francisco%2C%20CA!5e0!3m2!1sen!2sus!4v1700000000000"
              category="functional"
              placeholder={<div style={{ width: '100%', height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', border: '1px solid #ddd' }}>Accept functional cookies to view the map</div>}
              title="Acme HQ on Google Maps"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </main>
      <Footer />
    </div>
  );
}

export default App;
