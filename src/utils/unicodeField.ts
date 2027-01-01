import {
  PDFHexString,
  PDFName,
  componentsToColor,
  degrees,
  drawRectangle,
  type PDFDocument,
  type PDFFont,
  type PDFTextField,
} from '@cantoo/pdf-lib'
import { textAppearance, textWidth } from './unicodeText'

/** Fill a text field with a script the standard fonts cannot draw. */
export function setUnicodeField(
  doc: PDFDocument,
  field: PDFTextField,
  font: PDFFont,
  text: string,
): void {
  field.setText('')
  const multiline = field.isMultiline()
  const lines = multiline ? text.split(/\r?\n/) : [text.replace(/\s*\n\s*/g, ' ')]
  for (const widget of field.acroField.getWidgets()) {
    const { width: w, height: h } = widget.getRectangle()
    let size = Math.max(4, Math.min(multiline ? 12 : h * 0.65, 14))
    const widest = Math.max(1, ...lines.map((l) => textWidth(font, l, size)))
    if (widest > w - 4) size = Math.max(4, (size * (w - 4)) / widest)
    const look = widget.getAppearanceCharacteristics()
    const line = componentsToColor(look?.getBorderColor())
    const borderWidth = line ? (widget.getBorderStyle()?.getWidth() ?? 1) : 0
    const box = drawRectangle({
      x: borderWidth / 2,
      y: borderWidth / 2,
      width: w - borderWidth,
      height: h - borderWidth,
      borderWidth,
      color: componentsToColor(look?.getBackgroundColor()),
      borderColor: line,
      rotate: degrees(0),
      xSkew: degrees(0),
      ySkew: degrees(0),
    })
    widget.setNormalAppearance(textAppearance(doc, font, lines, { w, h, size, multiline }, box))
  }
  // The real value, for programs that read the form; our drawing stays as its look
  field.acroField.dict.set(PDFName.of('V'), PDFHexString.fromText(text))
  doc.getForm().markFieldAsClean(field.ref)
}
