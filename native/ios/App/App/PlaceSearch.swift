import Foundation
import MapKit

/// The place search behind the iPhone app's "Search for a town" (`geocodePlaces`
/// in index.html): Apple's own, where the website asks Open-Meteo's, whose free
/// service isn't for an app that sells something. No Capacitor in here, so CI
/// can compile it for macOS and ask it for real towns
/// (scripts/place-search-check.swift).
enum PlaceSearch {
    /// Towns, addresses and postcodes, and the parks people go to for a dark
    /// sky; not shops. An empty list when nothing matches; throws when Apple
    /// can't be reached.
    static func find(_ query: String) async throws -> [[String: Any]] {
        let request = MKLocalSearch.Request()
        request.naturalLanguageQuery = query
        request.resultTypes = [.address, .pointOfInterest]
        request.pointOfInterestFilter = MKPointOfInterestFilter(including: [.nationalPark, .park])
        // The whole world: left alone, it leans toward where the phone is.
        request.region = MKCoordinateRegion(.world)
        let items: [MKMapItem]
        do {
            items = try await MKLocalSearch(request: request).start().mapItems
        } catch let error as MKError where error.code == .placemarkNotFound {
            return []
        }
        return items.prefix(8).map { item in
            let p = item.placemark
            var out: [String: Any] = ["lat": p.coordinate.latitude, "lon": p.coordinate.longitude]
            out["name"] = item.name ?? p.locality ?? p.name
            out["admin"] = p.administrativeArea
            out["country"] = p.country
            out["code"] = p.isoCountryCode
            out["tz"] = (item.timeZone ?? p.timeZone)?.identifier
            return out
        }
    }
}
