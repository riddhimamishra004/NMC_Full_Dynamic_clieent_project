import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#111510] dark:bg-[#111510] text-[#D6D2C8] dark:text-[#D6D2C8] transition-colors duration-300">
      <Header />
      <main className="flex-1 relative z-10">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
