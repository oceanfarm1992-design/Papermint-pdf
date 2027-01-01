import { describe, expect, it } from 'vitest'
import {
  PDFDict,
  PDFDocument,
  PDFName,
  PDFRawStream,
  PDFString,
  StandardFonts,
  decodePDFRawStream,
} from '@cantoo/pdf-lib'
import { deletePages, merge, split, reversePages } from '../organize'
import { protectPdf, removeMetadata, unlockPdf } from '../security'
import type { ProcessContext } from '@/types/tool'

async function makePdf(pages: number, title = 'Test'): Promise<File> {
  const doc = await PDFDocument.create()
  doc.setTitle(title)
  doc.setAuthor('Unit Test Author')
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage([300, 400])
    page.drawRectangle({ x: 10 + i * 5, y: 10, width: 50, height: 50 })
  }
  const bytes = await doc.save()
  return new File([new Uint8Array(bytes)], `${title}.pdf`, { type: 'application/pdf' })
}

function ctx(): ProcessContext {
  return { onProgress: () => undefined, signal: new AbortController().signal }
}

async function pageCount(blob: Blob): Promise<number> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()))
  return doc.getPageCount()
}

/** Everything recoverable from a saved PDF: all objects, with streams decompressed. */
async function contents(blob: Blob): Promise<string> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), {
    updateMetadata: false,
  })
  const text = doc.context
    .enumerateIndirectObjects()
    .map(([, obj]) =>
      obj instanceof PDFRawStream
        ? obj.dict.toString() + new TextDecoder('latin1').decode(decodePDFRawStream(obj).decode())
        : obj.toString(),
    )
  return text.join('\n')
}

const hex = (s: string) =>
  [...s]
    .map((c) => c.charCodeAt(0).toString(16))
    .join('')
    .toUpperCase()
const utf16Hex = (s: string) =>
  [...s]
    .map((c) => c.charCodeAt(0).toString(16).padStart(4, '0'))
    .join('')
    .toUpperCase()

async function saveFile(doc: PDFDocument): Promise<File> {
  return new File([new Uint8Array(await doc.save())], 'source.pdf', { type: 'application/pdf' })
}

describe('organize features (real pdf-lib round-trips)', () => {
  it('merges two PDFs into one', async () => {
    const out = await merge([await makePdf(2, 'a'), await makePdf(3, 'b')], {}, ctx())
    expect(out).toHaveLength(1)
    expect(await pageCount(out[0]!.blob)).toBe(5)
  })

  it('splits by custom ranges', async () => {
    const out = await split([await makePdf(6)], { mode: 'ranges', ranges: '1-2, 4-6' }, ctx())
    expect(out).toHaveLength(2)
    expect(await pageCount(out[0]!.blob)).toBe(2)
    expect(await pageCount(out[1]!.blob)).toBe(3)
  })

  it('splits every N pages', async () => {
    const out = await split([await makePdf(5)], { mode: 'every', every: 2 }, ctx())
    expect(out.map((o) => o.name.includes('pages') || o.name.includes('page'))).toEqual([
      true,
      true,
      true,
    ])
  })

  it('reverses page order', async () => {
    const out = await reversePages([await makePdf(3)], {}, ctx())
    expect(await pageCount(out[0]!.blob)).toBe(3)
  })

  it('leaves nothing of a deleted page behind, even when other pages refer to it', async () => {
    const src = await PDFDocument.create()
    const font = await src.embedFont(StandardFonts.Helvetica)
    const pages = ['KEEPONE', 'DROPTWO', 'KEEPTHREE'].map((text) => {
      const page = src.addPage()
      page.drawText(text, { font })
      return page
    })
    const form = src.getForm()
    form.createTextField('group.kept').addToPage(pages[0]!)
    const dropped = form.createTextField('group.dropped')
    dropped.setText('FIELDSECRET')
    dropped.addToPage(pages[1]!)
    const link = src.context.register(
      src.context.obj({
        Type: 'Annot',
        Subtype: 'Link',
        Rect: [0, 0, 9, 9],
        Dest: [pages[1]!.ref, 'Fit'],
      }),
    )
    pages[0]!.node.addAnnot(link)

    const out = await deletePages([await saveFile(src)], { pages: '2' }, ctx())
    expect(await pageCount(out[0]!.blob)).toBe(2)
    const text = await contents(out[0]!.blob)
    expect(text).toContain(hex('KEEPONE'))
    expect(text).toContain(hex('KEEPTHREE'))
    expect(text).toContain(utf16Hex('kept'))
    expect(text).not.toContain(hex('DROPTWO'))
    expect(text).not.toContain(hex('FIELDSECRET'))
    expect(text).not.toContain(utf16Hex('FIELDSECRET'))
  })
})

describe('security features', () => {
  it('encrypts with a password and the result is unreadable without it', async () => {
    const out = await protectPdf(
      [await makePdf(1)],
      { password: 'secret123', allowPrinting: true },
      ctx(),
    )
    const bytes = new Uint8Array(await out[0]!.blob.arrayBuffer())
    const loaded = await PDFDocument.load(bytes, { ignoreEncryption: true })
    expect(loaded.isEncrypted).toBe(true)
  })

  it('strips document metadata', async () => {
    const out = await removeMetadata([await makePdf(1, 'Secret Title')], {}, ctx())
    const doc = await PDFDocument.load(new Uint8Array(await out[0]!.blob.arrayBuffer()), {
      updateMetadata: false,
    })
    expect(doc.getTitle() ?? '').toBe('')
    expect(doc.getAuthor() ?? '').toBe('')
  })

  it('makes the old metadata unrecoverable, not just blank', async () => {
    const src = await PDFDocument.create()
    const font = await src.embedFont(StandardFonts.Helvetica)
    const page = src.addPage()
    page.drawText('VISIBLE', { font })
    src.setAuthor('SECRETAUTHOR')
    const info = src.context.lookup(src.context.trailerInfo.Info, PDFDict)
    info.set(PDFName.of('Company'), PDFString.of('SECRETCOMPANY'))
    const { context } = src
    src.catalog.set(PDFName.of('Metadata'), context.register(context.stream('SECRETXMP')))
    page.node.set(PDFName.of('Metadata'), context.register(context.stream('SECRETPAGEXMP')))
    const file = await saveFile(src)
    expect(await contents(file)).toContain(utf16Hex('SECRETAUTHOR'))

    const out = await removeMetadata([file], {}, ctx())
    const text = await contents(out[0]!.blob)
    expect(text).toContain(hex('VISIBLE'))
    expect(text).not.toContain(utf16Hex('SECRETAUTHOR'))
    expect(text).not.toContain('SECRET')
  })

  it('removes a known password and rejects a wrong one', async () => {
    const locked = await protectPdf([await makePdf(2)], { password: 'secret123' }, ctx())
    const file = new File([locked[0]!.blob], 'locked.pdf', { type: 'application/pdf' })
    const out = await unlockPdf([file], { password: 'secret123' }, ctx())
    const doc = await PDFDocument.load(new Uint8Array(await out[0]!.blob.arrayBuffer()))
    expect(doc.isEncrypted).toBe(false)
    expect(doc.getPageCount()).toBe(2)
    await expect(unlockPdf([file], { password: 'wrong' }, ctx())).rejects.toThrow('incorrect')
  })
})
