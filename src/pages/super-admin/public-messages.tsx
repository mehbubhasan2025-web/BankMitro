import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MessageSquare, Mail, Phone, Calendar, Trash2, Send, Eye, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface PublicMessage {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: 'unread' | 'read' | 'replied';
  adminReply: string | null;
  repliedBy: number | null;
  repliedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export default function PublicMessagesPage() {
  const [messages, setMessages] = useState<PublicMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<PublicMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch('/api/super-admin/public-messages', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: 'Error',
        description: 'Failed to load messages',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewMessage = async (message: PublicMessage) => {
    setSelectedMessage(message);
    setReplyText(message.adminReply || '');

    // Mark as read if unread
    if (message.status === 'unread') {
      try {
        await fetch(`/api/super-admin/public-messages/${message.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ status: 'read' }),
        });

        // Update local state
        setMessages(messages.map(m => 
          m.id === message.id ? { ...m, status: 'read' as const } : m
        ));
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    }
  };

  const handleReply = async () => {
    if (!selectedMessage || !replyText.trim()) return;

    setReplying(true);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await fetch(`/api/super-admin/public-messages/${selectedMessage.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          adminReply: replyText,
          repliedBy: user.id,
        }),
      });

      if (response.ok) {
        toast({
          title: 'Reply Sent',
          description: 'Your reply has been saved successfully',
        });
        setSelectedMessage(null);
        setReplyText('');
        fetchMessages();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send reply',
        variant: 'destructive',
      });
    } finally {
      setReplying(false);
    }
  };

  const handleDelete = async (messageId: number) => {
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
      const response = await fetch(`/api/super-admin/public-messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        toast({
          title: 'Message Deleted',
          description: 'The message has been deleted successfully',
        });
        setMessages(messages.filter(m => m.id !== messageId));
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete message',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'unread':
        return <Badge variant="destructive" className="text-xs px-2 py-0.5">Unread</Badge>;
      case 'read':
        return <Badge variant="secondary" className="text-xs px-2 py-0.5">Read</Badge>;
      case 'replied':
        return <Badge variant="default" className="bg-green-500 text-xs px-2 py-0.5">Replied</Badge>;
      default:
        return <Badge variant="outline" className="text-xs px-2 py-0.5">{status}</Badge>;
    }
  };

  const unreadCount = messages.filter(m => m.status === 'unread').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-xs text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <SuperAdminDashboard>
      <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" />
            Public Messages
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Messages from visitors on the landing page
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Badge variant="destructive" className="text-sm px-3 py-1">
              {unreadCount} Unread
            </Badge>
          )}
          <Button onClick={fetchMessages} variant="outline" size="sm">
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <Card>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Messages</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="text-2xl font-bold">{messages.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unread</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="text-2xl font-bold text-red-500">{unreadCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Read</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="text-2xl font-bold text-blue-500">
              {messages.filter(m => m.status === 'read').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Replied</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="text-2xl font-bold text-green-500">
              {messages.filter(m => m.status === 'replied').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Messages List */}
      {messages.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-3" />
            <h3 className="text-lg font-semibold mb-1">No Messages Yet</h3>
            <p className="text-sm text-muted-foreground text-center">
              Messages from visitors will appear here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {messages.map((message) => (
            <Card key={message.id} className={`${message.status === 'unread' ? 'border-primary' : ''}`}>
              <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-base font-semibold">{message.name}</CardTitle>
                      {getStatusBadge(message.status)}
                    </div>
                    {message.subject && (
                      <CardDescription className="text-sm font-medium truncate">
                        {message.subject}
                      </CardDescription>
                    )}
                    <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                      {message.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          <span className="truncate max-w-[200px]">{message.email}</span>
                        </span>
                      )}
                      {message.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {message.phone}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(message.createdAt), 'MMM dd, HH:mm')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewMessage(message)}
                      className="h-9 px-3 text-sm"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(message.id)}
                      className="h-9 px-3"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pb-4 pt-2 px-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{message.message}</p>
                {message.adminReply && (
                  <div className="mt-3 p-3 bg-muted rounded">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium">Reply:</span>
                    </div>
                    <p className="text-sm line-clamp-2">{message.adminReply}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View/Reply Dialog */}
      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-xl max-h-[70vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-primary" />
              Message from {selectedMessage?.name}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {selectedMessage && format(new Date(selectedMessage.createdAt), 'MMM dd, yyyy HH:mm')}
            </DialogDescription>
          </DialogHeader>

          {selectedMessage && (
            <div className="space-y-2">
              {/* Contact Info */}
              <div className="grid grid-cols-2 gap-2 p-2 bg-muted rounded-lg">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Email</p>
                  <p className="text-xs">{selectedMessage.email}</p>
                </div>
                {selectedMessage.phone && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Phone</p>
                    <p className="text-xs">{selectedMessage.phone}</p>
                  </div>
                )}
              </div>

              {/* Subject */}
              {selectedMessage.subject && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-0.5">Subject</p>
                  <p className="text-sm font-medium">{selectedMessage.subject}</p>
                </div>
              )}

              {/* Message */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Message</p>
                <div className="p-2 bg-muted rounded-lg">
                  <p className="text-xs whitespace-pre-wrap">{selectedMessage.message}</p>
                </div>
              </div>

              {/* Reply Section */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  {selectedMessage.adminReply ? 'Update Reply' : 'Send Reply'}
                </p>
                <Textarea
                  placeholder="Type your reply here..."
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="mb-1 text-xs"
                />
                <Button
                  onClick={handleReply}
                  disabled={!replyText.trim() || replying}
                  className="w-full h-8 text-xs"
                  size="sm"
                >
                  {replying ? (
                    'Sending...'
                  ) : (
                    <>
                      <Send className="h-3 w-3 mr-1" />
                      {selectedMessage.adminReply ? 'Update Reply' : 'Send Reply'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </SuperAdminDashboard>
  );
}
