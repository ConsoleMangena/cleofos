<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        {{-- viewport-fit=cover lets env(safe-area-inset-*) resolve on notched phones --}}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        {{-- The marketing site is light-only; this stops mobile auto-dark from
             repainting the ink-900 hero and the native form controls. --}}
        <meta name="color-scheme" content="light">

        <title inertia>{{ config('app.name', 'Cleofos (PVT) Ltd') }}</title>
        <meta name="description" content="Cleofos (PVT) Ltd: Mining & Land Surveys in Kadoma, Zimbabwe. Precise, reliable and professionally certified surveying solutions for mining, land administration and infrastructure development." />
        <link rel="canonical" href="{{ url()->current() }}" />

        {{-- Open Graph / WhatsApp / Social Link Preview --}}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Cleofos (PVT) Ltd" />
        <meta property="og:title" content="Cleofos (PVT) Ltd | Mining & Land Surveys" />
        <meta property="og:description" content="Precision You Can Build On. AMSZ registered mine & land surveying services based in Kadoma, Zimbabwe (Reg. No. ZW 3252)." />
        <meta property="og:url" content="{{ url()->current() }}" />
        <meta property="og:image" content="{{ asset('images/og-card.jpg') }}" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Cleofos (PVT) Ltd, Mining & Land Surveys. Precision You Can Build On. AMSZ Reg. No. ZW 3252, Kadoma, Zimbabwe." />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Cleofos (PVT) Ltd | Mining & Land Surveys" />
        <meta name="twitter:description" content="Precision You Can Build On. Certified mining & land surveying services across Zimbabwe." />
        <meta name="twitter:image" content="{{ asset('images/og-card.jpg') }}" />
        <meta name="theme-color" content="#191430" />

        {{-- Structured data for local SEO (homepage only) --}}
        @if (($page['component'] ?? '') === 'home')
            <script type="application/ld+json">{!! json_encode([
                '@context' => 'https://schema.org',
                '@type' => 'ProfessionalService',
                'name' => 'Cleofos (PVT) Ltd',
                'alternateName' => 'Cleofos Mining & Land Surveys',
                'description' => 'AMSZ-registered mine and land surveying practice in Kadoma, Zimbabwe. Mining claim surveys, cadastral surveying, engineering surveying, topographic and photogrammetric mapping, GIS/LIS support, satellite geodesy and fieldwork coordination.',
                'url' => route('home'),
                'image' => asset('images/og-card.jpg'),
                'telephone' => '+263776605177',
                'email' => 'info@cleofos.co.zw',
                'address' => [
                    '@type' => 'PostalAddress',
                    'streetAddress' => '7 Warwick Street',
                    'addressLocality' => 'Kadoma',
                    'addressCountry' => 'ZW',
                ],
                'geo' => ['@type' => 'GeoCoordinates', 'latitude' => -18.336002872163903, 'longitude' => 29.911763703318545],
                'areaServed' => ['@type' => 'Country', 'name' => 'Zimbabwe'],
                'founder' => [
                    '@type' => 'Person',
                    'name' => 'Foster Tadiwanashe Mukwirimba',
                    'jobTitle' => 'Founder & Director, Registered Mine Surveyor (AMSZ Reg. No. ZW 3252)',
                ],
                'contactPoint' => [
                    '@type' => 'ContactPoint',
                    'telephone' => '+263718345233',
                    'contactType' => 'customer service',
                    'areaServed' => 'ZW',
                ],
                'knowsAbout' => [
                    'Mining claim surveys',
                    'Cadastral surveying',
                    'Engineering surveying',
                    'Topographic and photogrammetric mapping',
                    'GIS and Land Information Systems',
                    'Satellite geodesy and control surveys',
                    'Survey camp and fieldwork coordination',
                ],
            ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif

        <link rel="icon" type="image/png" href="{{ asset('images/favicon.png') }}" />

        {{-- Fonts are self-hosted via @fontsource (bundled in app.css) — no external font CDN --}}

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
