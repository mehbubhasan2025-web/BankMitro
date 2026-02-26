import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageDialog } from '@/components/MessageDialog';
import { 
  Smartphone, 
  Wallet, 
  TrendingUp, 
  Shield, 
  Users, 
  Zap,
  CheckCircle2,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Banknote,
  Receipt,
  FileText,
  Globe
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getCurrentBrand, applyBrandTheme, type BrandConfig } from '@/lib/brand-context';

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [brand, setBrand] = useState<BrandConfig | null>(null);

  useEffect(() => {
    async function loadBrand() {
      
      // Check for brand query parameter
      const brandId = searchParams.get('brand');
      
      let currentBrand: BrandConfig | null = null;
      
      if (brandId) {
        // Load brand by ID from query parameter
        try {
          const response = await fetch(`/api/brands/${brandId}`);
          if (response.ok) {
            const data = await response.json();
            currentBrand = data.brand;
          }
        } catch (error) {
          console.error('Failed to load brand by ID:', error);
        }
      } else {
        // Load brand by domain (for custom domains)
        currentBrand = await getCurrentBrand();
      }
      
      if (currentBrand) {
        setBrand(currentBrand);
        applyBrandTheme(currentBrand);
      }
    }
    loadBrand();
  }, [searchParams]);

  const services = [
    {
      icon: Smartphone,
      title: 'AEPS Services',
      description: 'Cash withdrawal, balance enquiry, mini statement, and Aadhaar Pay services',
      color: 'bg-blue-500',
    },
    {
      icon: Banknote,
      title: 'Money Transfer (DMT)',
      description: 'Instant IMPS and NEFT transfers to any bank account across India',
      color: 'bg-green-500',
    },
    {
      icon: Receipt,
      title: 'Bill Payments (BBPS)',
      description: 'Pay electricity, water, gas, DTH, broadband, and other utility bills',
      color: 'bg-purple-500',
    },
    {
      icon: CreditCard,
      title: 'Mobile & DTH Recharge',
      description: 'Instant recharge for all mobile operators and DTH service providers',
      color: 'bg-orange-500',
    },
    {
      icon: Wallet,
      title: 'Cash Management (CMS)',
      description: 'Cash deposit and withdrawal services with bank verification',
      color: 'bg-cyan-500',
    },
    {
      icon: FileText,
      title: 'PAN Card Services',
      description: 'New PAN card application and instant PAN verification',
      color: 'bg-pink-500',
    },
  ];

  const features = [
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Bank-grade security with encrypted transactions and HMAC authentication',
    },
    {
      icon: Zap,
      title: 'Instant Processing',
      description: 'Real-time transaction processing with instant confirmation',
    },
    {
      icon: Users,
      title: 'Multi-Level Network',
      description: 'Build your network with Admin, Distributor, and Retailer hierarchy',
    },
    {
      icon: TrendingUp,
      title: 'Attractive Commissions',
      description: 'Earn competitive commissions on every transaction with transparent rates',
    },
    {
      icon: Wallet,
      title: 'Digital Wallet',
      description: 'Integrated wallet system for seamless fund management and transfers',
    },
    {
      icon: Globe,
      title: '24/7 Availability',
      description: 'Round-the-clock service availability with dedicated support',
    },
  ];

  const stats = [
    { value: '10,000+', label: 'Active Retailers' },
    { value: '₹50Cr+', label: 'Monthly Transactions' },
    { value: '99.9%', label: 'Uptime' },
    { value: '24/7', label: 'Support' },
  ];

  const testimonials = [
    {
      name: 'Rajesh Kumar',
      role: 'Distributor, Delhi',
      content: 'Bank Mitro has transformed my business. The platform is reliable, commissions are great, and support is excellent.',
      rating: 5,
    },
    {
      name: 'Priya Sharma',
      role: 'Retailer, Mumbai',
      content: 'Easy to use interface and instant transaction processing. My customers are very happy with the service.',
      rating: 5,
    },
    {
      name: 'Amit Patel',
      role: 'Admin, Gujarat',
      content: 'Managing my network is so simple. The commission system is transparent and automated.',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              {brand?.logoUrl ? (
                <img src={brand.logoUrl} alt={brand.brandName} className="h-10 w-10 object-contain" />
              ) : (
                <img src="/images/bank-mitro-icon-tVSuqq.png" alt="Bank Mitro" className="h-10 w-10" />
              )}
              <span className="text-2xl font-bold text-primary">{brand?.brandName || 'Bank Mitro'}</span>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors">Services</a>
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">About</a>
              <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">Contact</a>
              <div className="flex items-center gap-2">
                <MessageDialog />
                <Button 
                  onClick={() => window.open('https://digitalservicepoint.online', '_blank')}
                  className="gap-2"
                  variant="outline"
                >
                  <FileText className="h-4 w-4" />
                  PAN Card
                </Button>
                <Button 
                  onClick={() => navigate('/login')}
                >
                  Login
                </Button>
              </div>
            </div>
            <div className="md:hidden flex items-center gap-2">
              <MessageDialog />
              <Button 
                size="sm"
                onClick={() => window.open('https://digitalservicepoint.online', '_blank')}
                variant="outline"
              >
                <FileText className="h-4 w-4" />
              </Button>
              <Button 
                size="sm" 
                onClick={() => navigate('/login')}
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="absolute inset-0 opacity-10">
          <img 
            src="https://media.gettyimages.com/id/1312575401/photo/asian-women-buying-food-in-cafe-and-paying-using-contactless-payment.jpg?b=1&s=2048x2048&w=0&k=20&c=X8sJHRgmo8HMquZWcQBMfUbNyHqahaaD_2ClYHqeX8I=" 
            alt="Banking Technology" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="mb-4" variant="secondary">
              {brand ? `${brand.brandName} - ` : ''}India's Leading Financial Services Platform
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              {brand ? (
                <>
                  Welcome to <span className="text-primary">{brand.brandName}</span>
                  <br />
                  Your Digital Banking Partner
                </>
              ) : (
                <>
                  Empower Your Business with
                  <span className="text-primary"> Digital Banking</span>
                </>
              )}
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {brand ? (
                `${brand.businessName} offers complete suite of AEPS, DMT, BBPS, Recharge, CMS, and PAN Card services. Start earning attractive commissions today.`
              ) : (
                'Complete suite of AEPS, DMT, BBPS, Recharge, CMS, and PAN Card services. Start earning attractive commissions with India\'s most trusted platform.'
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg" onClick={() => navigate('/login')}>
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="text-lg" onClick={() => window.location.href = '#contact'}>
                Contact Sales
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">{stat.value}</div>
                <div className="text-sm md:text-base opacity-90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4" variant="outline">Our Services</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Complete Financial Services Suite</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to run a successful financial services business
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className={`${service.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle>{service.title}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4" variant="outline">Why Choose Us</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Built for Success</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Advanced features designed to help you grow your business
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index}>
                  <CardHeader>
                    <Icon className="h-10 w-10 text-primary mb-4" />
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4" variant="outline">Simple Process</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Get Started in 3 Easy Steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">Register</h3>
              <p className="text-muted-foreground">Sign up and complete your KYC verification</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">Add Funds</h3>
              <p className="text-muted-foreground">Load your wallet to start transactions</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Start Earning</h3>
              <p className="text-muted-foreground">Process transactions and earn commissions</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4" variant="outline">Testimonials</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Partners Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex gap-1 mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <CheckCircle2 key={i} className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                    ))}
                  </div>
                  <CardDescription className="text-base">"{testimonial.content}"</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Business?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of successful partners earning with Bank Mitro
          </p>
          <Button size="lg" variant="secondary" className="text-lg" onClick={() => navigate('/login')}>
            Start Your Journey Today
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4" variant="outline">Get in Touch</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Contact Us</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Have questions? Our team is here to help you succeed
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card>
              <CardHeader className="text-center">
                <Phone className="h-10 w-10 text-primary mx-auto mb-4" />
                <CardTitle>Phone</CardTitle>
                <CardDescription>+91 9876543210</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="text-center">
                <Mail className="h-10 w-10 text-primary mx-auto mb-4" />
                <CardTitle>Email</CardTitle>
                <CardDescription>{brand?.supportEmail || 'support@bankmitro.in'}</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="text-center">
                <MapPin className="h-10 w-10 text-primary mx-auto mb-4" />
                <CardTitle>Address</CardTitle>
                <CardDescription>{brand?.address || 'Mumbai, Maharashtra, India'}</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                {brand?.logoUrl ? (
                  <img src={brand.logoUrl} alt={brand.brandName} className="h-8 w-8 object-contain" />
                ) : (
                  <img src="/images/bank-mitro-icon-tVSuqq.png" alt="Bank Mitro" className="h-8 w-8" />
                )}
                <span className="text-xl font-bold">{brand?.brandName || 'Bank Mitro'}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {brand?.businessName ? (
                  `${brand.businessName} - India's leading financial services platform empowering businesses nationwide.`
                ) : (
                  'India\'s leading financial services platform empowering businesses nationwide.'
                )}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Services</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>AEPS Services</li>
                <li>Money Transfer</li>
                <li>Bill Payments</li>
                <li>Recharge Services</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#about" className="hover:text-foreground">About Us</a></li>
                <li><a href="#contact" className="hover:text-foreground">Contact</a></li>
                <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Help Center</li>
                <li>Documentation</li>
                <li>API Reference</li>
                <li>System Status</li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-8 text-center text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} {brand?.brandName || 'Bank Mitro'}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
