import { Package, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#0a0a1a] border-t border-cyan-500/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Package className="text-cyan-400" size={28} />
              <span className="text-white font-bold text-xl">Abeni Delivery</span>
            </div>
            <p className="text-gray-400 text-sm">
              Fast, reliable, and smart campus delivery for Hawassa University students.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <div className="space-y-2">
              <Link to="/about" className="block text-gray-400 hover:text-cyan-400 text-sm transition-colors">
                About Us
              </Link>
              <Link to="/shops" className="block text-gray-400 hover:text-cyan-400 text-sm transition-colors">
                Browse Shops
              </Link>
              <Link to="/driver" className="block text-gray-400 hover:text-cyan-400 text-sm transition-colors">
                Become a Driver
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <div className="space-y-2">
              <Link to="/privacy" className="block text-gray-400 hover:text-cyan-400 text-sm transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="block text-gray-400 hover:text-cyan-400 text-sm transition-colors">
                Terms of Service
              </Link>
              <Link to="/contact" className="block text-gray-400 hover:text-cyan-400 text-sm transition-colors">
                Contact
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-gray-400 text-sm">
                <MapPin size={16} className="text-cyan-400" />
                <span>Hawassa University</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-400 text-sm">
                <Mail size={16} className="text-cyan-400" />
                <span>info@abeni.edu.et</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-400 text-sm">
                <Phone size={16} className="text-cyan-400" />
                <span>+251 46 220 0000</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cyan-500/20">
          <p className="text-center text-gray-500 text-sm">
            © 2025 Abeni Delivery. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
