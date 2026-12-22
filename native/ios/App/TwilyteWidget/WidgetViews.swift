import SwiftUI

/// The widgets' looks. Plain SwiftUI with nothing of WidgetKit's in it, so
/// CI can draw them to pictures (scripts/widget-shots.swift).
extension Color {
    init(css: String) {
        var v: UInt64 = 0
        Scanner(string: String(css.dropFirst())).scanHexInt64(&v)
        self.init(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }
    static let brass = Color(css: "#e8b563")
}

/// The sky now, in the app's own colours, over a dark ground.
struct SkyGround: View {
    let sky: [String]?
    var body: some View {
        let c = (sky ?? ["#0a0c1c", "#141832", "#26284a"]).map { Color(css: $0) }
        ZStack {
            LinearGradient(colors: c, startPoint: .top, endPoint: .bottom)
            // A veil, so white words read over a bright noon or a sunset.
            LinearGradient(colors: [.black.opacity(0.22), .black.opacity(0.46)], startPoint: .top, endPoint: .bottom)
        }
    }
}

/// The Moon as it is lit: a half disc and the terminator's ellipse.
struct MoonDisc: View {
    let illum: Double
    let right: Bool
    var body: some View {
        ZStack {
            Circle().fill(.white.opacity(0.16))
            MoonLit(k: illum).fill(Color(css: "#f1ead8")).scaleEffect(x: right ? 1 : -1, y: 1)
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityHidden(true)
    }
}
struct MoonLit: Shape {
    let k: Double
    func path(in rect: CGRect) -> Path {
        let r = min(rect.width, rect.height) / 2, c = CGPoint(x: rect.midX, y: rect.midY)
        var p = Path()
        guard k > 0.005 else { return p }
        // The lit limb, then back along the terminator.
        let w = (1 - 2 * k) * r
        p.move(to: CGPoint(x: c.x, y: c.y - r))
        for i in 1...40 { let a = Double(i) / 40 * .pi; p.addLine(to: CGPoint(x: c.x + r * sin(a), y: c.y - r * cos(a))) }
        for i in 0...40 { let a = (1 - Double(i) / 40) * .pi; p.addLine(to: CGPoint(x: c.x + w * sin(a), y: c.y - r * cos(a))) }
        p.closeSubpath()
        return p
    }
}

struct MessageView: View {
    let title: String, line: String
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.system(size: 16, weight: .semibold)).foregroundColor(.white)
            Text(line).font(.system(size: 13)).foregroundColor(.white.opacity(0.85))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
        .accessibilityElement(children: .combine)
    }
}
extension Moment {
    var message: (String, String)? {
        switch kind {
        case .sky: return nil
        case .locked: return ("Twilyte Pro", "Tap to unlock the widgets.")
        case .noPlace: return ("Twilyte", "Open the app once, so this knows your sky.")
        case .outOfDate: return ("Twilyte", "Open the app to bring this up to date.")
        }
    }
    /// Tonight in a few words: the forecast while it's fresh, else the Moon.
    var verdict: String {
        guard let n = tonight else { return "" }
        if scored, let score = n.score, let word = n.word { return "\(word), \(score)" }
        return n.moon
    }
}

/// Apple's mark, which its terms ask for where its forecast is shown; the
/// logo is a character in the system font.
private let appleWeather = "\u{F8FF} Weather"

/// The next stage of twilight. Small, or medium with tonight beside it.
struct NextStageView: View {
    let m: Moment
    let now: Date
    let wide: Bool

    var body: some View {
        if let (title, line) = m.message {
            MessageView(title: title, line: line)
        } else {
            HStack(alignment: .top, spacing: 16) {
                stage
                if wide, let n = m.tonight { tonight(n) }
            }
        }
    }

    private var stage: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(m.place).font(.system(size: 12, weight: .medium)).foregroundColor(.white.opacity(0.85)).lineLimit(1)
            Spacer(minLength: 4)
            if let s = m.stage {
                Text(s.next).font(.system(size: 14, weight: .semibold)).foregroundColor(.white).lineLimit(2).minimumScaleFactor(0.8)
                Text(s.time).font(.system(size: 30, weight: .semibold)).monospacedDigit().foregroundColor(.white).lineLimit(1).minimumScaleFactor(0.6)
                countdown(to: s.at)
            } else {
                // Midsummer or midwinter near a pole: nothing changes today.
                Text(m.tonight?.dark ?? "").font(.system(size: 15, weight: .semibold)).foregroundColor(.white)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    // Counts by itself, and stops at zero.
    private func countdown(to at: Double) -> some View {
        let end = Date(timeIntervalSince1970: at / 1000)
        return (Text("in ") + Text(timerInterval: min(now, end)...end, countsDown: true))
            .font(.system(size: 13)).monospacedDigit().foregroundColor(.white.opacity(0.85)).lineLimit(1)
    }

    private func tonight(_ n: Snapshot.Night) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(alignment: .top) {
                Text(m.scored && n.score != nil ? "Tonight, \(appleWeather)" : "Tonight").font(.system(size: 12, weight: .medium)).foregroundColor(.white.opacity(0.85)).lineLimit(1).minimumScaleFactor(0.75)
                Spacer()
                MoonDisc(illum: n.illum, right: n.right).frame(width: 26, height: 26)
            }
            Spacer(minLength: 0)
            Text(m.verdict).font(.system(size: 15, weight: .semibold)).foregroundColor(m.scored && (n.score ?? 0) >= 60 ? .brass : .white).lineLimit(2).minimumScaleFactor(0.8)
            if m.scored, let why = n.why { line(why.prefix(1).uppercased() + why.dropFirst()) }
            line(n.dark)
            if m.scored && n.score != nil { line(n.moon) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
    private func line(_ s: String) -> some View {
        Text(s).font(.system(size: 12)).foregroundColor(.white.opacity(0.85)).lineLimit(1).minimumScaleFactor(0.75)
    }
}

/// The nights ahead: a column each, its Moon, and its score, or its dark
/// moonless hours once the forecast is old.
struct NightsView: View {
    let m: Moment
    var body: some View {
        if let (title, line) = m.message {
            MessageView(title: title, line: line)
        } else {
            let list = Array(m.nights.prefix(7))
            let best = list.compactMap { m.scored ? $0.score : nil }.max() ?? 0
            VStack(alignment: .leading, spacing: 0) {
                HStack {
                    Text(m.place).lineLimit(1)
                    Spacer()
                    Text(m.scored ? "Out of 100, from \(appleWeather)" : "Hours dark, no Moon").lineLimit(1)
                }
                .font(.system(size: 12, weight: .medium)).foregroundColor(.white.opacity(0.85))
                Spacer(minLength: 6)
                HStack(spacing: 0) {
                    ForEach(Array(list.enumerated()), id: \.offset) { i, n in
                        let on = m.scored && n.score != nil && n.score == best && best >= 40
                        VStack(spacing: 7) {
                            Text(i == 0 ? "Now" : n.day).font(.system(size: 12, weight: .medium)).foregroundColor(.white.opacity(0.85))
                            MoonDisc(illum: n.illum, right: n.right).frame(width: 24, height: 24)
                            Text(figure(n)).font(.system(size: 17, weight: on ? .bold : .medium)).monospacedDigit().foregroundColor(on ? .brass : .white)
                        }
                        .lineLimit(1).minimumScaleFactor(0.7)
                        .frame(maxWidth: .infinity)
                        .accessibilityElement(children: .ignore)
                        .accessibilityLabel(spoken(n, i))
                    }
                }
                Spacer(minLength: 0)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        }
    }
    private func figure(_ n: Snapshot.Night) -> String {
        if m.scored { return n.score.map(String.init) ?? "–" }
        return String(Int(n.hours.rounded()))
    }
    private func spoken(_ n: Snapshot.Night, _ i: Int) -> String {
        let day = i == 0 ? "Tonight" : n.day
        if m.scored, let s = n.score { return "\(day): \(s) out of 100, \(n.why ?? "")" }
        return "\(day): \(n.dark). \(n.moon)."
    }
}

/// The Lock Screen, which iOS draws in one tint.
struct LockRectangle: View {
    let m: Moment
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            if let (title, line) = m.message {
                Text(title).font(.system(size: 14, weight: .semibold))
                Text(line).font(.system(size: 13)).lineLimit(2)
            } else {
                if let s = m.stage { Text("\(s.next) \(s.time)").font(.system(size: 15, weight: .semibold)).minimumScaleFactor(0.75) }
                if let n = m.tonight { Text(n.dark).font(.system(size: 13)) }
                Text(m.scored ? "Tonight: \(m.verdict)" : m.verdict).font(.system(size: 13))
            }
        }
        .lineLimit(1).minimumScaleFactor(0.8)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}
struct LockCircle: View {
    let m: Moment
    var body: some View {
        VStack(spacing: 0) {
            if let s = m.stage, m.message == nil {
                Image(systemName: s.next == "Sunrise" ? "sunrise.fill" : s.next == "Sunset" ? "sunset.fill" : s.next.hasSuffix("dawn") ? "sun.horizon" : "moon.stars").font(.system(size: 15))
                Text(s.time).font(.system(size: 14, weight: .semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            } else {
                Image(systemName: "moon.stars").font(.system(size: 20))
            }
        }
        .padding(.horizontal, 4)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(m.stage.map { "\($0.next) at \($0.time)" } ?? m.message?.1 ?? "Twilyte")
    }
}
