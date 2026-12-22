import SwiftUI

// Draws the iPhone widgets to pictures on the Mac that builds them, from the
// page's own data, so a person can see them without a phone:
//   swiftc -parse-as-library native/ios/App/TwilyteWidget/WidgetModel.swift \
//     native/ios/App/TwilyteWidget/WidgetViews.swift scripts/widget-shots.swift -o shots
//   ./shots scripts/test/fixtures/widget.json out/
@main
struct Shots {
    @MainActor static func main() throws {
        let args = CommandLine.arguments
        let kept = Snapshot.read(try String(contentsOfFile: args[1], encoding: .utf8))
        precondition(kept != nil, "the snapshot doesn't decode")
        let out = URL(fileURLWithPath: args[2], isDirectory: true)
        try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)
        let now = Date(timeIntervalSince1970: 1_799_451_000), h = 3600.0
        let locked = Snapshot.read(#"{"v":1,"locked":true,"place":"Grand Canyon","stages":[],"nights":[]}"#)
        precondition(Moment(locked, at: now).kind == .locked && Moment(nil, at: now).kind == .noPlace)
        precondition(Moment(kept, at: now).stage?.next == "Sunset" && Moment(kept, at: now + 20 * 24 * h).kind == .outOfDate)
        precondition(Moment.changes(kept, from: now).count > 8)

        func save<V: View>(_ name: String, _ w: CGFloat, _ ht: CGFloat, _ view: V) throws {
            let r = ImageRenderer(content: view.frame(width: w, height: ht).clipShape(RoundedRectangle(cornerRadius: 22)))
            r.scale = 3
            guard let cg = r.cgImage, let png = NSBitmapImageRep(cgImage: cg).representation(using: .png, properties: [:]) else { fatalError(name) }
            try png.write(to: out.appendingPathComponent(name + ".png"))
        }
        func home(_ name: String, _ s: Snapshot?, _ at: Date, wide: Bool) throws {
            let m = Moment(s, at: at)
            try save(name, wide ? 338 : 158, 158, NextStageView(m: m, now: at, wide: wide).padding(16).background(SkyGround(sky: m.stage?.sky)))
        }
        try home("next-small", kept, now, wide: false)
        try home("next-wide", kept, now, wide: true)
        try home("next-dusk", kept, now + 1.2 * h, wide: true)
        try home("next-night", kept, now + 8 * h, wide: false)
        try home("next-old-forecast", kept, now + 50 * h, wide: true)
        try home("locked", locked, now, wide: false)
        try home("no-place", nil, now, wide: false)
        for (name, at) in [("nights", now), ("nights-old-forecast", now + 50 * h)] {
            try save(name, 338, 158, NightsView(m: Moment(kept, at: at)).padding(16).background(SkyGround(sky: nil)))
        }
        try save("lock-rectangle", 172, 76, LockRectangle(m: Moment(kept, at: now)).padding(4).foregroundColor(.white).background(Color.black))
        try save("lock-circle", 76, 76, LockCircle(m: Moment(kept, at: now)).foregroundColor(.white).background(Color.black))
        print("drawn")
    }
}
