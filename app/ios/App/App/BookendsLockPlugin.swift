import Foundation
import Capacitor
import LocalAuthentication

/// Face ID / Touch ID / passcode check for the app lock.
/// Everything happens on the phone: iOS answers yes or no, and nothing is stored or sent.
@objc(BookendsLockPlugin)
public class BookendsLockPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BookendsLockPlugin"
    public let jsName = "BookendsLock"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "authenticate", returnType: CAPPluginReturnPromise)
    ]

    /// Whether the phone can lock the app, and with what.
    @objc func status(_ call: CAPPluginCall) {
        let biometrics = LAContext()
        let hasBiometrics = biometrics.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil)
        let hasPasscode = LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil)
        var type = "passcode"
        if hasBiometrics {
            switch biometrics.biometryType {
            case .faceID: type = "faceID"
            case .touchID: type = "touchID"
            default: type = "passcode"
            }
        }
        call.resolve(["available": hasPasscode, "biometrics": hasBiometrics, "type": type])
    }

    /// Asks for Face ID or Touch ID, falling back to the passcode.
    @objc func authenticate(_ call: CAPPluginCall) {
        let reason = call.getString("reason") ?? "Unlock your journal"
        let context = LAContext()
        context.localizedFallbackTitle = "Use Passcode"
        context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: reason) { success, error in
            DispatchQueue.main.async {
                if success {
                    call.resolve(["ok": true])
                } else {
                    let code = (error as? LAError)?.code.rawValue ?? -1
                    call.resolve(["ok": false, "code": code])
                }
            }
        }
    }
}
