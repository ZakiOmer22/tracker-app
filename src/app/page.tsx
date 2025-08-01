'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/supabase/client';
import TrackerTable from '@/components/TrackerTable';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sun, Moon, LogOut } from "lucide-react";
import { useTheme } from "next-themes";

export default function Home() {
  const [type, setType] = useState('patients');
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  // 1. Set mounted and fetch user on mount
  useEffect(() => {
    setMounted(true);

    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        // Redirect inside useEffect (side effect)
        router.push('/login');
      } else {
        setUser(data.user);
      }
    });
  }, [router]);

  // 2. While waiting, show loading or redirecting
  if (!mounted) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (!user) {
    // You can show a redirecting message until the useEffect triggers router.push
    return <div className="flex justify-center items-center h-screen">Redirecting to login...</div>;
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  return (
    <main className="flex flex-col items-center p-4 sm:p-8 space-y-6 min-h-screen transition-colors">
      <div className="flex flex-col sm:flex-row justify-between w-full max-w-4xl">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-0">
          Clinic Tracker Dashboard
        </h1>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Tracking: {type}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setType('patients')}>Patients</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setType('medicines')}>Medicines</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setType('appointments')}>Appointments</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </Button>
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut size={16} className="mr-1" /> Logout
          </Button>
        </div>
      </div>
      <TrackerTable type={type} />
    </main>
  );
}
