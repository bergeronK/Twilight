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
    /// An evening for the widget gallery.
    static var sample: Snapshot {
        let now = Date().timeIntervalSince1970 * 1000, h = 3_600_000.0
        let scores = [92, 71, 44, 8, 35, 83, 66]
        let words = ["Excellent", "Good", "Fair", "Poor", "Poor", "Excellent", "Good"]
        let days = (0..<7).map { i -> String in
            let f = DateFormatter(); f.setLocalizedDateFormatFromTemplate("EEE")
            return f.string(from: Date().addingTimeInterval(Double(i) * 86400))
        }
        let f = DateFormatter(); f.timeStyle = .short; f.dateStyle = .none
        let at = Date().addingTimeInterval(2 * 3600)
        return Snapshot(locked: false, place: "Grand Canyon", until: now + 48 * h, end: now + 200 * h,
                        stages: [Stage(t: now - h, at: now + 2 * h, next: "Sunset", time: f.string(from: at), sky: ["#2b5590", "#8b6f9c", "#e8a868"])],
                        nights: (0..<7).map { Night(t: now + Double($0) * 24 * h - 6 * h, day: days[$0], dark: "Dark until dawn", moon: "No Moon while dark", hours: 9, illum: Double($0) * 0.12, right: true, score: scores[$0], word: words[$0], why: "clear and dark") })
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

    @ViewBuilder private var look: some View {
        switch family {
        case .accessoryRectangular: LockRectangle(m: entry.moment).modifier(ClearGround())
        case .accessoryCircular: ZStack { AccessoryWidgetBackground(); LockCircle(m: entry.moment) }.modifier(ClearGround())
        case .accessoryInline: Text(entry.moment.stage.map { "\($0.next) \($0.time)" } ?? entry.moment.message?.0 ?? "Twilyte").modifier(ClearGround())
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
