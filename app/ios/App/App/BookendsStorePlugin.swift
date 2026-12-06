import Foundation
import Capacitor

/// Saves the journal as one file in the app's private Application Support folder.
/// - Every save writes a complete new file and swaps it in, so a crash can't leave half a journal.
/// - The previous save is kept as a safety copy (journal.prev.json).
/// - Files are encrypted whenever the phone is locked (complete file protection).
/// - Application Support is included in the phone's iCloud backup, so entries move to a new iPhone.
/// Nothing here touches the network.
@objc(BookendsStorePlugin)
public class BookendsStorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BookendsStorePlugin"
    public let jsName = "BookendsStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise)
    ]

    /// Saves happen one at a time, in order.
    private let queue = DispatchQueue(label: "day.bookends.store")

    private func folder() throws -> URL {
        let base = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        let dir = base.appendingPathComponent("Bookends", isDirectory: true)
        if !FileManager.default.fileExists(atPath: dir.path) {
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true,
                                                    attributes: [.protectionKey: FileProtectionType.complete])
        }
        return dir
    }

    /// True when the data is a JSON object, the only shape the journal ever has.
    private func isJournal(_ data: Data) -> Bool {
        guard let object = try? JSONSerialization.jsonObject(with: data) else { return false }
        return object is [String: Any]
    }

    /// Returns the journal, falling back to the safety copy if the journal can't be read.
    /// If neither can be read, says so, and the app refuses to save over them.
    @objc func read(_ call: CAPPluginCall) {
        queue.async {
            do {
                let dir = try self.folder()
                let journal = dir.appendingPathComponent("journal.json")
                let prev = dir.appendingPathComponent("journal.prev.json")
                let fm = FileManager.default

                if fm.fileExists(atPath: journal.path) {
                    let data = try Data(contentsOf: journal)
                    if self.isJournal(data) {
                        call.resolve(["data": String(decoding: data, as: UTF8.self), "source": "journal"])
                        return
                    }
                    // Keep the unreadable file for recovery, then try the safety copy.
                    let bad = dir.appendingPathComponent("journal.unreadable.json")
                    if !fm.fileExists(atPath: bad.path) { try? fm.copyItem(at: journal, to: bad) }
                }
                if fm.fileExists(atPath: prev.path) {
                    let data = try Data(contentsOf: prev)
                    if self.isJournal(data) {
                        try data.write(to: journal, options: [.atomic, .completeFileProtection])
                        call.resolve(["data": String(decoding: data, as: UTF8.self), "source": "prev"])
                        return
                    }
                }
                if fm.fileExists(atPath: journal.path) {
                    call.resolve(["unreadable": true])
                } else {
                    call.resolve(["source": "none"])
                }
            } catch {
                call.reject("Couldn't read the journal", "READ_FAILED", error)
            }
        }
    }

    /// Saves the whole journal. The current file becomes the safety copy first.
    @objc func write(_ call: CAPPluginCall) {
        guard let text = call.getString("data"), let data = text.data(using: .utf8), isJournal(data) else {
            call.reject("Not a journal", "BAD_DATA")
            return
        }
        queue.async {
            do {
                let dir = try self.folder()
                let journal = dir.appendingPathComponent("journal.json")
                let prev = dir.appendingPathComponent("journal.prev.json")
                if let current = try? Data(contentsOf: journal), current != data, self.isJournal(current) {
                    try current.write(to: prev, options: [.atomic, .completeFileProtection])
                }
                try data.write(to: journal, options: [.atomic, .completeFileProtection])
                call.resolve(["ok": true, "bytes": data.count])
            } catch {
                call.reject("Couldn't save the journal", "WRITE_FAILED", error)
            }
        }
    }
}
