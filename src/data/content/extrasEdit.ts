import type { ToolContentExtras } from './types'

/** Deeper copy for the page-organizing, editing and form tools. Merged by ./index.ts. */
export const EDIT_EXTRAS: Record<string, ToolContentExtras> = {
  'organize-pdf': {
    useCases: [
      'Move an appendix or a signature page to where it belongs.',
      'Fix a scan where a few sheets went through the feeder in the wrong order or sideways.',
      'Build a shorter handout by deleting pages and repeating the one you want people to keep.',
    ],
    details: [
      {
        heading: 'Several changes in one go',
        text: 'Moving, rotating, duplicating and deleting all happen on the same grid of page thumbnails, so you don’t need to run a separate tool for each fix. Nothing is written until you click Download PDF. Until then you can step back through your recent changes with Undo or Ctrl+Z.',
      },
      {
        heading: 'What to check in the result',
        text: 'Pages are copied, not redrawn, so text stays selectable and pictures keep their quality. The result is a new document, though: the bookmark panel of the original is not carried over, and page numbers printed on the pages still show their old values. Add new numbers afterwards if the order changed.',
      },
    ],
    faqs: [
      {
        q: 'How do I rearrange a very long PDF?',
        a: 'For a document with hundreds of pages it is often quicker to split it into sections, move whole sections around with Merge PDF, and use the thumbnails only for the last adjustments.',
      },
    ],
  },
  'extract-pages': {
    useCases: [
      'Send one signed page of a contract rather than all of it.',
      'Pull a single month out of a yearly bank statement.',
      'Save one chapter of a manual to read on your phone.',
    ],
    details: [
      {
        heading: 'The order you type is the order you get',
        text: 'Typing 5, 1-3 produces a PDF that starts with page 5 and continues with pages 1 to 3, which saves a second trip to reorder them. The numbers refer to the position of the page in the file, not the number printed on it: in a report with a cover and a contents page, printed page 1 is often page 3 of the file.',
      },
      {
        heading: 'One file or many',
        text: 'By default the chosen pages are saved together as one PDF. Tick “Save each page as a separate PDF” to get one file per page, named after its page number. The pages you left out are not hidden in the new file, so it is safe to share when the rest of the document is private.',
      },
    ],
    faqs: [
      {
        q: 'What is the difference between extracting and splitting?',
        a: 'Extracting keeps only the pages you name. Splitting divides the whole document into parts, so every page ends up in one of the files.',
      },
    ],
  },
  'rotate-pdf': {
    useCases: [
      'Turn landscape tables upright in an otherwise portrait report.',
      'Correct a scan that came out upside down.',
      'Straighten phone photos of documents that were saved sideways.',
    ],
    details: [
      {
        heading: 'Why a PDF keeps opening sideways',
        text: 'Many PDF viewers have a rotate button that only changes what you see on your own screen. The next person to open the file sees it sideways again. This tool stores the new direction in the page itself, so the document opens the right way up everywhere, including when it is printed.',
      },
      {
        heading: 'Mixed documents',
        text: 'If most pages are wrong, click “Rotate all” first and then correct the few that were fine. Each click turns a page 90° clockwise, so three clicks turn it 90° to the left. The tool works in quarter turns only: a page that was scanned slightly crooked needs to be scanned again.',
      },
    ],
  },
  'duplicate-pages': {
    useCases: [
      'Print several copies of one worksheet or sign-in sheet from a single file.',
      'Repeat a blank form page so there is room for more entries.',
      'Keep an untouched copy of a page beside the one you are about to mark up.',
    ],
    details: [
      {
        heading: 'How the copies are ordered',
        text: 'Every selected page is followed directly by its copy. Duplicating pages 1 and 2 gives 1, 1, 2, 2 and not 1, 2, 1, 2. If you need the second pattern, a complete set followed by another complete set, add the same PDF twice in Merge PDF instead.',
      },
      {
        heading: 'Does the file get bigger?',
        text: 'Usually far less than you would expect. The copy of a page can share the fonts and pictures already stored in the file, so doubling the page count does not normally double the size.',
      },
    ],
  },
  'reverse-pages': {
    useCases: [
      'Fix a scan where the last sheet was saved first.',
      'Prepare a document for a printer that stacks pages face up, so the pile comes out in order.',
      'Read a log or a set of statements from newest to oldest.',
    ],
    details: [
      {
        heading: 'Scanning both sides without a duplex scanner',
        text: 'Scan all the front sides, flip the stack and scan the backs. The second file will be in reverse order, because the last sheet is now on top. Open that file here, click “Reverse order”, and the backs are in the same order as the fronts. You can then merge the two files and drag the pages into place.',
      },
      {
        heading: 'Reversing only part of a document',
        text: 'The button flips the whole document. To reverse one section, split that section out first, reverse it, and merge the parts again. For two or three pages it is faster to drag the thumbnails.',
      },
    ],
  },
  'add-text': {
    useCases: [
      'Type your details onto a form that was only meant to be printed.',
      'Add a reference number, a date or “Paid” to an invoice.',
      'Label parts of a diagram, a plan or a photo.',
    ],
    details: [
      {
        heading: 'Getting text to line up on a form',
        text: 'Click slightly above the printed line, type, and then switch to Select to drag the box into position. Set the font size once at the start: most printed forms look natural with 10 to 12 point text. For a row of answers, place the first one carefully and use it as a guide for the others.',
      },
      {
        heading: 'Which characters work',
        text: 'New text is drawn with a standard font that covers English and Western European languages, including accents such as é, ñ and ü. Arabic, Hindi, Chinese and other scripts are not in that font and are replaced with question marks. For those, make an image of the text and place it with Add Images.',
      },
    ],
  },
  'draw-pdf': {
    useCases: [
      'Mark corrections on a printed-style proof or a floor plan.',
      'Circle the line in a bill that you have a question about.',
      'Work through a maths problem on a PDF worksheet with a stylus.',
    ],
    details: [
      {
        heading: 'Cleaner lines',
        text: 'Zooming in before you draw gives you more control, especially with a mouse. Short strokes are easier to correct than one long one, because each stroke is its own item: you can undo it, or select it and delete it, without losing the rest. For straight lines, boxes and arrows, the shape tools give a tidier result than the pen.',
      },
      {
        heading: 'How the drawing is saved',
        text: 'Your strokes become part of the page when you download. They look the same in every viewer and they print, but they can’t be picked up and moved later. Keep the original PDF if you expect to revise your marks.',
      },
    ],
  },
  'highlight-pdf': {
    useCases: [
      'Mark the clauses in a contract you want someone to read twice.',
      'Prepare study notes from a textbook chapter.',
      'Show a colleague which figures in a report have changed.',
    ],
    details: [
      {
        heading: 'Drawn by hand, not snapped to text',
        text: 'The highlighter follows your pointer, like a real marker. That means it works on scanned pages and pictures, where there is no text to select. Keep the pointer moving level with the line, and zoom in if the text is small.',
      },
      {
        heading: 'A simple colour system',
        text: 'Highlighting loses its value when half the page is yellow. Many readers keep to two or three colours with a fixed meaning, for example one for key facts, one for questions and one for deadlines. Write the key on the first page with a sticky note so that other people can follow it.',
      },
    ],
    faqs: [
      {
        q: 'Can the other person remove my highlights?',
        a: 'Not with the usual comment tools. Highlights are drawn into the page when you download, so they are part of it. Keep a clean copy of the original.',
      },
    ],
  },
  'shapes-pdf': {
    useCases: [
      'Put a box around the total or the due date on an invoice.',
      'Point an arrow at the part of a drawing that needs changing.',
      'Write instructions with numbered screenshots and callouts.',
    ],
    details: [
      {
        heading: 'Choosing the right shape',
        text: 'A rectangle suits text and table rows, and an ellipse stands out better on technical drawings that are already full of straight lines. Use an arrow when the thing you are pointing at is too small to draw around. Arrows point to where you let go, so start at your comment and finish at the detail.',
      },
      {
        heading: 'Shapes are not a way to hide things',
        text: 'A shape sits on top of the page and leaves everything below it in the file. It is for drawing attention to content, never for hiding it. For names, prices or account numbers that must not be seen, use Redact.',
      },
    ],
  },
  'sticky-notes': {
    useCases: [
      'Leave questions in the margin of a draft before sending it back.',
      'Give instructions on a form: “sign here”, “leave blank”.',
      'Add reminders to your own notes before an exam or a meeting.',
    ],
    details: [
      {
        heading: 'Visible notes, not pop-up comments',
        text: 'In some PDF programs a note is a small icon that opens when you click it, and it is easily missed on a phone or on paper. Here the yellow note and its text are drawn on the page, so everyone sees it at once and it also prints. The other side of that is that the reader can’t collapse it or reply to it.',
      },
      {
        heading: 'Placing notes well',
        text: 'Put notes in the margin or other white space so they don’t cover the text they are about. Keep each one to a single point. If you have more to say, a short note such as “see my email, point 3” is easier on the reader than a full paragraph in a small box.',
      },
    ],
  },
  'whiteout-pdf': {
    useCases: [
      'Cover an old date, price or address and type the new one.',
      'Clean up stains, punch holes and dark edges on a scan.',
      'Blank out the answers on a worksheet before you print it again.',
    ],
    details: [
      {
        heading: 'Replacing text so that it looks right',
        text: 'Cover only the words that change, not the whole line, and leave printed lines and borders alone. Then pick Add text, choose a size close to the text around it, and type the new words. Whiteout blocks are pure white, so on a coloured or greyish scanned page they will be visible as a lighter patch.',
      },
      {
        heading: 'Never use it for private information',
        text: 'The covered words are still in the file. Anyone can select them, copy them or find them with a search. This mistake has exposed confidential details in real court papers and public reports. If a reader must not be able to see something, use Redact: it rebuilds the page without the hidden text.',
      },
    ],
  },
  'add-images': {
    useCases: [
      'Put your company logo on a quote or a letter.',
      'Add a photo of the damage to an insurance claim form.',
      'Place a scanned stamp or a QR code on a document.',
    ],
    details: [
      {
        heading: 'Choosing a good image',
        text: 'For logos and stamps use a PNG with a transparent background, otherwise a white box will cover whatever is behind it. For print, a picture needs roughly 300 pixels for every inch it takes up on the page: a logo shown 2 inches wide should be at least 600 pixels wide. Enlarging a small picture makes it blurry.',
      },
      {
        heading: 'Keep the file size under control',
        text: 'A photo straight from a phone can be several megabytes and it stays that size inside the PDF, even if you shrink it on the page. Run it through Compress Images first if the PDF has to be emailed.',
      },
    ],
  },
  'crop-pdf': {
    useCases: [
      'Remove wide white margins so a paper is easier to read on a small screen.',
      'Cut away dark edges left by a scanner or photocopier.',
      'Keep only the shipping label from a full-page PDF.',
    ],
    details: [
      {
        heading: 'One crop for every page, or just one',
        text: 'With “All pages” the same rectangle, measured from the top left corner, is used on every page. Before you choose it, look at a few pages: books often have different left and right margins, so leave enough room for both. “This page only” crops the page on screen and leaves the others as they were.',
      },
      {
        heading: 'Cropping changes the page size',
        text: 'The page itself becomes smaller; it is not enlarged to fill an A4 or Letter sheet. When you print, choose “Fit to page” in the print window to scale it up. The file size hardly changes, because the trimmed part is hidden and not deleted.',
      },
    ],
  },
  'page-numbers': {
    useCases: [
      'Number a bundle of documents for a court, a tender or an application.',
      'Add numbers after merging files that each had their own numbering.',
      'Make a long handout easy to talk about in a meeting: “turn to page 14”.',
    ],
    details: [
      {
        heading: 'Continuing from another document',
        text: 'If part one ends on page 40, set “Start at” to 41 for part two. With the “Page 1 of N” format, N is the last number used and not the number of sheets in this file: a 10-page file that starts at 41 is numbered “Page 41 of 50”.',
      },
      {
        heading: 'Avoiding overlaps',
        text: 'Numbers are placed about one centimetre from the edge of the page. Look at a typical page first: if it already has a printed number at the bottom centre, choose another corner so that the two can’t be confused. Pages that were rotated get their number the right way up.',
      },
    ],
  },
  'watermark-pdf': {
    useCases: [
      'Mark an unfinished contract or report as DRAFT.',
      'Add the client’s name to a proposal so that leaked copies can be traced.',
      'Stamp SAMPLE or COPY on a document you send as an example.',
    ],
    details: [
      {
        heading: 'Settings that stay readable',
        text: 'The starting values, 48 point grey text at 15% and a 45° angle, suit most text pages. Use a smaller size for long wording, because text wider than the page is cut off at the edges. Red at low opacity stands out more than black without making the text under it harder to read.',
      },
      {
        heading: 'What a watermark can and can’t do',
        text: 'It tells people how a document should be treated and discourages casual copying. It does not stop anyone from opening, printing or forwarding the file, and someone with editing software may be able to take it out. To control who can open the document, add a password with Protect PDF.',
      },
    ],
  },
  'header-footer': {
    useCases: [
      'Put the document title and version on every page of a policy.',
      'Add a confidentiality line to a report before it goes out.',
      'Show the page number together with the date the copy was made.',
    ],
    details: [
      {
        heading: 'Examples you can copy',
        text: 'For a report, try “Annual report 2026” as the header and “Page {page} of {total}” as the footer. For a printed procedure, “Printed on {date}” warns readers that the copy may be out of date. The date uses the format your own device is set to.',
      },
      {
        heading: 'Before you apply it',
        text: 'The text is added to every page, including the cover, and it sits about one centimetre from the edge. If your pages are filled right up to the edge, it can overlap. To leave the cover clean, separate it with Extract Pages, add the header to the rest, and join them again with Merge PDF.',
      },
    ],
  },
  'fill-forms': {
    useCases: [
      'Complete a job, visa or school application on your computer.',
      'Fill in a tax or insurance form without printing it.',
      'Correct one answer in a form you filled in earlier.',
    ],
    details: [
      {
        heading: 'The fields appear as a list',
        text: 'The tool reads the form and shows its fields one below the other, with any answers that are already there. The names come from whoever made the form, so some are clear (“Surname”) and some are not (“Text14”). Keep the PDF open in another tab to see which box each one belongs to.',
      },
      {
        heading: 'What it can’t fill in',
        text: 'Digital signature fields are not supported; add a visible signature with Sign PDF after filling in the form. Answers can use English and Western European letters. Some government forms use a different technology called XFA, and those may only open in Adobe Acrobat.',
      },
    ],
    faqs: [
      {
        q: 'Should I flatten the form before sending it?',
        a: 'Flatten it when the answers are final, so nobody can change them by accident. Leave it unticked if someone else still has to fill in their part.',
      },
    ],
  },
  'create-forms': {
    useCases: [
      'Turn a registration sheet made in Word into a form people can type in.',
      'Make a checklist with boxes that can be ticked on a tablet.',
      'Add answer fields to a worksheet for students.',
    ],
    details: [
      {
        heading: 'Plan the page first',
        text: 'Text fields are a fixed size, about 6 cm wide and just under 1 cm high, and checkboxes are about half a centimetre. Leave room for them when you design the original document. Click in the middle of the spot where the field should go: it is centred on your click. To move a field, remove it from the list and place it again.',
      },
      {
        heading: 'Names matter more than they seem',
        text: 'Every field needs its own name, and the tool stops you if two are the same. Replace names such as “text_field_1” with “full_name” or “email”. Screen readers can announce them, and they become the column headings if the answers are ever exported.',
      },
    ],
  },
}
