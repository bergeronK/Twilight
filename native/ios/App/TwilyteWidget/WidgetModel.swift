import Foundation

/// The snapshot's shape, times in ms since 1970. Every word in it was written
/// by the page, so the app and its widgets can't disagree.
struct Snapshot: Decodable {
    struct Stage: Decodable {
        let t: Double, at: Double
        let next: String, time: String
        let sky: [String]
    }
    struct Night: Decodable {
        let t: Double
        let day: String, dark: String, moon: String
        let hours: Double, illum: Double
        let right: Bool
        let score: Int?
        let word: String?, why: String?
    }
    let locked: Bool
    let place: String
    let until: Double?, end: Double?
    let stages: [Stage], nights: [Night]

    static func read(_ json: String?) -> Snapshot? {
        guard let data = json?.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(Snapshot.self, from: data)
    }
}

/// What a widget shows at one moment.
struct Moment {
    enum Kind { case sky, locked, noPlace, outOfDate }
    let kind: Kind
    let place: String
    let stage: Snapshot.Stage?
    let after: Snapshot.Stage?
    let nights: [Snapshot.Night]
    let scored: Bool

    var tonight: Snapshot.Night? { nights.first }

    init(_ s: Snapshot?, at date: Date) {
        let now = date.timeIntervalSince1970 * 1000
        guard let s = s else {
            kind = .noPlace; place = ""; stage = nil; after = nil; nights = []; scored = false
            return
        }
        place = s.place
        if s.locked {
            kind = .locked; stage = nil; after = nil; nights = []; scored = false
            return
        }
        let k = s.stages.firstIndex { $0.at > now }
        stage = k.map { s.stages[$0] }
        after = k.flatMap { $0 + 1 < s.stages.count ? s.stages[$0 + 1] : nil }
        let n = s.nights.lastIndex { $0.t <= now } ?? 0
        nights = Array(s.nights.dropFirst(n))
        scored = now < (s.until ?? 0)
        // Near a pole a fortnight can pass with no stage at all, so only the
        // nights running out means the snapshot is old.
        let days = (now - (s.stages.first?.t ?? now)) / 86_400_000
        kind = nights.isEmpty || days > 13 || (k == nil && !s.stages.isEmpty) ? .outOfDate : .sky
    }

    /// When the widget has to change, from now on: each stage as it passes.
    static func changes(_ s: Snapshot?, from date: Date, hours: Double = 36) -> [Date] {
        guard let s = s, !s.locked else { return [date] }
        let end = date.addingTimeInterval(hours * 3600)
        let at = (s.stages.map { $0.at } + s.nights.map { $0.t } + [s.until ?? 0])
            .map { Date(timeIntervalSince1970: $0 / 1000 + 1) }
            .filter { $0 > date && $0 < end }
        return [date] + at.sorted()
    }
}
