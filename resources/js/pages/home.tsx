import { Head } from '@inertiajs/react';
import { useState } from 'react';
import About from '../components/site/about';
import Contact from '../components/site/contact';
import Director from '../components/site/director';
import Faq from '../components/site/faq';
import Hero from '../components/site/hero';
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
            <Head title={`Mining & Land Surveys — ${site.location}`}>
                <meta name="description" content={`${site.name} — ${site.intro} ${site.tagline}.`} />
            </Head>
            <div className="min-h-screen overflow-x-clip bg-white font-sans antialiased">
                <SiteHeader />
                <main>
                    <Hero />
                    <Services onSelectService={(title) => setSelectedService({ title })} />
                    <Projects />
                    <About />
                    <Technology />
                    <WhyUs />
                    <Director />
                    {testimonials.length > 0 && (
                        <section className="mx-auto max-w-4xl px-6 py-14 text-center">
                            <h2 className="font-display text-3xl font-bold">Client testimonials</h2>
                            {testimonials.map(({ quote, attribution }) => (
                                <figure className="mt-8" key={quote}>
                                    <blockquote className="font-display text-xl">“{quote}”</blockquote>
                                    <figcaption className="text-brand-700 mt-3">{attribution}</figcaption>
                                </figure>
                            ))}
                        </section>
                    )}
                    <Faq />
                    <Contact selectedService={selectedService} />
                </main>
                <SiteFooter />
                <WhatsAppButton />
            </div>
        </>
    );
}
