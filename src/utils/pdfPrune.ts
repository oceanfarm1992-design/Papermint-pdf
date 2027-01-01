import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNull,
  PDFObject,
  PDFRef,
  PDFStream,
} from '@cantoo/pdf-lib'

const KIDS = PDFName.of('Kids')
const PARENT = PDFName.of('Parent')
const METADATA = PDFName.of('Metadata')
const PIECE_INFO = PDFName.of('PieceInfo')

function dictOf(obj: PDFObject | undefined): PDFDict | undefined {
  if (obj instanceof PDFDict) return obj
  if (obj instanceof PDFStream) return obj.dict
  return undefined
}

/**
 * Delete every object that can't be reached from the document root.
 *
 * pdf-lib writes ALL objects it holds, including ones nothing points to any
 * more and the source file's original object streams. Without this, "removed"
 * data can still be recovered from the saved file.
 */
export function dropUnreachable(doc: PDFDocument): void {
  const { context } = doc
  const { Root, Info, Encrypt, ID } = context.trailerInfo
  const seen = new Set<PDFObject>()
  const stack: (PDFObject | undefined)[] = [Root, Info, Encrypt, ID]
  while (stack.length > 0) {
    const obj = stack.pop()
    if (!obj || seen.has(obj)) continue
    seen.add(obj)
    if (obj instanceof PDFRef) stack.push(context.lookup(obj))
    else if (obj instanceof PDFArray) for (const item of obj.asArray()) stack.push(item)
    else for (const value of dictOf(obj)?.values() ?? []) stack.push(value)
  }
  for (const [ref] of context.enumerateIndirectObjects()) {
    if (!seen.has(ref)) context.delete(ref)
  }
}

/** Remove XMP metadata and private application data from every object in the file. */
export function dropEmbeddedMetadata(doc: PDFDocument): void {
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    const dict = dictOf(obj)
    dict?.delete(METADATA)
    dict?.delete(PIECE_INFO)
  }
}

/**
 * After copyPages: make sure nothing from the pages left behind comes along.
 *
 * Links and form fields hold references to other pages, and copyPages follows
 * them, so a table of contents would silently carry over the full content of
 * pages the user removed.
 */
export function dropUnusedPages(doc: PDFDocument): void {
  const { context } = doc
  const pages = doc.getPages()
  const pageRefs = new Set(pages.map((p) => p.ref))

  // Form fields: keep the fields on these pages and their ancestors only.
  const keep = new Set<PDFObject>()
  const ancestors = new Set<PDFDict>()
  for (const page of pages) {
    for (const annot of page.node.Annots()?.asArray() ?? []) {
      let ref: PDFObject | undefined = annot
      while (ref && !keep.has(ref)) {
        keep.add(ref)
        const dict = dictOf(context.lookup(ref))
        if (dict?.has(KIDS)) ancestors.add(dict)
        ref = dict?.get(PARENT)
      }
    }
  }
  for (const dict of ancestors) {
    const kids = dict.lookup(KIDS)
    if (kids instanceof PDFArray) {
      dict.set(KIDS, context.obj(kids.asArray().filter((kid) => keep.has(kid))))
    }
  }

  for (const [ref, obj] of context.enumerateIndirectObjects()) {
    const isPage = dictOf(obj)?.get(PDFName.of('Type')) === PDFName.of('Page')
    if (isPage && !pageRefs.has(ref)) context.assign(ref, PDFNull)
  }
  dropUnreachable(doc)
}
