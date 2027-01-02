import { Head } from '@inertiajs/react';
import { useState } from 'react';
import About from '../components/site/about';
import Contact from '../components/site/contact';
import Director from '../components/site/director';
import Faq from '../components/site/faq';
import Hero from '../components/site/hero';
import Process from '../components/site/process';
import Projects from '../components/site/projects';
import Services from '../components/site/services';
import SiteFooter from '../components/site/site-footer';
import SiteHeader from '../components/site/site-header';
import Technology from '../components/site/technology';
import WhatsAppButton from '../components/site/whatsapp-button';
import WhyUs from '../components/site/why-us';
import { testimonials } from '../data/approved';
import { site } from '../data/site';

export default function Home() {
    const [selectedService, setSelectedService] = useState<{ title: string }>();

    return (
        <>
            <Head title={`Mining & Land Surveys | ${site.location}`}>
                <meta name="description" content={`${site.name}. ${site.intro} ${site.tagline}.`} />
            </Head>
            <div className="min-h-screen overflow-x-clip bg-white font-sans antialiased">
                {/* Visible-on-focus skip link; hidden above the viewport until focused. */}
                <a
                    href="#main-content"
                    className="bg-ink-900 fixed top-3 left-3 z-[100] -translate-y-24 rounded-lg px-4 py-2.5 text-sm font-bold text-white shadow-lg focus:translate-y-0 motion-safe:transition-transform"
                >
                    Skip to main content
                </a>
                <SiteHeader />
                <main id="main-content" tabIndex={-1} className="outline-none">
                    {/* Section order alternates surface tone (dark / white / brand-50) all the
                        way down, so no two adjacent sections share a background. The director
                        follows the services because "who signs my declaration" is the question
                        that decides the enquiry; the process sits just before FAQ + contact. */}
                    <Hero />
                    <Services onSelectService={(title) => setSelectedService({ title })} />
                    <Director />
                    {testimonials.length > 0 && (
                        <section className="mx-auto max-w-4xl px-6 py-14 text-center">
                            <h2 className="font-display text-h2 font-bold">Client testimonials</h2>
                            {testimonials.map(({ quote, attribution }) => (
                                <figure className="mt-8" key={quote}>
                                    <blockquote className="font-display text-xl">“{quote}”</blockquote>
                                    <figcaption className="text-brand-700 mt-3">{attribution}</figcaption>
                                </figure>
                            ))}
                        </section>
                    )}
                    <Projects />
                    <About />
                    <Technology />
                    <WhyUs />
                    <Process />
                    <Faq />
                    <Contact selectedService={selectedService} />
                </main>
                <SiteFooter />
                <WhatsAppButton />
            </div>
        </>
    );
}
