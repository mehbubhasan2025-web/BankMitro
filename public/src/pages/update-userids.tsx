import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function UpdateUserIds() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch('/api/super-admin/update-user-ids', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setResults(data);
        toast.success('User IDs updated successfully!');
      } else {
        toast.error(data.error || 'Failed to update user IDs');
      }
    } catch (error) {
      toast.error('Error updating user IDs');
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Update User IDs to Full Format</CardTitle>
          <CardDescription>
            Convert user IDs from simple format (BMA1) to full format (BMA20261)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={handleUpdate} disabled={isUpdating} className="w-full">
            {isUpdating ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              'Update User IDs'
            )}
          </Button>

          {results && (
            <div className="mt-6 space-y-2">
              <h3 className="font-semibold">Update Results:</h3>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm mb-2">{results.message}</p>
                <div className="space-y-1">
                  {results.updates?.map((update: any, index: number) => (
                    <div key={index} className="text-xs font-mono">
                      User {update.id} ({update.role}): {update.oldUserId} → {update.newUserId}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
