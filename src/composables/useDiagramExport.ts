import { ref } from 'vue'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { useProjectsStore } from '@/stores/projects'

export function useDiagramExport() {
  const exporting = ref(false)

  async function exportPdf(elements: { id: string; title: string }[]) {
    exporting.value = true
    try {
      const projectsStore = useProjectsStore()
      const projectName = projectsStore.currentProjectName || 'Solar System Design'

      const pdf = new jsPDF('portrait', 'mm', 'a4')
      const pageWidth = pdf.internal.pageSize.getWidth()   // 210
      const pageHeight = pdf.internal.pageSize.getHeight()  // 297
      const margin = 10
      const contentWidth = pageWidth - margin * 2
      const headerHeight = 20
      const footerHeight = 10
      const usableHeight = pageHeight - margin - headerHeight - footerHeight

      let isFirstPage = true

      for (let i = 0; i < elements.length; i++) {
        const el = document.getElementById(elements[i].id)
        if (!el) continue

        // Capture element as high-quality canvas
        const canvas = await html2canvas(el, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          windowWidth: 900, // consistent render width
        })

        const imgData = canvas.toDataURL('image/png')
        const scaledImgHeight = (canvas.height * contentWidth) / canvas.width

        // If the image fits in one page, render it directly
        if (scaledImgHeight <= usableHeight) {
          if (!isFirstPage) pdf.addPage()
          isFirstPage = false

          addHeader(pdf, projectName, elements[i].title, margin, pageWidth)
          pdf.addImage(imgData, 'PNG', margin, headerHeight + margin, contentWidth, scaledImgHeight)
          addFooter(pdf, pageWidth, pageHeight, margin)
        } else {
          // Multi-page: slice the canvas into page-sized chunks
          const pxPerMm = canvas.width / contentWidth
          const sliceHeightPx = usableHeight * pxPerMm
          let srcY = 0
          let pageIndex = 0

          while (srcY < canvas.height) {
            if (!isFirstPage) pdf.addPage()
            isFirstPage = false

            const currentSliceHeight = Math.min(sliceHeightPx, canvas.height - srcY)
            const currentSliceMm = currentSliceHeight / pxPerMm

            // Create a slice canvas
            const sliceCanvas = document.createElement('canvas')
            sliceCanvas.width = canvas.width
            sliceCanvas.height = currentSliceHeight
            const ctx = sliceCanvas.getContext('2d')
            if (ctx) {
              ctx.fillStyle = '#ffffff'
              ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height)
              ctx.drawImage(
                canvas,
                0, srcY, canvas.width, currentSliceHeight,
                0, 0, canvas.width, currentSliceHeight
              )
            }

            const sliceData = sliceCanvas.toDataURL('image/png')
            const titleSuffix = pageIndex > 0 ? ' (cont.)' : ''

            addHeader(pdf, projectName, elements[i].title + titleSuffix, margin, pageWidth)
            pdf.addImage(sliceData, 'PNG', margin, headerHeight + margin, contentWidth, currentSliceMm)
            addFooter(pdf, pageWidth, pageHeight, margin)

            srcY += currentSliceHeight
            pageIndex++
          }
        }
      }

      // Sanitize filename
      const safeName = projectName.replace(/[^a-zA-Z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
      pdf.save(`${safeName || 'solar-system-design'}.pdf`)
    } finally {
      exporting.value = false
    }
  }

  function addHeader(pdf: jsPDF, projectName: string, sectionTitle: string, margin: number, pageWidth: number) {
    // Project name
    pdf.setFontSize(16)
    pdf.setFont('helvetica', 'bold')
    pdf.text(projectName, margin, margin + 6)

    // Section title
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(100, 100, 100)
    pdf.text(sectionTitle, margin, margin + 12)

    // Divider line
    pdf.setDrawColor(200, 200, 200)
    pdf.setLineWidth(0.3)
    pdf.line(margin, margin + 15, pageWidth - margin, margin + 15)

    // Reset text color
    pdf.setTextColor(0, 0, 0)
  }

  function addFooter(pdf: jsPDF, pageWidth: number, pageHeight: number, margin: number) {
    const totalPages = pdf.getNumberOfPages()
    const currentPage = totalPages

    pdf.setFontSize(8)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(150, 150, 150)

    // Page number - right
    pdf.text(`Page ${currentPage}`, pageWidth - margin, pageHeight - 5, { align: 'right' })

    // Date - left
    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    pdf.text(`Generated: ${dateStr}`, margin, pageHeight - 5)

    // Reset text color
    pdf.setTextColor(0, 0, 0)
  }

  return { exporting, exportPdf }
}
