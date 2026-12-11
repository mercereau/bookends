import Foundation
import Capacitor

/// Tells the web side which version of the app is running, for the About screen.
/// (The commit hash next to it is stamped into app.js when the website is copied in.)
@objc(BookendsInfoPlugin)
public class BookendsInfoPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BookendsInfoPlugin"
    public let jsName = "BookendsInfo"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "info", returnType: CAPPluginReturnPromise)
    ]

    @objc func info(_ call: CAPPluginCall) {
        let info = Bundle.main.infoDictionary ?? [:]
        call.resolve([
            "version": info["CFBundleShortVersionString"] as? String ?? "",
            "build": info["CFBundleVersion"] as? String ?? ""
        ])
    }
}
