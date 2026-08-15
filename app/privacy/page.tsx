import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-warm-50">
      <Navbar />
      
      <main className="flex-grow pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-neutral-100">
          <h1 className="text-4xl font-bold text-neutral-900 mb-8">Privacy Policy</h1>
          
          <div className="space-y-8 text-neutral-600 prose max-w-none">
            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">1. Information We Collect</h2>
              <p className="mb-4">
                At WishMate, we collect information you provide directly to us when you create an account, such as your name, email address, and the birthday information of your contacts that you choose to store in our application.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">2. How We Use Your Information</h2>
              <p className="mb-4">
                We use the information we collect primarily to provide, maintain, and improve our services. This includes sending you timely birthday reminders, processing automatic wishes if configured, and communicating with you about your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">3. Data Storage and Security</h2>
              <p className="mb-4">
                Your data is stored securely using industry-standard encryption. We use Supabase for our database and authentication, which employs robust security measures. However, no internet transmission is completely secure, and we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">4. Sharing of Information</h2>
              <p className="mb-4">
                We do not sell, rent, or trade your personal information or your contacts' information to third parties. We may share information with third-party service providers (like email delivery services) solely for the purpose of providing the WishMate service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-4">5. User Responsibility</h2>
              <p className="mb-4">
                You are responsible for obtaining any necessary consent before adding another person's personal information (like their name and birth date) to WishMate. You also control the content of any automatic wishes sent through our platform.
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
