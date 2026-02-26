import { CheckCircle, Download, Share2, Printer, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import * as htmlToImage from 'html-to-image';
import { useRef, useState, useEffect } from 'react';

interface ReceiptItem {
  label: string;
  value: string;
  highlight?: boolean;
}

interface TransactionReceiptProps {
  open: boolean;
  onClose: () => void;
  transactionId: string;
  apiTransactionId?: string;
  transactionType: string;
  amount: string;
  status: 'success' | 'failed' | 'pending';
  timestamp: string;
  items: ReceiptItem[];
  availableBalance?: string; // For AEPS transactions
}

export default function TransactionReceipt({
  open,
  onClose,
  transactionId,
  apiTransactionId,
  transactionType,
  amount,
  status,
  timestamp,
  items,
  availableBalance,
}: TransactionReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [brand, setBrand] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  // Fetch user and brand data
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const userData = JSON.parse(userStr);
      setUser(userData);

      // Fetch brand data if user has brandId
      if (userData.brandId) {
        fetch(`/api/brands/${userData.brandId}`)
          .then((res) => res.json())
          .then((data) => {
            if (data.brand) {
              setBrand(data.brand);
            }
          })
          .catch((error) => {
            console.error('Failed to fetch brand data:', error);
          });
      }
    }
  }, []);

  const handleDownload = async () => {
    if (!receiptRef.current) return;

    try {
      const dataUrl = await htmlToImage.toPng(receiptRef.current, {
        quality: 1,
        pixelRatio: 2,
      });

      const link = document.createElement('a');
      link.download = `receipt-${transactionId}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Error downloading receipt:', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (!receiptRef.current) return;

    try {
      const dataUrl = await htmlToImage.toPng(receiptRef.current, {
        quality: 1,
        pixelRatio: 2,
      });

      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `receipt-${transactionId}.png`, { type: 'image/png' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Transaction Receipt',
          text: `Transaction ${transactionId}`,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': blob,
          }),
        ]);
        alert('Receipt copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing receipt:', error);
    }
  };

  const statusConfig = {
    success: {
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      icon: <CheckCircle className="h-16 w-16 text-green-600" />,
      text: 'Transaction Successful',
    },
    failed: {
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      icon: <X className="h-16 w-16 text-red-600" />,
      text: 'Transaction Failed',
    },
    pending: {
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      icon: (
        <div className="h-16 w-16 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin" />
      ),
      text: 'Transaction Pending',
    },
  };

  const config = statusConfig[status];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Transaction Receipt</DialogTitle>
        </DialogHeader>

        <div ref={receiptRef} className="bg-white p-6">
          {/* Success Icon */}
          <div className="flex flex-col items-center mb-6">
            {config.icon}
            <h3 className={`text-xl font-semibold mt-4 ${config.color}`}>{config.text}</h3>
          </div>

          {/* Transaction Details Card */}
          <Card className={`${config.borderColor} border-2`}>
            <CardContent className="p-6 space-y-4">
              {/* Transaction Type */}
              <div className="text-center pb-4 border-b">
                <p className="text-sm text-muted-foreground">Transaction Type</p>
                <p className="text-lg font-semibold">{transactionType}</p>
              </div>

              {/* Amount */}
              <div className="text-center py-4 border-b">
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="text-3xl font-bold text-primary">₹{amount}</p>
              </div>

              {/* Available Balance (for AEPS) */}
              {availableBalance && (
                <div className="text-center py-4 border-b bg-green-50 -mx-6 px-6">
                  <p className="text-sm text-muted-foreground">Available Balance</p>
                  <p className="text-2xl font-bold text-green-600">₹{availableBalance}</p>
                </div>
              )}

              {/* Transaction IDs */}
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-sm text-muted-foreground">Transaction ID</span>
                  <span className="text-sm font-mono font-semibold text-right break-all max-w-[60%]">
                    {transactionId}
                  </span>
                </div>

                {apiTransactionId && (
                  <div className="flex justify-between items-start">
                    <span className="text-sm text-muted-foreground">API Txn ID</span>
                    <span className="text-sm font-mono text-right break-all max-w-[60%]">
                      {apiTransactionId}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-start">
                  <span className="text-sm text-muted-foreground">Date & Time</span>
                  <span className="text-sm text-right">{timestamp}</span>
                </div>
              </div>

              <Separator />

              {/* Additional Details */}
              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start">
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                    <span
                      className={`text-sm text-right ${
                        item.highlight ? 'font-semibold text-primary' : ''
                      }`}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="mt-6 text-center">
            {/* Brand Logo */}
            {brand?.logoUrl && (
              <div className="flex justify-center mb-3">
                <img 
                  src={brand.logoUrl} 
                  alt={brand.brandName} 
                  className="h-12 w-auto object-contain"
                />
              </div>
            )}
            
            {/* Brand Name */}
            <p className="text-sm font-semibold text-foreground">
              {brand?.brandName || user?.businessName || 'Bank Mitro'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Banking & Financial Services
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              This is a computer-generated receipt
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          <Button variant="outline" className="flex-1" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button variant="outline" className="flex-1" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button variant="outline" className="flex-1" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>

        <Button onClick={onClose} className="w-full mt-2">
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}
