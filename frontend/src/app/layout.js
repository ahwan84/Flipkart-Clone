import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/common/Navbar";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Flipkart | E-commerce Platform",
  description: "Shop for mobiles, electronics, fashion and more at Flipkart.",
};

import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";

import Link from 'next/link';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <Toaster position="bottom-center" />
            <Navbar />
            <main className="min-h-screen">
              {children}
            </main>
          </CartProvider>
        </AuthProvider>
          <footer className="bg-[#172337] text-white py-12 mt-10">
          <div className="shopee-container grid grid-cols-1 md:grid-cols-4 gap-8 border-b border-gray-700 pb-10">
            <div>
              <h3 className="text-gray-400 text-xs font-bold mb-4 uppercase">About</h3>
              <ul className="text-xs space-y-2">
                <li><a href="#" className="hover:underline">Contact Us</a></li>
                <li><a href="#" className="hover:underline">About Us</a></li>
                <li><a href="#" className="hover:underline">Careers</a></li>
                <li><a href="#" className="hover:underline">Flipkart Stories</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-gray-400 text-xs font-bold mb-4 uppercase">Help</h3>
              <ul className="text-xs space-y-2">
                <li><a href="#" className="hover:underline">Payments</a></li>
                <li><a href="#" className="hover:underline">Shipping</a></li>
                <li><a href="#" className="hover:underline">Cancellation & Returns</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-gray-400 text-xs font-bold mb-4 uppercase">Policy</h3>
              <ul className="text-xs space-y-2">
                <li><a href="#" className="hover:underline">Return Policy</a></li>
                <li><a href="#" className="hover:underline">Terms of Use</a></li>
                <li><a href="#" className="hover:underline">Privacy</a></li>
              </ul>
            </div>
            <div className="border-l border-gray-700 pl-8">
              <h3 className="text-gray-400 text-xs font-bold mb-4 uppercase">Mail Us:</h3>
              <p className="text-xs leading-relaxed">
                Flipkart Internet Private Limited,<br />
                Buildings Alyssa, Begonia &<br />
                Clove Embassy Tech Village,<br />
                Outer Ring Road, Bengaluru, 560103,<br />
                Karnataka, India
              </p>
            </div>
          </div>
          <div className="shopee-container pt-8 text-[11px] text-gray-400 flex flex-wrap justify-between items-center gap-4">
             <div className="flex gap-4">
                <Link href="/login?role=seller" className="hover:text-white transition-colors">Become a Seller</Link>
                <span>Advertise</span>
                <span>Gift Cards</span>
                <span>Help Center</span>
             </div>
             <div>© 2007-2026 Flipkart.com</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
