import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-warm-50">
      <Navbar />
      
      <main className="flex-grow pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-neutral-100">
          <h1 className="text-4xl font-bold text-neutral-900 mb-8">Terms of Service</h1>
          
          <div className="space-y-8 text-neutral-600 prose max-w-none">
            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">1. Acceptance of Terms</h2>
              <p className="mb-4">
                By accessing or using WishMate, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">2. Description of Service</h2>
              <p className="mb-4">
                WishMate is a birthday reminder and management application that allows users to store important dates, receive notifications, and schedule automatic greetings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">3. User Accounts</h2>
              <p className="mb-4">
                You must provide accurate and complete information when creating an account. You are responsible for safeguarding the password that you use to access the service and for any activities or actions under your password.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">4. Acceptable Use</h2>
              <p className="mb-4">
                You agree not to use the service to transmit spam, unauthorized commercial communications, or any content that is illegal, offensive, or violates the rights of others. You are solely responsible for the content of the messages sent through WishMate.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">5. Termination</h2>
              <p className="mb-4">
                We may terminate or suspend access to our service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
              </p>
            </section>
            
            <p className="text-sm text-neutral-500 pt-8 border-t border-neutral-100 mt-8">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
