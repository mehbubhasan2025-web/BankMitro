import { Link, useLocation } from 'react-router-dom';
import { Menu, X, FileText } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

/**
 * Header component for website navigation
 *
 * A simple, customizable header with logo and navigation links.
 * This component is designed to be directly edited by the AI agent
 * to match the specific needs of each website.
 */
export default function Header() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="text-xl font-bold text-foreground">
            App
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location.pathname === item.href
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={() => window.open('https://digitalservicepoint.online', '_blank')}
              className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors h-9 px-4 py-2 hover:opacity-90"
              style={{ backgroundColor: '#9333EA', color: 'white', border: 'none' }}
            >
              <FileText className="h-4 w-4" />
              PAN Card
            </button>
          </nav>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => window.open('https://digitalservicepoint.online', '_blank')}
              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors h-9 px-3 py-2 hover:opacity-90"
              style={{ backgroundColor: '#9333EA', color: 'white', border: 'none' }}
            >
              <FileText className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 hover:bg-accent rounded-md transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`text-sm font-medium transition-colors hover:text-primary py-2 ${
                    location.pathname === item.href
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
