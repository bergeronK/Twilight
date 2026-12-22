import Foundation

// Asks the iPhone app's place search (native/ios/App/App/PlaceSearch.swift)
// for real places, on CI's Mac: the simulator build only proves it compiles.
// Fails unless each comes back near where it is, in its own time zone.
@main
struct Check {
    static func main() async {
        let wanted: [(String, Double, Double, String)] = [
            ("Moab", 38.57, -109.55, "America/Denver"),
            ("Paris", 48.86, 2.35, "Europe/Paris"),
            ("Joshua Tree National Park", 33.88, -115.90, "America/Los_Angeles"),
            ("Tekapo", -44.00, 170.48, "Pacific/Auckland"),
            ("86023", 36.05, -112.14, "America/Phoenix")
        ]
        var bad = 0
        for (query, lat, lon, tz) in wanted + [("zzqxjvkw", 0, 0, "")] {
            do {
                let found = try await PlaceSearch.find(query)
                print("\(query): \(found.count)")
                for p in found { print("   ", p) }
                if tz.isEmpty { continue }
                let hit = found.first.map { p in
                    abs((p["lat"] as! Double) - lat) < 0.6 && abs((p["lon"] as! Double) - lon) < 0.6 && p["tz"] as? String == tz
                } ?? false
                if !hit { bad += 1; print("    NOT the first result") }
            } catch {
                bad += 1
                print("\(query): \(error)")
            }
        }
        exit(bad == 0 ? 0 : 1)
    }
}
