import Foundation
import Capacitor
import UserNotifications

/// Local reminders, scheduled on the phone by iOS. There's no push server and no device token:
/// the app hands iOS a list of times and messages, and nothing about them leaves the phone.
@objc(BookendsRemindersPlugin)
public class BookendsRemindersPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BookendsRemindersPlugin"
    public let jsName = "BookendsReminders"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "permission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "request", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "replace", returnType: CAPPluginReturnPromise)
    ]

    /// Every Bookends reminder id starts with this, so we only ever touch our own.
    private let prefix = "bk-"

    /// "granted", "denied" or "prompt" (not asked yet).
    @objc func permission(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            call.resolve(["status": self.label(settings.authorizationStatus)])
        }
    }

    /// Shows iOS's "Allow notifications?" prompt the first time; after that, returns the saved answer.
    @objc func request(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { granted, _ in
            call.resolve(["granted": granted])
        }
    }

    /// Replaces every pending Bookends reminder with this list, and clears any already-delivered
    /// reminders listed in "clear" (for check-ins that are now done).
    /// items: [{ id, at (ms since 1970), title, body }]
    @objc func replace(_ call: CAPPluginCall) {
        let items = call.getArray("items", JSObject.self) ?? []
        let clear = call.getArray("clear", String.self) ?? []
        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { pending in
            center.removePendingNotificationRequests(withIdentifiers: pending.map { $0.identifier }.filter { $0.hasPrefix(self.prefix) })
            if !clear.isEmpty { center.removeDeliveredNotifications(withIdentifiers: clear.filter { $0.hasPrefix(self.prefix) }) }

            var added = 0
            for item in items.prefix(60) { // iOS keeps at most 64 pending
                guard let id = item["id"] as? String, id.hasPrefix(self.prefix),
                      let at = item["at"] as? Double,
                      let body = item["body"] as? String else { continue }
                let content = UNMutableNotificationContent()
                content.title = (item["title"] as? String) ?? "Bookends"
                content.body = body
                content.sound = .default
                content.threadIdentifier = "bookends"
                let date = Date(timeIntervalSince1970: at / 1000)
                let parts = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: date)
                let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
                center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
                added += 1
            }
            call.resolve(["scheduled": added])
        }
    }

    private func label(_ status: UNAuthorizationStatus) -> String {
        switch status {
        case .authorized, .provisional, .ephemeral: return "granted"
        case .denied: return "denied"
        default: return "prompt"
        }
    }
}
