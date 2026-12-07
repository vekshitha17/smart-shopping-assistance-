import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-white border-t border-[#E7E7F0] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#6254E8] text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display font-semibold text-base text-[#24243A]">
              Smart Shopping Assistant
            </span>
          </div>
          <p className="text-sm text-[#73758A] leading-relaxed">
            Shop Smarter · Compare Everywhere · Save More · Track Easily. Multi-brand comparison across major Indian and global marketplaces with transparent checkout and honest catalog labeling.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#73758A] mb-3">
            Explore
          </h3>
          <ul className="space-y-2 text-sm text-[#24243A]">
            <li><Link to="/products" className="hover:text-[#6254E8]">All Categories &amp; Products</Link></li>
            <li><Link to="/brands" className="hover:text-[#6254E8]">Brands Directory (265+ Brands)</Link></li>
            <li><Link to="/compare" className="hover:text-[#6254E8]">Multi-Website Compare</Link></li>
            <li><Link to="/coupons" className="hover:text-[#6254E8]">Coupons &amp; Bank Offers</Link></li>
            <li><Link to="/ai-assistant" className="hover:text-[#6254E8]">AI Shopping Advisor</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#73758A] mb-3">
            Orders &amp; Care
          </h3>
          <ul className="space-y-2 text-sm text-[#24243A]">
            <li><Link to="/cart" className="hover:text-[#6254E8]">Smart Shopping Cart</Link></li>
            <li><Link to="/orders" className="hover:text-[#6254E8]">My Orders</Link></li>
            <li><Link to="/tracking" className="hover:text-[#6254E8]">Package Tracking</Link></li>
            <li><Link to="/wishlist" className="hover:text-[#6254E8]">Wishlist &amp; Price Alerts</Link></li>
            <li><Link to="/help" className="hover:text-[#6254E8]">Help Center &amp; Support</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#73758A] mb-3">
            Transparency &amp; Payment Safety
          </h3>
          <p className="text-xs text-[#73758A] leading-relaxed">
            Sample catalog prices are clearly labeled as demonstration data. Online UPI &amp; Card payments require verified payment gateway confirmation or official marketplace checkout. We never collect or store raw card numbers, CVV, or UPI PINs.
          </p>
          <div className="mt-3 flex items-center gap-3 text-xs font-medium text-[#6254E8]">
            <Link to="/profile" className="hover:underline">Profile &amp; Addresses</Link>
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
            <Link to="/admin" className="hover:underline">Admin</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-[#E7E7F0] bg-[#F8F9FC] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#73758A]">
          <span>© {new Date().getFullYear()} Smart Shopping Assistant. Transparent multi-store comparison.</span>
          <span>India-First (INR ₹) · Global Multi-Currency Support</span>
        </div>
      </div>
    </footer>
  );
}
