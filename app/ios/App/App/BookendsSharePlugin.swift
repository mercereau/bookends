import UIKit
import WebKit
import Capacitor

/// Hands a file the app made (a backup, the provider report, the AI data file) to the iOS share sheet,
/// so the person can save it to Files or iCloud Drive, AirDrop it, or send it. The temporary copy is
/// deleted when the share sheet closes. Nothing is sent anywhere unless the person picks a destination.
@objc(BookendsSharePlugin)
public class BookendsSharePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BookendsSharePlugin"
    public let jsName = "BookendsShare"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "shareFile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sharePDF", returnType: CAPPluginReturnPromise)
    ]

    private var pdfJob: PDFJob?

    @objc func shareFile(_ call: CAPPluginCall) {
        guard let filename = call.getString("filename"), let text = call.getString("data") else {
            call.reject("Missing file", "BAD_FILE")
            return
        }
        DispatchQueue.main.async {
            self.share(Data(text.utf8), named: filename, call: call)
        }
    }

    /// Turns the report's HTML into a paged PDF (US Letter, or A4 where the metric system is used),
    /// then opens the share sheet with it. The page is laid out off screen and never leaves the phone.
    @objc func sharePDF(_ call: CAPPluginCall) {
        guard let filename = call.getString("filename"), let html = call.getString("html") else {
            call.reject("Missing report", "BAD_FILE")
            return
        }
        let title = call.getString("title") ?? "Bookends"
        DispatchQueue.main.async {
            guard let host = self.bridge?.viewController?.view else {
                call.reject("Nothing to show the share sheet on", "NO_VIEW")
                return
            }
            if self.pdfJob != nil {
                call.reject("Already making a PDF", "BUSY")
                return
            }
            self.pdfJob = PDFJob(html: html, title: title, host: host) { result in
                self.pdfJob = nil
                switch result {
                case .success(let data):
                    self.share(data, named: filename, call: call)
                case .failure(let error):
                    call.reject("Couldn't make the PDF", "PDF_FAILED", error)
                }
            }
        }
    }

    /// Must be called on the main thread.
    private func share(_ data: Data, named filename: String, call: CAPPluginCall) {
        guard let host = self.bridge?.viewController else {
            call.reject("Nothing to show the share sheet on", "NO_VIEW")
            return
        }
        let name = (filename as NSString).lastPathComponent
        do {
            let dir = FileManager.default.temporaryDirectory
                .appendingPathComponent("share-\(UUID().uuidString)", isDirectory: true)
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            let url = dir.appendingPathComponent(name)
            try data.write(to: url, options: [.atomic, .completeFileProtection])

            let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            if let popover = sheet.popoverPresentationController { // iPad shows the share sheet as a popover
                popover.sourceView = host.view
                popover.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.midY, width: 0, height: 0)
                popover.permittedArrowDirections = []
            }
            sheet.completionWithItemsHandler = { activity, completed, _, _ in
                try? FileManager.default.removeItem(at: dir)
                call.resolve(["completed": completed, "activity": activity?.rawValue ?? ""])
            }
            host.present(sheet, animated: true)
        } catch {
            call.reject("Couldn't share the file", "SHARE_FAILED", error)
        }
    }
}

/// Lays out the paper size and margins for the PDF.
private final class PaperRenderer: UIPrintPageRenderer {
    let paper: CGRect
    init(paper: CGRect) { self.paper = paper; super.init() }
    override var paperRect: CGRect { paper }
    override var printableRect: CGRect { paper.insetBy(dx: 36, dy: 36) } // half-inch margins
}

/// Loads the HTML into a hidden web view, waits for it to finish, and prints it to PDF data.
private final class PDFJob: NSObject, WKNavigationDelegate {
    private let webView: WKWebView
    private let title: String
    private var done: ((Result<Data, Error>) -> Void)?

    init(html: String, title: String, host: UIView, done: @escaping (Result<Data, Error>) -> Void) {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        webView = WKWebView(frame: CGRect(x: -10000, y: 0, width: 612, height: 792), configuration: config)
        self.title = title
        self.done = done
        super.init()
        webView.navigationDelegate = self
        webView.isUserInteractionEnabled = false
        webView.accessibilityElementsHidden = true
        host.addSubview(webView) // off screen; being in a window keeps WebKit laying it out
        webView.loadHTMLString(html, baseURL: nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        // a moment for fonts and the SVG charts to settle
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.render() }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        finish(.failure(error))
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        finish(.failure(error))
    }

    private func render() {
        let letter: Bool
        if #available(iOS 16, *) { letter = Locale.current.measurementSystem == .us } else { letter = !Locale.current.usesMetricSystem }
        let paper = letter
            ? CGRect(x: 0, y: 0, width: 612, height: 792)       // US Letter
            : CGRect(x: 0, y: 0, width: 595.2, height: 841.8)   // A4
        let renderer = PaperRenderer(paper: paper)
        renderer.addPrintFormatter(webView.viewPrintFormatter(), startingAtPageAt: 0)

        let data = NSMutableData()
        UIGraphicsBeginPDFContextToData(data, paper, [kCGPDFContextTitle as String: title, kCGPDFContextCreator as String: "Bookends"])
        let pages = max(1, renderer.numberOfPages)
        renderer.prepare(forDrawingPages: NSRange(location: 0, length: pages))
        let bounds = UIGraphicsGetPDFContextBounds()
        for page in 0..<pages {
            UIGraphicsBeginPDFPage()
            renderer.drawPage(at: page, in: bounds)
        }
        UIGraphicsEndPDFContext()
        finish(.success(data as Data))
    }

    private func finish(_ result: Result<Data, Error>) {
        webView.navigationDelegate = nil
        webView.removeFromSuperview()
        let callback = done
        done = nil
        callback?(result)
    }
}
