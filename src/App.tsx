import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { PromoBar } from './components/layout/PromoBar';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/home/Hero';
import { FeaturedCategories } from './components/home/FeaturedCategories';
import { FeaturedProducts } from './components/home/FeaturedProducts';
import { CustomizerTeaser } from './components/home/CustomizerTeaser';
import { WhyChooseUs } from './components/home/WhyChooseUs';
import { Testimonials } from './components/home/Testimonials';
import { Newsletter } from './components/home/Newsletter';
import { ShopPage } from './components/shop/ShopPage';
import { ProductDetailPage } from './components/shop/ProductDetailPage';
import { TShirtDesigner } from './components/designer/TShirtDesigner';
import { CartPage } from './components/cart/CartPage';
import { CheckoutPage } from './components/checkout/CheckoutPage';
import { OrderConfirmationPage } from './components/checkout/OrderConfirmationPage';
import { CustomerDashboard } from './components/dashboard/CustomerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { QuickViewModal } from './components/common/QuickViewModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { Toast } from './components/common/Toast';
import { AboutPage } from './components/info/AboutPage';
import { ContactPage } from './components/info/ContactPage';
import { Product } from './types';

const MainContent: React.FC = () => {
  const { currentPage, toastMessage, toastType, hideToast } = useApp();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const isPaymentReturn = new URLSearchParams(window.location.search).get('payment') === 'complete';

  return (
    <div className="bg-zinc-950 text-white min-h-screen flex flex-col font-sans antialiased selection:bg-yellow-400 selection:text-zinc-950">
      {/* Toast Notification */}
      <Toast message={toastMessage} type={toastType} onClose={hideToast} />

      {/* Top Promo Bar */}
      <PromoBar />

      {/* Global Header */}
      <Header onOpenCart={() => setCartDrawerOpen(true)} />

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />

      {/* Quick View Modal */}
      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />

      {/* Page Routing */}
      <main className="flex-1">
        {!isPaymentReturn && currentPage === 'home' && (
          <div>
            <Hero />
            <FeaturedCategories />
            <CustomizerTeaser />
            <WhyChooseUs />
            <FeaturedProducts onQuickView={setQuickViewProduct} />
            <Testimonials />
            <Newsletter />
          </div>
        )}

        {!isPaymentReturn && currentPage === 'shop' && <ShopPage onQuickView={setQuickViewProduct} />}
        {!isPaymentReturn && currentPage === 'product-detail' && <ProductDetailPage />}
        {!isPaymentReturn && currentPage === 'designer' && <TShirtDesigner />}
        {!isPaymentReturn && currentPage === 'cart' && <CartPage />}
        {!isPaymentReturn && currentPage === 'checkout' && <CheckoutPage />}
        {(currentPage === 'order-confirmation' || isPaymentReturn) && <OrderConfirmationPage />}
        {!isPaymentReturn && currentPage === 'account' && <CustomerDashboard />}
        {!isPaymentReturn && currentPage === 'admin' && <AdminDashboard />}
        {!isPaymentReturn && currentPage === 'about' && <AboutPage />}
        {!isPaymentReturn && currentPage === 'contact' && <ContactPage />}
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

export default App;
