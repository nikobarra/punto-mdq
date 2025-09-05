'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('tourist@example.com');
  const [role, setRole] = useState<'tourist' | 'provider'>('tourist');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (email) {
      login({
        name: role === 'tourist' ? 'John Doe' : 'Ocean Surf School',
        email,
        type: role,
      });
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Login</CardTitle>
          <CardDescription>
            Enter your email below to login to your account. For this demo, no password is required.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Role</Label>
               <RadioGroup defaultValue="tourist" onValueChange={(value: 'tourist' | 'provider') => {
                 setRole(value);
                 setEmail(value === 'tourist' ? 'tourist@example.com' : 'provider@example.com');
               }}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="tourist" id="tourist" />
                  <Label htmlFor="tourist">Tourist</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="provider" id="provider" />
                  <Label htmlFor="provider">Provider</Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" type="submit">
              Sign in
            </Button>
            <div className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/signup" className="underline hover:text-primary">
                Sign up
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
