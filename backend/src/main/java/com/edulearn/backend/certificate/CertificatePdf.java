package com.edulearn.backend.certificate;

import com.edulearn.backend.certificate.CertificateDtos.CertificateResponse;
import java.awt.Color;
import java.awt.Font;
import java.awt.FontFormatException;
import java.awt.font.FontRenderContext;
import java.awt.font.LineBreakMeasurer;
import java.awt.font.TextAttribute;
import java.awt.font.TextLayout;
import java.awt.geom.AffineTransform;
import java.awt.geom.PathIterator;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.AttributedString;
import java.text.Bidi;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.apache.pdfbox.cos.COSDictionary;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.documentinterchange.markedcontent.PDPropertyList;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.state.RenderingMode;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

@Component
class CertificatePdf {

    private static final ClassPathResource FONT = new ClassPathResource("certificate/DejaVuSans.ttf");
    private static final FontRenderContext METRICS = new FontRenderContext(null, true, true);
    private static final Font FALLBACK = new Font(Font.SANS_SERIF, Font.PLAIN, 1);
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd MMM uuuu", Locale.ENGLISH)
            .withZone(ZoneOffset.UTC);
    private static final float WIDTH = PDRectangle.A4.getHeight();
    private static final float HEIGHT = PDRectangle.A4.getWidth();
    private static final float CENTER = WIDTH / 2;
    private static final float TEXT_WIDTH = WIDTH - 160;
    private static final Color PAPER = new Color(250, 249, 245);
    private static final Color INK = new Color(21, 37, 53);
    private static final Color MUTED = new Color(58, 79, 93);
    private static final Color ACCENT = new Color(19, 100, 92);
    private static final Color GOLD = new Color(167, 130, 62);

    private final Font layoutFont;

    CertificatePdf() {
        try (var fontFile = FONT.getInputStream()) {
            layoutFont = Font.createFont(Font.TRUETYPE_FONT, fontFile);
        } catch (IOException | FontFormatException exception) {
            throw new IllegalStateException("Could not load the certificate font", exception);
        }
    }

    byte[] render(CertificateResponse certificate) throws IOException {
        try (var document = new PDDocument();
             var fontFile = FONT.getInputStream();
             var output = new ByteArrayOutputStream()) {
            var body = PDType0Font.load(document, fontFile);
            var regular = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            var bold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            var heading = new PDType1Font(Standard14Fonts.FontName.TIMES_ROMAN);
            var page = new PDPage(new PDRectangle(WIDTH, HEIGHT));
            document.addPage(page);
            document.getDocumentInformation().setTitle("OpenCampus Certificate of Achievement");
            document.getDocumentInformation().setAuthor("OpenCampus");

            try (var stream = new PDPageContentStream(document, page)) {
                frame(stream);
                centered(stream, bold, 15, ACCENT, CENTER, 508, "OpenCampus");
                centered(stream, heading, 40, INK, CENTER, 452, "Certificate of Achievement");
                centered(stream, regular, 13, MUTED, CENTER, 402, "Awarded to");
                block(stream, body, certificate.studentName(), 352, 84, 34, INK);
                centered(stream, regular, 13, MUTED, CENTER, 290, "for passing the quiz");
                block(stream, body, certificate.quizTitle(), 251, 53, 20, INK);
                centered(stream, regular, 12, MUTED, CENTER, 205, "Course");
                block(stream, body, certificate.courseTitle(), 167, 48, 17, INK);
                footer(stream, regular, bold, certificate);
            }
            document.save(output);
            return output.toByteArray();
        }
    }

    private void frame(PDPageContentStream stream) throws IOException {
        stream.setNonStrokingColor(PAPER);
        stream.addRect(0, 0, WIDTH, HEIGHT);
        stream.fill();
        stream.setStrokingColor(ACCENT);
        stream.setLineWidth(2);
        stream.addRect(27, 27, WIDTH - 54, HEIGHT - 54);
        stream.stroke();
        stream.setStrokingColor(GOLD);
        stream.setLineWidth(0.7f);
        stream.addRect(36, 36, WIDTH - 72, HEIGHT - 72);
        stream.stroke();
        stream.moveTo(CENTER - 26, 490);
        stream.lineTo(CENTER + 26, 490);
        stream.moveTo(83, 124);
        stream.lineTo(WIDTH - 83, 124);
        stream.stroke();
    }

    private void footer(PDPageContentStream stream, PDFont regular, PDFont bold, CertificateResponse certificate)
            throws IOException {
        float scoreCenter = 183;
        float idCenter = WIDTH - 183;
        centered(stream, bold, 10, ACCENT, scoreCenter, 101, "Score");
        centered(stream, bold, 10, ACCENT, CENTER, 101, "Issued (UTC)");
        centered(stream, bold, 10, ACCENT, idCenter, 101, "Certificate ID");
        String score = certificate.earnedPoints() + " / " + certificate.possiblePoints() + " ("
                + certificate.percentage().stripTrailingZeros().toPlainString() + "%)";
        centered(stream, regular, 12, INK, scoreCenter, 77, score);
        centered(stream, regular, 12, INK, CENTER, 77, DATE.format(certificate.issuedAt()));
        centered(stream, regular, 9, INK, idCenter, 78, certificate.id().toString());
    }

    private void block(PDPageContentStream stream, PDFont body, String value, float centerY,
                       float height, float preferredSize, Color color) throws IOException {
        String text = value.replaceAll("[\\p{Cc}\\p{Zl}\\p{Zp}]+", " ").strip();
        if (text.isEmpty()) {
            return;
        }
        Font font = layoutFont.canDisplayUpTo(text) == -1 ? layoutFont : FALLBACK;
        float size = preferredSize;
        List<String> lines = wrap(text, font.deriveFont(size));
        while (lines.size() * size * 1.2f > height && size > 9) {
            size--;
            lines = wrap(text, font.deriveFont(size));
        }

        float lineHeight = size * 1.2f;
        float baseline = centerY + (lines.size() - 1) * lineHeight / 2 - size * 0.32f;
        for (String line : lines) {
            if (layoutFont.canDisplayUpTo(line) == -1 && !Bidi.requiresBidi(line.toCharArray(), 0, line.length())) {
                centered(stream, body, size, color, CENTER, baseline, line);
            } else {
                shapedText(stream, body, font.deriveFont(size), color, baseline, line);
            }
            baseline -= lineHeight;
        }
    }

    private List<String> wrap(String text, Font font) {
        var attributed = new AttributedString(text);
        attributed.addAttribute(TextAttribute.FONT, font);
        var measurer = new LineBreakMeasurer(attributed.getIterator(), METRICS);
        var lines = new ArrayList<String>();
        while (measurer.getPosition() < text.length()) {
            int start = measurer.getPosition();
            measurer.nextLayout(TEXT_WIDTH);
            lines.add(text.substring(start, measurer.getPosition()).strip());
        }
        return lines;
    }

    private void centered(PDPageContentStream stream, PDFont font, float size, Color color, float centerX,
                          float baseline, String value) throws IOException {
        float width = font.getStringWidth(value) * size / 1000;
        stream.setNonStrokingColor(color);
        stream.beginText();
        stream.setFont(font, size);
        stream.newLineAtOffset(centerX - width / 2, baseline);
        stream.showText(value);
        stream.endText();
    }

    private void shapedText(PDPageContentStream stream, PDFont body, Font font, Color color, float baseline,
                            String value) throws IOException {
        TextLayout layout = new TextLayout(value, font, METRICS);
        float left = CENTER - layout.getAdvance() / 2;
        var properties = new COSDictionary();
        properties.setString(COSName.getPDFName("ActualText"), value);
        stream.beginMarkedContent(COSName.getPDFName("Span"), PDPropertyList.create(properties));

        // ActualText preserves text extraction while AWT provides bidirectional shaping.
        stream.saveGraphicsState();
        stream.beginText();
        stream.setRenderingMode(RenderingMode.NEITHER);
        stream.setFont(body, font.getSize2D());
        stream.newLineAtOffset(left, baseline);
        stream.showText("x");
        stream.endText();
        stream.restoreGraphicsState();

        var transform = new AffineTransform(1, 0, 0, -1, left, baseline);
        PathIterator outline = layout.getOutline(null).getPathIterator(transform, 0.12);
        float[] point = new float[6];
        stream.setNonStrokingColor(color);
        while (!outline.isDone()) {
            switch (outline.currentSegment(point)) {
                case PathIterator.SEG_MOVETO -> stream.moveTo(point[0], point[1]);
                case PathIterator.SEG_LINETO -> stream.lineTo(point[0], point[1]);
                case PathIterator.SEG_CLOSE -> stream.closePath();
                default -> throw new IllegalStateException("Flattened glyph outline contains a curve");
            }
            outline.next();
        }
        stream.fill();
        stream.endMarkedContent();
    }
}
