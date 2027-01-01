import type { ToolContentExtras } from './types'

/** Deeper copy for OCR, security, image, compare and text-analysis tools. Merged by ./index.ts. */
export const OTHER_EXTRAS: Record<string, ToolContentExtras> = {
  'ocr-pdf': {
    useCases: [
      'Copy text from a scanned contract, letter or book chapter.',
      'Get usable text from a PDF that won’t let you select anything.',
      'Prepare an old paper document for translation.',
    ],
    details: [
      {
        heading: 'Do you need OCR at all?',
        text: 'Try to select a sentence in the PDF with your mouse. If the words light up, the text is already there and PDF to TXT is faster and has no reading mistakes. If nothing happens, or the whole page is selected like a picture, the document is a scan and you need OCR.',
      },
      {
        heading: 'What to expect from the result',
        text: 'You get a text file in which “— page break —” marks the start of each new page. Clean, printed pages come out well. Typical mistakes are 0 and O, 1 and l, and rn read as m, so check names, dates and amounts against the scan. Every page is processed on your own device, and a long document on an older phone takes time. Keep the tab open until it finishes.',
      },
    ],
  },
  'ocr-image': {
    useCases: [
      'Copy an error message from a screenshot instead of typing it.',
      'Save the text of a recipe, a sign or a slide you photographed.',
      'Get the numbers from a photo of a receipt.',
    ],
    details: [
      {
        heading: 'Taking a photo that can be read',
        text: 'Hold the camera straight above the text, avoid shadows and glare, and go close enough for the text to fill most of the picture. Crop away the table or wall around it. Screenshots usually work very well because the letters are perfectly even, while curved book pages and decorative fonts are the hardest.',
      },
      {
        heading: 'One image or many',
        text: 'You can add several images at once, and each gives its own text file with the same name as the picture. All of them are read in the language you select, so process a French menu and an English one separately. If a photo is pale or blurry, try Image Enhancement with more contrast and sharpening first.',
      },
    ],
  },
  'searchable-pdf': {
    useCases: [
      'Find a name in a long scanned file with Ctrl+F.',
      'Make old paper records findable on your computer.',
      'Copy a paragraph from a scan while keeping the original look.',
    ],
    details: [
      {
        heading: 'How it works',
        text: 'Each page is read with OCR, and the words are written over the scan at the same spot, so faint that you can’t see them. When you search or select, your PDF viewer uses those words, while you still see the original page. Nothing in the picture is changed, including signatures and stamps.',
      },
      {
        heading: 'Getting reliable searches',
        text: 'A search only finds words that were read correctly. If a word doesn’t turn up, try part of it or another word nearby. Use the tool only on scans: a PDF that already has selectable text would end up with every word twice. Pages that lie on their side are not read well, so scan those again the right way up.',
      },
    ],
  },
  'protect-pdf': {
    useCases: [
      'Email a payslip, a medical report or a copy of a passport.',
      'Store tax papers on a shared computer or a USB stick.',
      'Send a quote that only one customer should be able to open.',
    ],
    details: [
      {
        heading: 'Choosing and sharing the password',
        text: 'The tool accepts four characters or more, but short passwords can be guessed by a computer in moments. Three or four unrelated words are strong and easy to type. Send the password another way than the file: if the PDF goes by email, give the password by phone or text message. Otherwise anyone who can read the email has both.',
      },
      {
        heading: 'What the permissions really do',
        text: 'The password is the real protection, because the contents are encrypted without it. The print and copy settings are instructions that PDF programs are expected to follow, and not all of them do. Somebody who can open the file can always take a screenshot, so share it only with people you trust.',
      },
    ],
    faqs: [
      {
        q: 'Is the original file changed?',
        a: 'No. You download a protected copy and the original stays on your device without a password. Delete it or store it safely if it is confidential.',
      },
    ],
  },
  'unlock-pdf': {
    useCases: [
      'Stop typing a password for every monthly bank or phone statement.',
      'Prepare a protected file for merging, editing or compressing.',
      'Archive old documents before their passwords are forgotten.',
    ],
    details: [
      {
        heading: 'If you don’t remember the password',
        text: 'Banks, insurers and employers often use something you know, such as a date of birth, part of an ID number or a postcode, and explain it in the email that came with the document. Look there first. If that doesn’t help, ask the sender for a new copy: without the password the contents can’t be read by this tool or by us.',
      },
      {
        heading: 'Look after the unlocked copy',
        text: 'The new file opens for everybody, so think about where you keep it. A private folder on your own computer is fine, a shared drive or an email attachment usually is not. When you have finished working on it, you can lock it again with Protect PDF and a password of your own.',
      },
    ],
  },
  'compress-images': {
    useCases: [
      'Make photos small enough for an online form or an email.',
      'Speed up a website or a shop page with heavy pictures.',
      'Free up space before you store or send a folder of photos.',
    ],
    details: [
      {
        heading: 'What each level does',
        text: 'High quality keeps pictures up to 4096 pixels on the longest side and aims for 4 MB or less. Medium allows 2560 pixels and 1.5 MB. Maximum goes down to 1600 pixels and about half a megabyte. Larger pictures are made smaller to fit, which saves far more than quality settings alone.',
      },
      {
        heading: 'Picking a level',
        text: 'For a website or a chat, Maximum is often enough, since most screens show a picture at less than 1600 pixels wide. Use High quality for photos you may print. Keep the originals: detail that has been removed can’t be brought back. If a picture can’t be made smaller, you simply get your original file back.',
      },
    ],
    faqs: [
      {
        q: 'Should I compress before or after making a PDF?',
        a: 'Before. Compress the pictures, then convert them with Image to PDF. The document stays sharp and small, and you don’t need to compress the PDF itself.',
      },
    ],
  },
  'extract-images': {
    useCases: [
      'Get your photos back from a brochure when the originals are lost.',
      'Use a figure from your own report in a presentation.',
      'Save a company logo from a letterhead.',
    ],
    details: [
      {
        heading: 'The pictures as they were stored',
        text: 'The tool takes out the picture that is stored in the file, not a screenshot of the page. You often get a larger version than the one you see, including parts that were cropped away in the layout. A picture that is used on every page, such as a logo, is saved once. Tiny graphics under 8 pixels are skipped.',
      },
      {
        heading: 'Unexpected results',
        text: 'In a scanned PDF every page is one big picture, so you get whole pages. Some programs cut a large photo into strips, which then come out as separate files. And remember that being able to save a picture doesn’t give you the right to publish it: ask the owner if it isn’t yours.',
      },
    ],
  },
  'image-enhance': {
    useCases: [
      'Make a grey, washed-out scan look like black text on white paper.',
      'Brighten a document photographed in poor light.',
      'Save colour ink by turning scans into grayscale before printing.',
    ],
    details: [
      {
        heading: 'Settings to start with',
        text: 'For a page of text, try brightness 110, contrast 150, with grayscale and sharpen switched on. If thin strokes disappear, lower the brightness a little. If the paper still looks grey, raise the contrast in steps of ten. Photos of people need much less: contrast around 110 and no extra sharpening.',
      },
      {
        heading: 'What it can’t repair',
        text: 'Sharpening makes existing edges clearer, but it can’t bring back letters that are completely out of focus, and it makes the grain in dark photos more visible. Strong shadows across a page stay, because the same change is applied everywhere. When that happens, taking a new photo near a window works better than any setting.',
      },
    ],
    faqs: [
      {
        q: 'Can I enhance a PDF?',
        a: 'Not directly. Convert it with PDF to PNG, enhance the images, and turn them back into a document with Image to PDF.',
      },
    ],
  },
  'compare-pdf': {
    useCases: [
      'Check that nobody changed a contract between the draft and the signed copy.',
      'See what is different in a new version of a price list or a policy.',
      'Check a corrected proof against the earlier one before printing.',
    ],
    details: [
      {
        heading: 'Reading the result',
        text: 'You see the old page, the new page and a third picture where everything that differs is red. Above it is the share of the page that changed. A figure such as 0.05% can still be important: one changed digit in a price covers very few pixels. Look at each page and don’t rely on the percentage alone.',
      },
      {
        heading: 'When everything turns red',
        text: 'The comparison looks at positions on the page. If one line was added near the top, all the text below moves down and is marked too. In the same way, an extra page means that later pages no longer match. Remove that page from a copy with Delete Pages and compare again. For two scans, small shifts in the paper are enough to mark every line.',
      },
    ],
    faqs: [
      {
        q: 'Can I compare just the words?',
        a: 'Convert both files with PDF to TXT and compare the two text files in Word or another program with a compare function. That ignores changes in layout.',
      },
    ],
  },
  'summarize-pdf': {
    useCases: [
      'Decide whether a long report is worth reading in full.',
      'Get the main points of an article before a meeting.',
      'Look through confidential documents you may not give to an online AI service.',
    ],
    details: [
      {
        heading: 'How the sentences are chosen',
        text: 'The tool counts which words come up most often, leaving out common ones such as “the” and “with”. Sentences that contain many of the frequent words get a high score, and the best ones are listed in their original order. You are reading the author’s own sentences, so nothing is invented, but the summary can jump from one subject to another.',
      },
      {
        heading: 'Where it works best',
        text: 'Reports, articles and essays in English with a clear subject give useful results. Contracts, tables and lists do not, because a clause can be important even if its words appear only once. Use the summary to find your way around, and read the original before you decide or sign anything.',
      },
    ],
  },
  'keywords-pdf': {
    useCases: [
      'Choose tags for a document library or a research database.',
      'Check whether your CV uses the words from a job advert.',
      'See quickly what an unknown document is about.',
    ],
    details: [
      {
        heading: 'What is in the list',
        text: 'You get up to 25 single words with the number of times each one appears, followed by up to 15 two-word phrases that come up at least three times. Words of one or two letters are skipped, except abbreviations in capitals such as “EU” or “AI”. Singular and plural forms are counted separately.',
      },
      {
        heading: 'Using the numbers sensibly',
        text: 'The phrases usually tell you more than the single words: “interest rate” says more than “interest” and “rate”. Names printed in the header of every page climb to the top without being important. The list of ignored words is English, so in other languages you will see small words such as “und” or “les” near the top.',
      },
    ],
  },
  'outline-pdf': {
    useCases: [
      'Get an overview of a long manual before you read it.',
      'Make a contents list for a document that never had one.',
      'Check that the headings of your thesis follow a logical order.',
    ],
    details: [
      {
        heading: 'Bookmarks first, headings second',
        text: 'If the PDF has bookmarks, the outline copies them with all their levels. If not, the tool looks for lines that are larger than the normal text, all in bold or numbered like “2.1”, lists them in two levels and adds the page where each one was found. The file tells you which of the two methods was used.',
      },
      {
        heading: 'Using the outline',
        text: 'The result is a Markdown text file with an indented list, which you can paste into notes, an email or Word. It does not add clickable bookmarks to the PDF itself. Large text that isn’t a heading, such as a quote or a figure on a cover, can slip in, so read through it once and delete what doesn’t belong.',
      },
    ],
  },
}
