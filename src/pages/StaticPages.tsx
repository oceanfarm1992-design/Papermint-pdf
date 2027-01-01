import { Link } from 'react-router-dom'
import { CONTACT_EMAIL } from '@/data/meta'
import { TOOLS } from '@/data/tools'
import { useSeo, useJsonLd } from '@/hooks/useSeo'

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">{title}</h1>
      <div className="space-y-4 leading-relaxed text-neutral-700 dark:text-neutral-300 [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-neutral-900 dark:[&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6">
        {children}
      </div>
    </div>
  )
}

export function About() {
  useSeo({
    title: 'About — Privacy PDF Tools',
    description:
      'Privacy PDF Tools runs every PDF operation locally in your browser using WebAssembly — no uploads, no backend, nothing stored on our servers. Learn how and why.',
    path: '/about',
  })
  return (
    <Page title="About Privacy PDF Tools">
      <p>
        Privacy PDF Tools is a complete PDF toolkit that runs <strong>entirely in your browser</strong>.
        All {TOOLS.length} tools — merging, splitting, compressing, converting, editing, signing, OCR and
        more — are powered by WebAssembly and modern browser APIs. There is no server-side processing at
        all.
      </p>
      <h2>Why local processing matters</h2>
      <ul>
        <li>
          <strong>Privacy</strong> — your documents never leave your device. There is nothing to leak,
          sell or subpoena.
        </li>
        <li>
          <strong>Speed</strong> — no upload/download round-trips. A 100-page merge takes milliseconds.
        </li>
        <li>
          <strong>Reliability</strong> — most tools keep working even when you’re offline.
        </li>
      </ul>
      <h2>Technology</h2>
      <p>
        Built with React, TypeScript and TailwindCSS. PDFs are processed with pdf-lib and Mozilla’s
        PDF.js; OCR uses the Tesseract engine compiled to WebAssembly. The whole site is static and
        served from a CDN — there is no backend, no database and no analytics.
      </p>
      <h2>How the site is funded</h2>
      <p>
        The tools are free and stay free. To pay for running and improving the site, our guide articles
        may show ads from Google AdSense, and you can also support us with a donation. The tool pages
        never show ads, and ads never see your documents — your files are processed on your device and
        are never uploaded or stored on our servers.{' '}
        <a className="text-brand-700 underline dark:text-brand-400" href="/privacy#advertising">
          How ads work here
        </a>
        .
      </p>
    </Page>
  )
}

export function Privacy() {
  useSeo({
    title: 'Privacy Policy — Privacy PDF Tools',
    description:
      'Our privacy policy: your PDF files never leave your device and are never stored on our servers. No accounts, and no ads, tracking or cookies on tool pages.',
    path: '/privacy',
  })
  return (
    <Page title="Privacy Policy">
      <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
        The short version: your files never leave your device, and they are never uploaded to or stored
        on our servers. The PDF tools have no ads, no analytics and no cookies. To keep the tools free,
        our guide articles may show Google ads — those ads never see your documents.
      </p>
      <h2>No uploads, nothing stored</h2>
      <p>
        Every tool runs locally in your browser using JavaScript and WebAssembly. Your PDFs and images
        are read directly into your browser’s memory, processed there, and saved back to your device. No
        file content, file name or metadata is ever transmitted to us, to advertisers, or to anyone else,
        and nothing is stored on our servers.
      </p>
      <h2>No accounts</h2>
      <p>There is no signup, no login, and no way for us to identify you.</p>
      <h2>No tracking on tool pages</h2>
      <ul>
        <li>
          No analytics (no Google Analytics, Clarity, Pixel, Mixpanel or similar) anywhere on the site.
        </li>
        <li>No error-reporting beacons.</li>
        <li>No fingerprinting.</li>
        <li>
          No ads and no third-party scripts on tool pages. The site’s security settings block them there,
          and if you go from a guide article to a tool, the page reloads so no ad code is running while
          you work with your files.
        </li>
      </ul>
      <h2 id="advertising">Advertising (guide articles only)</h2>
      <p>
        Running and improving this site costs money, and ads are how we keep the tools free. Our guide
        and comparison articles may show ads from Google AdSense. Your documents are never shared with
        Google or any advertiser: files are processed only on your device and never uploaded.
      </p>
      <p>
        Google and its partners use cookies to show ads based on your visits to this and other websites.
        Google’s use of advertising cookies enables it and its partners to serve ads to you based on your
        visit to this site and/or other sites on the Internet. You can opt out of personalized
        advertising by visiting{' '}
        <a className="underline" href="https://adssettings.google.com" rel="noopener">
          Google Ads Settings
        </a>
        , or opt out of some third-party vendors’ use of cookies for personalized advertising at{' '}
        <a className="underline" href="https://www.aboutads.info" rel="noopener">
          www.aboutads.info
        </a>
        . Learn more in{' '}
        <a
          className="underline"
          href="https://policies.google.com/technologies/partner-sites"
          rel="noopener"
        >
          how Google uses information from sites that use its services
        </a>
        .
      </p>
      <p>
        Visitors in the European Economic Area, the UK and Switzerland are asked for consent before any
        advertising cookies are used, and can choose non-personalized ads.
      </p>
      <h2>Cookies and local storage</h2>
      <p>
        Privacy PDF Tools itself sets no cookies. Advertising cookies may be set by Google only on guide
        articles that show ads, as described above. Your browser’s <em>localStorage</em> is used only for
        optional preferences: your theme choice and your favorite/recent tool names. It never contains
        files, file names or document content. Clear your browser data at any time to remove it.
      </p>
      <h2>The one network exception</h2>
      <p>
        The OCR tools download a language pack (a public, open-source Tesseract model of a few MB) from a
        CDN the first time you use them, and cache it locally. This request contains no information about
        your document. Every other tool makes zero network requests while processing.
      </p>
      <h2>Hosting</h2>
      <p>
        The static site is delivered by Cloudflare, which may log standard web requests (IP, URL, user
        agent) to operate its network, like any website host. Your documents are never part of any
        request.
      </p>
    </Page>
  )
}

/** Change this date whenever the wording of the terms changes. */
const TERMS_UPDATED = 'January 1, 2027'

export function Terms() {
  useSeo({
    title: 'Terms and Conditions — Privacy PDF Tools',
    description:
      'Terms and conditions for Privacy PDF Tools: free PDF tools that run in your browser, provided as-is. What you can do, what to check, and limits on our liability.',
    path: '/terms',
  })
  return (
    <Page title="Terms and Conditions">
      <p className="text-sm">Last updated: {TERMS_UPDATED}</p>
      <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
        The short version: the tools are free and come with no guarantee. Keep your original files, check
        every result before you rely on it, and only work on documents you are allowed to use. This
        summary is for convenience; the full terms below are what apply.
      </p>

      <h2>1. Agreeing to these terms</h2>
      <p>
        These terms are an agreement between you and the operator of Privacy PDF Tools (“we”, “us”),
        covering privacypdftools.com, its tools and its guides (the “Service”). By adding a file to a
        tool, or otherwise using the Service, you agree to them. If you do not agree, please do not use
        the Service.
      </p>
      <p>
        If you are not old enough to enter a contract where you live, you may use the Service only with
        the permission of a parent or guardian. If you use it for a company or other organization, you
        confirm that you are allowed to accept these terms for it.
      </p>

      <h2>2. What the Service does</h2>
      <p>
        The tools process files in your own browser, on your own device. We do not receive, see, store or
        back up your files, so we cannot recover a lost file, a failed result or a forgotten password.
        Our{' '}
        <Link className="underline" to="/privacy">
          Privacy Policy
        </Link>{' '}
        explains this in more detail.
      </p>

      <h2>3. Your responsibilities</h2>
      <p>You are responsible for the files you work on and for how you use the results. You agree to:</p>
      <ul>
        <li>use the Service only in ways that are legal where you live and where you work;</li>
        <li>work only on documents that you own or have permission to use and change;</li>
        <li>
          remove a password or other protection only when you know the password and have the right to
          remove it;
        </li>
        <li>
          keep a copy of your original files, and check each result before you use, send or delete it;
        </li>
        <li>keep your own device, browser and passwords safe.</li>
      </ul>

      <h2>4. What you must not do</h2>
      <p>You must not use the Service to:</p>
      <ul>
        <li>forge or falsify documents or signatures, impersonate anyone, or commit fraud;</li>
        <li>infringe anyone’s copyright, privacy, confidentiality or other rights;</li>
        <li>create or spread malware or illegal content;</li>
        <li>attack, overload or interfere with the website.</li>
      </ul>

      <h2>5. Limits of particular tools</h2>
      <ul>
        <li>
          <strong>Redaction and metadata removal:</strong> open the finished file and confirm that
          everything sensitive is gone before you share it.
        </li>
        <li>
          <strong>Signatures:</strong> Sign PDF adds a visual signature. It is not a certificate-based
          digital signature and does not verify who signed. Check whether your document needs something
          else.
        </li>
        <li>
          <strong>Passwords:</strong> protection is only as strong as the password you choose, and some
          PDF software ignores permission settings such as “no printing”.
        </li>
        <li>
          <strong>Conversion, OCR, comparison, compression and summaries:</strong> results can contain
          mistakes, miss content, or change layout and quality.
        </li>
      </ul>

      <h2>6. No professional advice</h2>
      <p>
        Our tools, guides and comparisons are general information. They are not legal, medical,
        financial, security or compliance advice. We do not promise that the Service meets the rules of
        any particular profession, industry or country. If you have such duties, check that the Service
        suits them before you use it.
      </p>

      <h2>7. No warranty</h2>
      <p>
        <strong>
          To the fullest extent the law allows, the Service is provided “as is” and “as available”,
          without warranties of any kind, whether express or implied. This includes any implied
          warranties of merchantability, fitness for a particular purpose, accuracy and non-infringement.
          We do not promise that the Service will be uninterrupted, secure or free of errors, or that a
          result will be correct or accepted by anyone.
        </strong>
      </p>

      <h2>8. Limit of our liability</h2>
      <p>
        <strong>
          To the fullest extent the law allows, we, and the people who contribute to the Service, are not
          liable for any loss or damage arising from the Service or from being unable to use it. This
          includes lost or damaged files, disclosed information, lost profits, lost business, and
          indirect or consequential loss. It applies whatever the legal basis of the claim, including
          contract and negligence, and even if we were told the loss was possible. Where the law does not
          let us exclude liability completely, our liability is limited to the smallest amount the law
          allows.
        </strong>
      </p>

      <h2 id="your-rights">9. Rights these terms do not take away</h2>
      <p>
        Some countries give people, especially consumers, rights that a contract cannot remove. Nothing
        in these terms excludes or limits those rights, or any liability that cannot legally be excluded
        or limited. Depending on where you live, this can include liability for death or personal injury
        caused by negligence, for fraud, for intentional or grossly negligent conduct, or under product
        liability law.
      </p>

      <h2>10. Claims caused by misuse</h2>
      <p>
        If you use the Service for a business or other organization, and someone else makes a claim
        against us because you broke these terms or the law, you agree to cover the reasonable losses and
        legal costs that this causes us, to the extent the law allows. This section does not apply to
        consumers.
      </p>

      <h2>11. Other companies’ services, links and ads</h2>
      <p>
        The website may link to other websites, show ads on guide articles, and download OCR language
        files from another provider. We do not control those companies, and their own terms apply. To the
        fullest extent the law allows, we are not responsible for their content, products or actions.
      </p>

      <h2>12. Ownership and names</h2>
      <p>
        Your files and your results stay yours; we claim no rights in them. The source code of Privacy
        PDF Tools is available under the MIT License, and nothing in these terms limits your rights under
        that license. Other software included in the Service has its own licenses.
      </p>
      <p>
        Product and company names that appear in our guides and tools belong to their owners. We mention
        them only to describe or compare products. We are not connected to or endorsed by those
        companies.
      </p>
      <p>
        If you think something on this website is wrong or infringes your rights, email us with the page
        address and the details, and we will look into it.
      </p>

      <h2>13. Donations</h2>
      <p>
        Donations are voluntary gifts that help run the Service. They do not buy a product, support or
        extra rights. They are not refundable, except where the law or the payment provider’s rules say
        otherwise.
      </p>

      <h2>14. Changes to the Service and these terms</h2>
      <p>
        We may change, pause or end any part of the Service at any time. We may also update these terms,
        and we will change the date at the top when we do. New terms apply only to use after that date.
      </p>

      <h2>15. Solving problems and local law</h2>
      <p>
        If you have a problem with the Service, please email us first and give us 30 days to try to put
        it right. This does not stop you from going to court or to a consumer authority, and it does not
        shorten any legal deadline. If you are a consumer, you keep the protection of the laws of the
        country where you live.
      </p>

      <h2>16. General</h2>
      <p>
        If a court decides that part of these terms cannot be enforced, the rest still applies. If we do
        not enforce a term right away, we can still do so later. These terms are the whole agreement
        between you and us about using the Service.
      </p>

      <h2>17. Contact</h2>
      <p>
        Email us at{' '}
        <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </Page>
  )
}

export function Contact() {
  useSeo({
    title: 'Contact — Privacy PDF Tools',
    description:
      'Questions, bug reports or ideas about Privacy PDF Tools? Reach us by email — no forms, no accounts.',
    path: '/contact',
  })
  return (
    <Page title="Contact">
      <p>
        Questions, bug reports or ideas? Email us — that’s the only channel, because there are no forms
        and no accounts:
      </p>
      <p className="text-lg">
        <a
          className="font-medium text-brand-600 underline dark:text-brand-400"
          href={`mailto:${CONTACT_EMAIL}`}
        >
          {CONTACT_EMAIL}
        </a>
      </p>
    </Page>
  )
}

const FAQS: [string, string][] = [
  [
    'Are my files really not uploaded anywhere?',
    'Correct. Open your browser’s developer tools (Network tab) while using any tool — you will see no requests carrying your file. Processing happens in JavaScript/WebAssembly inside the page. Most tools work with Wi-Fi turned off.',
  ],
  [
    'Why do some pages show ads?',
    'Running and improving the site costs money, and ads keep the tools free. Our guide articles may show ads from Google AdSense; the tool pages never show ads. Ads never see your documents — your files are processed on your device and are never uploaded or stored on our servers. If you prefer, you can support us with a donation instead.',
  ],
  [
    'Is there a file size limit?',
    'Only your device’s memory. As a rule of thumb, files up to a few hundred MB work fine on a modern laptop. Very large scans may need the compression tool’s “maximum” level or splitting first.',
  ],
  [
    'Why does OCR need a download?',
    'The OCR engine (Tesseract WASM) needs a trained language model (2–15 MB). It is fetched once from a public CDN and cached. Your document itself is never sent anywhere.',
  ],
  [
    'Can I edit the existing text of a PDF?',
    'Yes, for most documents. In Edit PDF, choose “Edit existing text”, click a line and retype it — the original is covered and redrawn in a matching standard font, size and position. The old text stays in the hidden text layer, so use Redact when the change is sensitive.',
  ],
  [
    'How good is PDF → Word?',
    'Text, reading order and headings convert well. Complex multi-column layouts, tables and embedded images are simplified. For pixel-perfect needs, keep the PDF.',
  ],
  [
    'Does compression reduce quality?',
    'The standard mode re-encodes pages as optimized images: much smaller, but text is no longer selectable. Choose “lossless mode” to keep text and structure with more modest savings.',
  ],
  [
    'Is Protect PDF real encryption?',
    'Yes — files are encrypted with the standard PDF AES scheme via pdf-lib. Anyone opening the file needs the password. Don’t lose it; nobody can recover it.',
  ],
  [
    'Does it work on my phone?',
    'Yes, the interface is fully responsive. Heavy operations (OCR, big compressions) are slower on phones due to memory and CPU limits.',
  ],
]

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(([question, answer]) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
}

export function Faq() {
  useSeo({
    title: 'FAQ — Privacy PDF Tools',
    description:
      'Answers about privacy, file size limits, OCR downloads, PDF encryption and mobile support for Privacy PDF Tools.',
    path: '/faq',
  })
  useJsonLd(FAQ_SCHEMA)
  return (
    <Page title="Frequently Asked Questions">
      <div className="space-y-3">
        {FAQS.map(([q, a]) => (
          <details key={q} className="card group px-5 py-4">
            <summary className="cursor-pointer font-medium text-neutral-900 select-none dark:text-white">
              {q}
            </summary>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{a}</p>
          </details>
        ))}
      </div>
    </Page>
  )
}
