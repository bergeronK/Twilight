import Foundation

/// What the page writes for the widgets (`widgetData` in index.html), kept in
/// the App Group the app and the widget share. In both targets: the app's
/// plugin writes it, the widget reads it.
enum WidgetShared {
    static let group = "group.info.twilyte.app"
    static let key = "widget"

    static var stored: String? { UserDefaults(suiteName: group)?.string(forKey: key) }

    @discardableResult
    static func store(_ json: String) -> Bool {
        guard let d = UserDefaults(suiteName: group), d.string(forKey: key) != json else { return false }
        d.set(json, forKey: key)
        return true
    }
}
