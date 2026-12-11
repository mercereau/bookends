import UIKit
import Capacitor

/// The app's web view, plus the plugins that live in this project.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(BookendsLockPlugin())
        bridge?.registerPluginInstance(BookendsStorePlugin())
        bridge?.registerPluginInstance(BookendsSharePlugin())
        bridge?.registerPluginInstance(BookendsRemindersPlugin())
        bridge?.registerPluginInstance(BookendsTipsPlugin())
        bridge?.registerPluginInstance(BookendsInfoPlugin())
    }
}
