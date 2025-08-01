import './globals.css';
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

export const metadata = {
  title: 'Tracker App',
  description: 'Simple tracking app using Next.js, ShadCN, Tailwind, Supabase',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
           <Toaster position="top-right" richColors />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
