import SwiftUI
import WidgetKit

/// Twilyte's widgets: the next twilight (Home Screen and Lock Screen) and the
/// nights ahead. They compute nothing: the app writes two weeks of the sky
/// into the shared App Group (`TwilyteWidgetPlugin` in AppDelegate.swift,
/// `widgetData` in index.html) and each entry here picks the part for its
/// moment, so the widget works offline and never wakes the app.
struct SkyEntry: TimelineEntry {
    let date: Date
    let moment: Moment
}

struct SkyProvider: TimelineProvider {
    func placeholder(in context: Context) -> SkyEntry { SkyEntry(date: Date(), moment: Moment(.sample, at: Date())) }

    func getSnapshot(in context: Context, completion: @escaping (SkyEntry) -> Void) {
        // The gallery shows what the widget is for, before the app has run.
        let kept = Snapshot.read(WidgetShared.stored), now = Date()
        completion(SkyEntry(date: now, moment: Moment(context.isPreview && (kept == nil || kept!.locked) ? .sample : kept, at: now)))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SkyEntry>) -> Void) {
        let kept = Snapshot.read(WidgetShared.stored), now = Date()
        let entries = Moment.changes(kept, from: now).map { SkyEntry(date: $0, moment: Moment(kept, at: $0)) }
        completion(Timeline(entries: entries, policy: .after(now.addingTimeInterval(24 * 3600))))
    }
}

extension Snapshot {
    /// An evening for the widget gallery. Written out in typed steps: as one
    /// expression the compiler gave up on it.
    static var sample: Snapshot {
        let hour: Double = 3_600_000
        let now: Double = Date().timeIntervalSince1970 * 1000
        let clock = DateFormatter()
        clock.timeStyle = .short
        clock.dateStyle = .none
        let weekday = DateFormatter()
        weekday.setLocalizedDateFormatFromTemplate("EEE")

        let sunset: String = clock.string(from: Date().addingTimeInterval(7200))
        let dusk = Stage(t: now - hour, at: now + 2 * hour, next: "Sunset", time: sunset, sky: ["#2b5590", "#8b6f9c", "#e8a868"])

        let scores: [Int] = [92, 71, 44, 8, 35, 83, 66]
        let words: [String] = ["Excellent", "Good", "Fair", "Poor", "Poor", "Excellent", "Good"]
        var nights: [Night] = []
        for i in 0..<7 {
            let days = Double(i)
            let start: Double = now + days * 24 * hour - 6 * hour
            let name: String = weekday.string(from: Date().addingTimeInterval(days * 86400))
            nights.append(Night(t: start, day: name, dark: "Dark until dawn", moon: "No Moon while dark", hours: 9,
                                illum: days * 0.12, right: true, score: scores[i], word: words[i], why: "clear and dark"))
        }
        return Snapshot(locked: false, place: "Grand Canyon", until: now + 48 * hour, end: now + 200 * hour, stages: [dusk], nights: nights)
    }
}

extension Moment {
    /// A tap opens the app; on a locked widget, at the Pro sheet
    /// (`WIDGET_PRO_URL` in index.html).
    var link: URL? { kind == .locked ? URL(string: "twilyte://pro") : nil }
}

/// iOS 17 draws the background itself (and leaves it out in StandBy and on a
/// tinted Home Screen); before it, the view does.
struct Ground: ViewModifier {
    let sky: [String]?
    func body(content: Content) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            content.containerBackground(for: .widget) { SkyGround(sky: sky) }
        } else {
            content.padding(16).background(SkyGround(sky: sky))
        }
    }
}
struct ClearGround: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            content.containerBackground(for: .widget) { Color.clear }
        } else { content }
    }
}

struct NextStageEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: SkyEntry
    var body: some View { look.widgetURL(entry.moment.link) }

    private var line: String {
        if let s = entry.moment.stage { return "\(s.next) \(s.time)" }
        return entry.moment.message?.0 ?? "Twilyte"
    }

    @ViewBuilder private var look: some View {
        switch family {
        case .accessoryRectangular: LockRectangle(m: entry.moment).modifier(ClearGround())
        case .accessoryCircular: ZStack { AccessoryWidgetBackground(); LockCircle(m: entry.moment) }.modifier(ClearGround())
        case .accessoryInline: Text(line).modifier(ClearGround())
        default: NextStageView(m: entry.moment, now: entry.date, wide: family == .systemMedium).modifier(Ground(sky: entry.moment.stage?.sky))
        }
    }
}

struct NextStageWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "NextTwilight", provider: SkyProvider()) { NextStageEntryView(entry: $0) }
            .configurationDisplayName("Next twilight")
            .description("The next stage of twilight, and how tonight looks.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryCircular, .accessoryInline])
    }
}

struct NightsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "NightsAhead", provider: SkyProvider()) {
            NightsView(m: $0.moment).modifier(Ground(sky: nil)).widgetURL($0.moment.link)
        }
        .configurationDisplayName("The nights ahead")
        .description("Seven nights scored for clear, dark skies, with the Moon in each.")
        .supportedFamilies([.systemMedium])
    }
}

@main
struct TwilyteWidgets: WidgetBundle {
    var body: some Widget {
        NextStageWidget()
        NightsWidget()
    }
}
