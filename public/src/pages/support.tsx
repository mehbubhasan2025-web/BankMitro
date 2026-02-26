import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  HelpCircle,
  MessageSquare,
  Phone,
  Mail,
  FileText,
  Send,
  Clock,
  CheckCircle2,
  XCircle,

  Search,
  ExternalLink,
  Download,
  AlertCircle,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';

interface Ticket {
  id: string;
  subject: string;
  category: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdDate: string;
  lastUpdate: string;
}

export default function SupportPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintDescription, setComplaintDescription] = useState('');

  // Mock data
  const tickets: Ticket[] = [
    {
      id: 'TKT001',
      subject: 'Transaction failed but amount debited',
      category: 'Transaction Issue',
      status: 'in-progress',
      priority: 'high',
      createdDate: '2024-12-27',
      lastUpdate: '2024-12-28 10:30 AM',
    },
    {
      id: 'TKT002',
      subject: 'Device not connecting',
      category: 'Technical',
      status: 'resolved',
      priority: 'medium',
      createdDate: '2024-12-25',
      lastUpdate: '2024-12-26 03:00 PM',
    },
  ];

  const faqs = [
    {
      category: 'General',
      questions: [
        {
          q: 'What is AEPS and how does it work?',
          a: 'AEPS (Aadhaar Enabled Payment System) allows customers to perform banking transactions using their Aadhaar number and biometric authentication. You can help customers withdraw cash, check balance, and perform other banking services.',
        },
        {
          q: 'What are the transaction limits?',
          a: 'Cash withdrawal limit is ₹10,000 per transaction with a maximum of 5 transactions per day per customer. Balance enquiry and mini statement have no limits.',
        },
        {
          q: 'How do I earn commission?',
          a: 'You earn commission on every successful transaction. Commission rates vary by transaction type: Cash Withdrawal (₹5-10), Balance Enquiry (₹2-3), Mini Statement (₹2-3).',
        },
      ],
    },
    {
      category: 'Transactions',
      questions: [
        {
          q: 'What should I do if a transaction fails?',
          a: 'If a transaction fails, check the error message displayed. Common issues include poor fingerprint quality, insufficient balance, or network issues. You can retry the transaction or file a complaint if amount was debited.',
        },
        {
          q: 'How long does it take for failed transaction amount to be refunded?',
          a: 'Failed transaction amounts are typically refunded within 24-48 hours. If not refunded within this time, please raise a complaint with transaction details.',
        },
        {
          q: 'Can I cancel a transaction after it is completed?',
          a: 'No, completed transactions cannot be cancelled. However, if there was an error, you can file a complaint and our team will investigate.',
        },
      ],
    },
    {
      category: 'Device & Technical',
      questions: [
        {
          q: 'My biometric device is not connecting. What should I do?',
          a: 'First, check if the device is properly connected to your computer/laptop. Restart the device and try again. Ensure you have the latest drivers installed. If issue persists, contact support.',
        },
        {
          q: 'How do I update my device firmware?',
          a: 'Go to Profile > Device tab and click on "Update Firmware". Follow the on-screen instructions. Do not disconnect the device during update.',
        },
        {
          q: 'What if fingerprint authentication keeps failing?',
          a: 'Ensure the fingerprint sensor is clean. Ask customer to use a different finger. Make sure fingers are dry and clean. If issue persists, try Iris authentication if available.',
        },
      ],
    },
    {
      category: 'Wallet & Settlement',
      questions: [
        {
          q: 'How do I add money to my wallet?',
          a: 'Go to Wallet page and click "Top-Up Wallet". Choose payment method (UPI/Net Banking/Card) and complete the payment. Amount will be credited instantly.',
        },
        {
          q: 'How long does settlement take?',
          a: 'Settlement requests are processed within 24 hours on business days. Amount will be credited to your registered bank account.',
        },
        {
          q: 'What is the minimum settlement amount?',
          a: 'Minimum settlement amount is ₹1,000. You can settle up to your available wallet balance.',
        },
      ],
    },
  ];

  const contactInfo = [
    {
      icon: Phone,
      title: 'Phone Support',
      value: '1800-123-4567',
      description: 'Available 24/7',
      action: 'Call Now',
    },
    {
      icon: Mail,
      title: 'Email Support',
      value: 'support@bankmitro.com',
      description: 'Response within 24 hours',
      action: 'Send Email',
    },
    {
      icon: MessageSquare,
      title: 'Live Chat',
      value: 'Chat with us',
      description: 'Available 9 AM - 9 PM',
      action: 'Start Chat',
    },
  ];

  const getStatusBadge = (status: Ticket['status']) => {
    const variants = {
      open: { className: 'bg-secondary', label: 'Open', icon: Clock },
      'in-progress': { className: 'bg-primary', label: 'In Progress', icon: Clock },
      resolved: { className: 'bg-success text-success-foreground', label: 'Resolved', icon: CheckCircle2 },
      closed: { className: 'bg-muted', label: 'Closed', icon: XCircle },
    };
    const config = variants[status];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: Ticket['priority']) => {
    const variants = {
      low: { className: 'bg-muted', label: 'Low' },
      medium: { className: 'bg-secondary', label: 'Medium' },
      high: { className: 'bg-destructive text-destructive-foreground', label: 'High' },
    };
    const config = variants[priority];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const handleSubmitComplaint = () => {
    console.log('Submitting complaint:', { complaintSubject, complaintDescription, selectedCategory });
    // Reset form
    setComplaintSubject('');
    setComplaintDescription('');
    setSelectedCategory('general');
  };

  return (
    <RoleBasedDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Support & Help Center</h1>
            <p className="text-muted-foreground">Get help with your queries and issues</p>
          </div>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Download User Guide
          </Button>
        </div>

        {/* Quick Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {contactInfo.map((contact) => {
            const Icon = contact.icon;
            return (
              <Card key={contact.title}>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{contact.title}</h3>
                      <p className="text-sm font-mono text-primary">{contact.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{contact.description}</p>
                    </div>
                    <Button className="w-full">{contact.action}</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="faq" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="faq">
              <HelpCircle className="h-4 w-4 mr-2" />
              FAQs
            </TabsTrigger>
            <TabsTrigger value="tickets">
              <FileText className="h-4 w-4 mr-2" />
              My Tickets
              {tickets.filter((t) => t.status !== 'closed').length > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 min-w-5 flex items-center justify-center text-xs px-1.5">
                  {tickets.filter((t) => t.status !== 'closed').length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="complaint">
              <MessageSquare className="h-4 w-4 mr-2" />
              File Complaint
            </TabsTrigger>
          </TabsList>

          {/* FAQs Tab */}
          <TabsContent value="faq" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
                <CardDescription>Find answers to common questions</CardDescription>
                <div className="relative mt-4">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search FAQs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {faqs.map((category) => (
                  <div key={category.category}>
                    <h3 className="font-semibold text-lg mb-3">{category.category}</h3>
                    <Accordion type="single" collapsible className="space-y-2">
                      {category.questions
                        .filter(
                          (item) =>
                            searchQuery === '' ||
                            item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.a.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                        .map((item, index) => (
                          <AccordionItem key={index} value={`${category.category}-${index}`} className="border rounded-lg px-4">
                            <AccordionTrigger className="hover:no-underline">
                              <span className="text-left font-medium">{item.q}</span>
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
                          </AccordionItem>
                        ))}
                    </Accordion>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Tickets Tab */}
          <TabsContent value="tickets" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Support Tickets</CardTitle>
                <CardDescription>Track your complaints and support requests</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No support tickets found</p>
                    <Button className="mt-4" onClick={() => {}}>
                      Create New Ticket
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tickets.map((ticket) => (
                      <div key={ticket.id} className="border border-border rounded-lg p-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-mono text-sm text-muted-foreground">{ticket.id}</span>
                              {getStatusBadge(ticket.status)}
                              {getPriorityBadge(ticket.priority)}
                            </div>
                            <h4 className="font-semibold mb-1">{ticket.subject}</h4>
                            <p className="text-sm text-muted-foreground">
                              Category: {ticket.category} • Created: {ticket.createdDate}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">Last updated: {ticket.lastUpdate}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                            {ticket.status !== 'closed' && ticket.status !== 'resolved' && (
                              <Button variant="outline" size="sm">
                                Add Comment
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* File Complaint Tab */}
          <TabsContent value="complaint" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>File a Complaint</CardTitle>
                <CardDescription>Submit your issue and our team will assist you</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General Query</SelectItem>
                      <SelectItem value="transaction">Transaction Issue</SelectItem>
                      <SelectItem value="technical">Technical Problem</SelectItem>
                      <SelectItem value="wallet">Wallet/Settlement Issue</SelectItem>
                      <SelectItem value="device">Device Issue</SelectItem>
                      <SelectItem value="kyc">KYC/Verification</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Input
                    placeholder="Brief description of your issue"
                    value={complaintSubject}
                    onChange={(e) => setComplaintSubject(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Provide detailed information about your issue..."
                    value={complaintDescription}
                    onChange={(e) => setComplaintDescription(e.target.value)}
                    rows={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Attachments (Optional)</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mb-2">Upload screenshots or documents</p>
                    <Button variant="outline" size="sm">
                      Choose Files
                    </Button>
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium mb-1">Before submitting:</p>
                      <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                        <li>Check FAQs for quick solutions</li>
                        <li>Provide transaction ID for transaction-related issues</li>
                        <li>Include error messages or screenshots if applicable</li>
                        <li>Our team will respond within 24 hours</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <Button className="w-full" onClick={handleSubmitComplaint}>
                  <Send className="h-4 w-4 mr-2" />
                  Submit Complaint
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Resources Section */}
        <Card>
          <CardHeader>
            <CardTitle>Helpful Resources</CardTitle>
            <CardDescription>Guides and documentation to help you get started</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" className="h-auto py-4 justify-start">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div className="text-left">
                    <p className="font-semibold">User Manual</p>
                    <p className="text-xs text-muted-foreground">Complete guide for AEPS operations</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 ml-auto" />
              </Button>
              <Button variant="outline" className="h-auto py-4 justify-start">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div className="text-left">
                    <p className="font-semibold">Video Tutorials</p>
                    <p className="text-xs text-muted-foreground">Step-by-step video guides</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 ml-auto" />
              </Button>
              <Button variant="outline" className="h-auto py-4 justify-start">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div className="text-left">
                    <p className="font-semibold">Terms & Conditions</p>
                    <p className="text-xs text-muted-foreground">Service terms and policies</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 ml-auto" />
              </Button>
              <Button variant="outline" className="h-auto py-4 justify-start">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div className="text-left">
                    <p className="font-semibold">Commission Structure</p>
                    <p className="text-xs text-muted-foreground">Detailed commission rates</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 ml-auto" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </RoleBasedDashboard>
  );
}
