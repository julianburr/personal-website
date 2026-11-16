import { notFound, redirect, RedirectType } from 'next/navigation';

const redirects = [
  {
    source: 'ddd-brisbane-2022-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/yes-your-browser-can-do-that-probably--ddd-brisbane-2022.pdf',
  },
  {
    source: 'ddd-melbourne-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/is-it-a-bird-is-it-a-plane--ddd-melbourne-2024.pdf',
  },
  {
    source: 'developer-week-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/quantum-computing-for-classical-developers--dwx-2024.pdf',
  },
  {
    source: 'dont-stay-hydrated-brisjs-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/dont-stay-hydrated--brisjs-2024.pdf',
  },
  {
    source: 'dont-stay-hydrated-react-connection-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/dont-stay-hydrated--brisjs-2024.pdf',
  },
  {
    source: 'react-advanced-london-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/lets-build-suspense--react-advanced-london-2024.pdf',
  },
  {
    source: 'react-summit-us-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/lets-build-suspense--react-summit-us-2024.pdf',
  },
  {
    source: 'slashnew-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/yes-your-browser-can-do-that-probably--slashnew-2024.pdf',
  },
  {
    source: 'wearedevelopers-world-congress-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/quantum-computing-for-classical-developers--world-congress-2024.pdf',
  },
  {
    source: 'web-apis-sydjs-2023-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/web-apis-you-might-not-know--sydjs-2023.pdf',
  },
  {
    source: 'web-directions-code-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/yes-your-browser-can-do-that-probably--web-directions-code-2024.pdf',
  },
  {
    source: 'xtremejs-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/yes-your-browser-can-do-that-probably--xtremejs-2024.pdf',
  },
  {
    source: 'react-advanced-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/lets-build-suspense--react-advanced-2024.pdf',
  },
  {
    source: 'react-summit-us-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/lets-build-suspense--react-summit-us-2024.pdf',
  },
  {
    source: 'webdirections-dev-summit-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/lets-build-suspense--webdirections-dev-summit-2024.pdf',
  },
  {
    source: 'ddd-brisbane-2024-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/quantum-computing-for-classical-developers--ddd-brisbane-2024.pdf',
  },
  {
    source: 'ddd-melbourne-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/on-the-shoulders-of-giants--ddd-melbourne-2025.pdf',
  },
  {
    source: 'ndc-melbourne-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/yes-your-browser-can-do-that-probably--ndc-melbourne-2025.pdf',
  },
  {
    source: 'brisjs-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--brisjs-2025.pdf',
  },
  {
    source: 'slashnew-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/the-web-is-your-a11y--slashnew-2025.pdf',
  },
  {
    source: 'web-directions-code-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--web-directions-code-2025.pdf',
  },
  {
    source: 'ndc-sydney-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--ndc-sydney-2026.pdf',
  },
  {
    source: 'uxdx-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/out-of-order-streaming--uxdx-2025.pdf',
  },
  {
    source: 'oredev-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/out-of-order-streaming--oredev-2025.pdf',
  },
  {
    source: 'react-summit-us-2025-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--react-summit-us-2025.pdf',
  },
  {
    source: 'brisjs-2026-a11y-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/the-web-is-your-a11y--brisjs-2026.pdf',
  },
  {
    source: 'vuejs-amsterdam-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/the-web-is-your-a11y--vuejs-amsterdam-2026.pdf',
  },
  {
    source: 'ndc-sydney-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--ndc-sydney-2026.pdf',
  },
  {
    source: 'devworld-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--devworld-2026.pdf',
  },
  {
    source: 'jstek-2026-streaming-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/out-of-order-streaming--jstek-2026.pdf',
  },
  {
    source: 'jstek-2026-signals-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--jstek-2026.pdf',
  },
  {
    source: 'vueconf-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/out-of-order-streaming--vueconf-2026.pdf',
  },
  {
    source: 'devbcn-2026-signals-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/its-time-to-talk-about-signals--devbcn-2026.pdf',
  },
  {
    source: 'devbcn-2026-web-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/yes-your-browser-can-do-that-probably--devbcn-2026.pdf',
  },
  {
    source: 'wad-world-congress-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/out-of-order-streaming--world-congress-2026.pdf',
  },
  {
    source: 'devoxx-belgium-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/post-quantum-today--devoxx-belgium-2026.pdf',
  },
  {
    source: 'reactcon-2026-slides',
    destination:
      'https://talk-performant-by-design.vercel.app/reactcon/slide/0',
  },
  {
    source: 'fullstackconf-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/out-of-order-streaming--fullstackconf-2026.pdf',
  },
  {
    source: 'js-poland-2026-slides.pdf',
    destination:
      'https://storage.googleapis.com/julianburr-me-assets/talk-slides/yes-your-browser-can-do-that-probably--js-poland-2026.pdf',
  },
];

export default async function AssetRedirectPage({ params }: any) {
  const { redirectFileName } = await params;
  const destination = redirects?.find(
    (redirect) => redirect.source === redirectFileName,
  )?.destination;

  if (!destination) {
    return notFound();
  }

  return redirect(destination, RedirectType.replace);
}

export async function generateStaticParams() {
  return redirects.map((redirect) => ({
    redirectFileName: redirect.source,
    destination: redirect.destination,
  }));
}
