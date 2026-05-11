import React, { useState, useEffect } from 'react';
import { User, Mail, Save } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function Profile() {
  const { user: authUser } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      try {
        const res = await fetcher('/users/profile');
        const userData = res.data || res;
        if (active && userData) {
          setName(userData.name || '');
          setEmail(userData.email || '');
        }
      } catch (err) {
        if (active) toast.error("Failed to load profile", { description: err.message });
      } finally {
        if (active) setIsLoading(false);
      }
    };
    fetchProfile();
    return () => { active = false; };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await fetcher('/users/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, email })
      });
      toast.success("Profile updated", { description: "Your changes have been saved." });
    } catch (err) {
      toast.error("Failed to update profile", { description: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">My Profile</h1>
        <Skeleton className="h-[400px] w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold tracking-tight mb-8">My Profile</h1>
      
      <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="bg-muted/20 border-b pb-6">
          <CardTitle className="text-xl">Personal Information</CardTitle>
          <CardDescription>Update your name and email address below.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSave}>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2 font-semibold">
                <User className="h-4 w-4 text-primary" /> Full Name
              </Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="h-12" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2 font-semibold pt-2">
                <Mail className="h-4 w-4 text-primary" /> Email Address
              </Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-12" />
              <p className="text-xs text-muted-foreground pt-1.5 px-1">
                Changing your email will update your login credentials.
              </p>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/10 pt-6 mt-2 border-t flex flex-row-reverse">
            <Button type="submit" disabled={isSaving} className="w-full sm:w-auto h-12 px-8 font-semibold">
              {isSaving ? 'Saving...' : <><Save className="mr-2 h-4 w-4" /> Save Changes</>}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
