import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Cake, Bell, Mail, Shield, Globe, Activity } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: <Cake className="w-6 h-6 text-accent-500" />,
      title: 'Birthday Tracking',
      description: 'Never forget an important date. Keep all your loved ones\' birthdays organized in one place.',
    },
    {
      icon: <Bell className="w-6 h-6 text-primary-500" />,
      title: 'Smart Reminders',
      description: 'Get notified via email or push notification exactly when you need to be reminded.',
    },
    {
      icon: <Mail className="w-6 h-6 text-accent-500" />,
      title: 'Auto-Wishes',
      description: 'Set up customized templates to send personalized messages automatically on their special day.',
    },
    {
      icon: <Shield className="w-6 h-6 text-primary-500" />,
      title: 'Privacy First',
      description: 'Your data stays private and secure. We never share your contacts or personal information.',
    },
    {
      icon: <Globe className="w-6 h-6 text-accent-500" />,
      title: 'Timezone Aware',
      description: 'Works seamlessly across all timezones, ensuring wishes arrive at the perfect moment locally.',
    },
    {
      icon: <Activity className="w-6 h-6 text-primary-500" />,
      title: 'Activity History',
      description: 'Track all your sent wishes and upcoming events with an intuitive activity dashboard.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-warm-50">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-16">
        {/* Hero Section */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-20 lg:py-32 text-center">
          <div className="absolute top-10 left-10 text-4xl opacity-20 animate-bounce delay-100 hidden md:block">🎉</div>
          <div className="absolute top-40 right-20 text-4xl opacity-20 animate-bounce delay-300 hidden md:block">🎁</div>
          <div className="absolute bottom-10 left-1/4 text-4xl opacity-20 animate-bounce delay-500 hidden md:block">🎈</div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-neutral-900 tracking-tight mb-8">
            Never miss a <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-500">moment</span> that matters.
          </h1>
          
          <p className="mt-6 text-xl text-neutral-600 max-w-3xl mx-auto mb-10 leading-relaxed">
            Save important birthdays, receive timely reminders, and optionally send personalized wishes through authorized integrations.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/register" 
              className="px-8 py-4 text-lg font-semibold rounded-full text-white bg-primary-600 hover:bg-primary-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1"
            >
              Get Started for Free
            </Link>
            <a 
              href="#features" 
              className="px-8 py-4 text-lg font-semibold rounded-full text-neutral-700 bg-white border-2 border-neutral-200 hover:border-primary-200 hover:bg-primary-50 transition-all duration-200"
            >
              Learn More
            </a>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">Everything you need to stay connected</h2>
              <p className="text-lg text-neutral-600 max-w-2xl mx-auto">Thoughtful features designed to make managing birthdays effortless and joyful.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div 
                  key={index} 
                  className="bg-warm-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-neutral-100"
                >
                  <div className="bg-white w-14 h-14 rounded-xl shadow-sm flex items-center justify-center mb-6">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-neutral-900 mb-3">{feature.title}</h3>
                  <p className="text-neutral-600 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="py-20 bg-primary-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">How WishMate Works</h2>
              <p className="text-primary-200 text-lg max-w-2xl mx-auto">Three simple steps to becoming the most thoughtful person in your circle.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              {[
                { step: '1', title: 'Add Birthdays', desc: 'Import contacts or manually add the birthdays of people you care about.' },
                { step: '2', title: 'Set Reminders', desc: 'Customize when you want to be notified and create personalized message templates.' },
                { step: '3', title: 'We Handle the Rest', desc: 'Receive timely notifications or let WishMate automatically send your prepared wishes.' }
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-accent-500 flex items-center justify-center text-2xl font-bold mb-6 shadow-lg">
                    {item.step}
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                  <p className="text-primary-100 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-6">Ready to spread some joy?</h2>
          <p className="text-xl text-neutral-600 mb-10 max-w-2xl mx-auto">Join thousands of users who never miss a birthday anymore. Start using WishMate today.</p>
          <Link 
            href="/register" 
            className="inline-block px-10 py-5 text-xl font-bold rounded-full text-white bg-gradient-to-r from-primary-600 to-accent-500 hover:from-primary-700 hover:to-accent-600 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            Create Your Free Account
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
