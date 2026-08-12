/* ============================================
   ORVYN — Plan Export (PNG + Word)
   ============================================ */

const OrvynExport = (() => {
    'use strict';

    // ---- Utility Helpers ----
    function _roundRect(ctx, x, y, width, height, radius, topOnly = false) {
        if (typeof radius === 'undefined') radius = 5;
        if (typeof radius === 'number') {
            radius = {tl: radius, tr: radius, br: radius, bl: radius};
        } else {
            const defaultRadius = {tl: 0, tr: 0, br: 0, bl: 0};
            for (let side in defaultRadius) {
                radius[side] = radius[side] || defaultRadius[side];
            }
        }
        if (topOnly) {
            radius.br = 0;
            radius.bl = 0;
        }
        ctx.beginPath();
        ctx.moveTo(x + radius.tl, y);
        ctx.lineTo(x + width - radius.tr, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
        ctx.lineTo(x + width, y + height - radius.br);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
        ctx.lineTo(x + radius.bl, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
        ctx.lineTo(x, y + radius.tl);
        ctx.quadraticCurveTo(x, y, x + radius.tl, y);
        ctx.closePath();
    }

    function _formatDate(dateStr) {
        if (!dateStr || dateStr === 'Today') {
            return new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
        }
        if (dateStr === 'Tomorrow') {
            const d = new Date();
            d.setDate(d.getDate() + 1);
            return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
        }
        try {
            const d = new Date(dateStr);
            if (!isNaN(d)) return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
        } catch (e) {}
        return dateStr;
    }

    function exportAsPNG(plan, theme = 'dark') {
        if (!plan) return;

        const dpr = 3;
        const W = 500 * dpr;
        const padding = 40 * dpr;
        const taskItems = plan.items.filter(function(i) { return i.type === 'task'; });
        const lineH = 56 * dpr;
        const headerH = 180 * dpr;
        const footerH = 80 * dpr;
        const H = headerH + (taskItems.length * lineH) + footerH + padding;

        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // Theme Definitions
        const themes = {
            dark: {
                bg: ['#0f0c29', '#302b63', '#24243e'],
                textMain: '#FFFFFF',
                textSub: 'rgba(255,255,255,0.7)',
                textMuted: 'rgba(255,255,255,0.4)',
                overlay: 'rgba(255, 255, 255, 0.05)',
                border: 'rgba(255, 255, 255, 0.1)',
                taskBg: 'rgba(255, 255, 255, 0.03)',
                taskBorder: 'rgba(255, 255, 255, 0.05)',
                circleCompleted: '#4ADE80',
                circleSkipped: '#F87171',
                circlePending: 'rgba(255,255,255,0.3)',
                textCompleted: 'rgba(255,255,255,0.5)'
            },
            light: {
                bg: ['#ffffff', '#f8f9fa', '#e9ecef'],
                textMain: '#1D1D1F',
                textSub: 'rgba(0,0,0,0.6)',
                textMuted: 'rgba(0,0,0,0.4)',
                overlay: 'rgba(0, 0, 0, 0.02)',
                border: 'rgba(0, 0, 0, 0.05)',
                taskBg: 'rgba(0, 0, 0, 0.02)',
                taskBorder: 'rgba(0, 0, 0, 0.05)',
                circleCompleted: '#34C759',
                circleSkipped: '#FF3B30',
                circlePending: 'rgba(0,0,0,0.2)',
                textCompleted: 'rgba(0,0,0,0.4)'
            },
            vibrant: {
                bg: ['#FF512F', '#F09819', '#FF512F'],
                textMain: '#FFFFFF',
                textSub: 'rgba(255,255,255,0.85)',
                textMuted: 'rgba(255,255,255,0.6)',
                overlay: 'rgba(255, 255, 255, 0.15)',
                border: 'rgba(255, 255, 255, 0.25)',
                taskBg: 'rgba(255, 255, 255, 0.1)',
                taskBorder: 'rgba(255, 255, 255, 0.2)',
                circleCompleted: '#FFFFFF',
                circleSkipped: 'rgba(255,255,255,0.5)',
                circlePending: 'rgba(255,255,255,0.4)',
                textCompleted: 'rgba(255,255,255,0.7)'
            },
            glass: {
                bg: ['#E0C3FC', '#8EC5FC', '#E0C3FC'],
                textMain: '#1D1D1F',
                textSub: 'rgba(29,29,31,0.7)',
                textMuted: 'rgba(29,29,31,0.5)',
                overlay: 'rgba(255, 255, 255, 0.4)',
                border: 'rgba(255, 255, 255, 0.6)',
                taskBg: 'rgba(255, 255, 255, 0.3)',
                taskBorder: 'rgba(255, 255, 255, 0.5)',
                circleCompleted: '#007AFF',
                circleSkipped: '#FF3B30',
                circlePending: 'rgba(29,29,31,0.2)',
                textCompleted: 'rgba(29,29,31,0.4)'
            }
        };

        const t = themes[theme] || themes.dark;

        // Background
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, t.bg[0]);
        bgGrad.addColorStop(0.5, t.bg[1]);
        bgGrad.addColorStop(1, t.bg[2]);
        ctx.fillStyle = bgGrad;
        _roundRect(ctx, 0, 0, W, H, 32 * dpr);
        ctx.fill();

        // Header overlay
        ctx.fillStyle = t.overlay;
        _roundRect(ctx, padding, padding, W - padding * 2, headerH - padding, 20 * dpr);
        ctx.fill();
        ctx.strokeStyle = t.border;
        ctx.lineWidth = 1 * dpr;
        ctx.stroke();

        // Title
        ctx.fillStyle = t.textMain;
        ctx.font = 'bold ' + (28 * dpr) + 'px Inter, sans-serif';
        ctx.fillText('Orvyn', padding + 24 * dpr, padding + 46 * dpr);

        // Date
        ctx.font = '500 ' + (14 * dpr) + 'px Inter, sans-serif';
        ctx.fillStyle = t.textSub;
        const dateStr = _formatDate(plan.date || OrvynStore.getToday());
        ctx.fillText('Plan • ' + dateStr, padding + 24 * dpr, padding + 76 * dpr);

        // Pills
        ctx.font = '600 ' + (13 * dpr) + 'px Inter, sans-serif';
        ctx.fillStyle = t.overlay;
        _roundRect(ctx, padding + 24 * dpr, padding + 96 * dpr, 90 * dpr, 28 * dpr, 14 * dpr);
        ctx.fill();
        ctx.fillStyle = t.textMain;
        ctx.fillText('✅ ' + taskItems.length + ' Task', padding + 34 * dpr, padding + 115 * dpr);

        ctx.fillStyle = t.overlay;
        _roundRect(ctx, padding + 124 * dpr, padding + 96 * dpr, 120 * dpr, 28 * dpr, 14 * dpr);
        ctx.fill();
        ctx.fillStyle = t.textMain;
        ctx.fillText('⏳ ' + OrvynPlanner.formatDuration(plan.totalDuration), padding + 134 * dpr, padding + 115 * dpr);

        // Task List
        let y = headerH + 40 * dpr;
        taskItems.forEach(function(item) {
            const isCompleted = item.status === 'completed';
            const isSkipped = item.status === 'skipped';

            ctx.fillStyle = t.taskBg;
            _roundRect(ctx, padding, y, W - padding * 2, lineH - 8 * dpr, 16 * dpr);
            ctx.fill();
            ctx.strokeStyle = t.taskBorder;
            ctx.stroke();

            const circleX = padding + 24 * dpr;
            const circleY = y + (lineH - 8 * dpr) / 2;
            const circleR = 12 * dpr;

            if (isCompleted) {
                ctx.fillStyle = t.circleCompleted;
                ctx.beginPath();
                ctx.arc(circleX, circleY, circleR, 0, Math.PI * 2);
                ctx.fill();
            } else if (isSkipped) {
                ctx.strokeStyle = t.circleSkipped;
                ctx.lineWidth = 2.5 * dpr;
                ctx.beginPath();
                ctx.arc(circleX, circleY, circleR, 0, Math.PI * 2);
                ctx.stroke();
            } else {
                ctx.strokeStyle = t.circlePending;
                ctx.lineWidth = 2 * dpr;
                ctx.beginPath();
                ctx.arc(circleX, circleY, circleR, 0, Math.PI * 2);
                ctx.stroke();
            }

            const textX = padding + 48 * dpr;
            ctx.font = (isCompleted ? '500' : '600') + ' ' + (16 * dpr) + 'px Inter, sans-serif';
            ctx.fillStyle = isCompleted ? t.textCompleted : t.textMain;
            const emoji = item.emoji || '📝';
            ctx.fillText(emoji + '  ' + item.name, textX, y + 28 * dpr);

            ctx.font = '600 ' + (12 * dpr) + 'px Inter, sans-serif';
            ctx.fillStyle = isCompleted ? t.textCompleted : t.textSub;
            ctx.textAlign = 'right';
            ctx.fillText(item.duration + ' dk', W - padding - 20 * dpr, y + 28 * dpr);
            ctx.textAlign = 'left';

            y += lineH;
        });

        // Footer
        ctx.font = '500 ' + (13 * dpr) + 'px Inter, sans-serif';
        ctx.fillStyle = t.textMuted;
        ctx.textAlign = 'center';
        ctx.fillText('orvyn.app', W / 2, H - 36 * dpr);
        ctx.textAlign = 'left';

        // Download
        canvas.toBlob(function(blob) {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'orvyn-plan-' + (plan.date || OrvynStore.getToday()) + '.png';
            a.click();
            URL.revokeObjectURL(url);
        }, 'image/png');
    }

    /**
     * Export plan as PDF
     */
    function exportAsPDF(plan) {
        if (!plan) return;
        const taskItems = plan.items.filter(i => i.type === 'task');
        
        // Create a temporary element for html2pdf
        const element = document.createElement('div');
        element.style.padding = '30px';
        element.style.fontFamily = 'Inter, sans-serif';
        element.style.background = '#FFFFFF';
        element.style.width = '600px';
        
        let html = `
            <div style="background: linear-gradient(135deg, #0F7A4A, #16A360); padding: 40px 30px; border-radius: 16px; color: white; margin-bottom: 20px;">
                <h1 style="margin: 0 0 10px 0; font-size: 28px;">Orvyn Plan</h1>
                <p style="margin: 0; opacity: 0.9; font-size: 14px;">Tarih: ${_formatDate(plan.date || OrvynStore.getToday())}</p>
                <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 14px;">Zaman: ${plan.startTime} - ${plan.endTime}</p>
            </div>
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <thead>
                    <tr style="background: #E8F5ED; color: #0F7A4A; text-align: left;">
                        <th style="padding: 12px; border-radius: 8px 0 0 8px;">Görev</th>
                        <th style="padding: 12px;">Süre</th>
                        <th style="padding: 12px; border-radius: 0 8px 8px 0;">Saat</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        taskItems.forEach(item => {
            html += `
                <tr style="border-bottom: 1px solid #F3F4F6;">
                    <td style="padding: 16px 12px; display: flex; align-items: center; gap: 8px;">
                        <span style="font-size: 18px;">${item.emoji || '📝'}</span>
                        <strong style="color: #1F2937;">${item.name}</strong>
                    </td>
                    <td style="padding: 16px 12px; color: #6B7280;">${item.duration} dk</td>
                    <td style="padding: 16px 12px; color: #6B7280;">${item.startTime}</td>
                </tr>
            `;
        });
        
        html += `
                </tbody>
            </table>
            <div style="margin-top: 40px; text-align: center; color: #9CA3AF; font-size: 12px;">
                Orvyn ile planlandı ✨
            </div>
        `;
        
        element.innerHTML = html;
        document.body.appendChild(element);
        
        const opt = {
            margin:       0.5,
            filename:     `orvyn-plan-${plan.date || OrvynStore.getToday()}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        
        html2pdf().set(opt).from(element).save().then(() => {
            document.body.removeChild(element);
            Toast.show('PDF olarak dışa aktarıldı!', 'success');
        });
    }

    /**
     * Export plan as Word (.docx) document

     * Uses pure XML-based approach — no external libraries
     */
    function exportAsDocx(plan) {
        if (!plan) return;

        const taskItems = plan.items.filter(i => i.type === 'task');
        const breakItems = plan.items.filter(i => i.type === 'break');
        const dateStr = _formatDate(plan.date || OrvynStore.getToday());
        const progress = OrvynPlanner.calculateProgress(plan);

        // Build document XML
        let taskRows = '';
        taskItems.forEach((item, idx) => {
            const statusText = item.status === 'completed' ? '✅ Tamamlandı' :
                               item.status === 'skipped' ? '❌ Atlandı' :
                               item.status === 'in_progress' ? '▶ Devam Ediyor' : '⬜ Bekliyor';
            taskRows += _docxTableRow([
                `${idx + 1}`,
                `${item.emoji || '📝'} ${item.name}`,
                `${item.duration} dk`,
                item.startTime,
                statusText
            ]);
        });

        const xmlContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
            xmlns:mo="http://schemas.microsoft.com/office/mac/office/2008/main"
            xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
            xmlns:mv="urn:schemas-microsoft-com:mac:vml"
            xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
            xmlns:v="urn:schemas-microsoft-com:vml"
            xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:w10="urn:schemas-microsoft-com:office:word"
            xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
            xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup"
            xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk"
            xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml"
            xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"
            mc:Ignorable="w14 wp14">
  <w:body>
    ${_docxHeading('Orvyn — Günlük Plan', 1)}
    ${_docxParagraph(`📅 Tarih: ${dateStr}`)}
    ${_docxParagraph(`⏰ Zaman Aralığı: ${plan.startTime} — ${plan.endTime}`)}
    ${_docxParagraph(`📊 Toplam Süre: ${OrvynPlanner.formatDuration(plan.totalDuration)} (${taskItems.length} görev, ${breakItems.length} mola)`)}
    ${_docxParagraph(`✅ İlerleme: %${progress}`)}
    ${_docxParagraph('')}
    ${_docxHeading('Görev Listesi', 2)}
    <w:tbl>
      <w:tblPr>
        <w:tblStyle w:val="TableGrid"/>
        <w:tblW w:w="5000" w:type="pct"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:left w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:right w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
        </w:tblBorders>
      </w:tblPr>
      ${_docxTableRow(['#', 'Görev', 'Süre', 'Başlangıç', 'Durum'], true)}
      ${taskRows}
    </w:tbl>
    ${_docxParagraph('')}
    ${_docxParagraph('— Orvyn ile planlandı ✨')}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

        const relsContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

        const contentTypesContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

        const wordRelsContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
</Relationships>`;

        // Build ZIP using JSZip-like manual approach
        // We use the simpler Blob-based approach with proper OOXML structure
        _createDocxBlob(contentTypesContent, relsContent, xmlContent, wordRelsContent)
            .then(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `orvyn-plan-${plan.date || OrvynStore.getToday()}.docx`;
                a.click();
                URL.revokeObjectURL(url);
            });
    }

    /**
     * Export plan as Excel (.xlsx) using simple table conversion
     */
    function exportAsXlsx(plan) {
        if (!plan) return;
        const taskItems = plan.items.filter(i => i.type === 'task');
        
        let html = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
            <head><meta charset="utf-8"></head>
            <body>
                <table>
                    <tr>
                        <th style="background-color: #16A360; color: white;">Durum</th>
                        <th style="background-color: #16A360; color: white;">Görev Adı</th>
                        <th style="background-color: #16A360; color: white;">Süre (dk)</th>
                        <th style="background-color: #16A360; color: white;">Başlangıç</th>
                    </tr>
        `;
        
        taskItems.forEach(item => {
            const status = item.status === 'completed' ? 'Tamamlandı' : 
                           item.status === 'skipped' ? 'Atlandı' : 
                           item.status === 'in_progress' ? 'Devam Ediyor' : 'Bekliyor';
                           
            html += `
                    <tr>
                        <td>${status}</td>
                        <td>${item.emoji || '📝'} ${item.name}</td>
                        <td>${item.duration}</td>
                        <td>${item.startTime}</td>
                    </tr>
            `;
        });
        
        html += `
                </table>
            </body>
            </html>
        `;

        const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `orvyn-plan-${plan.date || OrvynStore.getToday()}.xls`;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    /**
     * Export plan as ICS Calendar file
     */
    function exportAsICS(plan) {
        if (!plan || !plan.date) return;
        
        const dateStr = plan.date.replace(/-/g, '');
        let icsData = "BEGIN:VCALENDARnVERSION:2.0nPRODID:-//Orvyn//NONSGML v1.0//ENn";
        
        plan.items.forEach((item, index) => {
            if(item.type !== 'task') return;
            
            // Generate basic UID
            const uid = `orvyn-task-${plan.date}-${index}@orvyn.app`;
            
            // Format timestamps
            const startStr = item.startTime.replace(':', '') + '00';
            const endStr = item.endTime.replace(':', '') + '00';
            
            icsData += "BEGIN:VEVENTn";
            icsData += `UID:${uid}n`;
            icsData += `DTSTAMP:${dateStr}T${startStr}Zn`; // Dummy timestamp
            icsData += `DTSTART:${dateStr}T${startStr}Zn`;
            icsData += `DTEND:${dateStr}T${endStr}Zn`;
            icsData += `SUMMARY:${item.emoji || '📝'} ${item.name}n`;
            icsData += `DESCRIPTION:Süre: ${item.duration} dknDurum: ${item.status}n`;
            icsData += "END:VEVENTn";
        });
        
        icsData += "END:VCALENDAR";
        
        const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `orvyn-plan-${plan.date}.ics`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // ---- DOCX XML Helpers ----

    function _docxHeading(text, level) {
        const size = level === 1 ? '32' : '24';
        return `<w:p>
      <w:pPr><w:pStyle w:val="Heading${level}"/><w:spacing w:after="200"/></w:pPr>
      <w:r><w:rPr><w:b/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/><w:color w:val="0F7A4A"/></w:rPr><w:t>${_escapeXml(text)}</w:t></w:r>
    </w:p>`;
    }

    function _docxParagraph(text) {
        return `<w:p>
      <w:pPr><w:spacing w:after="120"/></w:pPr>
      <w:r><w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr><w:t xml:space="preserve">${_escapeXml(text)}</w:t></w:r>
    </w:p>`;
    }

    function _docxTableRow(cells, isHeader = false) {
        const cellsXml = cells.map(cell => {
            const shading = isHeader ? `<w:shd w:val="clear" w:color="auto" w:fill="E8F5ED"/>` : '';
            return `<w:tc>
        <w:tcPr>${shading}<w:tcMar><w:top w:w="60" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>
        <w:p><w:r><w:rPr>${isHeader ? '<w:b/>' : ''}<w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve">${_escapeXml(cell)}</w:t></w:r></w:p>
      </w:tc>`;
        }).join('');
        return `<w:tr>${cellsXml}</w:tr>`;
    }

    function _escapeXml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    // ---- ZIP Creation (minimal, no dependencies) ----

    async function _createDocxBlob(contentTypes, rels, document, wordRels) {
        // Use JSZip if available, otherwise fall back to manual ZIP
        // Since this project has no npm, we build a minimal ZIP manually

        const files = [
            { path: '[Content_Types].xml', content: contentTypes },
            { path: '_rels/.rels', content: rels },
            { path: 'word/document.xml', content: document },
            { path: 'word/_rels/document.xml.rels', content: wordRels }
        ];

        return _buildZip(files);
    }

    function _buildZip(files) {
        const encoder = new TextEncoder();
        const parts = [];
        const centralDirectory = [];
        let offset = 0;

        for (const file of files) {
            const data = encoder.encode(file.content);
            const pathBytes = encoder.encode(file.path);
            const crc = _crc32(data);

            // Local file header
            const localHeader = new ArrayBuffer(30 + pathBytes.length);
            const lhView = new DataView(localHeader);
            lhView.setUint32(0, 0x04034b50, true);  // signature
            lhView.setUint16(4, 20, true);           // version needed
            lhView.setUint16(6, 0, true);            // flags
            lhView.setUint16(8, 0, true);            // compression (none)
            lhView.setUint16(10, 0, true);           // mod time
            lhView.setUint16(12, 0, true);           // mod date
            lhView.setUint32(14, crc, true);         // crc32
            lhView.setUint32(18, data.length, true); // compressed size
            lhView.setUint32(22, data.length, true); // uncompressed size
            lhView.setUint16(26, pathBytes.length, true); // filename length
            lhView.setUint16(28, 0, true);           // extra field length
            new Uint8Array(localHeader).set(pathBytes, 30);

            parts.push(new Uint8Array(localHeader));
            parts.push(data);

            // Central directory entry
            const cdEntry = new ArrayBuffer(46 + pathBytes.length);
            const cdView = new DataView(cdEntry);
            cdView.setUint32(0, 0x02014b50, true);   // signature
            cdView.setUint16(4, 20, true);            // version made by
            cdView.setUint16(6, 20, true);            // version needed
            cdView.setUint16(8, 0, true);             // flags
            cdView.setUint16(10, 0, true);            // compression
            cdView.setUint16(12, 0, true);            // mod time
            cdView.setUint16(14, 0, true);            // mod date
            cdView.setUint32(16, crc, true);          // crc32
            cdView.setUint32(20, data.length, true);  // compressed size
            cdView.setUint32(24, data.length, true);  // uncompressed size
            cdView.setUint16(28, pathBytes.length, true); // filename length
            cdView.setUint16(30, 0, true);            // extra field length
            cdView.setUint16(32, 0, true);            // comment length
            cdView.setUint16(34, 0, true);            // disk number
            cdView.setUint16(36, 0, true);            // internal attributes
            cdView.setUint32(38, 0, true);            // external attributes
            cdView.setUint32(42, offset, true);       // local header offset
            new Uint8Array(cdEntry).set(pathBytes, 46);

            centralDirectory.push(new Uint8Array(cdEntry));

            offset += localHeader.byteLength + data.length;
        }

        // Central directory
        const cdOffset = offset;
        let cdSize = 0;
        for (const cd of centralDirectory) {
            parts.push(cd);
            cdSize += cd.length;
        }

        // End of central directory
        const eocd = new ArrayBuffer(22);
        const eocdView = new DataView(eocd);
        eocdView.setUint32(0, 0x06054b50, true);            // signature
        eocdView.setUint16(4, 0, true);                      // disk number
        eocdView.setUint16(6, 0, true);                      // cd disk
        eocdView.setUint16(8, files.length, true);           // cd entries on disk
        eocdView.setUint16(10, files.length, true);          // total cd entries
        eocdView.setUint32(12, cdSize, true);                // cd size
        eocdView.setUint32(16, cdOffset, true);              // cd offset
        eocdView.setUint16(20, 0, true);                     // comment length
        parts.push(new Uint8Array(eocd));

        return new Blob(parts, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    }

    // CRC-32 implementation
    function _crc32(data) {
        let crc = 0xFFFFFFFF;
        for (let i = 0; i < data.length; i++) {
            crc ^= data[i];
            for (let j = 0; j < 8; j++) {
                crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
            }
        }
        return (crc ^ 0xFFFFFFFF) >>> 0;
    }

    // ---- Canvas Helpers ----

    function _roundRect(ctx, x, y, w, h, r, topOnly) {
        ctx.beginPath();
        if (topOnly) {
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + w - r, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + r);
            ctx.lineTo(x + w, y + h);
            ctx.lineTo(x, y + h);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
        } else {
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + w - r, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + r);
            ctx.lineTo(x + w, y + h - r);
            ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            ctx.lineTo(x + r, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
        }
        ctx.closePath();
    }

    function _formatDate(dateStr) {
        const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                         'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
        const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
        const d = new Date(dateStr + 'T00:00:00');
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${days[d.getDay()]}`;
    }

    function exportWeeklyPlanAsPNG(weeklyPlan) {
        const dpr = 2;
        const W = 600 * dpr;
        const padding = 30 * dpr;
        const headerH = 100 * dpr;
        const dayHeaderH = 34 * dpr;
        const taskLineH = 28 * dpr;
        
        const daysEn = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        const daysTr = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
        
        // Calculate dynamic height
        let totalH = headerH + padding * 2;
        daysEn.forEach(day => {
            const count = (weeklyPlan[day] || []).length;
            totalH += dayHeaderH + (count > 0 ? count * taskLineH : taskLineH) + 12 * dpr;
        });

        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = totalH;
        const ctx = canvas.getContext('2d');

        // Background
        ctx.fillStyle = '#FFFFFF';
        _roundRect(ctx, 0, 0, W, totalH, 20 * dpr);
        ctx.fill();

        // Header gradient
        const grad = ctx.createLinearGradient(0, 0, W, headerH);
        grad.addColorStop(0, '#0F7A4A');
        grad.addColorStop(1, '#16A360');
        ctx.fillStyle = grad;
        _roundRect(ctx, 0, 0, W, headerH, 20 * dpr, true);
        ctx.fill();

        // Logo
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${24 * dpr}px Inter, sans-serif`;
        ctx.fillText('Orvyn Haftalık Plan', padding, 46 * dpr);

        ctx.font = `${13 * dpr}px Inter, sans-serif`;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillText('Kendinize özel haftalık odaklanma programı', padding, 74 * dpr);

        let y = headerH + 20 * dpr;
        daysEn.forEach((day, index) => {
            const trName = daysTr[index];
            const tasks = weeklyPlan[day] || [];

            // Draw day title bar
            ctx.fillStyle = '#E8F5ED';
            _roundRect(ctx, padding, y, W - padding * 2, dayHeaderH, 6 * dpr);
            ctx.fill();

            ctx.fillStyle = '#0F7A4A';
            ctx.font = `bold ${13 * dpr}px Inter, sans-serif`;
            ctx.fillText(trName, padding + 12 * dpr, y + 21 * dpr);

            // Total day minutes
            const dayTotal = tasks.reduce((sum, t) => sum + t.duration, 0);
            ctx.fillStyle = '#6B7280';
            ctx.font = `${11 * dpr}px Inter, sans-serif`;
            ctx.textAlign = 'right';
            ctx.fillText(`Toplam: ${dayTotal} dk`, W - padding - 12 * dpr, y + 21 * dpr);
            ctx.textAlign = 'left';

            y += dayHeaderH + 6 * dpr;

            if (tasks.length === 0) {
                ctx.fillStyle = '#9CA3AF';
                ctx.font = `italic ${12 * dpr}px Inter, sans-serif`;
                ctx.fillText('Planlanmış görev yok.', padding + 12 * dpr, y + 16 * dpr);
                y += taskLineH;
            } else {
                tasks.forEach(t => {
                    ctx.fillStyle = '#1F2937';
                    ctx.font = `500 ${12 * dpr}px Inter, sans-serif`;
                    ctx.fillText(`${t.emoji || '📝'}  ${t.name}`, padding + 12 * dpr, y + 16 * dpr);

                    ctx.fillStyle = '#9CA3AF';
                    ctx.textAlign = 'right';
                    ctx.fillText(`${t.duration} dk`, W - padding - 12 * dpr, y + 16 * dpr);
                    ctx.textAlign = 'left';

                    y += taskLineH;
                });
            }

            y += 12 * dpr; // space between days
        });

        // Footer
        ctx.fillStyle = '#9CA3AF';
        ctx.font = `${11 * dpr}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('Orvyn ile planlandı ✨', W / 2, totalH - 18 * dpr);
        ctx.textAlign = 'left';

        canvas.toBlob(blob => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `orvyn-haftalik-plan.png`;
            a.click();
            URL.revokeObjectURL(url);
        }, 'image/png');
    }

    function exportWeeklyPlanAsDocx(weeklyPlan) {
        const daysEn = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        const daysTr = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
        
        let xmlContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${_docxHeading('Orvyn — Haftalık Plan', 1)}
    ${_docxParagraph('Haftalık hedefleriniz ve odaklanma programınız.')}
    ${_docxParagraph('')}
        `;

        daysEn.forEach((dKey, idx) => {
            const trName = daysTr[idx];
            const tasks = weeklyPlan[dKey] || [];
            xmlContent += _docxHeading(trName, 2);
            if (tasks.length === 0) {
                xmlContent += _docxParagraph('Bu gün için planlanmış bir görev yok.');
            } else {
                let taskRows = '';
                tasks.forEach((t, tIdx) => {
                    taskRows += _docxTableRow([
                        `${tIdx + 1}`,
                        `${t.emoji || '📝'} ${t.name}`,
                        `${t.duration} dk`
                    ]);
                });
                xmlContent += `
    <w:tbl>
      <w:tblPr>
        <w:tblStyle w:val="TableGrid"/>
        <w:tblW w:w="5000" w:type="pct"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:left w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:right w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
        </w:tblBorders>
      </w:tblPr>
      ${_docxTableRow(['#', 'Görev Adı', 'Süre'], true)}
      ${taskRows}
    </w:tbl>
                `;
            }
            xmlContent += _docxParagraph('');
        });

        xmlContent += `
    ${_docxParagraph('— Orvyn ile planlandı ✨')}
  </w:body>
</w:document>`;

        const relsContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

        const contentTypesContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

        const wordRelsContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
</Relationships>`;

        _createDocxBlob(contentTypesContent, relsContent, xmlContent, wordRelsContent)
            .then(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `orvyn-haftalik-plan.docx`;
                a.click();
                URL.revokeObjectURL(url);
            });
    }

    function exportWeeklyPlanAsExcel(weeklyPlan) {
        let html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
        <meta charset="utf-8">
        <!--[if gte mso 9]>
        <xml>
        <x:ExcelWorkbook>
        <x:ExcelWorksheets>
        <x:ExcelWorksheet>
        <x:Name>Haftalik Plan</x:Name>
        <x:WorksheetOptions>
        <x:DisplayGridlines/>
        </x:WorksheetOptions>
        </x:ExcelWorksheet>
        </x:ExcelWorksheets>
        </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
        table { border-collapse: collapse; width: 100%; font-family: sans-serif; }
        th { background-color: #10B981; color: white; border: 1px solid #D1D5DB; padding: 8px; font-weight: bold; }
        td { border: 1px solid #D1D5DB; padding: 8px; text-align: left; vertical-align: top; }
        .day-header { font-weight: bold; background-color: #F3F4F6; color: #1F2937; }
        </style>
        </head>
        <body>
        <table>
        <tr>
            <th>Pazartesi</th>
            <th>Salı</th>
            <th>Çarşamba</th>
            <th>Perşembe</th>
            <th>Cuma</th>
            <th>Cumartesi</th>
            <th>Pazar</th>
        </tr>
        `;

        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        let maxRows = 0;
        days.forEach(d => {
            const count = (weeklyPlan[d] || []).length;
            if (count > maxRows) maxRows = count;
        });

        for (let r = 0; r < maxRows; r++) {
            html += '<tr>';
            days.forEach(d => {
                const task = (weeklyPlan[d] || [])[r];
                if (task) {
                    html += `<td>${task.emoji || '📝'} ${task.name} (${task.duration} dk)</td>`;
                } else {
                    html += '<td></td>';
                }
            });
            html += '</tr>';
        }

        // Totals row
        html += '<tr class="day-header">';
        days.forEach(d => {
            const totalMin = (weeklyPlan[d] || []).reduce((sum, t) => sum + t.duration, 0);
            html += `<td>Toplam: ${totalMin} dk</td>`;
        });
        html += '</tr>';

        html += `
        </table>
        </body>
        </html>
        `;

        const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `orvyn-haftalik-plan.xls`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function exportDailyAsTreePNG(plan) {
        if (!plan) return;
        const dpr = 2;
        const W = 800 * dpr;
        const H = 600 * dpr;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#FAFCFB';
        ctx.fillRect(0, 0, W, H);

        const taskItems = plan.items.filter(i => i.type === 'task');
        const centerX = W / 2;
        const centerY = H / 2 + 30 * dpr;

        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 3 * dpr;
        ctx.setLineDash([5 * dpr, 5 * dpr]);

        taskItems.forEach((item, idx) => {
            const angle = (idx * (2 * Math.PI / taskItems.length)) - Math.PI / 2;
            const distance = 200 * dpr;
            const targetX = centerX + Math.cos(angle) * distance;
            const targetY = centerY + Math.sin(angle) * distance;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(targetX, targetY);
            ctx.stroke();

            ctx.save();
            ctx.setLineDash([]);
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowColor = 'rgba(16, 185, 129, 0.15)';
            ctx.shadowBlur = 10 * dpr;
            _roundRect(ctx, targetX - 85 * dpr, targetY - 25 * dpr, 170 * dpr, 50 * dpr, 12 * dpr);
            ctx.fill();
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
            ctx.stroke();

            ctx.fillStyle = '#1F2937';
            ctx.font = `bold ${11 * dpr}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            const name = item.name.length > 18 ? item.name.substring(0, 15) + '...' : item.name;
            ctx.fillText(`${item.emoji || '📝'} ${name}`, targetX, targetY - 2 * dpr);

            ctx.fillStyle = '#10B981';
            ctx.font = `800 ${10 * dpr}px Inter, sans-serif`;
            ctx.fillText(`${item.duration} dk (${item.startTime})`, targetX, targetY + 14 * dpr);
            ctx.restore();
        });

        ctx.save();
        ctx.setLineDash([]);
        ctx.fillStyle = '#0F7A4A';
        ctx.shadowColor = 'rgba(15, 122, 74, 0.4)';
        ctx.shadowBlur = 20 * dpr;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 65 * dpr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${14 * dpr}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('BUGÜNÜN', centerX, centerY - 8 * dpr);
        ctx.font = `800 ${13 * dpr}px Inter, sans-serif`;
        ctx.fillText('HEDEFLERİ', centerX, centerY + 10 * dpr);

        ctx.font = `${9 * dpr}px Inter, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillText(`${taskItems.length} Görev`, centerX, centerY + 26 * dpr);
        ctx.restore();

        ctx.fillStyle = '#1F2937';
        ctx.font = `bold ${20 * dpr}px Inter, sans-serif`;
        ctx.fillText('Günlük Hedef Haritam', 40 * dpr, 50 * dpr);

        const dateStr = _formatDate(plan.date || OrvynStore.getToday());
        ctx.fillText(dateStr, 40 * dpr, 74 * dpr);

        ctx.font = `${11 * dpr}px Inter, sans-serif`;
        ctx.fillStyle = '#9CA3AF';
        ctx.textAlign = 'right';
        ctx.fillText('Orvyn ile planlandı ✨', W - 40 * dpr, H - 30 * dpr);

        canvas.toBlob(blob => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `orvyn-tree-plan-${plan.date || OrvynStore.getToday()}.png`;
            a.click();
            URL.revokeObjectURL(url);
        }, 'image/png');
    }

    function exportDailyAsTimelinePNG(plan) {
        if (!plan) return;
        const dpr = 2;
        const W = 460 * dpr;
        const taskItems = plan.items.filter(i => i.type === 'task');
        const itemH = 64 * dpr;
        const headerH = 120 * dpr;
        const padding = 32 * dpr;
        const H = headerH + (taskItems.length * itemH) + 60 * dpr;

        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#FAFCFB';
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#1F2937';
        ctx.font = `bold ${20 * dpr}px Inter, sans-serif`;
        ctx.fillText('Günlük Zaman Çizelgesi', padding, 50 * dpr);
        ctx.font = `${12 * dpr}px Inter, sans-serif`;
        ctx.fillStyle = '#9CA3AF';
        const dateStr = _formatDate(plan.date || OrvynStore.getToday());
        ctx.fillText(dateStr, padding, 74 * dpr);

        const lineX = padding + 60 * dpr;
        const lineStartY = headerH;
        const lineEndY = H - 60 * dpr;

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
        ctx.lineWidth = 4 * dpr;
        ctx.beginPath();
        ctx.moveTo(lineX, lineStartY);
        ctx.lineTo(lineX, lineEndY);
        ctx.stroke();

        let y = headerH;
        taskItems.forEach((item, idx) => {
            ctx.fillStyle = '#6B7280';
            ctx.font = `bold ${12 * dpr}px Inter, sans-serif`;
            ctx.textAlign = 'right';
            ctx.fillText(item.startTime, lineX - 15 * dpr, y + 24 * dpr);

            ctx.fillStyle = '#10B981';
            ctx.beginPath();
            ctx.arc(lineX, y + 20 * dpr, 6 * dpr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2 * dpr;
            ctx.stroke();

            const cardX = lineX + 20 * dpr;
            const cardW = W - cardX - padding;
            const cardH = 46 * dpr;

            ctx.save();
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.03)';
            ctx.shadowBlur = 8 * dpr;
            _roundRect(ctx, cardX, y, cardW, cardH, 10 * dpr);
            ctx.fill();
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.15)';
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.fillStyle = '#1F2937';
            ctx.font = `bold ${12 * dpr}px Inter, sans-serif`;
            const name = item.name.length > 22 ? item.name.substring(0, 19) + '...' : item.name;
            ctx.fillText(`${item.emoji || '📝'}  ${name}`, cardX + 12 * dpr, y + 20 * dpr);

            ctx.fillStyle = '#10B981';
            ctx.font = `600 ${10 * dpr}px Inter, sans-serif`;
            ctx.fillText(`${item.duration} dakika`, cardX + 12 * dpr, y + 36 * dpr);
            ctx.restore();

            y += itemH;
        });

        ctx.font = `${10 * dpr}px Inter, sans-serif`;
        ctx.fillStyle = '#9CA3AF';
        ctx.textAlign = 'center';
        ctx.fillText('Orvyn ile planlandı ✨', W / 2, H - 24 * dpr);

        canvas.toBlob(blob => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `orvyn-timeline-${plan.date || OrvynStore.getToday()}.png`;
            a.click();
            URL.revokeObjectURL(url);
        }, 'image/png');
    }

    function exportDailyAsExcel(plan) {
        if (!plan) return;
        const taskItems = plan.items.filter(i => i.type === 'task');
        const dateStr = _formatDate(plan.date || OrvynStore.getToday());
        
        let rowData = '';
        taskItems.forEach((item, idx) => {
            rowData += `
                <tr style="height: 24px;">
                    <td style="border: 1px solid #D1D5DB; text-align: center;">${idx + 1}</td>
                    <td style="border: 1px solid #D1D5DB; padding-left: 8px;">${item.emoji || '📝'} ${item.name}</td>
                    <td style="border: 1px solid #D1D5DB; text-align: center;">${item.duration} dk</td>
                    <td style="border: 1px solid #D1D5DB; text-align: center;">${item.startTime}</td>
                    <td style="border: 1px solid #D1D5DB; text-align: center;">${item.endTime}</td>
                    <td style="border: 1px solid #D1D5DB; text-align: center;">${
                        item.status === 'completed' ? 'Tamamlandı' : 
                        item.status === 'skipped' ? 'Atlandı' : 'Bekliyor'
                    }</td>
                </tr>
            `;
        });

        const template = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
            <head>
                <meta charset="utf-8">
                <!--[if gte mso 9]>
                <xml>
                    <x:ExcelWorkbook>
                        <x:ExcelWorksheets>
                            <x:ExcelWorksheet>
                                <x:Name>Gunluk Plan</x:Name>
                                <x:WorksheetOptions>
                                    <x:DisplayGridlines/>
                                </x:WorksheetOptions>
                            </x:ExcelWorksheet>
                        </x:ExcelWorksheets>
                    </x:ExcelWorkbook>
                </xml>
                <![endif]-->
            </head>
            <body style="font-family: sans-serif;">
                <table style="border-collapse: collapse; width: 100%;">
                    <tr>
                        <td colspan="6" style="font-size: 16px; font-weight: bold; text-align: center; background-color: #0F7A4A; color: #FFFFFF; height: 40px; vertical-align: middle;">
                            Orvyn — Günlük Plan (${dateStr})
                        </td>
                    </tr>
                    <tr style="height: 20px;">
                        <td colspan="6" style="text-align: center; color: #6B7280; font-size: 11px;">
                            Toplam Odak: ${OrvynPlanner.formatDuration(plan.totalFocusMinutes)}  |  Bitiş: ${plan.endTime}
                        </td>
                    </tr>
                    <tr style="height: 10px;"></tr>
                    <tr style="background-color: #E6F4EA; font-weight: bold; height: 28px; text-align: center; vertical-align: middle;">
                        <td style="border: 1px solid #D1D5DB; width: 50px;">Sıra</td>
                        <td style="border: 1px solid #D1D5DB; width: 250px;">Görev</td>
                        <td style="border: 1px solid #D1D5DB; width: 100px;">Süre</td>
                        <td style="border: 1px solid #D1D5DB; width: 100px;">Başlangıç</td>
                        <td style="border: 1px solid #D1D5DB; width: 100px;">Bitiş</td>
                        <td style="border: 1px solid #D1D5DB; width: 120px;">Durum</td>
                    </tr>
                    ${rowData}
                </table>
            </body>
            </html>
        `;

        const blob = new Blob([template], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `orvyn-plan-${plan.date || OrvynStore.getToday()}.xls`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function exportDailyPlan(plan, style, format) {
        if (!plan) return;
        if (format === 'png') {
            if (style === 'tree') {
                exportDailyAsTreePNG(plan);
            } else if (style === 'timeline') {
                exportDailyAsTimelinePNG(plan);
            } else {
                exportAsPNG(plan);
            }
        } else if (format === 'docx') {
            exportAsDocx(plan);
        } else if (format === 'xls') {
            exportDailyAsExcel(plan);
        }
    }

    return { 
        exportAsPNG, 
        exportAsPDF,
        exportAsDocx,
        exportAsXlsx,
        exportAsICS,
        exportWeeklyPlanAsPNG, 
        exportWeeklyPlanAsDocx, 
        exportWeeklyPlanAsExcel,
        exportDailyPlan
    };
    
})();
