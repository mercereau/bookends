import UIKit
import Capacitor

/// Hands a file the app made (a backup, the provider report, the AI data file) to the iOS share sheet,
/// so the person can save it to Files or iCloud Drive, AirDrop it, or send it. The temporary copy is
/// deleted when the share sheet closes. Nothing is sent anywhere unless the person picks a destination.
@objc(BookendsSharePlugin)
public class BookendsSharePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BookendsSharePlugin"
    public let jsName = "BookendsShare"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "shareFile", returnType: CAPPluginReturnPromise)
    ]

    @objc func shareFile(_ call: CAPPluginCall) {
        guard let filename = call.getString("filename"), let text = call.getString("data") else {
            call.reject("Missing file", "BAD_FILE")
            return
        }
        let name = (filename as NSString).lastPathComponent
        DispatchQueue.main.async {
            guard let host = self.bridge?.viewController else {
                call.reject("Nothing to show the share sheet on", "NO_VIEW")
                return
            }
            do {
                let dir = FileManager.default.temporaryDirectory
                    .appendingPathComponent("share-\(UUID().uuidString)", isDirectory: true)
                try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
                let url = dir.appendingPathComponent(name)
                try Data(text.utf8).write(to: url, options: [.atomic, .completeFileProtection])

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
}
