
import type { Book } from '../types';

declare const jspdf: any;
declare const html2canvas: any;

const downloadFile = (filename: string, content: string, mimeType: string) => {
  const element = document.createElement('a');
  const file = new Blob([content], { type: mimeType });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};

// PDF Export
export const exportAsPDF = async (book: Book) => {
    // eslint-disable-next-line new-cap
    const { jsPDF } = jspdf;
    const doc = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: 'a4'
    });
    
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;

    for (let i = 0; i < book.sections.length; i++) {
        const section = book.sections[i];
        if (i > 0) doc.addPage();
        
        doc.setFontSize(18);
        doc.setFont('times', 'bold');
        doc.text(book.title, pageWidth / 2, margin + 10, { align: 'center' });
        
        if (section.image) {
            try {
                const img = new Image();
                img.src = section.image;
                await new Promise(resolve => { img.onload = resolve; });
                doc.addImage(img, 'JPEG', margin, margin + 30, contentWidth, contentWidth);
            } catch (error) {
                console.error("Error adding image to PDF:", error);
            }
        }
        
        doc.setFontSize(12);
        doc.setFont('times', 'normal');
        const textLines = doc.splitTextToSize(section.text, contentWidth);
        doc.text(textLines, margin, margin + 40 + contentWidth, {});

        doc.setFontSize(10);
        doc.text(`Page ${i + 1} of ${book.sections.length}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    }

    doc.save(`${book.title}.pdf`);
};


// Markdown Export
export const exportAsMarkdown = (book: Book) => {
  let markdownContent = `# ${book.title}\n\n`;
  book.sections.forEach((section, index) => {
    markdownContent += `## Section ${index + 1}\n\n`;
    if (section.image) {
      markdownContent += `![Illustration for section ${index + 1}](${section.image})\n\n`;
    }
    markdownContent += `${section.text}\n\n---\n\n`;
  });
  downloadFile(`${book.title}.md`, markdownContent, 'text/markdown');
};

// HTML Export
export const exportAsHTML = (book: Book) => {
  const sectionsHTML = book.sections
    .map(
      (section, index) => `
        <div class="section">
            <h2>Section ${index + 1}</h2>
            ${section.image ? `<img src="${section.image}" alt="Illustration for section ${index + 1}">` : ''}
            <p>${section.text.replace(/\n/g, '<br>')}</p>
        </div>
      `
    )
    .join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${book.title}</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 40px auto; padding: 20px; background-color: #f9f9f9; }
            h1, h2 { color: #111; }
            img { max-width: 100%; height: auto; border-radius: 8px; margin-bottom: 1em; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
            .section { margin-bottom: 3em; padding-bottom: 2em; border-bottom: 1px solid #eee; }
            p { white-space: pre-wrap; }
        </style>
    </head>
    <body>
        <h1>${book.title}</h1>
        ${sectionsHTML}
    </body>
    </html>
  `;
  downloadFile(`${book.title}.html`, htmlContent, 'text/html');
};
