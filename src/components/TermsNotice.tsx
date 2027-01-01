/** Shown next to every file picker, so visitors agree to the terms by adding a file. */
export default function TermsNotice() {
  return (
    <p className="mb-3 text-center text-sm text-neutral-700 dark:text-neutral-300">
      By adding a file, you agree to our{' '}
      {/* New tab, so a visitor who already picked one file does not lose it */}
      <a
        href="/terms"
        target="_blank"
        rel="noopener"
        className="font-medium text-brand-700 underline dark:text-brand-400"
      >
        Terms and Conditions
      </a>
      .
    </p>
  )
}
