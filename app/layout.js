import "./globals.css";

export const metadata = {
  title: "AI Fitness Coach",
  description: "AI-powered fitness assistant built with Next.js"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-50 min-h-screen">
        {children}
      </body>
    </html>
  );
}
