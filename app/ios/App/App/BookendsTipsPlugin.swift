import Foundation
import Capacitor
import StoreKit

/// The optional tip jar: one-time In-App Purchase tips that unlock nothing.
/// Apple handles the payment; Bookends never sees card details and keeps no record of who tipped.
@objc(BookendsTipsPlugin)
public class BookendsTipsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BookendsTipsPlugin"
    public let jsName = "BookendsTips"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise)
    ]

    private var updates: Task<Void, Never>?

    /// Finishes tips that complete later, such as ones waiting on Ask to Buy approval.
    override public func load() {
        updates = Task.detached {
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                }
            }
        }
    }

    deinit { updates?.cancel() }

    /// The tips available in this person's App Store, with local names and prices.
    @objc func products(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let products = try await Product.products(for: ids).sorted { $0.price < $1.price }
                call.resolve(["products": products.map { [
                    "id": $0.id,
                    "name": $0.displayName,
                    "description": $0.description,
                    "price": $0.displayPrice
                ] }])
            } catch {
                call.reject("Couldn't load tips", "PRODUCTS_FAILED", error)
            }
        }
    }

    /// Leaves a tip. Resolves with status "purchased", "cancelled", "pending" or "failed".
    @objc func purchase(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else {
            call.reject("Missing tip", "BAD_ID")
            return
        }
        Task {
            do {
                guard let product = try await Product.products(for: [id]).first else {
                    call.resolve(["status": "failed"])
                    return
                }
                switch try await product.purchase() {
                case .success(let verification):
                    if case .verified(let transaction) = verification {
                        await transaction.finish()
                        call.resolve(["status": "purchased"])
                    } else {
                        call.resolve(["status": "failed"])
                    }
                case .userCancelled:
                    call.resolve(["status": "cancelled"])
                case .pending:
                    call.resolve(["status": "pending"])
                @unknown default:
                    call.resolve(["status": "failed"])
                }
            } catch {
                call.resolve(["status": "failed"])
            }
        }
    }
}
