export default function Footer() {
  return (
    <footer className="mt-8 border-t border-slate-700 bg-slate-900 px-6 py-8 text-sm text-slate-200">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">Smart Ecommerce</p>
          <p className="mt-2 text-slate-300">
            Real-time ecommerce platform with dynamic pricing, secure checkout, order tracking, and
            personalized shopping.
          </p>
        </div>

        <div>
          <p className="font-semibold text-white">Help</p>
          <p className="mt-2">FAQ</p>
          <p>Returns & Refunds</p>
          <p>Shipping Policy</p>
          <p>Terms & Privacy</p>
        </div>

        <div>
          <p className="font-semibold text-white">Contact</p>
          <p className="mt-2">Email: support@ShopSphere.app</p>
          <p>Phone: +91 90000 00000</p>
          <p>Address: Chennai, India</p>
          <p className="mt-3 text-slate-400">2026 ShopSphere's Smart Ecommerce. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
