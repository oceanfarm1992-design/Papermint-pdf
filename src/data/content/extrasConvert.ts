import type { ToolContentExtras } from './types'

/** Deeper copy for the conversion tools. Merged by ./index.ts. */
export const CONVERT_EXTRAS: Record<string, ToolContentExtras> = {
  'pdf-to-excel': {
    useCases: [
      'Add up the transactions in a PDF bank statement.',
      'Sort and compare a supplier’s price list.',
      'Reuse a table from a report without typing it again.',
    ],
    details: [
      {
        heading: 'How rows and columns are found',
        text: 'A PDF doesn’t store tables, only words at certain positions. The converter puts words at the same height into one row and starts a new column wherever there is a wide gap. Titles and paragraphs become rows with a single cell, and all pages follow each other on one sheet. Where a cell in the original is empty, the values after it move one column to the left, so check rows with gaps.',
      },
      {
        heading: 'Check the numbers before you use them',
        text: 'In the Excel file, plain numbers are saved as real numbers, so SUM works right away. Commas are read as thousands separators, as in 1,234.56. If your document writes 1.234,56 instead, choose CSV, which keeps every value exactly as printed. CSV is also safer for account or article numbers that start with zero. Compare one total with the PDF before you rely on the sheet.',
      },
    ],
    faqs: [
      {
        q: 'Why are some amounts stored as text?',
        a: 'Amounts with a currency sign or letters, such as “$1,200” or “300 CR”, are kept as text. Use Find and Replace in your spreadsheet to remove the sign and they become numbers.',
      },
    ],
  },
  'pdf-to-powerpoint': {
    useCases: [
      'Present a PDF report when the meeting room computer expects a slide show.',
      'Insert a few PDF pages into an existing presentation.',
      'Draw on or animate over a page during a lesson.',
    ],
    details: [
      {
        heading: 'What the slides look like',
        text: 'Each page becomes a picture that fills one slide, drawn at twice the normal screen resolution so it is sharp on a projector. The slide takes its shape from the first page: a landscape PDF gives wide slides, and a portrait A4 page gives tall ones with empty space on both sides of the screen.',
      },
      {
        heading: 'If you need to edit the words',
        text: 'Because the slides are pictures, the spelling or the numbers on them can’t be changed in PowerPoint. Convert the PDF with PDF to Word instead and copy the text onto your own slides. To correct a single word, edit the PDF first with Edit PDF and then convert it.',
      },
    ],
    faqs: [
      {
        q: 'Why is the PowerPoint file larger than the PDF?',
        a: 'Every page is stored as a full picture. Extract only the pages you plan to show before converting, and the presentation stays small.',
      },
    ],
  },
  'pdf-to-png': {
    useCases: [
      'Put a page with small text or a chart into a website or a manual.',
      'Share a page with someone who can’t open a PDF.',
      'Use a PDF drawing in a program that only accepts images.',
    ],
    details: [
      {
        heading: 'How big the images are',
        text: 'An A4 page becomes 794 × 1123 pixels at 96 DPI, 1240 × 1754 at 150 DPI and 2480 × 3508 at 300 DPI. Doubling the DPI gives four times as many pixels, so use 300 only when the image will be printed or enlarged.',
      },
      {
        heading: 'When PNG is the right choice',
        text: 'PNG stores every pixel exactly, so letters and thin lines have clean edges. JPG saves space by blurring fine detail, which you see as a grey haze around text. For pages that are mostly photographs the haze is invisible and PDF to JPG gives much smaller files.',
      },
    ],
    faqs: [
      {
        q: 'Can I convert only one page?',
        a: 'The tool converts every page. Take out the page you need with Extract Pages first, or convert everything and download just that image.',
      },
    ],
  },
  'pdf-to-svg': {
    useCases: [
      'Place a PDF page in a design program that imports SVG but not PDF.',
      'Embed a page in a web page or a template that only accepts SVG files.',
      'Draw new vector shapes on top of a page that stays as the background.',
    ],
    details: [
      {
        heading: 'What is inside the file',
        text: 'Each SVG holds one picture of the page, drawn at twice its normal size. It keeps the page’s proportions and scales with your layout, but it does not become endlessly sharp: past about double size you start to see pixels. The text can’t be selected and the lines can’t be edited one by one.',
      },
      {
        heading: 'When you need real vectors',
        text: 'To recover a logo or a drawing as editable shapes, open the PDF in a vector program such as Inkscape, which is free, or Adobe Illustrator. They read the original shapes from the PDF. If you only need an image, PDF to PNG at 300 DPI gives more detail than this tool.',
      },
    ],
  },
  'pdf-to-tiff': {
    useCases: [
      'Hand in documents to an archive or court system that asks for TIFF.',
      'Send pages to an older fax or document-management system.',
      'Pass pages to OCR or printing software that expects TIFF.',
    ],
    details: [
      {
        heading: 'What you get',
        text: 'All pages go into one multi-page TIFF, in colour, drawn at 150 DPI and without compression. Because nothing is compressed, size depends only on the number of pages: an A4 page takes about 6.5 MB, so a 20-page document comes to roughly 130 MB. Extract the pages you need before converting.',
      },
      {
        heading: 'Check the requirements first',
        text: 'Some organisations ask for a particular kind of TIFF, for example black and white with Group 4 compression at 300 DPI. This tool does not make that kind. If the instructions only say “TIFF” or “multi-page TIFF”, the file will normally be accepted.',
      },
    ],
    faqs: [
      {
        q: 'Why do I only see the first page?',
        a: 'Some simple image viewers show only the first page of a TIFF. The others are there: open the file in Preview on a Mac, or in a document viewer that supports multi-page files.',
      },
    ],
  },
  'pdf-to-html': {
    useCases: [
      'Publish the text of a leaflet or a policy as a normal web page.',
      'Make a document easier to read on a phone, where text has to reflow.',
      'Get clean text with headings to paste into a website editor.',
    ],
    details: [
      {
        heading: 'What the HTML contains',
        text: 'You get one file without scripts or links to other files. Lines that are larger than the normal text, all in bold or numbered like “2.1” become headings, and the printed lines in between are joined into full paragraphs. Bold, italic and raised footnote numbers are kept. Each PDF page is its own section, and a few lines of styling set a comfortable width and font. Delete the style block if your website has its own design.',
      },
      {
        heading: 'Tidying up before you publish',
        text: 'Every printed line becomes its own paragraph, so you will want to join lines that belong together. Remove page numbers and running headers, add your pictures again, and turn web addresses back into links. Pages with two columns need most attention, because text at the same height is read straight across.',
      },
    ],
  },
  'pdf-to-txt': {
    useCases: [
      'Search or count words across several documents.',
      'Quote a long passage without odd fonts and line spacing.',
      'Feed the text of a report into a script or a translation tool.',
    ],
    details: [
      {
        heading: 'How the text is laid out',
        text: 'Each printed line becomes one line in the file, and an empty line marks the start of a new page. Wide gaps, such as those between table columns, become two spaces, and raised footnote numbers are written as ¹, ² and ³ next to their word. The file is saved as UTF-8, so accents and non-Latin scripts such as Arabic or Chinese are kept if the PDF contains them as real text.',
      },
      {
        heading: 'Two-column pages',
        text: 'Words at the same height are read from left to right across the whole page. On a newspaper or a scientific paper with two columns this mixes the columns together. You can avoid it by cutting the PDF into a left and a right half with Crop PDF, then checking the text from each half.',
      },
    ],
    faqs: [
      {
        q: 'Why is the text full of strange symbols?',
        a: 'Some PDFs use fonts that don’t record which letter each shape stands for. The page looks right, but the text behind it is unusable. Running OCR PDF reads the letters from the picture of the page instead.',
      },
    ],
  },
  'pdf-to-markdown': {
    useCases: [
      'Move an old PDF manual into a wiki or a GitHub repository.',
      'Collect articles in a notes app such as Obsidian.',
      'Keep a readable text version of a document under version control.',
    ],
    details: [
      {
        heading: 'How the structure is decided',
        text: 'The tool works out the normal text size of the document and compares every line with it. Lines at least 1.6 times as large become # headings, and lines at least 1.25 times as large become ## headings. Lines at the normal size count as headings too when they are all in bold or numbered like “2.1 Results”. Printed lines are joined into full paragraphs, and bold and italic words get their Markdown marks.',
      },
      {
        heading: 'What to fix by hand',
        text: 'Bold, italics, links and images are not converted, and a table becomes plain lines with spaces between the columns. Bullets stay as the symbol used in the PDF: replace them with a hyphen and a space to get real Markdown lists. Repeated page headers are easy to remove with Find and Replace.',
      },
    ],
  },
  'pdf-to-epub': {
    useCases: [
      'Read a long report or a free e-book comfortably on an e-reader.',
      'Make the letters larger without scrolling sideways on every line.',
      'Read a document at night with your e-reader’s dark mode.',
    ],
    details: [
      {
        heading: 'Chapters and contents',
        text: 'Main headings start a new chapter and are listed in the table of contents. The tool finds them by their larger size, bold type or section number. If the document has no such headings, the book has one chapter named after the file. Short, clear headings in the PDF therefore make the e-book much easier to move around in.',
      },
      {
        heading: 'Which PDFs work well',
        text: 'Novels, essays and reports with one column of text give the best result. Pictures are left out, and page numbers or running headers can appear between paragraphs because they are text too. For comics, sheet music, textbooks with many figures or pages with formulas, it is better to read the PDF itself.',
      },
    ],
  },
  'pdf-to-rtf': {
    useCases: [
      'Open the text in WordPad or TextEdit when Word isn’t installed.',
      'Import a document into older office, legal or medical software.',
      'Share editable text with someone when you don’t know which program they use.',
    ],
    details: [
      {
        heading: 'What the RTF file keeps',
        text: 'The words, full paragraphs, bold and italic, raised footnote numbers and two levels of headings, which appear in bold at 18 and 14 points above 11 point text. Everything is in one plain font. Accents and other scripts are stored in a way that RTF programs understand. Pictures, tables, colours and the original fonts are not included.',
      },
      {
        heading: 'RTF, DOCX or plain text?',
        text: 'Use PDF to Word if the document has tables or will be edited in Word or Google Docs: it joins broken lines and rebuilds simple tables. Use PDF to TXT when you only need the words. RTF sits between the two: it has basic formatting and works in almost any program from the last thirty years.',
      },
    ],
  },
  'png-to-pdf': {
    useCases: [
      'Put a series of screenshots into one file for a bug report or a claim.',
      'Send diagrams or designs to someone who wants to print them.',
      'Turn a scanned page saved as PNG into a document you can sign.',
    ],
    details: [
      {
        heading: 'Choosing a page size',
        text: '“Fit to image” makes each page exactly as large as its picture, without borders, which is best for reading on a screen. For printing, choose A4 or US Letter: each image is centred and scaled to fill the page inside a small margin. Tick landscape for wide screenshots, otherwise they end up small in the middle of a tall page.',
      },
      {
        heading: 'Sharpness and file size',
        text: 'The images go into the PDF without any loss of quality, so small text in screenshots stays readable. Large PNG files do make a large PDF. Photos saved as PNG are the usual cause, and saving them as JPG before converting makes the document much smaller.',
      },
    ],
  },
  'image-to-pdf': {
    useCases: [
      'Combine phone photos and screenshots into one expense claim.',
      'Save WebP pictures from a website in a format every office accepts.',
      'Collect pictures of several pages of handwritten notes in one file.',
    ],
    details: [
      {
        heading: 'How each format is handled',
        text: 'JPG and PNG pictures are placed in the PDF unchanged. WebP, GIF and BMP can’t be stored in a PDF directly, so they are redrawn as PNG first, without visible loss. An animated GIF becomes a still picture of its first frame.',
      },
      {
        heading: 'Better photos of documents',
        text: 'Lay the page flat in daylight, hold the phone directly above it and fill the frame. If the paper looks grey, raise the contrast with Image Enhancement before you convert. Check the order of the files as well: phones name photos by date and time, which is not always the order of the pages.',
      },
    ],
    faqs: [
      {
        q: 'Why are my pages all different sizes?',
        a: '“Fit to image” gives every picture a page of its own size. Choose A4 or US Letter if you want all pages to match.',
      },
    ],
  },
  'svg-to-pdf': {
    useCases: [
      'Send a logo or an icon to someone who has no design software.',
      'Print a chart that was exported from a website or a data tool.',
      'Collect several illustrations in one document for approval.',
    ],
    details: [
      {
        heading: 'Size and sharpness',
        text: 'Each SVG gets its own page, in the size written in the file. It is drawn at double that size, which is sharp on screen and at normal print size. A tiny icon stays a tiny page: to get a large, detailed result, increase the width and height in the SVG before you convert it.',
      },
      {
        heading: 'If fonts or pictures are missing',
        text: 'For safety, browsers don’t load outside files while drawing an SVG. Web fonts and linked pictures are therefore left out, and text falls back to a font on your device. In your design program, convert text to outlines and embed the pictures, save the SVG again, and it will look right.',
      },
    ],
    faqs: [
      {
        q: 'How can I keep the artwork as vectors?',
        a: 'Open the SVG in Inkscape or Illustrator and export it as PDF from there. A print shop will usually want that version.',
      },
    ],
  },
  'excel-to-pdf': {
    useCases: [
      'Send a list or a table to someone who shouldn’t change it.',
      'Turn a CSV export from a shop or a bank into something readable.',
      'Keep a copy of the figures as they were on a certain date.',
    ],
    details: [
      {
        heading: 'How sheets are laid out',
        text: 'Every sheet starts on a new A4 page under its own name, and its cells are drawn as a table with borders. Long text wraps inside the cell. All columns share the width of the page, so tables with up to about six columns read best. Sheets with more than 12 columns are written as plain lines of text instead of a table.',
      },
      {
        heading: 'Dates, percentages and currency',
        text: 'The tool reads the values stored in the workbook, not the way Excel displays them. A date may appear as a number such as 46023, 15% as 0.15, and currency signs are missing. Formulas show their last saved result. If the formatting matters, save the sheet as CSV first, which keeps what you see, or use Excel’s own PDF export.',
      },
    ],
    faqs: [
      {
        q: 'Are charts and colours included?',
        a: 'No. Only the contents of the cells are converted. Charts, colours, pictures and column widths are left out.',
      },
    ],
  },
  'powerpoint-to-pdf': {
    useCases: [
      'Get a text handout from a presentation for people who want to take notes.',
      'Read the contents of a .pptx when PowerPoint isn’t installed.',
      'Review the wording of a deck without the design in the way.',
    ],
    details: [
      {
        heading: 'A text version, not a picture of the slides',
        text: 'Each slide becomes an A4 page with the heading “Slide 1”, “Slide 2” and so on, followed by the text from the slide. Bold, italics and text sizes are kept. Backgrounds, pictures, charts and speaker notes are not included. If people need to see the design, export the PDF from PowerPoint, Keynote or Google Slides.',
      },
      {
        heading: 'Check the order of the slides',
        text: 'The slides are read in the order in which they are stored in the file. That is normally the order you see, but it can differ in a deck where slides were moved around a lot. Compare the result with the original, and use Rearrange Pages on the PDF if something is out of place.',
      },
    ],
    faqs: [
      {
        q: 'Does it open old .ppt files?',
        a: 'No, only .pptx. Open the old file in PowerPoint, LibreOffice or Google Slides and save it as .pptx first.',
      },
    ],
  },
  'html-to-pdf': {
    useCases: [
      'Keep a saved article or a recipe without the menus around it.',
      'Turn documentation in HTML into something you can print.',
      'Archive an HTML export from a notes app or a mail program.',
    ],
    details: [
      {
        heading: 'What is kept and what is left out',
        text: 'Headings, paragraphs, lists, quotes, code blocks and tables are kept, together with bold and italic text. Menus, page footers, scripts, embedded frames, colours and pictures are left out. The result is a plain A4 document that uses much less ink than printing the page.',
      },
      {
        heading: 'Starting from a page on the internet',
        text: 'This tool works with a file, not with a web address. In your browser choose “Save page as” and pick “HTML only”, then open that file here. Some websites load their text with scripts only after the page opens. Their saved file can be almost empty, and then your browser’s Print and “Save as PDF” is the better way.',
      },
    ],
  },
  'text-to-pdf': {
    useCases: [
      'Print a README or meeting notes written in Markdown.',
      'Hand in a plain text draft where only PDF is accepted.',
      'Save a log file so that it can be attached to a report.',
    ],
    details: [
      {
        heading: 'How the page looks',
        text: 'Text is set at 11 points on A4 pages with margins of about 2 cm, in a clean font like Helvetica. In Markdown files, headings are larger and bold, and lines that start with -, * or + become bullets. Numbered lists stay as you typed them. Markdown tables and links are printed as plain text, symbols included.',
      },
      {
        heading: 'Limits worth knowing',
        text: 'Every language works, including Sinhala, Tamil, Arabic and Chinese. Scripts beyond Western European letters are drawn with the fonts of your own device and can still be searched and copied. Columns lined up with spaces will shift, because the letters have different widths. For a table, save the data as CSV and use Excel to PDF.',
      },
    ],
    faqs: [
      {
        q: 'Can I convert several text files at once?',
        a: 'Yes. Each file becomes its own PDF. Use Merge PDF afterwards if you want a single document.',
      },
    ],
  },
}
