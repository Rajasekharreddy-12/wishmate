import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-neutral-100 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎂</span>
          <span className="font-bold text-lg text-neutral-900 tracking-tight">WishMate</span>
        </div>
        
        <div className="flex gap-8">
          <Link href="/privacy" className="text-sm text-neutral-500 hover:text-primary-600 transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-sm text-neutral-500 hover:text-primary-600 transition-colors">
            Terms of Service
          </Link>
        </div>
        
        <div className="text-sm text-neutral-400">
          &copy; {currentYear} WishMate. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
