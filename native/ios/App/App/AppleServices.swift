import Foundation
import Capacitor
import CoreLocation
import WeatherKit

// MARK: - Apple Weather

/// The iPhone app's cloud forecast, from WeatherKit (the website and the
/// Android app ask Open-Meteo, whose free service isn't for commercial use).
/// It needs the WeatherKit capability on the App ID, under both Capabilities
/// and App Services at developer.apple.com (native/README.md); without it,
/// every request is refused and the page says it has no forecast.
///
/// JS name `TwilyteWeather`: `hourly({ places: [{ lat, lon }] })` resolves
/// `{ places, legal }`: for each place, in order, null if it couldn't be had or
///   time        the start of each hour, ms since 1970, ten days of them
///   cloud       cover, 0 to 1
///   low mid high   cover by height, 0 to 1; iOS 18 and later only
///   rain        chance of rain or snow, 0 to 1
/// and `legal`, the page of Apple's data sources, which has to be linked
/// wherever the forecast is shown. Rejects when no place could be had, with
/// the code OFFLINE when that's for want of a connection.
@objc(TwilyteWeatherPlugin)
public class TwilyteWeatherPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TwilyteWeatherPlugin"
    public let jsName = "TwilyteWeather"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "hourly", returnType: CAPPluginReturnPromise)
    ]
    // As far as WeatherKit goes, and the most one request returns.
    private static let hours: TimeInterval = 240

    @objc func hourly(_ call: CAPPluginCall) {
        let places: [CLLocation] = (call.getArray("places", JSObject.self) ?? []).compactMap { o in
            guard let lat = (o["lat"] as? NSNumber)?.doubleValue,
                  let lon = (o["lon"] as? NSNumber)?.doubleValue else { return nil }
            return CLLocation(latitude: lat, longitude: lon)
        }
        guard !places.isEmpty else {
            call.reject("No place to forecast for")
            return
        }
        Task {
            var found = [Int: JSObject]()
            var failure: Error?
            await withTaskGroup(of: (Int, Result<JSObject, Error>).self) { group in
                for (i, place) in places.enumerated() {
                    group.addTask {
                        do { return (i, .success(try await Self.fetch(place))) } catch { return (i, .failure(error)) }
                    }
                }
                for await (i, result) in group {
                    switch result {
                    case .success(let hours): found[i] = hours
                    case .failure(let error): failure = error
                    }
                }
            }
            if found.isEmpty {
                call.reject(failure?.localizedDescription ?? "No forecast", Self.isOffline(failure) ? "OFFLINE" : "FAILED")
                return
            }
            var out: [String: Any] = ["places": places.indices.map { i -> Any in found[i] ?? NSNull() }]
            if let credit = try? await WeatherService.shared.attribution {
                out["legal"] = credit.legalPageURL.absoluteString
            }
            call.resolve(out)
        }
    }

    private static func fetch(_ place: CLLocation) async throws -> JSObject {
        // From the hour in progress.
        let start = Date(timeIntervalSince1970: (Date().timeIntervalSince1970 / 3600).rounded(.down) * 3600)
        let forecast = try await WeatherService.shared.weather(
            for: place, including: .hourly(startDate: start, endDate: start.addingTimeInterval(hours * 3600)))
        let all = Array(forecast)
        var out: JSObject = [
            "time": all.map { $0.date.timeIntervalSince1970 * 1000 },
            "cloud": all.map { $0.cloudCover },
            "rain": all.map { $0.precipitationChance }
        ]
        if #available(iOS 18.0, *) {
            out["low"] = all.map { $0.cloudCoverByAltitude.low }
            out["mid"] = all.map { $0.cloudCoverByAltitude.medium }
            out["high"] = all.map { $0.cloudCoverByAltitude.high }
        }
        return out
    }

    // WeatherKit may wrap the network's error in its own.
    private static func isOffline(_ error: Error?) -> Bool {
        var next = error as NSError?
        while let e = next {
            if e.domain == NSURLErrorDomain { return true }
            next = e.userInfo[NSUnderlyingErrorKey] as? NSError
        }
        return false
    }
}

// MARK: - Place search

/// JS name `TwilytePlaces`: `search({ query })` resolves `{ places }`, each
/// `{ name, admin?, country?, code?, lat, lon, tz? }` (PlaceSearch.swift).
@objc(TwilytePlacesPlugin)
public class TwilytePlacesPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TwilytePlacesPlugin"
    public let jsName = "TwilytePlaces"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "search", returnType: CAPPluginReturnPromise)
    ]

    @objc func search(_ call: CAPPluginCall) {
        guard let query = call.getString("query"), !query.isEmpty else {
            call.reject("Nothing to search for")
            return
        }
        Task {
            do {
                call.resolve(["places": try await PlaceSearch.find(query)])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }
}
