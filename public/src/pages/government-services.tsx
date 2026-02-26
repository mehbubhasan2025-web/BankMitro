import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Car,
  Plane,
  CreditCard,
  Vote,
  Utensils,
  AlertCircle,
  Building2,
  FileText,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import RetailerDashboard from '@/layouts/RetailerDashboard';
import { toast } from 'sonner';

interface GovernmentService {
  id: number;
  serviceName: string;
  displayName: string;
  serviceUrl: string;
  icon: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
}

// Icon map with colorful icons
const iconMap: Record<string, { icon: React.ReactNode; color: string }> = {
  Car: { 
    icon: <Car className="h-10 w-10" />, 
    color: 'text-blue-400' 
  },
  Plane: { 
    icon: <Plane className="h-10 w-10" />, 
    color: 'text-sky-400' 
  },
  CreditCard: { 
    icon: <CreditCard className="h-10 w-10" />, 
    color: 'text-emerald-400' 
  },
  Vote: { 
    icon: <Vote className="h-10 w-10" />, 
    color: 'text-orange-400' 
  },
  Utensils: { 
    icon: <Utensils className="h-10 w-10" />, 
    color: 'text-amber-400' 
  },
  AlertCircle: { 
    icon: <AlertCircle className="h-10 w-10" />, 
    color: 'text-red-400' 
  },
  Building2: { 
    icon: <Building2 className="h-10 w-10" />, 
    color: 'text-indigo-400' 
  },
  FileText: { 
    icon: <FileText className="h-10 w-10" />, 
    color: 'text-pink-400' 
  },
};

export default function GovernmentServicesPage() {
  const [services, setServices] = useState<GovernmentService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/government-services');
      if (!response.ok) throw new Error('Failed to fetch services');
      const data = await response.json();
      setServices(data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to load government services');
    } finally {
      setLoading(false);
    }
  };

  const handleServiceClick = (service: GovernmentService) => {
    if (service.serviceUrl) {
      window.open(service.serviceUrl, '_blank');
    } else {
      toast.error('Service URL not configured');
    }
  };

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Government Services</h1>
          <p className="text-muted-foreground mt-1">
            Access various government services and portals
          </p>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-2">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-sm text-muted-foreground">Loading services...</p>
            </div>
          </div>
        ) : services.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No Services Available</h3>
              <p className="text-sm text-muted-foreground">
                Government services will appear here once configured by the administrator
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => {
              const iconData = iconMap[service.icon] || { 
                icon: <FileText className="h-10 w-10" />, 
                color: 'text-gray-400' 
              };
              
              return (
                <Card
                  key={service.id}
                  className="relative overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group border-0"
                  onClick={() => handleServiceClick(service)}
                >
                  {/* Maroon-Purple Gradient Background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#800020] via-[#9b1b30] to-[#6b0f5f] opacity-90 group-hover:opacity-100 transition-opacity" />
                  
                  {/* Content */}
                  <div className="relative z-10">
                    <CardHeader className="text-center pb-4">
                      {/* Icon with white background circle */}
                      <div className="mx-auto mb-4 p-4 rounded-full bg-white/95 backdrop-blur-sm shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <div className={iconData.color}>
                          {iconData.icon}
                        </div>
                      </div>
                      
                      <CardTitle className="text-lg text-white font-semibold">
                        {service.displayName}
                      </CardTitle>
                      
                      {service.description && (
                        <CardDescription className="text-sm text-white/80 mt-2">
                          {service.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    
                    <CardContent className="text-center pb-6">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="gap-2 w-full bg-white/95 hover:bg-white text-[#800020] font-semibold shadow-md"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleServiceClick(service);
                        }}
                      >
                        <ExternalLink className="h-4 w-4" />
                        Access Service
                      </Button>
                    </CardContent>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Info Card */}
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Important Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              • These services are provided by respective government departments and agencies
            </p>
            <p>
              • You will be redirected to official government portals when accessing services
            </p>
            <p>
              • Keep your documents ready (Aadhaar, PAN, etc.) before accessing services
            </p>
            <p>
              • For any issues with government portals, please contact the respective department
            </p>
          </CardContent>
        </Card>
      </div>
    </RetailerDashboard>
  );
}
