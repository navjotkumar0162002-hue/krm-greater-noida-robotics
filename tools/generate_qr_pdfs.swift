import AppKit
import CoreGraphics
import CoreImage
import CoreText
import Foundation

struct PortfolioData: Decodable {
    let portfolio: Portfolio
    let projects: [Project]
}

struct Portfolio: Decodable {
    let school: String
}

struct Project: Decodable {
    let id: String
    let title: String
    let platform: String
}

struct QRDocument {
    let title: String
    let subtitle: String
    let label: String
    let url: URL
    let number: String
}

let pageSize = CGRect(x: 0, y: 0, width: 612, height: 792)
let ink = CGColor(red: 25 / 255, green: 44 / 255, blue: 50 / 255, alpha: 1)
let muted = CGColor(red: 99 / 255, green: 113 / 255, blue: 118 / 255, alpha: 1)
let paper = CGColor(red: 244 / 255, green: 241 / 255, blue: 233 / 255, alpha: 1)
let green = CGColor(red: 199 / 255, green: 227 / 255, blue: 108 / 255, alpha: 1)
let white = CGColor(gray: 1, alpha: 1)
let ciContext = CIContext()

func usage() -> Never {
    fputs(
        "Usage: swift tools/generate_qr_pdfs.swift --site-url https://OWNER.github.io/REPOSITORY/\n",
        stderr
    )
    exit(EXIT_FAILURE)
}

func siteURLArgument() -> URL {
    let arguments = CommandLine.arguments
    guard let index = arguments.firstIndex(of: "--site-url"),
          arguments.indices.contains(index + 1),
          let url = URL(string: arguments[index + 1]),
          let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
          components.scheme == "https",
          components.host != nil,
          components.query == nil,
          components.fragment == nil else {
        usage()
    }
    return url
}

func outputDirectoryArgument(default directory: URL) -> URL {
    let arguments = CommandLine.arguments
    guard let index = arguments.firstIndex(of: "--output-dir") else {
        return directory
    }
    guard arguments.indices.contains(index + 1), !arguments[index + 1].hasPrefix("--") else {
        usage()
    }
    return URL(fileURLWithPath: arguments[index + 1], isDirectory: true)
}

func drawText(
    _ text: String,
    in rect: CGRect,
    size: CGFloat,
    color: CGColor,
    context: CGContext
) {
    let font = CTFontCreateWithName("Helvetica" as CFString, size, nil)
    let attributes: [NSAttributedString.Key: Any] = [
        NSAttributedString.Key(kCTFontAttributeName as String): font,
        NSAttributedString.Key(kCTForegroundColorAttributeName as String): color,
    ]
    let attributedText = NSAttributedString(string: text, attributes: attributes)
    let framesetter = CTFramesetterCreateWithAttributedString(attributedText)
    let path = CGMutablePath()
    path.addRect(rect)
    let frame = CTFramesetterCreateFrame(
        framesetter,
        CFRange(location: 0, length: 0),
        path,
        nil
    )
    CTFrameDraw(frame, context)
}

func makeQRCode(for url: URL) throws -> CGImage {
    guard let filter = CIFilter(name: "CIQRCodeGenerator") else {
        throw NSError(
            domain: "KRMQRCode",
            code: 1,
            userInfo: [NSLocalizedDescriptionKey: "Core Image's QR-code filter is unavailable."]
        )
    }
    filter.setValue(Data(url.absoluteString.utf8), forKey: "inputMessage")
    filter.setValue("H", forKey: "inputCorrectionLevel")

    guard let image = filter.outputImage,
          let cgImage = ciContext.createCGImage(image, from: image.extent) else {
        throw NSError(
            domain: "KRMQRCode",
            code: 2,
            userInfo: [NSLocalizedDescriptionKey: "Could not encode the URL as a QR code."]
        )
    }
    return cgImage
}

func writePDF(_ document: QRDocument, to url: URL) throws {
    var mediaBox = pageSize
    guard let consumer = CGDataConsumer(url: url as CFURL),
          let context = CGContext(consumer: consumer, mediaBox: &mediaBox, nil) else {
        throw NSError(
            domain: "KRMQRCode",
            code: 3,
            userInfo: [NSLocalizedDescriptionKey: "Could not create PDF at \(url.path)."]
        )
    }

    let qrCode = try makeQRCode(for: document.url)
    context.beginPDFPage(nil)
    context.setFillColor(paper)
    context.fill(pageSize)
    context.setFillColor(ink)
    context.fill(CGRect(x: 0, y: 686, width: pageSize.width, height: 106))

    drawText(
        "KRM GREATER NOIDA",
        in: CGRect(x: 56, y: 751, width: 500, height: 18),
        size: 11,
        color: white,
        context: context
    )
    drawText(
        "ROBOTICS PROJECT PORTFOLIO",
        in: CGRect(x: 56, y: 724, width: 500, height: 15),
        size: 9,
        color: green,
        context: context
    )
    drawText(
        document.label,
        in: CGRect(x: 56, y: 637, width: 500, height: 18),
        size: 10,
        color: muted,
        context: context
    )
    drawText(
        document.title,
        in: CGRect(x: 56, y: 548, width: 500, height: 78),
        size: 25,
        color: ink,
        context: context
    )
    drawText(
        document.subtitle,
        in: CGRect(x: 56, y: 512, width: 500, height: 30),
        size: 10,
        color: muted,
        context: context
    )
    drawText(
        "SCAN TO EXPLORE",
        in: CGRect(x: 56, y: 474, width: 500, height: 16),
        size: 10,
        color: ink,
        context: context
    )

    let qrRect = CGRect(x: 174, y: 205, width: 264, height: 264)
    context.setFillColor(white)
    context.fill(qrRect.insetBy(dx: -14, dy: -14))
    context.interpolationQuality = .none
    context.draw(qrCode, in: qrRect)

    drawText(
        "Open this project page",
        in: CGRect(x: 56, y: 147, width: 500, height: 20),
        size: 12,
        color: ink,
        context: context
    )
    drawText(
        document.url.absoluteString,
        in: CGRect(x: 56, y: 118, width: 500, height: 24),
        size: 8,
        color: muted,
        context: context
    )

    context.setStrokeColor(CGColor(red: 216 / 255, green: 221 / 255, blue: 213 / 255, alpha: 1))
    context.setLineWidth(0.8)
    context.move(to: CGPoint(x: 56, y: 76))
    context.addLine(to: CGPoint(x: 556, y: 76))
    context.strokePath()
    drawText(
        document.number,
        in: CGRect(x: 56, y: 52, width: 40, height: 14),
        size: 8,
        color: muted,
        context: context
    )
    drawText(
        "KRM GREATER NOIDA · ROBOTICS · ELECTRONICS · CODING",
        in: CGRect(x: 134, y: 52, width: 420, height: 14),
        size: 8,
        color: muted,
        context: context
    )
    context.endPDFPage()
    context.closePDF()
}

func destinationURL(baseURL: URL, fragment: String) throws -> URL {
    var base = baseURL.absoluteString
    while base.hasSuffix("/") {
        base.removeLast()
    }
    guard let url = URL(string: "\(base)/#\(fragment)") else {
        throw NSError(
            domain: "KRMQRCode",
            code: 4,
            userInfo: [NSLocalizedDescriptionKey: "Could not create a project URL for #\(fragment)."]
        )
    }
    return url
}

let baseURL = siteURLArgument()
let scriptURL = URL(fileURLWithPath: #filePath)
let projectRoot = scriptURL.deletingLastPathComponent().deletingLastPathComponent()
let dataURL = projectRoot.appendingPathComponent("projects.json")
let outputDirectory = outputDirectoryArgument(
    default: projectRoot.appendingPathComponent("qr-pdfs", isDirectory: true)
)

do {
    let data = try Data(contentsOf: dataURL)
    let portfolio = try JSONDecoder().decode(PortfolioData.self, from: data)
    try FileManager.default.createDirectory(
        at: outputDirectory,
        withIntermediateDirectories: true
    )

    let projectDocuments = try portfolio.projects.enumerated().map { index, project in
        QRDocument(
            title: project.title,
            subtitle: project.platform,
            label: "PROJECT \(String(format: "%02d", index + 1)) OF \(portfolio.projects.count)",
            url: try destinationURL(baseURL: baseURL, fragment: project.id),
            number: String(format: "%02d / %02d", index + 1, portfolio.projects.count)
        )
    }
    let documents = [
        QRDocument(
            title: "Robotics Project Portfolio",
            subtitle: "Scan to explore all eleven KRM projects.",
            label: "THE COMPLETE PORTFOLIO",
            url: try destinationURL(baseURL: baseURL, fragment: "home"),
            number: "PORTFOLIO"
        ),
    ] + projectDocuments

    guard documents.count == 12 else {
        throw NSError(
            domain: "KRMQRCode",
            code: 5,
            userInfo: [NSLocalizedDescriptionKey: "Expected one portfolio PDF and eleven project PDFs."]
        )
    }

    for (index, document) in documents.enumerated() {
        let filename: String
        if index == 0 {
            filename = "00-portfolio.pdf"
        } else {
            let project = portfolio.projects[index - 1]
            filename = "\(String(format: "%02d", index))-\(project.id).pdf"
        }
        let outputURL = outputDirectory.appendingPathComponent(filename)
        try writePDF(document, to: outputURL)
        print("Created \(outputURL.path)")
    }
} catch {
    fputs("QR PDF generation failed: \(error.localizedDescription)\n", stderr)
    exit(EXIT_FAILURE)
}
